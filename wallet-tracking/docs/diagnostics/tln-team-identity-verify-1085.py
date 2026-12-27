"""Verify event identities at the exact completed BSC graph scan anchor (local only)."""
import fcntl
import getpass
import json
import os
import re
import sqlite3
import time
import urllib.request
from pathlib import Path

TARGET=139928931
REGISTRY="0x5c9ed6921a824e44a8db6ca041e03a59a63cb35c"
MULTICALL="0xca11bde05977b3631167028862be2a173976ca11"
ZERO="0x"+"0"*40
LABEL="Zusatzregistry"
COUNT=1892

def require(ok, message):
    if not ok:
        raise RuntimeError(message)

def word(n):
    return int(n).to_bytes(32,"big")

def padded(data):
    return data+b"\0"*((-len(data))%32)

def array_of_tuples(tuples):
    offset=32*len(tuples)
    heads=[]
    for t in tuples:
        heads.append(word(offset))
        offset+=len(t)
    return word(32)+word(len(tuples))+b"".join(heads+tuples)

def encode(queries):
    target=word(int(REGISTRY,16))
    tuples=[]
    for query in queries:
        data=bytes.fromhex(query[2:])
        tuples.append(target+word(1)+word(96)+word(len(data))+padded(data))
    return "0x82ad56cb"+array_of_tuples(tuples).hex()

def decode(raw, count):
    require(isinstance(raw,str) and raw.startswith("0x"), "Multicall-Antwort ungueltig")
    data=bytes.fromhex(raw[2:])
    def read(offset):
        require(0<=offset<=len(data)-32, "Multicall-Offset ungueltig")
        return int.from_bytes(data[offset:offset+32],"big")
    require(read(0)==32 and read(32)==count, "Multicall-Anzahl ungueltig")
    start=64
    end=start+count*32
    rows=[]
    for i in range(count):
        offset=start+read(start+i*32)
        require(offset==end and read(offset) in (0,1) and read(offset+32)==64,
                "Multicall-Tuple ungueltig")
        size=read(offset+64)
        require(size<=4096, "Multicall-Daten zu gross")
        end=offset+96+((size+31)//32)*32
        require(end<=len(data) and not any(data[offset+96+size:end]),
                "Multicall-Daten ungueltig")
        rows.append("0x"+data[offset+96:offset+96+size].hex() if read(offset)==1 else None)
    require(end==len(data), "Unerwartete Multicall-Zusatzdaten")
    return rows

def query_pair(child,node_id):
    return ("0x380940fb"+format(int(child,16),"064x"),
            "0x60410fbb"+format(int(node_id),"064x"))

def uint(raw):
    return str(int(raw,16)) if isinstance(raw,str) and re.fullmatch(r"0x[0-9a-fA-F]{64}",raw) else None

def address(raw):
    return ("0x"+raw[-40:].lower()) if isinstance(raw,str) and re.fullmatch(
        r"0x0{24}[0-9a-fA-F]{40}",raw) else None

def verify(db,rpc,anchor):
    rows=db.execute("SELECT child,node_id FROM events WHERE registry=? ORDER BY child",(LABEL,)).fetchall()
    require(len(rows)==COUNT and len({c for c,_ in rows})==COUNT and
            len({i for _,i in rows})==COUNT, "Unerwartete Graph-Identitaeten")
    db.execute("""CREATE TABLE IF NOT EXISTS identity_proof_1085 (
        child TEXT PRIMARY KEY, event_node_id TEXT NOT NULL,
        forward_id TEXT, reverse_wallet TEXT, status TEXT NOT NULL,
        anchor_hash TEXT NOT NULL, anchor_block INTEGER NOT NULL)""")
    db.commit()
    completed=dict((c,i) for c,i,h,b in db.execute(
        "SELECT child,event_node_id,anchor_hash,anchor_block FROM identity_proof_1085")
        if h==anchor and b==TARGET)
    require(len(completed)==db.execute("SELECT count(*) FROM identity_proof_1085").fetchone()[0]
            and all(dict(rows).get(c)==i for c,i in completed.items()), "Proof-Checkpoint abweichend")
    pending=[r for r in rows if r[0] not in completed]
    tag=hex(TARGET)
    if pending:
        first=query_pair(*pending[0])
        direct=[rpc("eth_call",[{"to":REGISTRY,"data":q},tag]) for q in first]
        via=decode(rpc("eth_call",[{"to":MULTICALL,"data":encode(first)},tag]),2)
        require(direct==via, "Multicall und Direktabfrage stimmen nicht ueberein")
        print("Direktabfrage / Multicall: OK")

    for offset in range(0,len(pending),20):
        group=pending[offset:offset+20]
        queries=[q for c,i in group for q in query_pair(c,i)]
        result=decode(rpc("eth_call",[{"to":MULTICALL,"data":encode(queries)},tag]),len(queries))
        output=[]
        for j,(child,node_id) in enumerate(group):
            forward=uint(result[2*j])
            reverse=address(result[2*j+1])
            status=("unresolved" if forward is None or reverse is None else
                    "verified" if forward==node_id and reverse==child else "mismatch")
            output.append((child,node_id,forward,reverse,status,anchor,TARGET))
        with db:
            db.executemany("INSERT INTO identity_proof_1085 VALUES(?,?,?,?,?,?,?)",output)
        if (offset//20+1)%10==0 or offset+len(group)==len(pending):
            print("Identitaeten geprueft:",len(completed)+offset+len(group),"/",COUNT)
        time.sleep(0.15)

def main():
    os.umask(0o077)
    path=Path.home()/"work/wallet-tracking/logs/diagnostics/tln-graph-1085-139928931.sqlite3"
    require(path.is_file(),"Lokaler Scan-Checkpoint fehlt")
    url=getpass.getpass("NodeReal BSC RPC-URL: ").strip()
    require(url.startswith("https://"),"Vollstaendige HTTPS-RPC-URL erforderlich")
    calls=0
    def rpc(method,params):
        nonlocal calls
        calls+=1
        req=urllib.request.Request(url,data=json.dumps({
            "jsonrpc":"2.0","id":1,"method":method,"params":params
        }).encode(),headers={"Content-Type":"application/json"})
        with urllib.request.urlopen(req,timeout=60) as response:
            row=json.load(response)
        require(not row.get("error") and row.get("result") is not None,
                method+": RPC-Fehler")
        return row["result"]

    require(int(rpc("eth_chainId",[]),16)==56,"Falsche Chain")
    anchor=rpc("eth_getBlockByNumber",[hex(TARGET),False])["hash"]
    with open(str(path)+".lock","a") as lock:
        fcntl.flock(lock,fcntl.LOCK_EX | fcntl.LOCK_NB)
        db=sqlite3.connect(path)
        try:
            require(db.execute("PRAGMA quick_check").fetchone()[0]=="ok","SQLite-Integritaet")
            target,stored_hash,_,specs=json.loads(db.execute(
                "SELECT config FROM meta WHERE id=1").fetchone()[0])
            require( target==TARGET and stored_hash==anchor and specs==[
                [LABEL,REGISTRY,55973694],
                ["Hauptregistry","0x028c911c10c9e346158206991e02d09bd0a8a35b",121153599]
            ],"Graph-Anker / Konfiguration falsch")
            for label,_,start in specs:
                at=start
                total=0
                for lo,hi,n in db.execute("SELECT lo,hi,n FROM windows WHERE registry=? ORDER BY lo",(label,)):
                    require(lo==at and lo<=hi<=TARGET,"Scan-Luecke")
                    actual=db.execute("SELECT count(*) FROM events WHERE registry=? AND block BETWEEN ? AND ?",(label,lo,hi)).fetchone()[0]
                    require(n==actual,"Scan-Event-Anzahl abweichend")
                    at=hi+1; total+=n
                require(at==TARGET+1 and total==db.execute("SELECT count(*) FROM events WHERE registry=?",(label,)).fetchone()[0],"Scan unvollstaendig")
            require(rpc("eth_getCode",[MULTICALL,hex(TARGET)]) not in ("0x","0x0"),"Multicall fehlt")
            print("Scan-Anker und lueckenlose Fenster: OK")
            verify(db,rpc,anchor)
            require(rpc("eth_getBlockByNumber",[hex(TARGET),False])["hash"]==anchor,"Zielhash geaendert")
            print("\n=== IDENTITAETS-PRUEFUNG ===")
            print("Events:",COUNT)
            for status,n in db.execute("SELECT status,count(*) FROM identity_proof_1085 GROUP BY status ORDER BY status"):
                print(status,n)
            print("RPC-Aufrufe:",calls)
            print("Nur lokaler Proof-Checkpoint; keine DEV-/PROD-Aenderung.")
        finally:
            db.close()

if __name__=="__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Unterbrochen, gespeicherte Proof-Batches bleiben erhalten.")
    except Exception as e:
        print("Pruefung gestoppt:",type(e).__name__)
        if isinstance(e,RuntimeError):
            print(str(e))
        print("Gespeicherte Proof-Batches bleiben erhalten. Keine DEV-/PROD-Aenderung.")
        raise SystemExit(1)
