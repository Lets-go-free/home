// Zentrale Benutzerhilfe: allgemeine und projektspezifische Ansichten nutzen dieselben Artikel.
(() => {
const articles = [
{"group": "DAO1 / APTMDAO", "title": "Historische MineBot-Erwerbe auf früheren DID-Wallets", "answer": "Wenn eine alte DAO1-DID auf eine andere Wallet übertragen wurde, bleiben frühere belegte MineBot-Erwerbe in den DID-Details getrennt sichtbar. Die Bots müssen nicht gemeinsam mit der DID übertragen worden sein.", "steps": ["Öffne DAO1 (alt), dann die DID-Details.", "Vergleiche den aktuellen Bestand mit dem separaten historischen Bereich.", "Prüfe Erwerbs-TX, ursprüngliche Wallet, Modell beim Mint und zuletzt belegte Besitzer-Wallet. Bei unvollständiger Historie erneut prüfen."], "note": "Ein wUSDT-Abfluss in der Erwerbs-TX ist keine Referral-Provision. Es werden nur eindeutige alte MineBot-Mints geprüft, nicht sämtliche historischen NFT-Käufe. Aktuelle Bot-Zahlen bleiben unverändert; eine nicht vollständige Prüfung bedeutet nicht Nullbestand.", "keywords": "dao1 did transfer frühere wallet bot kauf historisch", "scope": "dao1"},
  {"group": "Konto & Support", "title": "Support-Chat und Bestände laden", "answer": "Ein synchroner Fehler beim Verbindungsaufbau des optionalen Support-Chats darf das Laden der Wallet-Bestände nicht verhindern.", "steps": ["Bei fehlenden Chat-Echtzeitmeldungen Chat erneut öffnen oder Seite neu laden."], "note": "Im isolierten DEV-Modus ist Chat-Realtime bewusst deaktiviert. Die Bestandsprüfung ist davon getrennt. Bei Support-Anfragen den Versions- und Build-Stand aus der Fusszeile angeben und DEV und PROD unterscheiden. Der technische Edge-Build kann separat über den HTTP-Header x-wallettracking-edge-build geprüft werden, sofern die installierte Edge-Revision diesen Header liefert. Bei einem reinen Dokumentationsupdate kann der Edge-Build älter sein als der Frontend-Build.", "keywords": "support chat websocket realtime dashboard safari", "scope": "general"},
  {"group": "Konto & Support", "title": "Solana – tägliche Bestandsaktualisierung", "answer": "Manuelle Bestandsaktualisierung und der serverseitige Tagesjob verwenden ab 10.77 den unabhängigen Solana-RPC und bei temporären Fehlern einmalig Alchemy, sofern der Alchemy-Guard dies erlaubt.", "steps": ["Bestände im Zeitverlauf prüfen.", "Admin: Systemübersicht auf Fehler oder unvollständige Tagesläufe prüfen."], "note": "Bei einem Fehler bleiben der zuletzt bestätigte Bestand und dessen Zeitstempel erhalten. Historische Stichtagsabfragen sind davon getrennt.", "keywords": "solana spl token 2022 tagesbestand fallback", "scope": "general"},
  {"group": "Konto & Support", "title": "Alchemy – fehlende Verbrauchsdaten", "answer": "Fehlende oder veraltete CU-Verbrauchsdaten allein blockieren ab 10.75 keine Blockchain-Abfragen. Bestehende manuelle Sperren, Quota-Sperren und RPC-Cooldowns gelten weiter.", "steps": ["Admin: Alchemy · Guthaben oder Systemübersicht öffnen.", "Bei manueller Guthabenkontrolle den aktuellen Monatsverbrauch im Alchemy-Dashboard prüfen."], "note": "Angezeigte alte CU-Werte sind kein aktueller Guthabennachweis. Die Tagesbudgetbegrenzung ab 80 % ist noch nicht umgesetzt.", "keywords": "alchemy cu provider manuelle guthabenkontrolle", "scope": "general"},
  {
    "group": "Erste Schritte",
    "title": "Wallet erfassen",
    "answer": "WalletTracking liest öffentliche Blockchain-Daten zu deinen Wallet-Adressen und zeigt Bestände und projektbezogene Erträge an. Du kannst eigene und fremde Wallets zur Beobachtung erfassen, ohne Zugriff auf deren Guthaben zu benötigen.",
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
    "answer": "Wenn sich eine Bezeichnung, ein Besitzer oder eine Adresse ändert, kannst du die erfassten Angaben anpassen. Entferne eine Wallet, wenn du ihre Bestände und Aktivitäten nicht mehr in WalletTracking verfolgen möchtest.",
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
    "answer": "Die Wallet-Ansicht hilft dir, dein eigenes Vermögen von den Wallets anderer Personen zu trennen. So kannst du zum Beispiel die Bestände einer bestimmten Person untersuchen, ohne sie mit deinen eigenen zu vermischen.",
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
    "answer": "WalletTracking zeigt zuerst die zuletzt gespeicherten Bestände und Preise an. Mit Daten aktualisieren kannst du einen neuen Abruf anstossen, wenn du beispielsweise nach einem Transfer den neuen Bestand sehen möchtest.",
    "steps": [
      "Öffne Dashboard → Übersicht.",
      "Kontrolliere Datenstatus und Preisstand.",
      "Klicke bei Bedarf auf Daten aktualisieren oder nutze bei Wallet-Bestände direkt neben der gewünschten Blockchain Aktualisieren (alternativ Datenstand pro Wallet). Beachte den Fortschritt. Bei bekannten Apertum-Kursfehlern bevorzugt die Einzelaktualisierung verwenden."
    ],
    "note": "Bestände werden nachts automatisch aktualisiert. Ab 10.78 prüft ein sichtbarer Browser-Tab alle fünf Minuten und bei Rückkehr auf neuere gespeicherte Bestände; diese Prüfung löst selbst keine Blockchain-Abfrage aus. 01:00–04:00 CH sind manuelle Bestandsabrufe gesperrt. Je Wallet kann nur eine Aktualisierung laufen. Bei Fehlern bleiben der letzte bestätigte Betrag und Erfolgszeitpunkt erhalten; fehlende Bestände werden nicht als Null angezeigt. Wiederholtes Aktualisieren hebt eine Sperre nicht auf.",
    "keywords": "refresh datum cache veraltet",
    "scope": "general"
  },
  {
    "group": "Dashboard",
    "title": "Vermögen und Rewards verstehen",
    "answer": "Die Übersicht unterscheidet freie Bestände, gebundene Anlagen und Erträge. So erkennst du, welcher Teil deines Vermögens nicht als gebunden ausgewiesen ist und welche Rewards in der gewählten Periode erfasst wurden.",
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
    "answer": "Dieser Bereich sammelt Aufgaben, bei denen deine Entscheidung benötigt wird, etwa unbekannte Token oder mögliche Miner-Nachzahlungen. Durch die Prüfung hilfst du, Bestände und Erträge korrekt einzuordnen.",
    "steps": [
      "Öffne die betreffende Aufgabe im Dashboard.",
      "Prüfe die angezeigte Wallet und die Angaben.",
      "Bestätige oder ignoriere einen Treffer nur, wenn du ihn nachvollziehen kannst."
    ],
    "note": "Eine neue Wallet kann noch im ersten Datenaufbau sein. Ein vUSD-Hinweis erscheint pro eigenen oder Partner-Wallet (auch Partner im verifizierten TLN-Team-Baum) bei einem bewertbaren gespeicherten vUSD-Bestand von mehr als 1 USD (Ethereum und BSC zusammen, v$ ausgenommen), unabhängig vom Personenfilter. Die Team-Bestände werden separat täglich geprüft; unvollständige oder noch nicht aktualisierte Bestände sind als offen gekennzeichnet. Neu verifizierte Team-Beziehungen ergänzen den laufenden Tagesplan, ohne erfolgreich geprüfte Bestände desselben Tages erneut abzufragen. Ein aktueller Event-Scan allein bedeutet nicht, dass sämtliche migrierten Team-Beziehungen nachgewiesen sind. Ein veralteter Team-Graph wird separat gemeldet, da neue Partner in diesem Fall noch fehlen können. Fehlende Kurse oder Bestände werden nicht als Null oder Dollar-Parität angenommen. Der Hinweis führt keine Transaktion aus.",
    "keywords": "aufgaben fehler",
    "scope": "general"
  },
  {
    "group": "Token",
    "title": "Unbekannte Token prüfen",
    "answer": "Entdecken & prüfen sucht nach Token auf deinen Wallets, die WalletTracking noch nicht kennt. Damit kannst du auch neue oder unerwartete Guthaben finden und entscheiden, welche Token in deiner Übersicht berücksichtigt werden sollen. Unerwünschte Token lassen sich als Spam markieren; dadurch werden sie nicht auf der Blockchain gelöscht. Prüfe unbekannte Token anhand ihrer Contract-Adresse, ohne Links zu öffnen oder Transaktionen zu signieren.",
    "steps": [
      "Öffne Meine Token → Entdecken & prüfen.",
      "Wähle Wallets und Chains und prüfe die gefundenen Token.",
      "Markiere bekannte vertrauenswürdige Token als sicher; unerwünschte Token als Spam."
    ],
    "note": "Prüfe die Contract-Adresse, nicht nur den Namen. Eine Sammelaktion betrifft die ausgewählten offenen Treffer. Bei Solana werden unbekannte Mints aus der Serverabfrage zur Prüfung angeboten; Fehler sind keine leere Trefferliste. Unbekannte Solana-Mints können weiterhin verkürzt statt mit Namen erscheinen. Ab 10.78 löst explizite Discovery einen frischen Solana-Abruf aus; sehr kleine positive Discovery-Mengen werden mit angepasster Präzision angezeigt. Keine Freigabe allein anhand des Namens.",
    "keywords": "spam discovery sicher",
    "scope": "general"
  },
  {
    "group": "Token",
    "title": "Eigene sichere Token",
    "answer": "Hier verwaltest du Token, die du persönlich als sicher eingestuft hast. So kannst du dir bekannte Token gezielt berücksichtigen lassen, auch wenn sie nicht in der allgemeinen Liste vordefinierter Token stehen.",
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
    "answer": "Die historischen Wallet-Bestände helfen dir, die Entwicklung deiner erfassten Vermögenswerte über mehrere Tage zu verfolgen. Änderungen können sowohl durch Zu- und Abgänge als auch durch Kursbewegungen entstehen.",
    "steps": [
      "Öffne Dashboard → Wallet-Bestände.",
      "Kontrolliere die Wallet-Ansicht und den angezeigten Zeitraum.",
      "Beachte Datenlücken und fehlende Bewertungen."
    ],
    "note": "Der aktuelle Preisstand ist nicht der historische Preis eines früheren Tages. Eine manuelle Chain-Aktualisierung ändert weder den historischen Tagesbestand noch den Nachtabschluss.",
    "keywords": "historie chart",
    "scope": "general"
  },
  {
    "group": "Analyse & Berichte",
    "title": "Bestand per 31.12.",
    "answer": "Die Stichtagsübersicht zeigt Bestände zu einem bestimmten Jahresende und dient als Grundlage für deine persönlichen Unterlagen, etwa für die Steuererklärung. Mit der Wallet-Ansicht bestimmst du, wessen Vermögen angezeigt, berechnet und exportiert wird. So kannst du eigene Bestände für deine Steuerunterlagen getrennt von verwalteten Wallets auswerten. Kontrolliere dabei die gewählte Währung und allfällige fehlende Bewertungen.",
    "steps": [
      "Öffne Dashboard → Bestand per 31.12.",
      "Wähle zuerst oben bei Wallet-Ansicht «Eigene Wallets», alle Personen oder eine bestimmte Person. Wähle danach im Tab Stichtag, Zeitzone, alle Wallets dieser Ansicht oder eine einzelne Wallet und die Preisgrundlage USD oder CHF (ESTV).",
      "Gespeicherte Bestände werden automatisch für deine Auswahl geladen. Mit Neu berechnen ermittelst du die Bestände erneut; Nur Kurse aktualisieren ändert lediglich die Bewertung. Prüfe fehlende Mengen, Preise und die Abdeckung vor dem Excel- oder PDF-Export."
    ],
    "note": "Eine fehlende Bewertung ist nicht automatisch null.",
    "keywords": "steuer tax export",
    "scope": "general"
  },
  {
    "group": "Analyse & Berichte",
    "title": "NFTs, Gebühren und Freigaben",
    "answer": "Die Detailansichten zeigen neben Tokenbeständen weitere Aktivitäten und Positionen: NFTs, Liquidität in Pools, bezahlte Netzwerkgebühren und bestehende Token-Freigaben. Damit kannst du einzelne Wallets gezielter untersuchen.",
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
    "answer": "Du kannst dich mit deiner E-Mail-Adresse und einem Passwort anmelden oder optional Google nutzen. Wenn du dein Passwort vergessen hast, kannst du es über die Wiederherstellungsfunktion neu setzen.",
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
    "answer": "Dieser Bereich gibt dir Kontrolle über deine gespeicherten WalletTracking-Daten. Du kannst deine Daten zurücksetzen, ohne dein Login zu löschen, oder dein Konto endgültig entfernen. Blockchain-Guthaben werden dadurch nicht gelöscht.",
    "steps": [
      "Öffne Support & Hilfe → Daten & Konto.",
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
    "answer": "Wenn ein Betrag, eine Transaktion oder ein Ertrag fehlt, überprüfe zuerst die ausgewählte Wallet, Chain und den Zeitraum sowie den Datenstand. Falls das Problem bestehen bleibt, kannst du es im Support-Chat mit den relevanten Angaben melden.",
    "steps": [
      "Kontrolliere Wallet-Ansicht, Chain und Zeitraum.",
      "Aktualisiere die Daten bei Bedarf einmal. Bei einer Provider-Sperre bleiben gespeicherte Daten sichtbar; die automatische Verbrauchsprüfung versucht es später erneut.",
      "Öffne Support & Hilfe → Chat und nenne Funktion, Wallet-Bezeichnung, Fehlermeldung und gegebenenfalls Transaktionshash."
    ],
    "note": "Niemals Seed-Phrase, Private Key oder Passwort weitergeben. Bei fehlenden Projektansichten den Versionsstand, betroffenen Bereich und Datenstand nennen; Admin-Diagnosen können gespeicherte und neu ermittelte Daten vergleichen, sofern die betreffende Funktion dafür vorgesehen ist.",
    "keywords": "support problem fehler",
    "scope": "general"
  },
  {
    "group": "Projekte",
    "title": "DAO1 / APTMDAO öffnen",
    "answer": "Die DAO1/APTMDAO-Projektansicht fasst deine Miner-Bots, Auszahlungen, Empfehlungsvergütungen und Partneraktivitäten zusammen. Du kannst einzelne Wallets oder die angebotene Gesamtansicht verwenden, um deine Aktivitäten nachzuvollziehen.",
    "steps": [
      "Öffne Dashboard → DeFi-Projekte → DAO1.",
      "Wähle den gewünschten Untertab oder Hilfe."
    ],
    "note": "Die DAO-Hilfe ist auch hier in der zentralen Hilfe verfügbar. Seit 10.86 sind TLN / VOW und DAO1 bereits mit mindestens einem gespeicherten eigenen EVM-Wallet zugänglich, auch ohne Bestände, Kurse oder Projektcache. Bisherige bestandsbasierte Zugänge bleiben erhalten. Die Anzeige ist kein Beteiligungsnachweis und startet keine zusätzlichen Blockchain-Abfragen.",
    "keywords": "miner aptm",
    "scope": "general"
  },
  {
    "group": "Projekte",
    "title": "TLN / VOW öffnen",
    "answer": "Die TLN/VOW-Projektansicht bündelt deine projektbezogenen Anlagen und Erträge, darunter Stakings, Loans, VOW.ID Member Rewards und Empfehlungsvergütungen. Sie hilft dir, die unterschiedlichen Arten von Positionen getrennt zu betrachten.",
    "steps": [
      "Öffne Dashboard → DeFi-Projekte → TLN / VOW.",
      "Wähle den gewünschten Untertab oder Hilfe."
    ],
    "note": "Die TLN/VOW-Hilfe ist auch hier in der zentralen Hilfe verfügbar. Seit 10.86 sind TLN / VOW und DAO1 bereits mit mindestens einem gespeicherten eigenen EVM-Wallet zugänglich, auch ohne Bestände, Kurse oder Projektcache. Bisherige bestandsbasierte Zugänge bleiben erhalten. Die Anzeige ist kein Beteiligungsnachweis und startet keine zusätzlichen Blockchain-Abfragen.",
    "keywords": "tln vow member rewards",
    "scope": "general"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Bot-Claims ansehen",
    "answer": "Bot-Claims zeigen nachgewiesene Auszahlungen deiner Miner-Bots. Du kannst nachvollziehen, wann welcher Betrag eingegangen ist, welchem Bot er zugeordnet wurde und welchen historischen Wert die Auszahlung hatte, sofern ein Kurs vorhanden ist.",
    "steps": [
      "Öffne DAO1 → Bot-Claims.",
      "Wähle Alle Wallets oder eine einzelne Wallet und bei Bedarf einen Bot.",
      "Prüfe Datum, Originalbetrag, Gebühren und historische Bewertung."
    ],
    "note": "Nicht zugeordnet bedeutet, dass keine eindeutige Bot-ID belegt ist. Ein fehlender Preis in der Prelaunch-Phase wird nicht erfunden. Bei fehlendem historischen Besitznachweis bleibt ein Claim offen. Der DAO-Worker kann ab 10.73 fehlende nachgewiesene Besitzzeiträume automatisch ergänzen, sobald er freigegeben ist. Bei einer gleichzeitigen Besitzaktualisierung erneut laden; unklare Nachweise bleiben offen. Ab 10.74 werden doppelte oder widersprüchliche Besitzzeiträume vor Speicherung abgewiesen. Bei einem Konflikt bleiben die bisherigen Daten erhalten; aktualisiere erneut oder melde den Prüffall.",
    "keywords": "miner reward claim",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Referral Rewards prüfen",
    "answer": "Referral Rewards zeigen Vergütungen aus Empfehlungen getrennt von deinen eigenen Miner-Auszahlungen. So kannst du nachvollziehen, welche Beträge aus dem Empfehlungsprogramm stammen, ohne sie mit Bot-Erträgen zu vermischen.",
    "steps": [
      "Öffne DAO1 → Referral Rewards.",
      "Wähle die gewünschte Wallet oder Alle Wallets.",
      "Kontrolliere Zeitraum, Asset, Empfänger-DID und auslösende DID. Bei einer Sammelauszahlung werden die einzelnen Kauf-TX und Provisionsbeträge getrennt angezeigt. Bei fehlendem Beleg Herkunft prüfen / weitere laden wählen; unbekannte Herkunft ändert den Auszahlungsbetrag nicht."
    ],
    "note": "Die eigenständige automatische Referral-Verbuchung des neuen Tagesworkers ist noch nicht freigegeben.",
    "keywords": "partner provision",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Team und Partnerkäufe",
    "answer": "Der Team-Bereich zeigt die erfassten Partnerbeziehungen und Partnerkäufe. DAO1 und APTMDAO besitzen getrennte Teamstrukturen; wähle das passende System, um die verfügbaren Partneraktivitäten richtig einzuordnen.",
    "steps": [
      "Öffne DAO1 → Team und wähle die gewünschte Struktur.",
      "Öffne Partneraktivitäten, um Käufe zu prüfen.",
      "Nutze bei fehlenden Käufen Partnerkäufe aktualisieren."
    ],
    "note": "Bot-Namen werden unabhängig vom Kaufpreis aus bekannten NFT-Namen und verfügbaren Instanz-Metadaten ermittelt. Bei einem alten MineBot ohne konkreten Namen wird ergänzend das belegte Mint-Modell geprüft (Lunar, Solar, Nebula, Nova, Galactic). Bereits bekannte und aktualisierte Bots behalten ihre vorhandene Bezeichnung. Bei einer unbekannten Modellnummer oder nicht erreichbaren Quelle bleibt der Name ungeklärt. Die NFT-ID bleibt immer sichtbar; Name nicht ermittelt bedeutet fehlende Namen-Evidenz, nicht fehlender Besitz. Ein Mint ohne Zahlung in dieser TX belegt keinen kostenlosen Kauf. Die serverseitige automatische Partnerkaufprüfung ist noch offen.",
    "keywords": "baum did bot kauf",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Apertum-Transaktionen prüfen",
    "answer": "Die Apertum-Transaktionshistorie zeigt die erfassten Blockchain-Aktivitäten deiner Wallets. Damit kannst du Zahlungen, Gebühren, Claims und fehlgeschlagene Transaktionen nachvollziehen und die angebotenen Exporte für deine Unterlagen nutzen.",
    "steps": [
      "Öffne DAO1 → Transaktionen.",
      "Wähle Wallet und Zeitraum.",
      "Kontrolliere Status, Betrag und Transaktionslink; nutze die angebotenen Exporte."
    ],
    "note": "Fehlgeschlagene Transaktionen sind keine erfolgreichen Auszahlungen. Kein Auszahlungsnachweis bedeutet, dass keine Auszahlung belegt ist. Ab 10.84 ergänzt der DAO-Tagesjob bei vollständig importierten Wallets fehlende APTM-/wAPTM-Transaktionswerte bevorzugt aus bestehenden exakten Preisankern. Fehlende historische Preise bleiben offen, wenn kein Kurs belegt werden kann.",
    "keywords": "historie excel pdf prelaunch",
    "scope": "dao1"
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Miner-Nachzahlungen prüfen",
    "answer": "Bei einigen wAPTM-Eingängen lässt sich nicht automatisch feststellen, ob es sich um eine Miner-Nachzahlung handelt. Diese Prüffunktion ermöglicht dir, den Eingang anhand der Transaktion zu beurteilen und gegebenenfalls als Bot-Claim zu bestätigen.",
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
    "answer": "Bei einem Mining-Bot-Upgrade kann ein neuer Bot aus einer früheren Position entstehen. Die Ansicht hilft dir, ursprünglichen Kauf und Upgrade nachzuvollziehen, sofern die Verbindung zwischen beiden eindeutig belegt ist.",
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
    "answer": "Die Kurs- und Poolübersicht zeigt die verfügbaren Marktwerte der Projekt-Token und Liquiditätspools. Sie hilft dir, den Wert von Token und LP-Positionen zu verstehen und zwischen einzelnen Chains zu unterscheiden.",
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
    "answer": "Die Staking-Ansicht zeigt, welche Positionen noch gebunden sind, wann ihre Laufzeit endet und welche Erträge oder Auszahlungen erfasst wurden. So kannst du laufende und abgeschlossene Anlagen getrennt beurteilen.",
    "steps": [
      "Öffne Staking/Rewards.",
      "Wähle die Wallet und prüfe Laufzeit, gebundenen Bestand und Rewards.",
      "Vergleiche bei abgeschlossenen Positionen die tatsächliche Auszahlung."
    ],
    "note": "Vertragsende bedeutet nicht automatisch Unstake. Historische Claim-Bewertung (10.85): ursprüngliche TLN-Rewards (auch Bonus und Referral) erst bei nachgewiesener Einlösung in TLN+, LPT, PCLP oder vUSD zum historischen Kurs des erhaltenen Assets bewerten; TLNx erst bei Einlösung in v$. Direkte Auszahlungen von TLN+ und TLNGOLD werden am Auszahlungsblock bewertet. Nicht nachgewiesene Einlösungen und fehlende historische Kurse bleiben offen. Gas (inklusive belegter zusätzlicher 0,001 BNB Servicezahlung) wird pro Transaktion nur einmal berücksichtigt. VOW-Claim-Gebühren und ggf. nachgewiesene Collateral-Deposits werden getrennt ausgewiesen. Der Nettoertrag nach Kosten bleibt bei fehlenden Belegen offen; ein bekannter Bruttowert ist kein vollständiger Nettoertrag.",
    "keywords": "lpt pclp stake",
    "scope": "tlnvow"
  },
  {"group": "TLN / VOW", "title": "Darlehen & Collateral", "answer": "Hier siehst du besicherte TLN-Darlehen getrennt von den Erträgen. Die bisherige Ansicht Loans für Optionen und Rebounds bleibt erhalten.", "steps": ["Wähle deine eigene Wallet oder alle eigenen EVM-Wallets.", "Vergleiche Bezug, Rückzahlung und die beiden VOW-Bewegungen. Über die Transaktionslinks kannst du die Belege prüfen.", "Lies den offenen Bestand zum 31. Dezember in Schweizer Zeit ab. Fehlt die Bestätigung einer vollständigen Rückgabe, ist der angezeigte Stand vorläufig."], "note": "Bei der Rückzahlung gehen 98,4 % an den Contract und 1,6 % an den Reduktionsempfänger. Beides zusammen ist der Wallet-Abgang. Beim Bezug trägt der Contract den separaten Abgang. BNB-Gas wird je Transaktion bewertet. Fehlende Kurse sind keine Nullwerte. Belegstand neu laden liest gespeicherte Daten. Für frühere Staking-Rewards siehe Staking/Rewards und Claims. Die Darstellung legt keine steuerliche Behandlung fest.", "keywords": "Darlehen Rückzahlung VOW Sicherheiten vUSD Collateral", "scope": "tlnvow"},
  {
    "group": "TLN / VOW",
    "title": "Historische Claims",
    "answer": "TLN-Referral-Eingänge erscheinen mit dem bestätigten Level. Für bekannte Rewards ist keine Erst-Discovery nötig. Die Positionsermittlung bleibt separat. Käufe und Wallet-Transfers zählen nicht als Rewards. Der TLN-Eingang erzeugt keinen zusätzlichen USD-Ertrag. Ein bereits bestätigter Referral erscheint auch unter Claims. Das ist dieselbe Auszahlung. Die TLN-Bewertung erfolgt erst bei Einlösung. Überweisungen und eigene Käufe oder Swaps sind keine Referral-Rewards. Überweisungen anderer Wallets und eigene Käufe oder Swaps wie VOW → TLN+ bleiben ausserhalb der Claims und Ertragssummen. Sie bleiben für die Mengenbilanz erhalten. Ein Mint allein belegt keinen Reward. Bei Referral-Prüfung offen ist die erhaltene Menge belegt, die Zuordnung noch offen. Wähle Gesamte Historie und Alle für die Bewertung bei Einlösung, um auch aufgeschobene Beträge zu sehen. Vergleiche bei einer Einlösung den bisherigen Saldo einschliesslich früherer Restbeträge. Filtere zusätzlich nach Bewertung bei Einlösung (alle, aufgeschobene oder nicht aufgeschobene Einträge) und im lokalen DEV nach technischem Claim-Typ. Beide Filter gelten zusammen mit Wallet und Zeitraum. Bei mehreren Einträgen umfasst die gefilterte Anzeige immer die vollständige passende Transaktion samt belegter Kosten. Filterwechsel erfolgt lokal ohne neue Provider-Abfrage. Im lokalen DEV-Webserver erscheint unter der Bezeichnung der gespeicherte technische Claim-Typ (interne Klassifizierung, nicht Smartcontract-Originaltext). Fehlt ein Typ, wird dies ausdrücklich angezeigt. In der normalen Ansicht ist die Diagnosezeile ausgeblendet. Der Claims-Tab zeigt die gespeicherten, nachgewiesenen historischen Auszahlungen und Einlösungen deiner eigenen EVM-Wallets. Wallets ohne EVM-Adresse und Partner-Wallets werden nicht in persönlichen Claims verarbeitet. Partner bleiben im separaten Team-/vUSD-Bereich. Bekannte Brutto- und Netto-USD-Teilbeträge bleiben von den bisherigen Reward-Mengen getrennt.",
    "steps": [
      "Öffne Dashboard → DeFi-Projekte → TLN / VOW → Claims in der sichtbaren Projektnavigation neben Staking/Rewards.",
      "Wähle alle eigenen EVM-Wallets oder eine einzelne Wallet und den Zeitraum.",
      "Prüfe die Transaktionen, erhaltenen Token, historischen Kurse, Claim-Gebühren, Gas- und Servicekosten. Nutze Claims neu laden, um die gespeicherten Nachweise erneut zu lesen."
    ],
    "note": "TLN wird erst bei der nachgewiesenen Einlösung in TLN+, LPT, PCLP oder vUSD bewertet, TLNx erst bei Einlösung in v$. Bei vUSD zählt die tatsächlich erhaltene Menge nach einer Transferreduktion; keine zusätzliche Gebühr. Besicherte Darlehen sind aus den Claims und Erträgen ausgeklammert. Folge dem Link zu Darlehen & Collateral. Ein fehlender Preis, Zeitnachweis oder Kostennachweis ist kein Nullwert. Bei TLN+ kann der Archivnachweis zeigen, dass in der konfigurierten V2-Preisroute am Claim-Block kein Pool vorhanden war. Dann steht Historischer Kurs nicht verfügbar; Menge und belegter Zeitpunkt bleiben sichtbar, Brutto und Netto bleiben offen. Belegte Gebühren sowie Gas- und Servicekosten werden trotzdem als bekannte Teilbeträge angezeigt. Gas- und Servicekosten enthalten das Netzwerkgas (BNB-Netzwerkgebühr) und den belegten zusätzlichen BNB-Servicebetrag (Native-Call-Zahlung an den aufgerufenen Smartcontract). Beide Teilbeträge werden getrennt und zum historischen BNB-Kurs am Transaktionsblock ausgewiesen; der obere Betrag ist ihre Summe, soweit belegt. Die Claim-Gebühr wird separat ausgewiesen. Bewertung bei Einlösung beschreibt die Bewertungsregel für TLN/TLNx und nicht den tatsächlichen Einlösungsstand. Die Zahl offener Nachweise/Kurse bezieht sich nur auf die angezeigten Claims, nicht auf die vollständige Kandidatenliste. Providerfehler werden weiterhin erneut geprüft. Die Summen zeigen bekannte USD-Teilbeträge gerundet auf zwei Nachkommastellen; historische Stückkurse können mehr Stellen zeigen. Der Netto-Teilbetrag umfasst nur vollständig kostenbewertete Transaktionen. Eine unvollständige Historie ist ausdrücklich gekennzeichnet. Der vorbereitete Tagesjob ergänzt neue und ältere Nachweise schrittweise, nach seiner Freigabe; er ist noch nicht aktiviert. Pro neuem Kalendertag setzt er nur seine vier Verarbeitungsphasen zurück und übernimmt die bisher gespeicherten Rohdaten. Der Claim-Tagesjob sucht gezielt Transfers der bekannten Reward-Token (TLN, TLN+, TLNGOLD, LPT, PCLP, TLNx, bestehender Legacy-LP und v$), unabhängig vom auszahlenden Smartcontract. SIS oder andere fremde Token werden nicht für den Claim-Scan abgefragt. MR ist noch nicht enthalten, solange die Token-Adresse nicht nachgewiesen ist. Die separate Token-Historie beginnt bei Block 0, während alte gespeicherte Nachweise erhalten bleiben. Alchemy sucht die Reward-Transfers. NodeReal prüft anschliessend jeden neuen historischen Claim-Kandidaten mit Transaktion, Receipt und Blockhash. Auch TLN- und TLNx-Ausgänge werden geprüft; die Receipt-Prüfung allein belegt weder eine Einlösung noch den Reward-Ursprung. Ein Token-Eingang allein ist noch kein Claim; die bisherige fachliche Prüfung bleibt zwingend. Ein abgeschlossener Alchemy-Suchlauf ist kein unabhängiger Nachweis der vollständigen Wallet-Historie. Unvollständige Suchfenster und fehlende Einzelbelege bleiben offen. Historische Claims werden erst nach anschliessender Klassifikation und Bewertung sichtbar. Fliesst bei einem belegten Stake-Vorgang tatsächlich ein separater TLN+-Reward ins Wallet, zählt nur dieser Reward. Anlagebetrag und gestakte LP-Token sind kein Claim; gemischte Stake-/Claim-Kosten werden erst bei belegter Zuordnung netto bewertet. Bei einem Widerspruch bleibt die betreffende Historie zur Prüfung offen. Die Ansicht startet keine Blockchain-Abfrage und führt keine Claims aus. Bei den nachgewiesenen TLNGOLD-Cave-Auszahlungen wird die zusätzliche Zahlung von 0,001 BNB einmal als Servicebetrag innerhalb der Gas- und Servicekosten erfasst (zusätzlich zum Netzwerkgas), die tatsächlich abgegebene VOW-Menge separat als Gebühr. Historische USD-Bewertung zum Claim-Block; fehlende Belege bleiben offen.",
    "keywords": "claims historisch netto gas gebühr fee collateral einlösung",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "Loans verstehen",
    "answer": "Die Loan-Ansicht hilft dir, deine Kreditpositionen nachzuvollziehen: ausgegebene Beträge, Sicherheiten, Zinsen und den verfügbaren Status. Damit kannst du zwischen einem Kreditbetrag und dem tatsächlich erhaltenen Betrag unterscheiden.",
    "steps": [
      "Öffne Loans und wähle die Wallet. Belegstand neu laden liest nur gespeicherte Daten; der bestehende serverseitige Worker prüft die Historie bei freigegebenem Tagesjob.",
      "Prüfe die einzelne Options-ID, Mint oder Contract-Transfer, tatsächlichen Wallet-Zufluss und separat belegte Vorauszahlungen, Collateral und Status. Ein Hash kann mehrere Positionen enthalten. Die Detailtabellen sind horizontal und vertikal scrollbar (auch per Tastatur nach Fokus). Beim vertikalen Scrollen innerhalb der Tabelle bleibt die Kopfzeile sichtbar und scrollt horizontal mit den Spalten. Weitere Beleg- und Rohspalten stehen rechts.",
      "Beachte Rückzahlung, Ablösung durch Extended und Freigabe oder Verwertung der Sicherheit. Ein Extended-Vorgänger wird mit seinem ursprünglichen Contract verknüpft."
    ],
    "note": "Original Loans: Der verbrannte TLN+-Nominalbetrag, die erhaltenen vUSD (Transfer aus dem Vertrag, kein Mint), die einbehaltenen 18 % und die hinterlegten VOW werden getrennt angezeigt. Der zusätzlich belegte Transaktionswert von 0.001 BNB wird getrennt angezeigt; Zweck und steuerliche Einordnung sind offen. Nominalbetrag ist keine nachgewiesene Rückzahlung. Contract-Transfer ist kein Mint und kein Wallet-Ertrag. Separate 18-%-Vorauszahlung wird nur als belegt angezeigt, wenn der exakt passende Wallet-Abgang nachgewiesen ist. Rebounds haben keine eigene Rückzahlung. Extended-Ablösung ist keine Wallet-Rückzahlung; Alt- und Neu-Position bleiben getrennt, der abgelöste Principal wird nicht erneut in der Principal-Summe gezählt. Ohne belegte Vorgängerbeziehung bleibt diese offen. Besicherte TLN-Darlehen stehen separat unter Darlehen & Collateral. Ein fehlender Lifecycle-Nachweis ist kein Beweis eines offenen Darlehens. Fehlende Belege und ausstehende Cache-Kandidaten werden getrennt angezeigt; die Historie ist nicht als vollständig verifiziert. Eine vollständige Gewinn-/Verlustrechnung ist noch nicht fachlich definiert.",
    "keywords": "kredit collateral rebound",
    "scope": "tlnvow"
  },
  {
    "group": "TLN / VOW",
    "title": "VOW.ID – Member Rewards erfassen",
    "answer": "Mit Member Rewards kannst du deine bei VOW.ID erhaltenen Einkaufsvergütungen dokumentieren. Die Erfassung berücksichtigt den historischen Wert der erhaltenen v$ und der eingesetzten VOW, damit der Nettoertrag nachvollziehbar wird.",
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
    "answer": "Diese Ansichten trennen Empfehlungsvergütungen und Bonuszahlungen von Staking-Erträgen. Dadurch kannst du erkennen, aus welcher Art von Vergütung ein erfasster Ertrag stammt.",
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
    "answer": "Der Team-Bereich zeigt die erfassten TLN-Partnerbeziehungen und die verfügbaren Details zu einzelnen Partnern. Damit kannst du deine Teamstruktur nachvollziehen, soweit entsprechende Daten vorhanden sind. Auch verifizierte und gespeicherte Beziehungen aus der Zusatzregistry werden berücksichtigt. Bei einem fehlgeschlagenen Cache-Abruf wird kein unvollständiger Zusatzgraph als vollständig geladen übernommen. Ein vollständig gescannter Event-Zeitraum allein belegt noch keine vollständige Teamstruktur, weil beispielsweise migrierte Partner weitere Nachweise benötigen können. Neue bestätigte Join-Events werden bei der täglichen Event-Aktualisierung schrittweise nachgeführt; Migrationshinweise sind erst nach zusätzlichem Nachweis gesicherte Beziehungen.",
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
    "answer": "Der VOW/v$-Handelstab zeigt erfasste Marktaktivitäten wie Käufe und Verkäufe. Die Auswahl nach Zeitraum und Chain hilft dir, die Handelsaktivität zu vergleichen, ohne selbst eine Transaktion auszulösen.",
    "steps": [
      "Öffne VOW/v$ Handel, wenn der Tab sichtbar ist.",
      "Wähle den angebotenen Zeitraum und die Chain."
    ],
    "note": "Der Tab kann deaktiviert sein. WalletTracking führt dort keine Trades für dich aus.",
    "keywords": "trades volumen",
    "scope": "tlnvow"
  }
];
const groupDescriptions = {
  "Erste Schritte": "Hier lernst du, wie du deine Wallets erfasst und verwaltest. WalletTracking beobachtet öffentliche Adressen; es verwahrt keine Coins und benötigt keinen privaten Schlüssel.",
  "Dashboard": "Das Dashboard gibt dir einen Überblick über deine erfassten Vermögenswerte, gebundenen Positionen und Erträge. Du kannst zwischen eigenen und verwalteten Wallets wechseln und den Datenstand kontrollieren.",
  "Token": "Hier entscheidest du, welche Token du beobachten möchtest. Du kannst unbekannte Guthaben entdecken, vertrauenswürdige Token aufnehmen und unerwünschte Spam-Token aus der Anzeige ausschliessen.",
  "Analyse & Berichte": "Untersuche Bestände, historische Entwicklungen, NFTs, Pools, Gebühren und Freigaben im Detail. Die Auswertungen helfen dir auch bei der Vorbereitung deiner Unterlagen.",
  "Konto & Support": "Hier findest du Unterstützung beim Login, bei fehlenden Daten und bei der Verwaltung deines Kontos. Du erfährst auch, wie du deine Daten zurücksetzen oder dein Konto löschen kannst.",
  "Projekte": "Die Projektansichten bündeln die Aktivitäten und Anlagen bestimmter DeFi-Projekte, damit du projektbezogene Erträge und Positionen getrennt vom allgemeinen Wallet-Bestand nachvollziehen kannst. Seit 10.86 sind TLN / VOW und DAO1 bereits mit mindestens einem gespeicherten eigenen EVM-Wallet zugänglich, auch ohne Bestände, Kurse oder Projektcache. Bisherige bestandsbasierte Zugänge bleiben erhalten. Die Anzeige ist kein Beteiligungsnachweis und startet keine zusätzlichen Blockchain-Abfragen.",
  "DAO1 / APTMDAO": "Hier geht es um Miner-Bots, deren Auszahlungen, Empfehlungsvergütungen, Teamstrukturen und die Apertum-Transaktionshistorie. Du kannst nachvollziehen, welche Aktivitäten zu deinen Wallets gehören.",
  "TLN / VOW": "Dieser Bereich erklärt die verschiedenen Anlagen und Vergütungen im TLN/VOW-Umfeld: Liquiditätspools, Stakings, Loans, VOW.ID Member Rewards, Empfehlungsvergütungen und Handel."
};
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
    const filtered=rows.filter(a=>(!topic||a.group===topic)&&terms.every(t=>[...Object.values(a).flat(),groupDescriptions[a.group]].join(' ').toLocaleLowerCase('de-CH').includes(t)));
    count.textContent=`${filtered.length} von ${rows.length} Anleitungen`;
    results.innerHTML=filtered.length?groups.map(g=>{const items=filtered.filter(a=>a.group===g);return items.length?`<section class="wt-help-group"><h3>${esc(g)}</h3><p class="wt-help-intro">${esc(groupDescriptions[g])}</p>${items.map(a=>`<details class="custom-token-card wt-help-article" ${terms.length?'open':''}><summary>${esc(a.title)}</summary><p>${esc(a.answer)}</p><ol>${a.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="note"><strong>Gut zu wissen:</strong> ${esc(a.note)}</p></details>`).join('')}</section>`:'';}).join(''):'<p>Keine passende Anleitung gefunden. Wähle Alle Themen oder suche mit einem anderen Begriff. Bei Fragen hilft dir Support &amp; Hilfe → Chat.</p>';
  }
  input.addEventListener('input',update);
  el.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>{topic=b.dataset.topic;el.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();}));
  update();
}
window.WTUserHelp=Object.freeze({render,description:title=>articles.find(a=>a.title===title)?.answer||groupDescriptions[title]||null});
window.renderGeneralHelp=()=>render('generalHelpContent');
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.renderGeneralHelp,{once:true});else window.renderGeneralHelp();
})();
