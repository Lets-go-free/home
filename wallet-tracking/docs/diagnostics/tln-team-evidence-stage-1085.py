"""Prepare a local SQL file for the checked evidence. Never connects to a DB."""
from pathlib import Path
import hashlib
import json
import sys

SHA = "67b5a44486ce5dfdf38fef51e8e88b1cdb1979c2141e51da2a9cdd4327d7b08e"
FILENAME = "tln-team-evidence-1085-139928931.json"
DELIMITER = "$wt_tln_evidence_1085$"
ROOT = Path.home() / "work" / "wallet-tracking" / "logs" / "diagnostics"


def prepare(raw: bytes) -> str:
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise ValueError("Evidenz-SHA256 stimmt nicht")
    payload = raw.decode("utf-8", errors="strict")
    doc = json.loads(payload)
    if (doc.get("format") != "tln-team-evidence-1085-v1"
            or doc.get("chain") != "bsc"
            or doc.get("anchor_block") != 139928931
            or doc.get("coverage_complete") is not False
            or doc.get("open_upline_addresses") != 55
            or len(doc.get("join_events", [])) != 1892
            or len(doc.get("getter_relationships", [])) != 141
            or DELIMITER in payload):
        raise ValueError("Evidenz-Metadaten stimmen nicht")
    return (
        "-- Staging only; not a release migration. No graph-cache mutations.\n"
        "BEGIN;\nSET LOCAL ROLE service_role;\n"
        "SELECT public.wallettracking_tln_graph_stage_evidence_1085("
        + DELIMITER + payload + DELIMITER + ");\nCOMMIT;\n"
    )


def main() -> int:
    src = ROOT / FILENAME
    out = ROOT / ("tln-team-evidence-stage-1085-139928931.sql")
    sql = prepare(src.read_bytes()).encode("utf-8")
    if out.exists():
        if out.read_bytes() != sql:
            raise ValueError("SQL-Datei existiert bereits mit anderem Inhalt")
    else:
        with out.open("xb") as f:
            f.write(sql)
    print("Evidenz-SHA256: OK")
    print("SQL-Datei:", out)
    print("Nur lokale Vorbereitung. Keine DEV-/PROD-DB-Aenderung.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError) as e:
        print("Vorbereitung gestoppt:", type(e).__name__, file=sys.stderr)
        sys.exit(1)
