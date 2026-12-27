"""Resumable local-only BSC join-event inventory, not a verified graph importer."""
import fcntl
import getpass
import json
import os
import re
import sqlite3
import time
import urllib.request
from pathlib import Path

TARGET = 139928931
LIMIT = 50000
TOPIC = "0x51c7c8e178c8f2c6baba1d9e4a030adb8f877950319c7ba8a9d0a0eb4ff731df"
SPECS = (
    ("Zusatzregistry", "0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c", 55973694),
    ("Hauptregistry", "0x028c911c10c9e346158206991e02d09bd0a8a35b", 121153599),
)

def require(ok, message):
    if not ok:
        raise RuntimeError(message)

def decode(log, address, lo, hi):
    require(log["address"].lower() == address and log["topics"] == [TOPIC]
            and log.get("removed", False) is False, "Unerwartetes/entferntes Event")
    data = log["data"][2:].lower()
    require(log["data"].startswith("0x") and re.fullmatch(r"[0-9a-f]{192}", data) and data[:24] == "0"*24
            and data[64:88] == "0"*24, "Event-Layout ungueltig")
    block = int(log["blockNumber"], 16)
    idx = int(log["logIndex"], 16)
    tx = log["transactionHash"].lower()
    bh = log["blockHash"].lower()
    require(lo <= block <= hi and idx >= 0 and
            all(re.fullmatch(r"0x[0-9a-f]{64}", x) for x in (tx, bh)),
            "Event ausserhalb Bereich / Hash ungueltig")
    child, parent = "0x"+data[24:64], "0x"+data[88:128]
    node_id = str(int(data[128:], 16))
    review = int(child == parent or child == "0x"+"0"*40
                 or parent == "0x"+"0"*40 or node_id == "0")
    return (block, bh, tx, idx, child, parent, node_id, review)

def initialize(db, anchor):
    db.executescript("""
        CREATE TABLE IF NOT EXISTS meta (id INTEGER PRIMARY KEY CHECK(id=1), config TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS windows (
            registry TEXT, lo INTEGER, hi INTEGER, n INTEGER,
            PRIMARY KEY(registry,lo), CHECK(lo<=hi AND n>=0));
        CREATE TABLE IF NOT EXISTS events (
            registry TEXT, block INTEGER, block_hash TEXT, tx_hash TEXT,
            log_index INTEGER, child TEXT, parent TEXT, node_id TEXT, review INTEGER,
            PRIMARY KEY(registry,tx_hash,log_index));
        CREATE INDEX IF NOT EXISTS event_block ON events(registry,block);
    """)
    config = json.dumps([TARGET, anchor, TOPIC, SPECS])
    with db:
        db.execute("INSERT OR IGNORE INTO meta VALUES(1,?)", (config,))
    require(db.execute("SELECT config FROM meta WHERE id=1").fetchone()[0]
            == config, "Scan-Konfiguration oder Zielblockhash geaendert")
    require(db.execute("PRAGMA quick_check").fetchone()[0] == "ok",
            "Lokale SQLite-Integritaet fehlgeschlagen")

def cursor(db, label, start):
    at = start
    total = 0
    for lo, hi, n in db.execute(
            "SELECT lo,hi,n FROM windows WHERE registry=? ORDER BY lo", (label,)):
        require(lo == at and lo <= hi <= TARGET, "Luecke im Checkpoint")
        actual = db.execute(
            "SELECT count(*) FROM events WHERE registry=? AND block BETWEEN ? AND ?",
            (label, lo, hi)).fetchone()[0]
        require(actual == n, "Event-Anzahl im Checkpoint abweichend")
        at = hi+1
        total += n
    require(total == db.execute("SELECT count(*) FROM events WHERE registry=?",
              (label,)).fetchone()[0], "Events ausserhalb Checkpoint")
    return at

def scan(db, rpc, budget, progress=print):
    used = 0
    for label, address, start in SPECS:
        lo = cursor(db, label, start)
        span = LIMIT
        while lo <= TARGET and used < budget:
            hi = min(lo+span-1, TARGET)
            used += 1
            logs = rpc("eth_getLogs", [{
                "address": address, "fromBlock": hex(lo),
                "toBlock": hex(hi), "topics": [TOPIC]}])
            require(isinstance(logs, list), "Ungueltige Event-Antwort")
            if len(logs) >= 1000:
                require(span > 1, "Event-Dichte zu hoch")
                span = max(1, span//2)
                continue
            rows = [decode(log, address, lo, hi) for log in logs]
            require(len({(r[2], r[3]) for r in rows}) == len(rows), "Doppelte Events")
            hashes = {}
            for r in rows:
                require(hashes.setdefault(r[0], r[1]) == r[1], "Widerspruechliche Blockhashes")
            with db:
                db.executemany("INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?)",
                               [(label, *r) for r in rows])
                db.execute("INSERT INTO windows VALUES(?,?,?,?)", (label,lo,hi,len(rows)))
            lo = hi+1
            if used % 25 == 0 or lo > TARGET:
                progress(f"{label}: bis {hi}, Event-Abfragen {used}/{budget}")
        if used >= budget:
            break
    return used

def main():
    os.umask(0o077)
    path = Path.home() / "work/wallet-tracking/logs/diagnostics/tln-graph-1085-139928931.sqlite3"
    path.parent.mkdir(parents=True, exist_ok=True)
    url = getpass.getpass("NodeReal BSC RPC-URL: ").strip()
    require(url.startswith("https://"), "Vollstaendige HTTPS-RPC-URL erforderlich")
    print("Max. Event-Abfragen (Enter = 100): ", end="", flush=True)
    with open("/dev/tty") as tty:
        budget = int(tty.readline().strip() or "100")
    require(1 <= budget <= 3000, "Budget ausserhalb 1–3000")

    def rpc(method, params):
        req = urllib.request.Request(url, data=json.dumps({
            "jsonrpc":"2.0", "id":1, "method":method, "params":params
        }).encode(), headers={"Content-Type":"application/json"})
        with urllib.request.urlopen(req, timeout=60) as response:
            row = json.load(response)
        require(not row.get("error") and row.get("result") is not None,
                method + ": RPC-Fehler")
        if method == "eth_getLogs":
            time.sleep(0.1)
        return row["result"]

    require(int(rpc("eth_chainId", []), 16) == 56, "Falsche Chain")
    require(int(rpc("eth_blockNumber", []), 16) >= TARGET + 12, "Ziel noch nicht bestaetigt")
    anchor = rpc("eth_getBlockByNumber", [hex(TARGET), False])["hash"]
    require(re.fullmatch(r"0x[0-9a-fA-F]{64}", anchor), "Zielhash ungueltig")
    with open(str(path)+".lock", "a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        db = sqlite3.connect(path)
        try:
            initialize(db, anchor)
            used = scan(db, rpc, budget)
            require(rpc("eth_getBlockByNumber", [hex(TARGET), False])["hash"] == anchor,
                    "Zielhash geaendert: Scan nicht verwenden")
            print("\nEvent-Abfragen in diesem Lauf:", used)
            for label, _, start in SPECS:
                at = cursor(db, label, start)
                n, review = db.execute(
                    "SELECT count(*),coalesce(sum(review),0) FROM events WHERE registry=?",
                    (label,)).fetchone()
                print(label, "| bis", at-1, "| Events", n, "| zu pruefen", review,
                      "|", "FERTIG" if at > TARGET else "FORTSETZBAR")
            print("Lokaler Checkpoint:", path)
            print("Keine DEV-/PROD-DB-Aenderung.")
        finally:
            db.close()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nUnterbrochen. Vollstaendige Checkpoints bleiben erhalten.")
    except Exception as e:
        print("Scan gestoppt:", type(e).__name__)
        if isinstance(e, RuntimeError):
            print(str(e))
        print("Vollstaendige Checkpoints bleiben erhalten. Keine PROD-Aenderung.")
        raise SystemExit(1)
