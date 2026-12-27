"""Read-only public BSC reference receipt diagnostics, no DB/Alchemy."""
import json
import urllib.request

RPCS = [
    "https://bsc-rpc.publicnode.com",
    "https://bsc-dataseed.binance.org/",
]

TARGETS = [
    ("LPT Referenzclaim",
     "0x8b006efb61b17c2de81615010e18a5b23345f30eb7ec90e76fe8afc6b300d98c"),
    ("PC-LP Legacy-2 Referenzclaim",
     "0xce5aa91fd02c74b47d1314a72e18b77c17d74eeb7dd24f7ea29933a6d5cda9bd"),
    ("LPT Eingang ohne TX-Cache",
     "0x02943564bf69046da0dbf583497af5417dbcb165961e68e11ae3f9b7a534c5fa"),
    ("Cake-LP Eingang ohne TX-Cache",
     "0x140bc4eb448ee059dd8eadd6fc102cc7c14576239574d424c01e826b4cb94e78"),
    ("LPT Unstake",
     "0xfab16a0fe31285d2ab848a57cf1bb1174ef3dac9de308f0346d5802d3142a5fe"),
    ("Cake-LP Legacy-2 Unstake",
     "0x297a6d22253936ce0a1e54f291e339ff7e3892a76e79a38ef9b9a7fa5a3e1c57"),
]


def rpc(method, tx_hash):
    last = None
    for url in RPCS:
        try:
            data = json.dumps({
                "jsonrpc": "2.0", "id": 1,
                "method": method, "params": [tx_hash],
            }).encode()
            req = urllib.request.Request(
                url, data=data,
                headers={"Content-Type": "application/json",
                         "User-Agent": "WalletTracking/10.85"}
            )
            with urllib.request.urlopen(req, timeout=20) as response:
                body = json.load(response)
            if body.get("error") or not isinstance(body.get("result"), dict):
                raise ValueError("RPC-Daten fehlen")
            return body["result"]
        except Exception as exc:
            last = type(exc).__name__
    raise RuntimeError(last or "RPC nicht erreichbar")


def main():
    for label, h in TARGETS:
        print("\n" + "=" * 70, label, flush=True)
        try:
            tx = rpc("eth_getTransactionByHash", h)
            receipt = rpc("eth_getTransactionReceipt", h)
            if (
                tx.get("hash", "").lower() != h
                or receipt.get("transactionHash", "").lower() != h
                or tx.get("blockNumber") != receipt.get("blockNumber")
                or not tx.get("blockHash")
                or tx.get("blockHash") != receipt.get("blockHash")
                or not isinstance(receipt.get("logs"), list)
            ):
                raise ValueError("TX-/Receipt-Zuordnung stimmt nicht")
            print(json.dumps({
                "label": label,
                "tx": {k: tx.get(k) for k in (
                    "hash", "from", "to", "input", "value",
                    "blockNumber", "blockHash"
                )},
                "receipt": {k: receipt.get(k) for k in (
                    "transactionHash", "status", "blockNumber",
                    "blockHash", "gasUsed", "effectiveGasPrice", "logs"
                )},
            }, ensure_ascii=False), flush=True)
        except Exception as exc:
            print("FEHLER:", h, str(exc), flush=True)


if __name__ == "__main__":
    main()
