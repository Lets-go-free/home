// Shared by the browser claim importer and the staged reward worker.
(function (root) {
  const contract = "0x3ae2dfc3b795267e284cbab7eff9a0cefdab401d";
  const topic = "0xa8325f46ec9623d7ced8f695ff820511a4acef4f5d5c4933bd5d992141a2b905";
  const addressPattern = /^0x[0-9a-f]{40}$/;
  const wordPattern = /^0x[0-9a-f]{64}$/i;
  const lower = value => String(value?.hash || value?.address_hash || value?.address || value || "").toLowerCase();

  function ordinal(value) {
    if (!/^(?:0|[1-9][0-9]*|0x[0-9a-f]+)$/i.test(String(value))) return null;
    const number = Number(value);
    return Number.isSafeInteger(number) && number >= 0 ? number : null;
  }

  function tokenFromCall(tx) {
    const input = String(tx?.raw_input || "").toLowerCase();
    if (lower(tx?.to_address) !== contract || !/^0x19da4078[0-9a-f]{128}$/.test(input)) return null;
    const id = BigInt("0x" + input.slice(10, 74));
    return id > 0n && id <= BigInt(Number.MAX_SAFE_INTEGER) ? id.toString() : null;
  }

  function verifyRewardLogs(logs, tx, wallet, payoutWei) {
    const id = tokenFromCall(tx);
    const hash = lower(tx?.tx_hash);
    const block = ordinal(tx?.block_number);
    if (!id || !/^0x[0-9a-f]{64}$/.test(hash) || !block ||
        !addressPattern.test(wallet) || lower(tx?.from_address) !== wallet ||
        !["ok", "success"].includes(lower(tx?.status)) ||
        !/^[1-9][0-9]*$/.test(String(payoutWei)) ||
        !Array.isArray(logs) || !logs.length || logs.length > 1000) return null;

    const indices = new Set();
    let sum = 0n;
    for (const log of logs) {
      const topics = log?.topics;
      if (lower(log?.address || log?.address_hash) !== contract || lower(topics?.[0]) !== topic) continue;
      const index = ordinal(log.logIndex ?? log.log_index ?? log.index);
      if (index == null || indices.has(index) || log.removed === true ||
          lower(log.transactionHash ?? log.transaction_hash ?? log.tx_hash) !== hash ||
          ordinal(log.blockNumber ?? log.block_number) !== block ||
          topics.length !== 4 || !topics.every(value => wordPattern.test(value)) ||
          !wordPattern.test(log.data) ||
          BigInt(topics[2]).toString() !== id ||
          lower(topics[3]) !== "0x" + "0".repeat(24) + wallet.slice(2)) return null;
      const amount = BigInt(log.data);
      if (amount <= 0n) return null;
      indices.add(index);
      sum += amount;
    }
    return indices.size && sum === BigInt(payoutWei) ? id : null;
  }

  function lastRecipient(transfers, id) {
    if (!transfers.length) return null;
    const ordered = transfers.map(item => ({
      index: ordinal(item.log_index ?? item.logIndex),
      from: lower(item.from ?? item.from_address),
      to: lower(item.to ?? item.to_address),
      type: String(item.token?.type ?? item.token_type ?? "").toUpperCase(),
      id: String(item.total?.token_id ?? item.token_id ?? item.token_ids?.[0] ?? "")
    }));
    if (ordered.some(item => item.type !== "ERC-721" || !/^\d+$/.test(item.id) ||
        BigInt(item.id).toString() !== id || !addressPattern.test(item.to))) return null;
    if (ordered.length === 1) return ordered[0].to;
    if (ordered.some(item => item.index == null || !addressPattern.test(item.from))) return null;
    ordered.sort((a, b) => a.index - b.index);
    for (let i = 1; i < ordered.length; i++) {
      if (ordered[i - 1].index === ordered[i].index || ordered[i - 1].to !== ordered[i].from) return null;
    }
    return ordered.at(-1).to;
  }

  root.WTDaoMinerClaimEvidence = Object.freeze({contract, tokenFromCall, verifyRewardLogs, lastRecipient});
})(globalThis);
