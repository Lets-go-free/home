// 10.120: Historische MineBot-Erwerbe auf früheren DID-Wallets.
// 10.119: Kontextartikel Referral Rewards prüfen erläutert Herkunft, Sammelauszahlung und Wiederholung.
// 10.118: DAO Team / NFTs und Bots: Hilfeartikel mit allen fünf belegten MineBot-Modellen.
// 10.116: Original Loans – nativer BNB-Transaktionswert separat, kein Nachweis einer Rückzahlung.
// 10.115: Loans-Kontexthilfe nutzt den aktualisierten Original-Loan-Hilfeartikel (Transfer, Sicherheit, Einbehalt).
// 10.103: Historische Claims – Gas- und Servicekosten mit getrenntem Netzwerkgas und Servicebetrag.

// 10.102: Historische Einlösung in vUSD; Transferreduktion ist keine Gebühr, Collateral separat.
// 10.101: Zentrale Claims-Hilfe erläutert Prüfung von TLN-Ausgängen ohne automatische Einlösung.
// 10.100: kombinierbare Claims-Filter in zentraler und kontextbezogener Hilfe.
// 10.99: Historische Claims – DEV-Claim-Typ in zentraler und kontextbezogener Hilfe.
// 10.98: Historische Claims erläutern neutrale Aufschub-Bezeichnung und belegte Kosten ohne Reward-Kurs.
// 10.97: zentrale Claims-Hilfe unterscheidet Discovery und unabhängigen Einzelbeleg.
// 10.96: zentrale Claims-Hilfe erläutert versionierten Reward-Token-Scope und ausstehende MR-Adresse.
// 10.95: grössere unabhängige NodeReal-Seiten, unveränderte Nachweisgrenzen.
// 10.94: Dichte historische RAW-Fenster können auch bei kleinem Blockgewinn verifiziert übernommen werden.
// 10.93: Historische Claims unterscheiden fehlenden historischen Kursweg von offenem Preis/Zeitnachweis.
// 10.92: gemeinsame Claims-Hilfe erklärt getrennte Stake-Reward-Auszahlungen und offene Kosten.
// 10.91: zentrale Claims-Hilfe erläutert Tageswechsel und Fortsetzung ohne Verlust vorhandener Daten.
// 10.90: Historische Claims-Hilfe erläutert verifizierte RAW-Erstimportfenster.
// 10.89: Historische Claims-Hilfe erläutert den eigenen EVM-Wallet-Scope.
// 10.88: Historische Claims verweisen weiterhin auf die zentrale Hilfe, inkl. Cave-Call-Wert und Gas.
// 10.87: Claims-Hilfe verweist auf die sichtbare TLN/VOW-Unternavigation.

// 10.86: Kontext DeFi-Projekte / Meine DeFi-Projekte verwendet die aktualisierte zentrale Hilfe zur bestandsunabhängigen Navigation.

// 10.84: Kontext Apertum-Transaktionen verweist auf den aktualisierten zentralen Hilfeartikel zur historischen Nachbewertung.
// 10.83: Hinweise zur gezielten Diagnose; keine neuen Schreibzugriffe.
// 10.82: Versions-/Build-Hinweis in zentraler Support-Hilfe aktualisiert; Kontextverknüpfungen unverändert.
// 10.81: Support-Hilfe mit Hinweis auf getrennte Frontend-/Edge-Builds; Kontextverknüpfungen unverändert.
// 10.79: Allgemeine Hilfe ergänzt um optionalen Chat-Verbindungsaufbau; bestehende Kontextverknüpfungen unverändert.
// 10.78: Daten aktualisieren und Entdecken & prüfen verweisen auf die aktualisierten allgemeinen Hilfeartikel.
/* Contextual help: reuse the central help descriptions, no network or data refresh. */
(() => {
  const links = {
    'Dashboard':'Dashboard','Persönliches Dashboard':'Dashboard','Vermögen':'Vermögen und Rewards verstehen','Projekte':'Projekte', 'Meine Wallets':'Wallet erfassen', 'Wallet-Bestände':'Wallet-Bestände im Zeitverlauf','Datenstand pro Wallet':'Daten aktualisieren',
    'Entdecken & prüfen':'Unbekannte Token prüfen','Eigene sichere Token':'Eigene sichere Token',
    'Bestandesaufnahme per 31.12':'Bestand per 31.12.','Bestand per 31.12.':'Bestand per 31.12.',
    'Login & Sicherheit':'Anmelden oder Passwort vergessen','Daten & Konto':'Daten oder Konto löschen',
    'DeFi-Projekte':'Projekte','Meine DeFi-Projekte':'Projekte','Support-Chat':'Hilfe bei fehlenden Daten',
    'DAO1 · Apertum':'DAO1 / APTMDAO öffnen','Bot-Claims':'Bot-Claims ansehen','Apertum Transaktionshistorie':'Apertum-Transaktionen prüfen',
    'DAO Team':'Team und Partnerkäufe','NFTs / Bots':'Team und Partnerkäufe','TLN/VOW · Projektansicht':'TLN / VOW öffnen',
    'TLN/VOW · On-Chain Preise & Liquidity Pools':'Kurse und Pools','Member Rewards (VOW.ID)':'VOW.ID – Member Rewards erfassen',
    'Claim erfassen':'VOW.ID – Member Rewards erfassen','Loans':'Loans verstehen','Loans · Summary':'Loans verstehen','Rebounds · Summary':'Loans verstehen','Loan-Details':'Loans verstehen','Rebound-Details':'Loans verstehen','Loan-Details – horizontal und vertikal scrollbar, Kopfzeile fixiert':'Loans verstehen','Rebound-Details – horizontal und vertikal scrollbar, Kopfzeile fixiert':'Loans verstehen','Options-ID':'Loans verstehen','davon durch Extended abgelöst':'Loans verstehen','Principal (ohne abgelöste Positionen)':'Loans verstehen','v$ Mint / Contract-Transfer':'Loans verstehen','v$ separate Vorauszahlung belegt':'Loans verstehen','Options-Belege':'Loans verstehen',
    'Laufende Stakings':'Stakings und Rewards','Abgeschlossene Stakings':'Stakings und Rewards','Staking-Laufzeiten / Ausläufe':'Stakings und Rewards',
    'Staking/Rewards':'Stakings und Rewards','Darlehen & Collateral':'Darlehen & Collateral','Historische Claims':'Historische Claims','TLN-Referral-Eingänge':'Historische Claims','Referral-Prüfung offen':'Historische Claims','Referral-Level':'Historische Claims','Belegte Eingänge':'Historische Claims','TLN/VOW Team-/Referral-Baum':'Team ansehen',
    'VOW / v$ · Käufe & Verkäufe':'VOW/v$ Handel','Was muss ich tun?':'Was muss ich tun?',
    'Gesamtvermögen':'Vermögen und Rewards verstehen'
  };
  const extra = {
    'Vordefinierte Token':'Hier findest du die von WalletTracking zentral hinterlegten Token. Deren Bestände können ohne eigene Token-Erfassung berücksichtigt werden. Die Liste ist keine Kaufempfehlung. Token anhand der exakten Chain und Contract- bzw. Mint-Adresse identifizieren; bei Solana ist Gross-/Kleinschreibung relevant. Ein Token-Name ist kein Sicherheitsnachweis.',
    'Liquidity Pools':'Ein Liquidity Pool stellt Token für den dezentralen Handel bereit. Diese Ansicht zeigt die erfassten Pool-Positionen deiner Wallets, damit du gebundene Liquidität und ihren verfügbaren Wert nachvollziehen kannst.',
    'NFTs':'Hier siehst du die erfassten NFTs deiner Wallet, zum Beispiel digitale Sammlerstücke oder Miner-Bots. Wähle eine Wallet und aktualisiere die Liste bei Bedarf.',
    'Gebühren':'Hier siehst du die erfassten Netzwerkgebühren, die deine Wallet bei ausgehenden Blockchain-Transaktionen bezahlt hat. Wähle eine Wallet und die verfügbaren Chains, um die Kosten nachzuvollziehen.',
    'Freigaben':'Token-Freigaben erlauben einem Smart Contract, bestimmte Token deiner Wallet zu verwenden. Die Übersicht hilft dir, bestehende Berechtigungen zu erkennen. WalletTracking zeigt sie nur an; ein Widerruf erfolgt ausserhalb der Anwendung.',
    'Bots':'Hier findest du die erfassten Miner-Bots deiner Wallets. Die Übersicht hilft dir, Besitz, Bot-ID und verfügbare Kauf- bzw. Lifecycle-Angaben nachzuvollziehen. Fehlende Besitzzeiträume können nach eindeutiger historischer Prüfung durch den DAO-Worker ergänzt werden; unklare Nachweise bleiben offen. Doppelte oder widersprüchliche Besitzzeiträume werden ab 10.74 nicht gespeichert; bei Konflikt erneut aktualisieren.',
    'Trading':'Dieser Bereich ist für die geplante Auswertung von Börsenkonten und Trades vorgesehen. Die Bitget-Integration befindet sich noch in Vorbereitung.',
    'Börsenkonten':'Hier wird die Anbindung von Börsenkonten vorbereitet. Der aktuelle Pilot verwendet eine lokale verschlüsselte Speicherung; beachte die Hinweise zur Testphase.',
    'Handelsvolumen':'Das Handelsvolumen zeigt den erfassten Umfang der Käufe und Verkäufe im ausgewählten Zeitraum. Es entspricht nicht deinem persönlichen Gewinn oder Verlust.',
    'Aktuelle Kurse':'Hier siehst du die verfügbaren aktuellen Preise der angezeigten Token. Die Kursübersicht ist eine Momentaufnahme und keine Garantie für den Preis, zu dem du handeln kannst.',
    'Letzte Partneraktivitäten':'Hier siehst du die erfassten jüngsten Partneraktivitäten, zum Beispiel Partnerkäufe. Die Ansicht hilft dir, Veränderungen im Team nachzuvollziehen; fehlende Daten bedeuten nicht automatisch, dass keine Aktivität stattgefunden hat.',
    'Rewards':'Hier werden erfasste Erträge angezeigt. Prüfe den Zeitraum und die gewählte Wallet-Ansicht; fehlende Bewertungen können die Summe beeinflussen.',
    'Grösste Händler':'Hier werden Wallets nach den erfassten Handelsaktivitäten in der gewählten Auswertung angezeigt. Eine hohe Aktivität sagt nichts über deren Gewinn aus.',
    'Token-Übersicht':'Hier findest du die erfassten Token und die verfügbaren Kursinformationen. Fehlende Kurse bedeuten nicht automatisch, dass ein Token wertlos ist.',
    'Offene Punkte':'Diese Admin-Liste enthält bekannte Fehler, geplante Erweiterungen, offene Abnahmen und erledigte Arbeiten. Zurückgestellte Abnahmen gelten nicht als bestanden.',
    'Dokumentation':'Das technische Admin-Handbuch erklärt Architektur, Datenquellen, Berechnungsregeln, Sicherheit, Betrieb und Installation.',
    'Alchemy · Monatsguthaben':'Bei fehlenden oder veralteten CU-Daten bleibt der Zugriff ohne zusätzliche Budgetbegrenzung möglich, sofern keine andere Sperre aktiv ist. Verbrauch manuell im Alchemy-Dashboard prüfen.',
    'Systemübersicht · Daten & Ladezeitpunkte':'Diese Admin-Ansicht erklärt Zeitpläne und Datenquellen und zeigt gespeicherte Betriebsdaten. Status aktualisieren liest nur die Datenbank. Bei Alchemy sind effektiver Sperrgrund, Provider-Fehler und Wartezeit getrennt sichtbar. Bei manueller Guthabenkontrolle sind die angezeigten CU-Werte nur der letzte gemeldete Stand. Ein erfolgreicher Cron-Takt beweist keine erfolgreiche Datenaktualisierung. Solana-Tagesjob ab 10.76: unabhängiger RPC, Alchemy-Fallback mit Guard; Nachtlaufabnahme offen. Lokale DEV-Installationsprotokolle und PROD-Freigabe sind separate Nachweise; diese Ansicht zeigt keine Installationsabnahme.'
  };
  const normalize = text => text.trim().replace(/^[^\p{L}\p{N}]+/u,'').replace(/\s+/g,' ').trim();
  function description(title, scope='') {
    title=normalize(title);
    if(title==='Referral Rewards') return scope==='tlnvow'?window.WTUserHelp.description('Referral- und Bonus-Rewards'):scope==='dao1'?window.WTUserHelp.description('Referral Rewards prüfen'):'Hier siehst du erfasste Empfehlungsvergütungen getrennt von anderen Rewards. Prüfe den Zeitraum und die ausgewählten Wallets.';
    if(title==='Historische MineBot-Erwerbe auf früheren DID-Wallets') return window.WTUserHelp.description(title);
    if(title==='Bonus-Rewards') return window.WTUserHelp.description('Referral- und Bonus-Rewards');
    return Object.hasOwn(links,title)?window.WTUserHelp.description(links[title]):Object.hasOwn(extra,title)?extra[title]:null;
  }
  window.WTContextHelp=Object.freeze({description});
  function start(){
    if(!document.body||!window.WTUserHelp)return;
    const selector='.section-title,.chain-title,.dashboard-kpi-main-title,.dashboard-action-summary strong,#dashboardPartnerActivities summary strong,h2,h3';
    const tip=document.createElement('div'); tip.className='wt-context-tooltip'; tip.id='wt-context-tooltip'; tip.hidden=true; tip.setAttribute('role','tooltip'); document.body.appendChild(tip);
    let active=null, pinned=false;
    function hide(){if(active){active.removeAttribute('aria-describedby');active.setAttribute('aria-expanded','false');}active=null;pinned=false;tip.hidden=true;}
    function place(){if(!active||!active.isConnected){hide();return;}const r=active.getBoundingClientRect(), margin=8; tip.style.left='0px';tip.style.top='0px';const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(margin,Math.min(r.left,window.innerWidth-w-margin))+'px';tip.style.top=Math.max(margin,Math.min(r.bottom+h+margin<=window.innerHeight?r.bottom+margin:r.top-h-margin,window.innerHeight-h-margin))+'px';}
    function show(button){if(active!==button){hide();active=button;}tip.textContent=button.dataset.helpText;tip.hidden=false;button.setAttribute('aria-describedby',tip.id);button.setAttribute('aria-expanded','true');place();}
    function decorate(heading){
      if(heading.closest('button,a,.wt-help-group,[data-results]')||(heading.closest('summary')&&!heading.matches('.dashboard-action-summary strong,#dashboardPartnerActivities summary strong'))||heading.querySelector(':scope > .wt-context-help'))return;
      const title=normalize(heading.textContent);const text=description(title,heading.closest('#tab-dao1')?'dao1':heading.closest('#tab-tlnvow')?'tlnvow':'');if(!text)return;
      const b=document.createElement('button');b.type='button';b.className='wt-context-help';b.textContent='?';b.dataset.helpText=text;b.setAttribute('aria-label','Hilfe zu '+title);b.setAttribute('aria-expanded','false');
      b.addEventListener('mouseenter',()=>show(b));b.addEventListener('mouseleave',()=>{if(!pinned&&document.activeElement!==b)hide();});
      b.addEventListener('focus',()=>show(b));b.addEventListener('blur',()=>{if(active===b)hide();});
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(active===b&&pinned){hide();}else{show(b);pinned=true;}});heading.appendChild(b);
    }
    function scan(root){if(root.nodeType!==1)return;if(root.matches(selector))decorate(root);root.querySelectorAll(selector).forEach(decorate);}
    scan(document.body);
    const observer=new MutationObserver(records=>{for(const r of records){for(const node of r.addedNodes)scan(node);}if(active&&!active.isConnected)hide();});
    observer.observe(document.body,{childList:true,subtree:true});
    document.addEventListener('click',e=>{if(active&&!active.contains(e.target))hide();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
    window.addEventListener('resize',()=>{if(active)place();});window.addEventListener('scroll',()=>{if(active)hide();},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
