(function (global) {
  'use strict';

  const table = 'tln_vow_member_rewards';
  const dateTime = new Intl.DateTimeFormat('de-CH', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Zurich' });
  const format = (amount, digits = 8) => new Intl.NumberFormat('de-CH', { maximumFractionDigits: digits }).format(amount);
  const netUsd = row => row.vusdusd == null || row.vowusd == null
    ? null
    : Number(row.vusd) * Number(row.vusdusd) - Number(row.vow) * Number(row.vowusd);

  function totals(rows) {
    return rows.reduce((sum, row) => {
      sum.vusd += Number(row.vusd);
      sum.vow += Number(row.vow);
      const net = netUsd(row);
      if (net != null) {
        sum.net += net;
        sum.priced++;
      }
      return sum;
    }, { vusd: 0, vow: 0, net: 0, priced: 0 });
  }

  function mount({ sb, getUserId, loadWallets, esc, short, getFilter }) {
    const panel = document.getElementById('projectPanel-vow-id');
    const form = panel.querySelector('form');
    const status = panel.querySelector('[role=status]');
    const summary = panel.querySelector('#vowIdSummary');
    const detail = panel.querySelector('#vowIdWallets');
    let wallets = new Map();
    let rows = [];
    let busy = false;
    let loaded = false;
    let activeUser = null;
    let editing = null;

    const label = wallet => wallet.label || short(wallet.evm_address);
    const setStatus = (message, error = false) => {
      status.textContent = message;
      status.className = error ? 'err' : 'muted';
    };
    const setBusy = value => {
      busy = value;
      form.querySelector('fieldset').disabled = value || !loaded || !wallets.size;
    };
    const netLabel = (sum, count) => sum.priced
      ? `${format(sum.net, 2)} USD · ${sum.priced} von ${count} bewertet`
      : count ? 'Offen · Kurswerte fehlen' : '–';
    const cell = (value, unit) => value == null ? '–' : `${format(Number(value))} ${unit}`;
    const resetForm = () => {
      editing = null;
      form.reset();
      form.querySelector('[type=submit]').textContent = 'Claim speichern';
    };

    function render() {
      if (!loaded) return;
      const sum = totals(rows);
      summary.innerHTML = `<strong>Gesamttotal · alle Wallets</strong>
        <div>${rows.length} Claims · ${format(sum.vusd)} v$ erhalten · ${format(sum.vow)} VOW eingesetzt</div>
        <div>Netto-Reward · ${netLabel(sum, rows.length)}</div>`;
      const groups = new Map();
      for (const row of rows) {
        if (!groups.has(row.wallet_id)) groups.set(row.wallet_id, []);
        groups.get(row.wallet_id).push(row);
      }
      const filter = getFilter();
      const sections = [...wallets].filter(([, wallet]) => filter === 'all' || wallet.evm_address.toLowerCase() === filter);
      detail.innerHTML = sections.map(([id, wallet]) => {
        const claims = groups.get(id) || [];
        const subtotal = totals(claims);
        const body = claims.map(row => {
          const net = netUsd(row);
          const mr = row.mr_date ? row.mr_date.split('-').reverse().join('.') : '–';
          return `<tr><td>${mr}</td><td>${dateTime.format(new Date(row.claimed_at))}</td>
            <td class="num">${cell(row.vusd, 'v$')}</td><td class="num">${cell(row.vow, 'VOW')}</td>
            <td class="num">${cell(row.vowusd, 'USD')}</td><td class="num">${cell(row.vusdusd, 'USD')}</td>
            <td class="num">${net == null ? 'Offen' : cell(net, 'USD')}</td>
            <td>${row.tx_hash ? `<a href="https://bscscan.com/tx/${encodeURIComponent(row.tx_hash)}" target="_blank" rel="noopener">${esc(short(row.tx_hash))}</a>` : '–'}</td>
            <td><button type="button" class="secondary" data-edit="${esc(row.id)}">Bearbeiten</button>
            <button type="button" class="secondary" data-delete="${esc(row.id)}">Löschen</button></td></tr>`;
        }).join('');
        return `<section class="card"><h3>${esc(label(wallet))}</h3>
          <div class="muted">${esc(wallet.evm_address)}</div>
          <p><strong>Wallet-Total</strong> · ${claims.length} Claims · ${format(subtotal.vusd)} v$ · ${format(subtotal.vow)} VOW · Netto ${netLabel(subtotal, claims.length)}</p>
          ${body ? `<div class="wrap" style="overflow-x:auto"><table class="project-data-table">
            <thead><tr><th>MR-Datum</th><th>Claim-Zeit (CH)</th><th class="num">Erhalten</th>
            <th class="num">VOW-Sicherheit</th><th class="num">VOW-Kurs</th><th class="num">v$-Kurs</th>
            <th class="num">Netto-Reward</th><th>Transaktion</th><th>Aktionen</th></tr></thead>
            <tbody>${body}</tbody></table></div>` : '<p class="muted">Noch keine Claims erfasst.</p>'}</section>`;
      }).join('') || '<p class="muted">Keine Wallets für diese Auswahl verfügbar.</p>';
    }

    async function load() {
      if (busy) return;
      const userId = getUserId();
      if (!userId) {
        setStatus('Bitte einloggen, um Member Rewards zu laden.', true);
        return;
      }
      if (activeUser !== userId) {
        activeUser = userId;
        rows = [];
        wallets.clear();
        loaded = false;
        summary.replaceChildren();
        detail.replaceChildren();
        resetForm();
      }
      setBusy(true);
      setStatus('Member Rewards werden geladen …');
      try {
        const result = await loadWallets();
        if (result.error) throw result.error;
        const nextWallets = new Map(result.data
          .filter(wallet => /^0x[0-9a-f]{40}$/i.test(wallet.evm_address || '') && (wallet.id || wallet.dbId))
          .map(wallet => [String(wallet.id || wallet.dbId), wallet]));
        const nextRows = [];
        let cursor = null;
        for (;;) {
          let query = sb.from(table).select('*').eq('user_id', userId).order('id').limit(200);
          if (cursor) query = query.gt('id', cursor);
          const { data, error } = await query;
          if (error) throw error;
          if (!data.length) break;
          nextRows.push(...data);
          cursor = data[data.length - 1].id;
        }
        wallets = nextWallets;
        rows = nextRows.sort((a, b) => Date.parse(b.claimed_at) - Date.parse(a.claimed_at));
        const select = form.elements.wallet_id;
        const selected = select.value;
        select.replaceChildren(...[...wallets].map(([id, wallet]) => new Option(label(wallet), id)));
        if (wallets.has(selected)) select.value = selected;
        loaded = true;
        render();
        setStatus('');
      } catch (error) {
        setStatus(`Member Rewards konnten nicht geladen werden. ${error.message || error}`, true);
      } finally {
        setBusy(false);
      }
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || !loaded || activeUser !== getUserId()) return;
      const fields = new FormData(form);
      const number = name => fields.get(name) === '' ? null : fields.get(name);
      const claim = {
        user_id: activeUser,
        wallet_id: fields.get('wallet_id'),
        mr_date: fields.get('mr_date') || null,
        claimed_at: new Date(fields.get('claimed_at')).toISOString(),
        vusd: number('vusd'),
        vow: number('vow'),
        vowusd: number('vowusd'),
        vusdusd: number('vusdusd'),
        tx_hash: fields.get('tx_hash').trim().toLowerCase() || null
      };
      setBusy(true);
      try {
        const query = editing
          ? sb.from(table).update(claim).eq('user_id', activeUser).eq('id', editing)
          : sb.from(table).insert(claim);
        const { data, error } = await query.select().single();
        if (error) throw error;
        rows = [...rows.filter(row => row.id !== data.id), data].sort((a, b) => Date.parse(b.claimed_at) - Date.parse(a.claimed_at));
        resetForm();
        render();
        setStatus('Claim gespeichert.');
      } catch (error) {
        setStatus(error.code === '23505' ? 'Diese Transaktion ist für das Wallet bereits erfasst.' : `Claim konnte nicht gespeichert werden. ${error.message || error}`, true);
      } finally {
        setBusy(false);
      }
    });

    form.querySelector('[data-cancel]').addEventListener('click', resetForm);
    detail.addEventListener('click', async event => {
      const button = event.target.closest('button[data-edit],button[data-delete]');
      if (!button || busy || activeUser !== getUserId()) return;
      const row = rows.find(item => item.id === (button.dataset.edit || button.dataset.delete));
      if (!row) return;
      if (button.dataset.edit) {
        editing = row.id;
        for (const field of ['wallet_id', 'mr_date', 'vusd', 'vow', 'vowusd', 'vusdusd', 'tx_hash']) {
          form.elements[field].value = row[field] ?? '';
        }
        const date = new Date(row.claimed_at);
        form.elements.claimed_at.value = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
        form.querySelector('[type=submit]').textContent = 'Änderungen speichern';
        form.elements.wallet_id.focus();
        return;
      }
      if (!global.confirm('Diesen Member-Reward-Claim löschen?')) return;
      setBusy(true);
      try {
        const { error } = await sb.from(table).delete().eq('user_id', activeUser).eq('id', row.id).select('id').single();
        if (error) throw error;
        rows = rows.filter(item => item.id !== row.id);
        if (editing === row.id) resetForm();
        render();
        setStatus('Claim gelöscht.');
      } catch (error) {
        setStatus(`Claim konnte nicht gelöscht werden. ${error.message || error}`, true);
      } finally {
        setBusy(false);
      }
    });
    return { load, render };
  }

  global.TLNVOWMemberRewards = { mount };
})(window);
