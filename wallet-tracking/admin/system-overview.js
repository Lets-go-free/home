/* Admin only: persisted status, no external provider calls. */
(function (global) {
  'use strict';
  const esc = x => String(x ?? '–').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = x => x == null ? '–' : Number(x).toLocaleString('de-CH');
  const stamp = x => x && Number.isFinite(Date.parse(x)) ? new Date(x).toLocaleString('de-CH',{timeZone:'Europe/Zurich',dateStyle:'short',timeStyle:'medium'}) : '–';
  const status = x => ({completed:'Abgeschlossen',staged:'Vorbereitet',partial:'Teilweise vorbereitet',pending:'Ausstehend',running:'In Vorbereitung',reward_running:'Reward läuft',blocked:'Blockiert',failed:'Fehler'}[x] || x || '–');
  const states = x => Object.entries(x || {}).map(([k,v])=>`${esc(status(k))}: ${number(v)}`).join(' · ') || 'Keine Einträge';
  const table = (headers, rows) => `<div class="chain-table-wrap"><table class="chain-admin-table"><thead><tr>${headers.map(h=>`<th${h.numeric?' class="num"':''}>${esc(h.label||h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${headers.length}">Keine Daten vorhanden.</td></tr>`}</tbody></table></div>`;
  const td=(x,n=false)=>`<td${n?' class="num"':''}>${esc(n?number(x):x)}</td>`;
  const row=(...cells)=>`<tr>${cells.join('')}</tr>`;
  const metric=(label,value)=>`<div class="wt-ops-metric"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
  const section=(title,description,body)=>`<section class="custom-token-card wt-ops-section"><h3>${esc(title)}</h3><p class="note">${esc(description)}</p>${body}</section>`;
  const progress=(done,total)=>total>0?`<progress max="${Number(total)}" value="${Math.min(Number(done),Number(total))}" aria-label="Abgeschlossene Wallets"></progress>`:'';
  const numHead=label=>({label,numeric:true});
  function render(data) {
    const d=data.dao||{}, w=data.daily||{}, a=data.alchemy||{};
    const usageStale=!a.usageThrough || !a.periodEnd || Date.parse(a.usageThrough)<Date.parse(data.capturedAt)-3600000 || Date.parse(a.periodEnd)<=Date.parse(data.capturedAt);
    const historical=data.day!==data.today;
    const info=`<p class="note">Datenbankstand ${esc(stamp(data.capturedAt))} CH. ${historical?'Historischer Queue-Tag; offene Claims, Cronjobs, Cache und Alchemy zeigen den aktuellen Stand.':'Offene Claims zeigen den aktuellen Datenbankstand.'} Keine Blockchain-Abfrage.</p>`;
    return info+section('DAO1 / APTMDAO – Tagesverarbeitung','Zeigt vorbereitete und abgeschlossene Wallets sowie offene Claim-Prüffälle. Ein offener Fall ist nicht automatisch eine bestätigte Auszahlung.',
      `<div class="wt-ops-metrics">${metric('Abgeschlossen',`${number(d.completed)} / ${number(d.total)}`)}${metric('Offene Claims',number(d.unresolved))}${metric('Schritte',number(d.steps))}${metric('Registrierte Fehler',number(d.failures))}${metric('Aktive Leases',number(d.leases))}${metric('Geeignete EVM-Wallets heute',number(data.eligibleDaoWallets))}</div>${progress(d.completed,d.total)}<p>${states(d.states)}</p><details><summary>Wallet-Details (gekürzte interne ID)</summary>${table(['Wallet-ID','Status',numHead('Schritte'),numHead('Offen'),numHead('Fehler'),'Lease','Letzter Stand CH','Hinweis'],(d.wallets||[]).map(x=>row(td(x.walletRef),td(status(x.state)),td(x.steps,true),td(x.unresolved,true),td(x.failures,true),td(x.leased?'Aktiv':'–'),td(stamp(x.updatedAt)),td(x.issue))))}</details><p class="note">Abschluss bedeutet Queue-Abschluss; keine unabhängige Referral-Verbuchung oder WUSDT-Vollprüfung.</p>`)+
      section('Allgemeiner Wallet-Tageslauf','Bestandsaktualisierung und Tagesabschluss sind getrennte Schritte. Fehlende Queue-Einträge sind kein erfolgreicher Lauf.',`<div class="wt-ops-metrics">${metric('Abgeschlossen',`${number(w.completed)} / ${number(w.total)}`)}${metric('Wallets mit Fehler',number(w.errors))}${metric('Abgeschlossene Benutzer',number(w.completedUsers))}${metric('Abschlussfehler',number(w.finalizeErrors))}${metric('Aktive Leases',number(w.leases))}</div>${progress(w.completed,w.total)}<p>${states(w.states)}</p><p class="note">Letzte Aktualisierung CH: ${esc(stamp(w.lastUpdate))} · Letzter Snapshot CH: ${esc(stamp(w.lastSnapshot))}</p>`)+
      section('Cronjobs','Registrierte WalletTracking-Jobs, aktuelle Aktivierung und letzter SQL-Lauf. Ein erfolgreicher SQL-Lauf ist kein Nachweis der HTTP- oder Edge-Verarbeitung.',table([numHead('ID'),'Job','Aktiv','Zeitplan','Letzter Start CH','SQL-Status','Hinweis'],(data.jobs||[]).map(j=>row(td(j.jobid,true),td(j.jobname),td(j.active?'Ja':'Nein'),td(j.schedule),td(stamp(j.start_time)),td(j.status),td(j.run_hint)))))+
      section('Alchemy – gespeicherter Verbrauch','Keine Provider-Abfrage; Werte stammen aus dem gespeicherten Guard-Status. Veraltete Werte sind keine Freigabe.',`<div class="wt-ops-metrics">${metric('Verbraucht (CU)',number(a.cuUsed))}${metric('Verbleibend (CU)',number(a.cuRemaining))}${metric('Limit (CU)',number(a.cuLimit))}${metric('Manuelle Sperre',a.manualHold==null?'–':a.manualHold?'Aktiv':'Aus')}${metric('Quota-Sperre',a.quotaHold==null?'–':a.quotaHold?'Aktiv':'Aus')}</div><p>${usageStale?'Verbrauchsstand fehlt oder ist veraltet.':'Verbrauchsstand innerhalb des letzten Stundenfensters.'} Stand CH: ${esc(stamp(a.usageThrough))} · Sperre bis CH: ${esc(stamp(a.blockedUntil))}</p>`)+
      section('Datenaktualität – Team-Caches','Letzte gespeicherte Cache-Versionen ausgewählter gemeinsamer Teamdaten; keine Aussage zur Vollständigkeit oder zu Wallet-spezifischen Daten.',table(['Projekt','Cache','Aktualisiert CH'],(data.cache||[]).map(c=>row(td(c.namespace),td(c.cache_key),td(stamp(c.updated_at))))));
  }
  let token=0;
  async function load({host, rpc, allowed, day}) {
    if(!host || !allowed())return;
    const request=++token;
    host.setAttribute('aria-busy','true');
    host.textContent='Gespeicherten Systemstatus laden …';
    try {
      const {data,error}=await rpc('wallettracking_admin_system_overview_1070',{p_day:day||null});
      if(request!==token||!allowed())return;
      if(error||!data)throw Error('Status nicht verfügbar');
      host.innerHTML=render(data);
    } catch (_) {
      if(request===token&&allowed())host.textContent='Systemstatus nicht verfügbar. SQL-Migration, Admin-Berechtigung oder Verbindung prüfen. Keine Daten als null/erfolgreich interpretiert.';
    } finally {if(request===token){host.removeAttribute('aria-busy');if(!allowed())host.replaceChildren();}}
  }
  global.WTSystemOverview={render,load};
})(window);
