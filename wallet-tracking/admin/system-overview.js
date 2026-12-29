// 10.120: DAO1 (alt) zeigt in DID-Details einen getrennten historischen Bereich für MineBot-Mints auf früheren DID-Wallets. Der aktuelle Bestand, die Zuordnung zu heutigen DIDs, die Lifecycle-Speicherung, Summen und Referral Rewards bleiben unverändert. Öffentliche Apertum-Transferketten für DID und NFT, exakte DID im Model-Mint-Event, Besitzer zum Mint-Block und erfolgreiches Receipt werden verifiziert. Modell beim Mint, Erwerbs-Wallet, Datum, Erwerbs-TX und letzter belegter NFT-Besitzer mit Transfer-TX werden angezeigt. Nur bei eindeutigem Einzelmint und wUSDT-Abfluss der Käufer-Wallet wird der TX-Abfluss separat angezeigt, keine Ableitung aus Provisionen. Kein Eigentumswechsel oder Verkauf wird erfunden. Grenzen: alte MineBot-Collection, frühere Wallets, strikt zwischen DID-Transferblöcken, max. fünf Besitzintervalle, 20 Kandidaten und je 100 Einträge, keine vollständige historische Trading-/Upgrade-/Membership-Prüfung. Bei fehlender oder widersprüchlicher Quelle Warnung und Wiederholung; keine persistente Speicherung. Zwei authentifizierte lesende wallet-private-Actions, keine DB-/Cron-/Berechtigungsänderung.
// 10.119: DAO1 Referral Rewards: Empfänger-DID und auslösende Partner-DID/Alias, Käufer-Wallet, Betrag je Gutschrift und Kauf-TX getrennt. Historische wUSDT-Gutschriften des belegten DAO1-Reward-Contracts über vier Kauf-Contract-Versionen; chronologische, exakte Ganzzahl-Abstimmung vollständiger Auszahlungen. Bei Sammelauszahlungen mehrere Kaufbelege, keine zusätzlichen Erträge. Unbekannte Contracts, unvollständiger Ledger, Teilzahlungen, nicht unterstützte Assets (z.B. wSOL), fehlende oder widersprüchliche Receipts bleiben offen; keine Zuordnung geraten. Keine Änderung der vorhandenen Reward-Buchungen, historischen Bewertungen, SQL, Cron, Berechtigungen oder Kauf-/NFT-Evidenz. Automatisch beim Öffnen/Walletwechsel, begrenzt auf 24 Auszahlungen/40 Edge-Aufrufe je Durchlauf, Wiederholung über Herkunft prüfen / weitere laden. Erfolgreiche öffentliche Belege nur in der laufenden Sitzung, benutzerbezogen; keine persistente Herkunftsspeicherung in 10.119. Routescan-Timeout/Limit bleibt möglich. Zwei Read-only-Actions in wallet-private mit bestehender JWT-Identitätsprüfung.
// 10.118: On-demand MineBot-Namensfallback (wallet-private), fünf belegte Modelle; keine neuen Jobs oder DB-Tabellen.
// 10.116: Original-Receipt-Variante mit 0.001 BNB; einmalige Nachprüfung, Cron unverändert.
// 10.115: Original-FUND-Eröffnungsbelege im bestehenden Receipt-Replay, keine neuen Cron-Jobs.
// 10.114: DAO Bot-Namensauflösung im vorhandenen Browser-Metadatenpfad; Systemstatus und Jobs unverändert.

// 10.113: Loan-/Rebound-Detailtabellen umbrechen lange Werte und fixieren die Kopfzeile beim internen Scrollen; keine Änderung des Systembetriebs.
// 10.103: Gas- und Servicekosten in Historische Claims, getrennte Beschriftung ohne Rechenänderung.

// 10.102: TLN-vUSD-Einlösung, Transferreduktion statt Gebühr, VOW-Collateral separat.
// 10.101: TLN-Ausgänge als Receipt-Kandidaten, keine automatische Reward-Zuordnung.
// 10.100: Claims-Filter und Summen der vollständig ausgewählten Transaktionen lokal.
// 10.99: DEV-Claim-Typ aus dem gespeicherten Nachweis, kein zusätzlicher Netzwerkaufruf.
// 10.98: historische Claims – belegte Kosten ohne Reward-Kurs; no-route-Kostenretry nur bei fehlenden Kostenpunkten oder ungültigem Nachweis.
// 10.89: Claims-Wallet-Scope vereinheitlicht; keine zusätzlichen Netzwerkabfragen.
// 10.84: DAO-Tagesjob-Beschreibung aktualisiert, keine zusätzlichen Netzwerkabfragen.
// 10.83: Risikobasierte Diagnose; Live-Systemstatus und Netzwerkabfragen unverändert.
// 10.82: DEV-Installer-Abschlussrelease; Live-Systemstatus und Netzwerkabfragen unverändert.
// 10.81: Edge-Build ist eine separate HTTP-Diagnose; Systemübersicht führt keine zusätzlichen Netzwerkabfragen aus.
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
  const jobCatalog = {
    'wallet-daily-refresh-5m':['Dashboard','Wallet-Bestände und Tageshistorie','10.77: gemeinsamer Server-Worker für aktuelle Chain-Bestände und Nachtlauf; nur vollständige Chain-Ergebnisse, Wallet-Lease und getrennter Tagesabschluss. 10.77 installiert; SQL und Einzelrefreshs bestätigt, Nachtjob 09.12. 17/17 und 121/121 Chain-Bestände bestätigt; Lokaler SQL-Bestandsschutz und echte Lease-Konkurrenz bestanden; Live-Providerprüfung offen.'],
    'dao-reward-daily-1m':['DAO1 / APTMDAO','DAO-Transaktionen und Bot-Claims','Erfasst neue Transaktionen und Auszahlungsnachweise, ergänzt belegte fehlende Bot-Besitzzeiträume, bewertet Claims historisch und synchronisiert vorhandene Claims. Keine eigenständige Referral-Verbuchung. 09.12. 7/17: leere EVM-Adresse der Solana-Testwallet blockierte ein Konto. 10.78 RC2: Auswahl und Reservierung lokal bestätigt; zwölf alte Deno-Typfehler korrigiert, Deno-Check 0 Fehler, isolierter Worker-Test 8/8 bestanden; 10.78 Nachtlauf 10.12. 16/16 DAO erfolgreich laut Nutzerprotokoll; 10.83 in PROD installiert; 5/5 Cron-Aufrufe nach Wiederaktivierung erfolgreich, fachlicher Tageslauf noch offen. 10.84 ergänzt optionale historische APTM-/wAPTM-Preisverarbeitung nach vollständigem Rohdatenimport; kein zusätzlicher Cron. Preisfehler werden separat gemeldet.'],
    'dao-reward-1063-acceptance-test':['DAO1 / APTMDAO','Befristeter DAO-Abnahmetest','Verarbeitet die Tagesqueue mit demselben Worker wie der produktive Job. Endet durch Zeit-/Tagesgrenze oder fehlende verarbeitbare Wallets.'],
    'dao-reward-test-1m':['DAO1 / APTMDAO','Alter DAO-Testjob','Historischer, auf eine Wallet begrenzter Test. Nicht für Dauerbetrieb vorgesehen.'],
    'tln-team-graph-delta-1m':['TLN / VOW','Team-Graph – inkrementell','10.85-Entwurf: ab 03:30 CH, ab bestätigtem Evidenzanker, begrenzte Fenster und Retry. Deaktiviert; Graph-Abdeckung nicht vollständig.'],
    'tln-vow-partner-vusd-daily-1m':['TLN / VOW','Partner-vUSD – Tagesbestände','10.85-Entwurf: ab 04:10 CH, verifizierter benutzerbezogener Scope, BSC/ETH, begrenzte Multicall-Batches. Deaktiviert.'],
    'tln-vow-claim-daily-1m':['TLN / VOW','Historische Claims – begrenzter Tageslauf','10.98: bei gültigem historischem TLN+-No-Route-Beweis keine erneute Reward-Kurssuche; wenn alle Kostenpunkte bekannt, kein erneuter Kostenlease. 10.85-Entwurf: ab 04:20 CH max. 240 Schritte/Tag, feste BSC-Blockgrenze, Raw/Replay/Facts/Cost im Wechsel, eigene EVM-Wallets mit nichtleerem EVM-Adressfeld (keine Partner oder Solana-only-Wallets), Rückstellfrist bei Fehlern; belegter Initialpräfix nur bei übereinstimmenden zwei Provider-Indizes und vollständigem Boundary-Scan, Widersprüche blockieren Wallet. 10.90: grosser RAW-Fortschritt nur bei vollständigen, übereinstimmenden Alchemy-/NodeReal-Indizes, stabilem Head und atomarem Audit; sonst reguläre Fenster. 10.91 korrigiert den REST-kompatiblen Tageswechsel ohne Deaktivierung des SQL-Schutzes. 10.92: adaptive RAW-Fenster mit unverändertem Überlappungs-/Datenbudget; gezielte erneute Stake-Reward-Beweisprüfung, historische Bruttofakten und offene gemischte Kostenzuordnung. 10.97: Alchemy Reward-Discovery separat, NodeReal-Receipt plus Blocknachweis je Kandidat; keine unabhängige Vollständigkeit durch Discovery. Noch deaktiviert; vollständige Historie nicht nachgewiesen.'],
    'tln-vow-trade-sync-5m':['TLN / VOW','VOW/v$ Handel','Erfasst neue Handelsereignisse auf den unterstützten Chains.'],
    'tln-vow-evidence-stage-5m':['TLN / VOW','Reward-Nachweise vorbereiten','Erfasst und bereitet Rohdaten/Nachweise für die Reward-Prüfung vor; keine vollständige Reward-Verbuchung. 10.79: Alchemy-Guard-Korrektur in DEV getestet; produktive Reaktivierung erst nach separater Abnahme.'],
    'tln-vow-evidence-receipts-5m':['TLN / VOW','Transaktionsbelege prüfen','Prüft vorbereitete Transaktionsbelege; kein vollständiger Reward-Tagesabschluss.'],
    'tln-vow-raw-catchup-1m':['TLN / VOW','Rohdaten-Nachlauf (Pilot)','Rohdaten-Scan für TLN/VOW, mit Pilot- und Schutzbedingungen. Nicht mit einem vollständigen Reward-Import gleichsetzen.'],
    'tln-vow-raw-audit-1m':['TLN / VOW','Rohdaten-Kontrolle','Liest gespeicherte HTTP-Antworten und ergänzt das Audit. Keine eigene Blockchain-Abfrage. Am 08.12. nach Drain deaktiviert; bei Catchup-Wiederanlauf gemeinsam aktivieren, bis automatische Kopplung umgesetzt ist.'],
    'wallettracking-cron-log-cleanup-daily':['System','Cron-Protokollbereinigung','Täglich 06:25 UTC; löscht abgeschlossene erfolgreiche Protokolle älter als 7 Tage und fehlgeschlagene älter als 30 Tage. Fachliche Nachweise bleiben erhalten; 09.12. erster automatischer Lauf erfolgreich: DELETE 605; Cron-Speicher nach VACUUM FULL 26 MiB.'],
    'tln-vow-direct-claims-daily':['TLN / VOW','Direkte Claims','Vorgesehene Verarbeitung nachgewiesener direkter Claims.'],
    'tln-vow-bonus-claims-daily':['TLN / VOW','Bonus-Claims','Vorgesehene Verarbeitung nachgewiesener Bonus-Claims.'],
    'tln-vow-referral-claims-daily':['TLN / VOW','Referral-Claims','Vorgesehene Verarbeitung nachgewiesener Referral-Claims.'],
    'tln-vow-all-rewards-preview-daily':['TLN / VOW','Reward-Prüfvorschau','Nur Vorschau der Reward-Verarbeitung, keine Claim-Verbuchung.'],
    'alchemy-usage-refresh-15m':['System','Alchemy-Verbrauch','Prüft alle 15 Minuten, ob eine Verbrauchsabfrage zulässig ist. Bei Fehlern pausiert der Provider-Abruf mindestens 30, 60 oder 120 Minuten.']
  };
  const clockFormatters=new Map();
  const chParts = (date,zone='Europe/Zurich')=>{if(!clockFormatters.has(zone))clockFormatters.set(zone,new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));return Object.fromEntries(clockFormatters.get(zone).formatToParts(date).map(p=>[p.type,p.value]));};
  function fieldSet(field,max){
    if(field==='*')return Array.from({length:max+1},(_,i)=>i);
    const out=new Set();
    for(const part of String(field).split(',')){
      const m=/^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/.exec(part);
      if(!m)return null;
      const start=m[1]==='*'?0:Number(m[1]),end=m[2]!=null?Number(m[2]):m[1]==='*'||m[3]?max:start,step=Number(m[3]||1);
      if(start<0||end>max||end<start||step<1)return null;
      for(let i=start;i<=end;i+=step)out.add(i);
    }
    return [...out].sort((a,b)=>a-b);
  }
  function parseSchedule(schedule){
    const fields=String(schedule||'').trim().split(/\s+/);
    if(fields.length!==5||fields.slice(2).some(x=>x!=='*'))return null;
    const minutes=fieldSet(fields[0],59),hours=fieldSet(fields[1],23);
    return minutes?.length&&hours?.length?{minutes,hours}:null;
  }
  const fmtTime=(h,m)=>`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  const safeClock=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(x)?x:null;
  const expiry=j=>j.expires_at?Date.parse(j.expires_at.replace(' ','T').replace(/([+-]\d\d)$/,'$1:00')):NaN;
  function localDay(p){return `${p.year}-${p.month}-${p.day}`;}
  function windowAllows(j,p){
    const a=safeClock(j.window_start),b=safeClock(j.window_end),t=`${p.hour}:${p.minute}:00`;
    if(!a||!b)return true;
    return a<b?t>=a&&t<b:t>=a||t<b;
  }
  function jobTiming(j,data){
    const parsed=parseSchedule(j.schedule),zone=data.cronTimezone||'UTC',base=new Date(data.capturedAt);
    const a=safeClock(j.window_start),b=safeClock(j.window_end),end=expiry(j);
    const bounded=!!j.bounded_test, today=Number.isFinite(+base)?localDay(chParts(base)):null;
    const expired=!!((Number.isFinite(end)&&end<=+base)||(j.only_day&&today&&j.only_day<today));
    let schedule='Zeitplan prüfen',next='Nicht berechnet';
    if(parsed){
      const {minutes:m,hours:h}=parsed;
      const gap=m.length>1?60/m.length:60;
      const regular=h.length===24&&Number.isInteger(gap)&&m.every((n,i)=>i===0||n-m[i-1]===gap)&&(60+m[0]-m[m.length-1]===gap);
      if(regular)schedule=gap===1?'Jede Minute':`Alle ${gap} Minuten`;
      else if(h.length===1&&m.length===1){
        // Convert the next configured daily tick to Swiss local time; DST may change it.
        schedule=`Täglich, ${fmtTime(h[0],m[0])} (${zone})`;
        if(Number.isFinite(+base)){try{for(let t=Math.floor(+base/60000)*60000+60000;t<=+base+48*3600000;t+=60000){const p=chParts(new Date(t),zone);if(+p.hour===h[0]&&+p.minute===m[0]){const c=chParts(new Date(t));schedule=`Täglich, ${c.hour}:${c.minute} CH (nächster nomineller Termin; Cron ${fmtTime(h[0],m[0])} ${zone})`;break;}}}catch(_){/* unknown timezone stays explicit */}}
      }else if(h.length===24)schedule=`Stündlich zu Minute ${m.map(v=>String(v).padStart(2,'0')).join(', ')}`;
      else schedule=`Cron-Zeitplan (${zone}): ${j.schedule}`;
      if(a&&b)schedule=`Täglich ${a.slice(0,5)}–${b.slice(0,5)} CH · ${schedule.toLowerCase()}`;
      else if(j.time_condition_possible&&!bounded)schedule+=' · zusätzliches Zeitfenster nicht eindeutig erkannt';
      if(bounded){schedule+=' · befristet';if(j.only_day)schedule+=` am ${j.only_day.split('-').reverse().join('.')}`;if(Number.isFinite(end))schedule+=` · bis ${stamp(new Date(end).toISOString())} CH`;}
      if(j.active&&!expired&&Number.isFinite(+base)&&(!j.time_condition_possible||a&&b||bounded)&&(!bounded||j.only_day||Number.isFinite(end))){
        try{
          // At most two days, including DST. Only a scheduled opportunity, never a guaranteed HTTP execution.
          const start=Math.floor(+base/60000)*60000+60000;
          for(let t=start;t<=start+48*3600000;t+=60000){
            if(Number.isFinite(end)&&t>=end)break;
            const p=chParts(new Date(t),zone),ch=zone==='Europe/Zurich'?p:chParts(new Date(t));
            if(j.only_day&&localDay(ch)!==j.only_day)continue;
            if(h.includes(+p.hour)&&m.includes(+p.minute)&&windowAllows(j,ch)){next=stamp(new Date(t).toISOString());break;}
          }
          
        }catch(_){next='Nicht berechnet';}
      }
    }
    if(!j.active)next='Inaktiv';else if(expired)next='Test abgelaufen';
    return {schedule,next,expired};
  }
  function help(title,text){return `<details class="wt-ops-help"><summary aria-label="Hilfe: ${esc(title)}" title="${esc(text)}">?</summary><p>${esc(text)}</p></details>`;}
  function jobTable(jobs,data){return table(['Job / Bereich','Ausführung','Welche Daten werden aktualisiert?','Status','Letzter SQL-Start CH','Nächster möglicher Takt CH'],jobs.map(j=>{
    const c=jobCatalog[j.jobname]||['System',j.jobname,'Aufgabe nicht dokumentiert; Konfiguration prüfen.'],t=jobTiming(j,data);
    return row(`<td><strong>${esc(c[1])}</strong> ${help(c[1],c[2])}<small>${esc(c[0])} · Job ${esc(j.jobid)} · ${esc(j.jobname)}</small></td>`,td(t.schedule),td(c[2]),td(!j.active?'Inaktiv':t.expired?'Aktiv registriert · abgelaufen':'Aktiv'),`<td>${esc(stamp(j.start_time))}<small>${esc(j.status||'–')} · ${esc(j.run_hint||'–')}</small></td>`,td(t.next));
  }));}
  // Compact task-oriented catalog; distinguishes an open browser from server-side jobs.
  const catalog=[
    ['Dashboard & Wallets',[
      ['Wallet-Konfiguration','Kein Zeitjob','Gespeicherte Wallet-Liste','Wallet speichern/ändern/löschen; Erstaufbau gezielt'],
      ['DeFi-Projektnavigation (10.86)','Kein Zeitjob','Gespeicherte eigene EVM-Wallets oder bisherige Projektbestandsfreigabe','Nur Navigation; kein zusätzlicher Projekt-/Provider-Scan, keine Änderung der Dashboard-Beteiligung'],
      ['Aktuelle Wallet-Bestände','Job 6; zusätzlich fällige Client-Prüfung','Gespeicherte Bestände zuerst','Daten aktualisieren: Bestände und Projekt-/NFT-Daten nach Bedarf; gezielte Chain-Aktualisierung unter Datenstand pro Wallet'],
      ['Vermögenshistorie','Job 6 – täglicher Snapshot','Gespeicherte Tageswerte','Keine neue historische Tagesmessung durch blosses Öffnen'],
      ['Aktuelle Token- und Poolkurse','Alle 15 Min. bei aktivem Client; kein eigener Server-Cron','Gespeicherter gemeinsamer Preisstand','Admin: zentrale Preisaktualisierung (API/RPC)'],
      ['Bestand per 31.12.','Kein Zeitjob','Gespeicherte Stichtagsbestände der Wallet-Ansicht','Stichtagsbestand berechnen; historische Kurse gezielt aktualisieren'],
      ['Gebühren','Kein eigener Zeitjob','Gespeicherte Gebührenübersicht','Neue Gebühren seit letztem Stand abrufen'],
      ['NFTs','Current State bei fälliger Grunddatenprüfung','Gespeicherter Bestand; Historie bei Bedarf; fünf belegte alte MineBot-Modelle über Mint-Nachweis','NFT-Daten gezielt auf der Blockchain prüfen; kein eigener Namens-Cron'],
      ['Freigaben','Kein Zeitjob','Bei gewählter Wallet','Aktuelle Freigaben per API/RPC prüfen']]],
    ['Meine Token',[
      ['Vordefinierte / eigene sichere Token','Kein Zeitjob','Gespeicherte Tokenliste','Token-Einstellungen speichern oder Liste neu laden; keine pauschale Blockchain-Abfrage'],
      ['Entdecken & prüfen','Kein Zeitjob','Gespeicherte Discovery-Ergebnisse','Ausgewählte Wallets/Chains nach unbekannten Token durchsuchen; Sperrfristen beachten']]],
    ['DAO1 / APTMDAO',[
      ['Übersicht / Transaktionen / Bot-Claims','Job 17 (Freigabe separat); Client-Delta bei Fälligkeit; Job 18 nur Test','Gespeicherte Claims und Projektcaches','Projekt aktualisieren; neue Transaktionen, Claims und Nachweise ermitteln; Besitzzeiträume atomar speichern'],
      ['Referral Rewards','Keine eigenständige serverseitige Verbuchung im DAO-Worker','Gespeicherte Referral-Daten','Projekt-/Referral-Daten gezielt aktualisieren'],
      ['Team / Partnerkäufe','Client-Tagesprüfung; serverseitige Kaufprüfung offen','Gespeicherte Team- und Partnerkaufdaten; Besitzerprüfung bei Bedarf','Team aktualisieren / Partnerkäufe aktualisieren'],
      ['Kurse / Pools','Zentrale Kurse bei aktivem Client','Gespeicherter Preis-/Poolstand','Kurse bzw. LP-Daten gezielt abrufen'],
      ['Konfiguration / Miner / NFT-Zuordnung','Kein eigener Zeitjob','Gespeicherte Projektkonfiguration und Nachweise','Konfiguration speichern; gezielte NFT-/Zuordnungsprüfung']]],
    ['TLN / VOW',[
      ['Übersicht / Kurse und Pools','Zentrale Kurse alle 15 Min. bei aktivem Client','Gespeicherte Preis- und Projektdaten','Zentrale Preise bzw. Pooldaten gezielt abrufen'],
      ['VOW/v$ Handel','Handelsjob, sofern aktiviert','Gespeicherte Handelsereignisse','Handelsdaten anzeigen; Synchronisierung gemäss Jobstatus'],
      ['Staking / Rewards / Loans','Kein vollständiger freigegebener Reward-Zeitjob nachgewiesen','Gespeicherte Projekt- und Discovery-Daten','Projektbezogene Discovery und Prüfung'],
      ['Darlehen & Collateral','Nach Replay des Tagesworkers, Cron AUS','Eigene Wallets, besicherte Bezüge, ERC20-Verlauf und geprüfte Rückzahlungsbelege','Belegstand neu laden liest den Cache. Geschützter Worker prüft je eine Rückzahlung und historische Preise.'],
      ['TLN/VOW Options-Positionen','Bestehender historischer Receipt-Replay im Tagesworker, DEV Cron AUS','Wallet + Original- oder Options-Contract + Positions-ID; exakte kanonische Receipt-Logs; Mint, Contract-Transfer und belegte Vorauszahlung getrennt; Extended-Vorgänger exakt je Wallet/Contract/ID, keine Rückzahlung aus Ablösung; kein zweites Register, keine Claims-/Collateral-Doppelzählung','Belegstand neu laden liest nur gespeicherte eigene Options-Belege; unvollständige Historie bleibt offen.'],
      ['TLN-Referral-Eingänge','Nach der Tagesphase facts, Cron in DEV aus','Reward-Tabs lesen bestätigte Claims unabhängig vom Positions-Snapshot. Gemeinsame Prüfung von Referral-Menge und Pfad. Bestätigte Beträge und Level aus dem Referral-Ledger.','Claims neu laden liest den Cache. Der geschützte Worker prüft einen Pfad pro Aufruf.'],
      ['Historische Claims (10.85; sichtbarer Tab ab 10.87)','Tagesworker vorbereitet (04:20 CH, 240 begrenzte Schritte); Cron noch nicht freigegeben','Kanonische Wallet-Claim-Nachweise, historische Blockkurse und separate TX-Kosten aus DB; 10.103: Gas- und Servicekosten getrennt beschriftet, Berechnung unverändert; DEV 10.102 mit 69 zusätzlichen bestätigten Einlösungen, 53 vUSD-Fälle im Browser bestätigt; 10.102: exakte vUSD-/TLN+-Einlösung aus unabhängig verifizierten Receipts, VOW-Collateral getrennt; 10.101: TLN-Ausgänge werden wie TLNx-Ausgänge unabhängig als Receipt-Kandidaten geprüft, ohne automatische Einlösung oder Bewertung; 10.100: lokale Filter für Claim-Typ (DEV) und Bewertung bei Einlösung, Summen der passenden vollständigen Transaktionen; 10.99: lokaler DEV-Webserver zeigt gespeicherten technischen Claim-Typ; 10.98: bestätigte Kosten als Teilbetrag auch ohne TLN+-Reward-Kurs; Gas inkl. Servicebetrag; kein Netto ohne Brutto; TLNGOLD-Cave: 0,001 BNB Call-Wert unter Gas; separater TLN+-Stake-Reward brutto, gemischte Kosten offen; 10.93: Faktenprüfung ohne Preisroute bei bestätigtem historischem V2-Pool-Nichtvorhandensein abgeschlossen, USD offen; 10.94: auch kleine vollständig zweifach verifizierte RAW-Fenster bei grossem Rückstand; 10.95: grössere NodeReal-Seiten (1’000); 10.96: eigener versionierter Reward-Token-Scope ab Genesis, zwei Provider, alter ERC20-Cache und vorhandene Claims bleiben erhalten; 10.97: Alchemy-Discovery getrennt vom alten Doppelindex, individueller NodeReal-Transaktions-/Receipt-/Blocknachweis, keine automatische Vollständigkeit; MR-Adresse offen; neue Sender sind Kandidaten, Claim-Belege weiterhin zwingend','Claims neu laden: nur authentifizierter Wallet-Read, keine Blockchain-Abfrage'],
      ['Referral / Bonus-Rewards','Separate Reward-Jobs gemäss Jobstatus; keine vollständige Abdeckung ableiten','Gespeicherte Reward-Daten','Projektbezogene Discovery und Prüfung'],
      ['Team','Kein eigener Server-Zeitjob','Gespeicherter Team-Graph und Versionsprüfung','Team aktualisieren: neue Kanten und Lebenszyklusdaten prüfen'],
      ['VOW.ID Member Rewards','Kein Zeitjob','Gespeicherte Member Rewards je Wallet','Claims und Kurswerte manuell erfassen, bearbeiten oder löschen']]],
    ['Support & Admin',[
      ['Chat / Hilfe / Daten & Konto','Chat: Realtime bei aktiver Sitzung; kein Zeitjob für Hilfe/Konto','Nachrichten / Hilfedateien / Kontodaten','Nachrichten laden; Kontoaktionen ausdrücklich bestätigen'],
      ['Stammdaten und technische Metadaten','Kein allgemeiner Zeitjob','Gespeicherte Konfiguration','Gezielt speichern oder Metadaten in begrenzten Batches ermitteln'],
      ['Alchemy / Systemübersicht','Alchemy-Verbrauchsjob; Statusanzeige selbst ohne Polling','Gespeicherte Statuswerte','Status aktualisieren: nur Datenbank lesen'],
      ['Dokumentation / Offene Punkte / Exporte / Audit','Kein Zeitjob','Release-Dateien bzw. aktuelle Sitzung','Anzeigen, exportieren oder gezielte Admin-Aktion']]]
  ];
  function dataCatalog(){return catalog.map(([group,items])=>`<details class="wt-ops-catalog"${group==='Dashboard & Wallets'?' open':''}><summary>${esc(group)} · ${items.length} Bereiche</summary>${table(['Datenbereich','Automatisch','Beim Öffnen','Manuell aktualisieren'],items.map(x=>row(...x.map(v=>td(v)))))}</details>`).join('');}
  function render(data) {
    const d=data.dao||{}, w=data.daily||{}, a=data.alchemy||{};
    const usageStale=!a.usageThrough || !a.periodEnd || Date.parse(a.usageThrough)<Date.parse(data.capturedAt)-3600000 || Date.parse(a.periodEnd)<=Date.parse(data.capturedAt);
    const gateLabels={'operator-hold':'Manuell gesperrt','quota-hold':'Verbrauchslimit erreicht','cooldown':'Temporär gesperrt','usage-stale':'Automatisch gesperrt: Verbrauchsstand veraltet','available':'Verfügbar'};
    const historical=data.day!==data.today;
    const info=`<p class="note">Datenbankstand ${esc(stamp(data.capturedAt))} CH. ${historical?'Historischer Queue-Tag; offene Claims, Cronjobs, Cache und Alchemy zeigen den aktuellen Stand.':'Offene Claims zeigen den aktuellen Datenbankstand.'} Keine Blockchain-Abfrage. Diese Ansicht ist kein Nachweis einer Release-Installation oder PROD-Freigabe.</p>`;
    const jobs=data.jobs||[], active=jobs.filter(j=>j.active&&!jobTiming(j,data).expired), other=jobs.filter(j=>!active.includes(j));
    const scheduleSection=section('1 · Automatische Datenaktualisierungen','Server-Jobs: Zeitpläne aus der Datenbank, Aufgaben aus der dokumentierten Job-Konfiguration. Nächster Takt ist nur eine geplante Gelegenheit, kein garantierter HTTP-Aufruf. Alle angezeigten Termine sind CH-Zeit; tägliche Cron-Uhrzeiten zusätzlich mit ihrer Quellzeitzone.',jobTable(active,data)+`<details><summary>Inaktive / abgelaufene Jobs (${other.length})</summary>${jobTable(other,data)}</details><p class="note">Auch bei aktivem Job können Queue-, Lease-, Provider- oder Zeitbedingungen weitere Aufrufe verhindern. Ein erfolgreicher SQL-Lauf ist kein Nachweis der HTTP-Verarbeitung.</p><h4>Automatik im geöffneten Browser</h4><p>Aktuelle Kurse: alle 15 Minuten bei aktivem Client; fällige Bestands-/Projekt-Delta-Prüfung und Partnerkaufprüfung bei aktivem Client. Kein Ersatz für einen Server-Cronjob.</p>`);
    const dataSection=section('2 · Datenaktualisierung je Applikationsbereich','Was wird neu ermittelt und was nur angezeigt? Gespeicherte Daten neu laden ist keine Blockchain-Aktualisierung. Bei automatischen Jobs gilt der oben angezeigte Aktivierungsstatus.',dataCatalog());
    return info+scheduleSection+dataSection+`<h3 class="wt-ops-heading">3 · Betriebsstatus und technische Kontrolle</h3>`+section('DAO1 / APTMDAO – Tagesverarbeitung','Zeigt vorbereitete und abgeschlossene Wallets sowie offene Claim-Prüffälle. Ein offener Fall ist nicht automatisch eine bestätigte Auszahlung.',
      `<div class="wt-ops-metrics">${metric('Abgeschlossen',`${number(d.completed)} / ${number(d.total)}`)}${metric('Offene Claims',number(d.unresolved))}${metric('Schritte',number(d.steps))}${metric('Registrierte Fehler',number(d.failures))}${metric('Aktive Leases',number(d.leases))}${metric('Geeignete EVM-Wallets heute',number(data.eligibleDaoWallets))}</div>${progress(d.completed,d.total)}<p>${states(d.states)}</p><details><summary>Wallet-Details (gekürzte interne ID)</summary>${table(['Wallet-ID','Status',numHead('Schritte'),numHead('Offen'),numHead('Fehler'),'Lease','Letzter Stand CH','Hinweis'],(d.wallets||[]).map(x=>row(td(x.walletRef),td(status(x.state)),td(x.steps,true),td(x.unresolved,true),td(x.failures,true),td(x.leased?'Aktiv':'–'),td(stamp(x.updatedAt)),td(x.issue))))}</details><p class="note">Abschluss bedeutet Queue-Abschluss; keine unabhängige Referral-Verbuchung oder WUSDT-Vollprüfung. NFT-Integritätsregeln ab 10.74 sind datenbankseitig; der Queue-Status ersetzt keine Sicherheitsabnahme.</p>`)+
      section('Allgemeiner Wallet-Tageslauf','Bestandsaktualisierung und Tagesabschluss sind getrennte Schritte. Fehlende Queue-Einträge sind kein erfolgreicher Lauf. Ein einzelner fehlgeschlagener Wallet-Abruf kann den Benutzer-Tagesabschluss verhindern; bestätigte aktuelle Chain-Bestände bleiben unabhängig erhalten. Fehlende Werte sind keine Nullbestände. Manuelle Updates verändern den Tagesabschluss nicht. Wallet-Lease gilt für beide Pfade.',`<div class="wt-ops-metrics">${metric('Abgeschlossen',`${number(w.completed)} / ${number(w.total)}`)}${metric('Wallets mit Fehler',number(w.errors))}${metric('Abgeschlossene Benutzer',number(w.completedUsers))}${metric('Abschlussfehler',number(w.finalizeErrors))}${metric('Aktive Leases',number(w.leases))}</div>${progress(w.completed,w.total)}<p>${states(w.states)}</p><p class="note">Letzte Aktualisierung CH: ${esc(stamp(w.lastUpdate))} · Letzter Snapshot CH: ${esc(stamp(w.lastSnapshot))}</p>`)+
      section('Alchemy – gespeicherter Verbrauch','Keine Provider-Abfrage; Werte stammen aus dem gespeicherten Guard-Status. Veraltete Werte sind kein aktueller Guthabennachweis; bei manueller Kontrolle den Provider-Verbrauch separat prüfen.',`<div class="wt-ops-metrics">${metric(usageStale?'Zuletzt gemeldet: Verbrauch (CU)':'Verbraucht (CU)',number(a.cuUsed))}${metric(usageStale?'Zuletzt gemeldet: Rest (CU)':'Verbleibend (CU)',number(a.cuRemaining))}${metric('Limit (CU)',number(a.cuLimit))}${metric('Manuelle Sperre',a.manualHold==null?'–':a.manualHold?'Aktiv':'Aus')}${metric('Quota-Sperre',a.quotaHold==null?'–':a.quotaHold?'Aktiv':'Aus')}</div><p>${usageStale?'Verbrauchsstand fehlt oder ist veraltet.':'Verbrauchsstand innerhalb des letzten Stundenfensters.'} Stand CH: ${esc(stamp(a.usageThrough))} · Sperre bis CH: ${esc(stamp(a.blockedUntil))}</p><p><strong>Effektiver Schutzstatus: ${esc(a.gate?.allowed===true?(a.gate?.manualMonitoring?'Verfügbar – manuelle Guthabenkontrolle':'Verfügbar'):gateLabels[a.gate?.reason]||'Nicht ermittelt')}</strong></p><p>Fehlgeschlagene Verbrauchsabfragen seit letztem Erfolg: ${esc(number(a.usageFailures))} · Letzter Fehler: ${esc(a.usageLastError||'–')}${a.usageProviderStatus?' (HTTP '+esc(a.usageProviderStatus)+')':''} · Letzter Versuch CH: ${esc(stamp(a.usageLastAttemptAt))}</p><p>Nächster zulässiger Versuch: ${a.usageInFlight?'Abfrage läuft':a.usageRetryAt&&Date.parse(a.usageRetryAt)>Date.parse(data.capturedAt)?esc(stamp(a.usageRetryAt))+' CH (nächster Cron-Takt danach)':'Keine aktive Fehlerwartezeit; normaler Cron-Takt / manuell'}.</p>`)+
      section('Datenaktualität – Team-Caches','Letzte gespeicherte Cache-Versionen ausgewählter gemeinsamer Teamdaten; keine Aussage zur Vollständigkeit oder zu Wallet-spezifischen Daten.',table(['Projekt','Cache','Aktualisiert CH'],(data.cache||[]).map(c=>row(td(c.namespace),td(c.cache_key),td(stamp(c.updated_at))))));
  }
  let token=0;
  async function load({host, rpc, allowed, day}) {
    if(!host || !allowed())return;
    const request=++token;
    host.setAttribute('aria-busy','true');
    host.textContent='Gespeicherten Systemstatus laden …';
    try {
      const {data,error}=await rpc('wallettracking_admin_system_overview_1071',{p_day:day||null});
      if(request!==token||!allowed())return;
      if(error||!data)throw Error('Status nicht verfügbar');
      host.innerHTML=render(data);
    } catch (_) {
      if(request===token&&allowed())host.textContent='Systemstatus nicht verfügbar. SQL-Migration, Admin-Berechtigung oder Verbindung prüfen. Keine Daten als null/erfolgreich interpretiert.';
    } finally {if(request===token){host.removeAttribute('aria-busy');if(!allowed())host.replaceChildren();}}
  }
  global.WTSystemOverview={render,load,jobTiming,parseSchedule,catalog};
})(window);
