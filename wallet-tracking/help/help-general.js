// Zentrale Benutzerhilfe: allgemeine und projektspezifische Ansichten nutzen dieselben Artikel.
(() => {
const articles = [
  {
    "group": "Erste Schritte",
    "title": "Wallet erfassen",
    "answer": "Erfasse deine öffentlichen Wallet-Adressen, damit WalletTracking deine Bestände anzeigen kann.",
    "steps": [
      "Öffne Meine Wallets und klicke auf + Wallet hinzufügen.",
      "Gib der Wallet einen Namen und trage die passenden öffentlichen Adressen ein.",
      "Markiere Eigenes Wallet oder deaktiviere die Option und erfasse den Besitzer.",
      "Klicke auf Speichern. Warte, bis der erste Datenaufbau abgeschlossen ist."
    ],
    "note": "Du brauchst weder Private Key noch Seed-Phrase.",
    "keywords": "start hinzufügen adresse evm bitcoin solana",
    "scope": "general"
  },
  {
    "group": "Erste Schritte",
    "title": "Wallet ändern oder entfernen",
    "answer": "Du kannst die Angaben einer erfassten Wallet jederzeit ändern.",
    "steps": [
      "Öffne Meine Wallets und klappe die gewünschte Wallet auf.",
      "Ändere Name, Besitzer oder Adresse und klicke auf Speichern.",
      "Zum Löschen aus WalletTracking wähle Entfernen und beachte die Bestätigung."
    ],
    "note": "Das Entfernen in WalletTracking löscht keine Coins auf der Blockchain.",
    "keywords": "löschen bearbeiten",
    "scope": "general"
  },
  {
    "group": "Dashboard",
    "title": "Eigene und verwaltete Wallets anzeigen",
    "answer": "Die Wallet-Ansicht bestimmt, welche Bestände du siehst.",
    "steps": [
      "Wähle oben bei Wallet-Ansicht Eigene Wallets, Wallets aller Personen oder eine erfasste Person.",
      "Kontrolliere den Filter, wenn eine Wallet oder ein Betrag fehlt."
    ],
    "note": "Verwaltete fremde Wallets gehören nicht zu deinem eigenen Vermögen.",
    "keywords": "filter alle personen fremd",
    "scope": "general"
  },
  {
    "group": "Dashboard",
    "title": "Daten aktualisieren",
    "answer": "Du siehst zunächst den letzten gespeicherten Stand.",
    "steps": [
      "Öffne Dashboard → Übersicht.",
      "Kontrolliere Datenstatus und Preisstand.",
      "Klicke bei Bedarf auf Daten aktualisieren und beachte den Fortschritt."
    ],
    "note": "Bestände werden auch nachts automatisch aktualisiert. Die automatische DAO-Reward-Verarbeitung befindet sich noch in der Abnahme. Bei Fehlern kann der letzte gespeicherte Stand sichtbar bleiben.",
    "keywords": "refresh datum cache veraltet",
    "scope": "general"
  },
  {
    "group": "Dashboard",
    "title": "Vermögen und Rewards verstehen",
    "answer": "Gesamtvermögen umfasst bewertbare freie und gebundene Bestände.",
    "steps": [
      "Frei verfügbar zeigt den nicht als gebunden ausgewiesenen Anteil.",
      "Aktuell gebunden zeigt belegte gebundene Positionen; ein abgelaufenes Staking ist nicht automatisch ausbezahlt.",
      "Rewards sind Erträge; Referral Rewards sind Empfehlungsvergütungen. Prüfe den gewählten Zeitraum und Originaltoken."
    ],
    "note": "Fehlende Kurse oder noch nicht erfasste Positionen können die Summe unvollständig machen.",
    "keywords": "summary saldo usd ertrag",
    "scope": "general"
  },
  {
    "group": "Dashboard",
    "title": "Was muss ich tun?",
    "answer": "Hier findest du Hinweise auf ausstehende Prüfungen.",
    "steps": [
      "Öffne die betreffende Aufgabe im Dashboard.",
      "Prüfe die angezeigte Wallet und die Angaben.",
      "Bestätige oder ignoriere einen Treffer nur, wenn du ihn nachvollziehen kannst."
    ],
    "note": "Eine neue Wallet kann noch im ersten Datenaufbau sein.",
    "keywords": "aufgaben fehler",
    "scope": "general"
  },
  {
    "group": "Token",
    "title": "Unbekannte Token prüfen",
    "answer": "Unbekannte Token sind nicht automatisch Spam.",
    "steps": [
      "Öffne Meine Token → Entdecken & prüfen.",
      "Wähle Wallets und Chains und prüfe die gefundenen Token.",
      "Markiere bekannte vertrauenswürdige Token als sicher; unerwünschte Token als Spam."
    ],
    "note": "Prüfe die Contract-Adresse, nicht nur den Namen. Eine Sammelaktion betrifft die ausgewählten offenen Treffer.",
    "keywords": "spam discovery sicher",
    "scope": "general"
  },
  {
    "group": "Token",
    "title": "Eigene sichere Token",
    "answer": "Hier verwaltest du deine persönlich als sicher erfassten Token.",
    "steps": [
      "Öffne Meine Token → Eigene sichere Token.",
      "Kontrolliere Chain und Contract-Adresse des Tokens.",
      "Nutze die vorhandenen Bearbeitungsmöglichkeiten, wenn ein Eintrag angepasst werden muss."
    ],
    "note": "Ein sicher markierter Token ist keine Garantie für seinen Wert oder seine Handelbarkeit.",
    "keywords": "token hinzufügen contract",
    "scope": "general"
  },
  {
    "group": "Analyse & Berichte",
    "title": "Wallet-Bestände im Zeitverlauf",
    "answer": "Die historischen Bestände zeigen gespeicherte Bewertungen zu verschiedenen Tagen.",
    "steps": [
      "Öffne Dashboard → Wallet-Bestände.",
      "Kontrolliere die Wallet-Ansicht und den angezeigten Zeitraum.",
      "Beachte Datenlücken und fehlende Bewertungen."
    ],
    "note": "Der aktuelle Preisstand ist nicht der historische Preis eines früheren Tages.",
    "keywords": "historie chart",
    "scope": "general"
  },
  {
    "group": "Analyse & Berichte",
    "title": "Bestand per 31.12.",
    "answer": "Erstelle eine Stichtagsübersicht für deine Unterlagen.",
    "steps": [
      "Öffne Dashboard → Bestand per 31.12.",
      "Wähle Stichtag, Zeitzone, Wallet und Preisgrundlage USD oder CHF (ESTV).",
      "Prüfe fehlende Mengen und Preise vor der Verwendung der Auswertung."
    ],
    "note": "Eine fehlende Bewertung ist nicht automatisch null.",
    "keywords": "steuer tax export",
    "scope": "general"
  },
  {
    "group": "Analyse & Berichte",
    "title": "NFTs, Gebühren und Freigaben",
    "answer": "Unter Analyse / Berichte findest du die Detailansichten.",
    "steps": [
      "Wähle NFTs, Liquidity Pools, Gebühren (sofern verfügbar) oder Freigaben.",
      "Wähle die gewünschte Wallet.",
      "Nutze bei Bedarf die angebotene Aktualisierung, zum Beispiel NFTs aktualisieren."
    ],
    "note": "Freigaben werden angezeigt, aber nicht in WalletTracking widerrufen.",
    "keywords": "approval gas lp",
    "scope": "general"
  },
  {
    "group": "Konto & Support",
    "title": "Anmelden oder Passwort vergessen",
    "answer": "Melde dich mit E-Mail und Passwort an; Google ist optional.",
    "steps": [
      "Nutze das Login-Formular.",
      "Falls nötig, wähle Passwort vergessen und folge der E-Mail.",
      "Bestehende Benutzer mit Magic Link können über Daten & Konto ein Passwort setzen."
    ],
    "note": "Gib dein Passwort niemals im Support-Chat weiter.",
    "keywords": "login reset google",
    "scope": "general"
  },
  {
    "group": "Konto & Support",
    "title": "Daten oder Konto löschen",
    "answer": "Daten zurücksetzen und Konto löschen sind verschiedene Aktionen.",
    "steps": [
      "Öffne Support & Info → Daten & Konto.",
      "Wähle die passende Aktion und lies die Warnung.",
      "Bestätige nur, wenn du die Daten wirklich löschen möchtest."
    ],
    "note": "Beim Zurücksetzen bleibt das Login bestehen; die endgültige Kontolöschung entfernt auch das Konto.",
    "keywords": "reset entfernen",
    "scope": "general"
  },
  {
    "group": "Konto & Support",
    "title": "Hilfe bei fehlenden Daten",
    "answer": "Prüfe zuerst, ob die richtige Wallet ausgewählt und der Stand aktuell ist.",
    "steps": [
      "Kontrolliere Wallet-Ansicht, Chain und Zeitraum.",
      "Aktualisiere die Daten bei Bedarf einmal.",
      "Öffne Support & Info → Chat und nenne Funktion, Wallet-Bezeichnung, Fehlermeldung und gegebenenfalls Transaktionshash."
    ],
    "note": "Niemals Seed-Phrase, Private Key oder Passwort weitergeben.",
    "keywords": "support problem fehler",
    "scope": "general"
  },
  {
    "group": "Projekte",
    "title": "DAO1 / APTMDAO öffnen",
    "answer": "Hier findest du Bot-Claims, Referral Rewards, Team und Transaktionen.",
    "steps": [
      "Öffne Dashboard → DeFi-Projekte → DAO1, sofern das Projekt angezeigt wird.",
      "Wähle den gewünschten Untertab oder Hilfe."
    ],
    "note": "Die DAO-Hilfe ist auch hier in der zentralen Hilfe verfügbar.",
    "keywords": "miner aptm",
    "scope": "general"
  },
  {
    "group": "Projekte",
    "title": "TLN / VOW öffnen",
    "answer": "Hier findest du Stakings, Loans, VOW.ID und Rewards.",
    "steps": [
      "Öffne Dashboard → DeFi-Projekte → TLN / VOW.",
      "Wähle den gewünschten Untertab oder Hilfe."
    ],
    "note": "Die TLN/VOW-Hilfe ist auch hier in der zentralen Hilfe verfügbar.",
    "keywords": "tln vow member rewards",
    "scope": "general"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Bot-Claims ansehen",
    "answer": "Bot-Claims sind nachgewiesene Miner-Auszahlungen.",
    "steps": [
      "Öffne DAO1 → Bot-Claims.",
      "Wähle Alle Wallets oder eine einzelne Wallet und bei Bedarf einen Bot.",
      "Prüfe Datum, Originalbetrag, Gebühren und historische Bewertung."
    ],
    "note": "Nicht zugeordnet bedeutet, dass keine eindeutige Bot-ID belegt ist. Ein fehlender Preis in der Prelaunch-Phase wird nicht erfunden.",
    "keywords": "miner reward claim",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Referral Rewards prüfen",
    "answer": "Empfehlungsvergütungen sind getrennt von Bot-Claims.",
    "steps": [
      "Öffne DAO1 → Referral Rewards.",
      "Wähle die gewünschte Wallet oder Alle Wallets.",
      "Kontrolliere Zeitraum und ausgezahltes Asset."
    ],
    "note": "Die eigenständige automatische Referral-Verbuchung des neuen Tagesworkers ist noch nicht freigegeben.",
    "keywords": "partner provision",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Team und Partnerkäufe",
    "answer": "DAO1 und APTMDAO haben getrennte Teamstrukturen.",
    "steps": [
      "Öffne DAO1 → Team und wähle die gewünschte Struktur.",
      "Öffne Partneraktivitäten, um Käufe zu prüfen.",
      "Nutze bei fehlenden Käufen Partnerkäufe aktualisieren."
    ],
    "note": "Die serverseitige automatische Partnerkaufprüfung ist noch offen.",
    "keywords": "baum did bot kauf",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Apertum-Transaktionen prüfen",
    "answer": "Die Transaktionshistorie zeigt erfasste Blockchain-Aktivitäten.",
    "steps": [
      "Öffne DAO1 → Transaktionen.",
      "Wähle Wallet und Zeitraum.",
      "Kontrolliere Status, Betrag und Transaktionslink; nutze die angebotenen Exporte."
    ],
    "note": "Fehlgeschlagene Transaktionen sind keine erfolgreichen Auszahlungen. Kein Auszahlungsnachweis bedeutet, dass keine Auszahlung belegt ist.",
    "keywords": "historie excel pdf prelaunch",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Miner-Nachzahlungen prüfen",
    "answer": "Einige wAPTM-Eingänge benötigen deine Entscheidung.",
    "steps": [
      "Öffne die Aufgabe im Dashboard oder Bot-Claims.",
      "Prüfe Betrag, Datum und Transaktionslink.",
      "Bestätige als Bot-Claim oder ignoriere, wenn es kein Bot-Claim ist."
    ],
    "note": "Bestätigte Nachzahlungen ohne eindeutigen Bot werden unter Nicht zugeordnet angezeigt.",
    "keywords": "waptm aufgabe",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Mining-Bot Upgrade",
    "answer": "Ein Upgrade kann den ursprünglichen Kauf mit einem neuen Bot verbinden.",
    "steps": [
      "Prüfe den neuen Bot im Projekt bzw. im NFT-Bereich.",
      "Vergleiche ursprünglichen Kauf und Upgrade-Transaktion."
    ],
    "note": "Kaufpreis und Besitzhistorie werden nur bei belegter Zuordnung übernommen.",
    "keywords": "nft upgrade",
    "scope": "dao1"
  },
  {
    "group": "TLN / VOW",
    "title": "Kurse und Pools",
    "answer": "Hier findest du Projekt-Token und Liquidity Pools.",
    "steps": [
      "Öffne TLN / VOW → Kurse und Pools.",
      "Wähle die gewünschte Chain und prüfe Token- oder Pool-Kurs."
    ],
    "note": "LP-Kurse beziehen sich auf einen LP-Token. Historische LPT-Bewertungen sind keine aktuellen Marktpreise.",
    "keywords": "preis bsc ethereum",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "Stakings und Rewards",
    "answer": "Hier findest du laufende und abgeschlossene Stakings.",
    "steps": [
      "Öffne Staking/Rewards.",
      "Wähle die Wallet und prüfe Laufzeit, gebundenen Bestand und Rewards.",
      "Vergleiche bei abgeschlossenen Positionen die tatsächliche Auszahlung."
    ],
    "note": "Vertragsende bedeutet nicht automatisch Unstake.",
    "keywords": "lpt pclp stake",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "Loans verstehen",
    "answer": "Die Loan-Ansicht unterscheidet Auszahlung, Zins und Sicherheit.",
    "steps": [
      "Öffne Loans und wähle die Wallet.",
      "Prüfe Brutto-Mint, Nettoauszahlung, Collateral und Status.",
      "Beachte Rückzahlung und Freigabe oder Verlust der Sicherheit."
    ],
    "note": "Eine vollständige Gewinn-/Verlustrechnung ist noch nicht fachlich definiert.",
    "keywords": "kredit collateral rebound",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "VOW.ID – Member Rewards erfassen",
    "answer": "Du kannst erhaltene Member Rewards manuell dokumentieren.",
    "steps": [
      "Öffne VOW.ID und wähle im Formular Claim erfassen die Wallet.",
      "Erfasse MR-Datum, Claim-Zeit, erhaltene v$, eingesetzte VOW und die historischen Kurse.",
      "Ergänze bei Bedarf den Transaktionshash und klicke Claim speichern."
    ],
    "note": "Netto-Reward = USD-Wert der erhaltenen v$ minus USD-Wert der eingesetzten VOW zum Claim-Zeitpunkt. Das Formular löst keinen Claim bei VOW.ID aus.",
    "keywords": "mr cashback claim",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "Referral- und Bonus-Rewards",
    "answer": "Empfehlungsvergütungen und Bonuszahlungen werden getrennt angezeigt.",
    "steps": [
      "Öffne Referral Rewards oder Bonus-Rewards.",
      "Kontrolliere Wallet, Zeitraum und Originaltoken."
    ],
    "note": "Diese Erträge sind nicht mit Staking-Rewards gleichzusetzen.",
    "keywords": "partner bonus",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "Team ansehen",
    "answer": "Der Team-Bereich zeigt die erfassten TLN-Partnerbeziehungen.",
    "steps": [
      "Öffne Team.",
      "Wähle die gewünschte Wallet oder die angebotene Gesamtansicht.",
      "Prüfe Partner und vorhandene Details."
    ],
    "note": "Fehlende Namen werden nicht geraten.",
    "keywords": "tln id smartnode",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "VOW/v$ Handel",
    "answer": "Der Handelstab zeigt Marktdaten, sofern er freigeschaltet ist.",
    "steps": [
      "Öffne VOW/v$ Handel, wenn der Tab sichtbar ist.",
      "Wähle den angebotenen Zeitraum und die Chain."
    ],
    "note": "Der Tab kann deaktiviert sein. WalletTracking führt dort keine Trades für dich aus.",
    "keywords": "trades volumen",
    "scope": "tlnvow"
  }
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(id,scope='all'){
  const el=document.getElementById(id); if(!el)return;
  const rows=articles.filter(a=>scope==='all'||a.scope===scope);
  const groups=[...new Set(rows.map(a=>a.group))];
  el.innerHTML=`<div class="section-title">${scope==='all'?'Hilfe – so geht’s':scope==='dao1'?'Hilfe – DAO1 / APTMDAO':'Hilfe – TLN / VOW'}</div>
  <div class="custom-token-card wt-help-search"><p>Was möchtest du tun? Wähle ein Thema oder suche nach einem Begriff.</p>
  <label for="${id}-search">Hilfe durchsuchen</label><input id="${id}-search" type="search" placeholder="z. B. Wallet, Claim, Passwort" autocomplete="off">
  <div class="wt-help-topics" role="group" aria-label="Themen"><button type="button" class="secondary" data-topic="" aria-pressed="true">Alle Themen</button>${groups.map(g=>`<button type="button" class="secondary" data-topic="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div><p class="note" role="status" data-count></p></div><div data-results></div>`;
  const input=el.querySelector('input'), results=el.querySelector('[data-results]'), count=el.querySelector('[data-count]');
  let topic='';
  function update(){
    const terms=input.value.toLocaleLowerCase('de-CH').trim().split(/\s+/).filter(Boolean);
    const filtered=rows.filter(a=>(!topic||a.group===topic)&&terms.every(t=>Object.values(a).flat().join(' ').toLocaleLowerCase('de-CH').includes(t)));
    count.textContent=`${filtered.length} von ${rows.length} Anleitungen`;
    results.innerHTML=filtered.length?groups.map(g=>{const items=filtered.filter(a=>a.group===g);return items.length?`<section class="wt-help-group"><h3>${esc(g)}</h3>${items.map(a=>`<details class="custom-token-card wt-help-article" ${terms.length?'open':''}><summary>${esc(a.title)}</summary><p>${esc(a.answer)}</p><ol>${a.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="note"><strong>Gut zu wissen:</strong> ${esc(a.note)}</p></details>`).join('')}</section>`:'';}).join(''):'<p>Keine passende Anleitung gefunden. Wähle Alle Themen oder suche mit einem anderen Begriff. Bei Fragen hilft dir Support &amp; Info → Chat.</p>';
  }
  input.addEventListener('input',update);
  el.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>{topic=b.dataset.topic;el.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();}));
  update();
}
window.WTUserHelp=Object.freeze({render});
window.renderGeneralHelp=()=>render('generalHelpContent');
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.renderGeneralHelp,{once:true});else window.renderGeneralHelp();
})();
