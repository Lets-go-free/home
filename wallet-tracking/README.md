# WalletTracking 10.120 · Build 20261229-105048

10.120: DAO1 (alt) zeigt in DID-Details einen getrennten historischen Bereich für MineBot-Mints auf früheren DID-Wallets. Der aktuelle Bestand, die Zuordnung zu heutigen DIDs, die Lifecycle-Speicherung, Summen und Referral Rewards bleiben unverändert. Öffentliche Apertum-Transferketten für DID und NFT, exakte DID im Model-Mint-Event, Besitzer zum Mint-Block und erfolgreiches Receipt werden verifiziert. Modell beim Mint, Erwerbs-Wallet, Datum, Erwerbs-TX und letzter belegter NFT-Besitzer mit Transfer-TX werden angezeigt. Nur bei eindeutigem Einzelmint und wUSDT-Abfluss der Käufer-Wallet wird der TX-Abfluss separat angezeigt, keine Ableitung aus Provisionen. Kein Eigentumswechsel oder Verkauf wird erfunden. Grenzen: alte MineBot-Collection, frühere Wallets, strikt zwischen DID-Transferblöcken, max. fünf Besitzintervalle, 20 Kandidaten und je 100 Einträge, keine vollständige historische Trading-/Upgrade-/Membership-Prüfung. Bei fehlender oder widersprüchlicher Quelle Warnung und Wiederholung; keine persistente Speicherung. Zwei authentifizierte lesende wallet-private-Actions, keine DB-/Cron-/Berechtigungsänderung.

DEV und PROD 10.119 installiert; PROD-Baseline 10.119 publiziert, 4/18 Cron aktiv, Register 160. Referral-Herkunft im PROD-Browser bestätigt. Referenz DID #32934: drei belegte frühere MineBot-Mints #54618 Lunar, #54621 Galactic, #61610 Nova. DID wurde am 19.07.2026 separat auf eine neue Wallet übertragen; #54618 blieb auf Erwerbs-Wallet, #54621 und #61610 wechselten zur dritten Wallet. Aktueller leerer DID-Bestand ist fachlich richtig. Historische Darstellung in 10.120 technisch vorbereitet; echte Provider-/Browser-Abnahme ausstehend. Tests verwenden Transfer-/Modelldaten aus Diagnose und synthetische Receipt-/Zahlungsvarianten. Generischer SQL-Delta-Pfad, vollständige historische Bot-Discovery und serverseitige Partnerkaufprüfung weiter offen.

Nächster Schritt: Standard-DEV-Installer, Port 3000 frei, DEV bereit. Browser-Abnahme und gezielte Referenzprüfung vor PROD; PROD R7.1 mit neuer Baseline und manueller GitHub-/Browser-Abnahme.

Historische Stände folgen.

# WalletTracking 10.119 · Build 20261228-213357

10.119: DAO1 Referral Rewards: Empfänger-DID und auslösende Partner-DID/Alias, Käufer-Wallet, Betrag je Gutschrift und Kauf-TX getrennt. Historische wUSDT-Gutschriften des belegten DAO1-Reward-Contracts über vier Kauf-Contract-Versionen; chronologische, exakte Ganzzahl-Abstimmung vollständiger Auszahlungen. Bei Sammelauszahlungen mehrere Kaufbelege, keine zusätzlichen Erträge. Unbekannte Contracts, unvollständiger Ledger, Teilzahlungen, nicht unterstützte Assets (z.B. wSOL), fehlende oder widersprüchliche Receipts bleiben offen; keine Zuordnung geraten. Keine Änderung der vorhandenen Reward-Buchungen, historischen Bewertungen, SQL, Cron, Berechtigungen oder Kauf-/NFT-Evidenz. Automatisch beim Öffnen/Walletwechsel, begrenzt auf 24 Auszahlungen/40 Edge-Aufrufe je Durchlauf, Wiederholung über Herkunft prüfen / weitere laden. Erfolgreiche öffentliche Belege nur in der laufenden Sitzung, benutzerbezogen; keine persistente Herkunftsspeicherung in 10.119. Routescan-Timeout/Limit bleibt möglich. Zwei Read-only-Actions in wallet-private mit bestehender JWT-Identitätsprüfung.

Referenzdiagnose: 11/11 Gutschrift-Receipts, neun Auszahlungen, sechs DIDs mit Mint-Wallet und Upline #21043 identisch, 10’197.25 wUSDT exakt (Membership 10’195, Affiliate-Abo 2.25). Lokale Replay-Prüfung: 20 Ledger-Events, erster vollständiger Kauf-Receipt; weitere Kauf-Receipt-Ausschnitte belegen beide Eventformate, vollständige UI-/Edge-Abnahme in DEV offen. Keine Installationsfreigabe für PROD. DEV 10.118 installiert und Browser geprüft; PROD 10.118 Edge-/Dateiinstallation und Browser bestätigt, abschliessendes --finish-Protokoll hier nicht belegt. PROD R7.1 erfolgreiches Delta-Deployment inkl. 55 Dateien/13 wallet-private-Importen; generischer SQL-Pfad weiterhin offen.

Nächster Schritt: DEV installieren und Browser/Edge prüfen; für DID #21043 exakt 9 Auszahlungen/11 Belege. Bei DEV ohne Referenz-Wallet technische Replay-Tests und fachliche PROD-Abnahme nach separater Freigabe.

Historische Stände folgen.

# WalletTracking 10.118 · Build 20261228-184915

10.118: Alte MineBot-Modelle werden anhand desselben exakten Mint-Event-Belegs ermittelt: 1 Lunar, 2 Solar, 3 Nebula, 4 Nova, 5 Galactic. 10.117 in DEV und PROD abgenommen: DID 52802 zeigt alle zehn Solar. 10.118 ergänzt Lunar (Live-Mint #37174, Code 1, Name im Lifecycle-Cache, identische Erwerbs-TX 0xc3b16e16dd74c3a3961e657c17c06287bd87b305c9eee6f46720cabd0c9c4c56) und Nebula (Live-Mints #88285, #88298, #88299, #88300, Code 3; bekannte Nebula-Referenzen #88285/#88300). Browser-Abnahme 10.118 ausstehend: DID 52219 muss alle vier Nebula zeigen; DID 52802 bleibt korrekt. Vollständigkeit aller Partner-/künftigen Modelle ist nicht bewiesen. Routescan-Timeouts bleiben ein offener Punkt; alternativer Receipt-Pfad bisher nur Diagnose, nicht Teil des Releases. Keine Änderung an bestehenden Namen/Upgrades, Kaufpreis, Erwerb, Owner, Rewards, Alt/Neu-Bäumen, Cache-Identität, Scope oder Berechtigungen. Unbekannte Codes bleiben offen. Keine SQL-Migration, kein Cron. Edge: nur dao-minebot-name-10117.mjs geändert; index.ts, tln-claim-read-1085.mjs und tln-options-read-10110.mjs unverändert. Browser js/app.js akzeptiert dieselbe Zuordnung. Tests verwenden synthetische Modellvarianten; Live-Referenzen stammen aus den Diagnoseausgaben.

DEV und PROD 10.117 abgenommen (DEV Cron AUS; PROD 4/18 Cron aktiv, 160 Migrationen, 15 Edge Functions). PROD-Baseline 10.117 vorhanden. 10.118 vorbereitet, nicht installiert. Generischer PROD-Installer R7.1 dauerhaft installiert: Backup/Restore und 12 Edge-Importgraphen erfolgreich geprobt; erste echte R7.1-Delta-Ausführung 10.118 noch offen. Generischer SQL-Delta-Pfad noch offen. DEV-Start/Stop-Schutz für gefüllte Caches separat korrigieren; keine Datenlöschung.

Nächster Schritt: DEV-Installation und Abnahme, danach PROD-Installer R7.1 aus dem geprüften DEV-Stand (Webserver zuvor beenden), manuelles GitHub-Push und Browser-Abnahme, dann --finish mit Installationsjournal. TLN-Rückzahlungsbelege, Live-Getter und Rebound-Jahresendbestand weiterhin offen.

Historische Stände folgen.

# WalletTracking 10.117 · Build 20261228-164316

10.117: Nur bisher ungeklärte MineBots des alten Contracts 0xa1b761890c36e356f49f9df8d495fcffa76857ad. Bestehende Namen, Alt/Neu-Baum, Legacy-/Upgrade- und Trading-Namen, Erwerbs-/Kaufpreis-/Reward-Belege unverändert. Bei unvollständigen Metadaten fragt der vorhandene Browser-Namensresolver die authentifizierte wallet-private-Aktion dao_minebot_name_10117 ab. Zwei gebundene öffentliche GETs bei Routescan (Apertum 2786: NFT-Transfers und Receipt); kein Partnerlogin, keine Walletdaten, keine fremde URL, keine DB-Schreiboperation. Exakter NFT-Mint, Empfänger, Chain, Contract, Token-ID, Receipt-Erfolg, Block und TX-Hash sowie genau ein passendes Model-Event; Code 2 Solar, 4 Nova, 5 Galactic aus realen Referenzen. Ein weiterer Code ist nicht verifiziert und bleibt offen; keine Ableitung aus Kaufpreis/Nachbar-NFT. Nur erfolgreiche öffentliche Namen im vorhandenen RAM-/IndexedDB-Namenscache inkl. Belegreferenz. Providerfehler fünf Minuten separat zurückstellen. Max. 24/50 IDs, drei parallele Browserauflösungen unverändert; keine neue Tabelle, Migration oder Cron. Live-Edge-/Browser-Abnahme ausstehend. DID 52802: 89905–89907 und 90065–90067 als Solar nachweisen; bestehende vier Solar nicht ersetzen. Der Cache-Bestand zeigte keine weiteren namenlosen MineBots; Vollständigkeit sämtlicher unbekannter Partner-/künftiger Modelle ist nicht bewiesen.

Lokal 13/13 Node-Tests (9 neue, 4 bestehende), NFT-Erwerbsregression bestanden. Echte NFT-Event-Logs für Solar mit synthetischem Receipt-Umschlag; Modellcodes 4/5 anhand der gelesenen Referenz-Events, synthetisch getestete Varianten. Kein echter Providerabruf aus DEV in diesem Test.

DEV und PROD 10.116 installiert; PROD Git 7964c15757b50ec9e8d21c4a2d65a8fb477d80c8, 160 Migrationen, 15 Edge Functions, 18 Cron-Jobs (4 aktiv), DEV Cron AUS. PROD-Installer-Pilot 10.114→10.116 erfolgreich, dauerhafte PROD-Baseline; generische Vorprüfung R1 und Backup/Restore R2 erfolgreich am aktuellen Stand. Generische Delta-Ausführung mit realem neuen Release weiterhin zu prüfen; keine Installationsfreigabe. DEV 10.116 Original-Eröffnungen 22/22, Extended 23/23 Links (22 Original/1 Options), keine Rückzahlung allein daraus ableiten.

Historischer Stand der Vorgängerversionen folgt.

# WalletTracking 10.116 · Build 20261227-231709

10.116: Alle sieben noch ungeklärten Original-Loan-Receipts haben genau 0.001 BNB nativen Transaktionswert und dieselben vier Token-/Contract-Logs. IDs 5722, 4919, 5002, 5239, 4813, 4741, 4373; 3’570 TLN+, 2’927.4 vUSD ausgezahlt, 642.6 vUSD einbehalten. Eingabeparameter-Adresse null oder TLN+-Contract, Event-Adresse null: beide separat nachweisen; nur diese beiden beobachteten Kombinationen bei exakt 0.001 BNB akzeptieren. Die 0.001 BNB separat anzeigen, nicht als Gas, Zins, Gebühr oder Rückzahlung behaupten. Technische Belege in Wei, Scope, Chronologie und Transfer-/Collateral-Beträge unverändert streng. Vorbeleg 10115 einmalig neu prüfen und separat auditieren; bereits verifizierte Original Loans bleiben unverändert.

DEV 10.115 installiert: isolierte SQL-Abnahme 11/11, Edge 12/12, API-Regression und Nachbackup bestanden. Original-Replay 22/22 beantwortet: 15 verified, 7 unresolved. Die sieben zusätzlichen historischen Receipts separat lesend abgeholt, 10.116-Parser lokal geprüft. SQL-Abnahme 10.116 und reale Nachverarbeitung noch offen. DEV Cron AUS, PROD 10.114 unverändert, vier ursprüngliche Jobs aktiv, neue TLN-Jobs aus.

# WalletTracking 10.115 · Build 20261227-225101

Original Loans: der historische FUND-Vertrag mit Selector 0x66dfbfb4 wird als eigener Eröffnungsweg behandelt. Referenz #1489: 1’185 TLN+ verbrannt, 10’533.333333333333333333 VOW hinterlegt, 971.7 vUSD aus dem Vertrag erhalten (kein Mint), 213.3 vUSD einbehalten (18 %). Exakte Rohwerte; keine behauptete Rückzahlung, kein Claim-Ertrag. Wallet + Contract + ID bildet den Schlüssel; Extended löst einen Vorgänger nur bei eindeutigem Receipt-Link und identischer Sicherheit ab. Unvollständige oder abweichende Logs bleiben ungeklärt. Bestehende canonical not_option-Belege dieser Route einmalig im vorhandenen Replay neu prüfen; Vorbeleg auditieren, Claim-Belege erhalten. Keine neue Tabelle, kein Cron, keine automatische Providerverarbeitung.

Stand 27.12.2026: PROD und DEV 10.114 installiert (PROD GitHub 167/167, 29 Migrationen, 158 Registereinträge). PROD 4 ursprüngliche Cron-Jobs aktiv, neue Jobs 20/21/22 aus; DEV Cron AUS. PROD-Pilot 61 Receipts, 44 geprüfte Options-Transaktionen, 52 Eröffnungen, 0 Rückzahlungsbelege; Loans/Rebounds sichtbar. Vergleich 84 historische Cache-Positionen: 44 verified, 17 Original not_option, 23 ohne Optionsnachweis (5 Original, 18 andere). DAO Bot-Namen verbessert, noch nicht vollständig. 10.115 ist ein DEV-Kandidat, isolierte DB-Abnahme und echte historische Nachprüfung ausstehend. PROD unverändert lassen.

# WalletTracking 10.114 · Build 20261226-164000

DAO Bot-Namen: Partnerdetails und Bot-Übersicht verwenden den bestehenden Apertum-Metadatenresolver und bekannte Namen aus exakt passender Chain, Contract und NFT-ID. Generische NFT-ID-Platzhalter werden nicht als Modellname bewertet. Cache zuerst, max. 24 offene IDs pro Detail-/Übersichtsaufruf beziehungsweise 50 bei historischer Namensnachladung, max. drei parallele Name-only-Abrufe, fünf Minuten Pause bei 403/429/503 oder Netzwerkfehler. Erfolgreiche öffentliche Namen werden im vorhandenen IndexedDB-Cache gespeichert; keine Wallet- oder Kaufdaten in diesem Namenscache. Keine neuen RPC-Aufrufe für Name-only. Fehlender Preis ist unabhängig vom Namen; keine Schätzung oder Umklassifizierung. Nicht ermittelbare Namen werden ausdrücklich gekennzeichnet. Direkte Explorer- und RPC-Stichproben mit HTTP 403: tatsächliche Modellnamen im Browser noch nicht belegt. Keine Migration, Edge- oder Cron-Änderung.

DEV 10.113 R2 installiert und Safari-Tabellenabnahme bestätigt. TLN/VOW: 72 Options-IDs (52 Loans, 20 Rebounds), 23 Extended-Verknüpfungen, eine Ablösung #1433 → #28586; 0 Rückzahlungsbelege. Bei den 51 weiteren Loans Getter-Stichstand w5=0, w6=0, w7=1 (Block 141598156); keine fachliche Status-/Fälligkeits- oder Rückzahlungsklassifikation allein aus Getter-Werten. Lifecycle-Kandidaten im vorhandenen Cache: 0, Scope 2 Wallets; weitere Lifecycle-Belege nach DAO-Abnahme offen. DEV-Cron AUS; PROD unverändert. DAO: DID #52802 als Browser-Referenz, Name ohne Preis sowie Name mit Preis prüfen. Fehlende Kaufpreisbelege bleiben separate Pendenz; keine Datenkorrektur in diesem Paket.

# WalletTracking 10.113 · Build 20261226-125400

10.113 (26.12.2026) · Loans/Rebounds: 27 Detailspalten mit ihrer Funktion angepassten festen Breiten, intern horizontal und vertikal scrollbar, per Tastatur fokussierbar. Bei vertikalem Scrollen innerhalb der Tabelle bleibt die Kopfzeile fixiert und läuft horizontal synchron mit den Spalten. Überschriften, lange Collateral- und Contract-Adressen, Raw-Event-Parameter und exakte Mengen können innerhalb der Zelle umbrechen; keine abgeschnittenen oder überlagernden Werte. Summary, Options-/Extended-Belege, Berechnung, Daten, RPC, SQL, Edge und Cron bleiben unverändert.

DEV 10.112 installiert; isolierte SQL-Abnahme 10/10, Edge 12/12, API-Regression und Nachbackup bestanden. Der begrenzte Replay bestätigte 23/23 Extended-Vorgänger (22 Legacy, 1 Options); 84 Cache-Kandidaten, 62 verified, 22 not_option, 72 Options-IDs unverändert (52 Loans, 20 Rebounds). Browser: 52 Loans, davon 51 ohne Rückzahlungsbeleg, 0 zurückbezahlt, 1 durch Extended abgelöst, 23 Extended. #1433 → #28586 beidseitig belegt; Principal ohne abgelöste Position 77’897.09 vUSD; Rückzahlung (Modell/Beleg) 54’424.08 vUSD, nicht als tatsächliche Rückzahlung verifiziert. 26’371.94 vUSD bereits erfasster neuer Contract-Mint und 346’233.651037503560911702 VOW weitergeleitetes Alt-Collateral. Rohdaten, Claims, Darlehen, Kurse und Tagesstand unverändert. Browserbefund: rechte Spalten der Detailtabelle überlagerten sich. 10.113 behebt nur diese Darstellung und hält die Kopfzeile beim Scrollen in der Tabelle sichtbar; erneute Safari-Abnahme offen. Marktstart/Laufzeit, tatsächliche Rückzahlungen und GOLD-Bezugsgebühren, Referral-TLN-IDs, fehlende Detail-Snapshots und Apertum-Metadatenfehler weiterhin offen. Cron AUS, PROD unverändert.

# WalletTracking 10.112 · Build 20261226-115000

10.112 (26.12.2026) · Extended-Vorgänger aus exakt verknüpften Receipt-Logs: ein Options-Vorgänger und zwei Legacy-Empfänger-Varianten (Legacy-Event mit Null-Adresse oder ausdrücklich ausgewiesenem Transferziel). Identität immer Wallet + Contract + ID; alte VOW-Abgänge und neue GOLD-Burn-/vUSD-Mint-Events getrennt. Kein Rückzahlungsbeleg allein aus Ablösung; kein Wallet-Zufluss, keine Übernahme alter Schuld/Zinsen. Bestehende Options- und Claim-Belege bleiben unverändert; zusätzlicher Beleg im bestehenden Receipt-Stage über dieselbe Queue, keine neuen Tabellen/Jobs. Browser lädt nur persistierte Belege.

DEV 10.111 installiert; 84 Cache-Kandidaten: 62 verified, 22 not_option, 72 Options-IDs (52 Loans, 20 Rebounds). 23 Extended-Receipts kanonisch gelesen: #1433 → #28586 im Options-Contract, 15 Legacy-Route mit Null-Recipient, 7 mit explizitem VOW-Recipient im Legacy-Event; letzte Variante im neuen Parser abgedeckt. #1433 wurde beim Swap am 25.05.2025 nicht durch die Wallet zurückbezahlt; Ablösung am 25.07.2026 durch #28586 belegt. Erwartet 23 Vorgängerbelege nach 10.112-Replay (noch nicht persistiert). Vorprüfung, Installation, begrenzter Replay und Browser-Test offen. Marktstart-/Laufzeit-, tatsächliche Rückzahlungs- und GOLD-Bezugsgebührenbelege, Referral-TLN-IDs, unvollständige Detail-Snapshots und Apertum-Metadatenfehler weiterhin offen. Cron AUS, PROD unverändert.

# WalletTracking 10.111 · Build 20261224-231100

10.111 (24.12.2026) · TLN+-Options: kanonisch belegter vUSD-Contract-Transfer statt Mint (Funding-Contract 0x28f21…ca031). Typ 1: 2x Option und separater exakt belegter 18-%-Wallet-Abgang; Typ 2: 0.25x Option ohne Wallet-Abgang bei Eröffnung. Options-Event, Funding-Event, Log-Reihenfolge, Burn, Beträge, Wallet und Call-Argumente müssen übereinstimmen. Mint und Contract-Transfer, Wallet-Zufluss und separate Vorauszahlung werden getrennt angezeigt. Keine automatische Rückzahlungs- oder Steuerklassifikation. Einmalige erneute Prüfung historischer unresolved-Belege mit passendem Contract/Selector über dieselbe Receipt-Lease; alter Beleg im Audit, bestätigte Belege und Claims geschützt. Keine neuen Tabellen/Jobs.

DEV 10.110 installiert, Options-Receipt-Lauf: 84 Cache-Kandidaten, davon 59 verified, 22 not_option, 3 unresolved; 69 Options-IDs. Die drei kanonisch erneut geprüften Belege sind IDs 1433 und 5855 (Typ 1) sowie 10991 (Typ 2): 7’440 TLN+ Burn, 7’880 vUSD Contract-Transfer, 0 Mint, 0 Wallet-Zufluss, 1’238.40 vUSD separate Vorauszahlung. Erwartung nach 10.111-Replay: 62 verified, 22 not_option, 72 IDs (bei unverändertem Cache). Kein Vollständigkeitsnachweis, keine Rückzahlungen nachgewiesen. DEV-Vorprüfung, Installation, begrenzte Wiederprüfung, Browser-Abnahme offen. Lifecycle, Rückzahlung, Marktstart, Extended, GOLD-Bezugsgebühr, Referral-TLN-IDs und fehlende Detail-Snapshots weiterhin offen; Apertum-Metadatenfehler separat. Cron AUS, PROD unverändert.

# WalletTracking 10.110 · Build 20261224-140000

10.110 (24.12.2026) · Loans/Rebounds lesen persistente Options-Belege aus der bestehenden Receipt-Stage; keine direkten Provider-Aufrufe im normalen Tab. Fehlende Belege werden als Prüfstand ausgewiesen, nicht als nachgewiesene Nullbestände.

Optionen aus TLN+/TLNGOLD-Burn und vUSD-Abgang an den Options-Contract werden über die vorhandene RAW-/Receipt-Replay-Queue ermittelt. Das Backend prüft Wallet, kanonische TX/Receipt/Block-Identität, Zeitpunkt, einzelne Options-ID und tatsächliche Logs; gespeicherte Nachweise sind einmalig je Wallet/TX, keine neue Tabelle, kein zusätzlicher Cron. Manuelle DEV-Abnahme nutzt options-proof-10110, jeweils einen vorhandenen Kandidaten über dieselbe Lease. Der reguläre Tages-Replay nutzt dieselbe Auswahl automatisch nach Freigabe der Zeitjobs. Der Browser liest nur eigene Wallets über wallet-private/tln_options_read_10110; das gemeinsame Options-Core-Modul wird per tools/sync-options-core-10110.mjs in den Browser synchronisiert. Vorhandene kanonische Claims bleiben geschützt. Rebounds haben keine eigene Rückzahlung; unbekannte Types, fehlende Rückzahlungen, Marktstart und Extended-Ketten bleiben offen.

Der Belegstand ist kein Vollständigkeitsnachweis. Keine erneute Voll-Discovery beim Öffnen, kein Abbau des DEV-Netzwerkschutzes. Keine pauschale steuerliche Einordnung, VOW-Bezugsgebühr nur tatsächlich belegt. Admin-Diagnostik im isolierten technischen Test bleibt separat.

# WalletTracking 10.109 · Build 20261223-223400

10.109 (23.12.2026) · Loans: eine Position je Wallet, Options-Contract und Options-ID. Mehrere Eröffnungs-Events derselben Transaktion werden einzeln mit TLN+/TLNGOLD-Burn, vUSD-Mint und Wallet-Zufluss dargestellt.

Der vorhandene zentrale Loan-Engine prüft das exakte Options-Event, Scope, Receipt-Identität, Index und jeweils eindeutig zugeordneten Burn und Mint. Raw-Mengen bleiben als Ganzzahlen erhalten. Alte Cache-Version v3 wird einmal aus vorhandenen TX-Hashes neu belegt und Lifecycle neu geprüft; gleicher Cache-Key, kein zweites Register. Bei einem Prüffehler bleibt der persistente Belegstand unverändert. Options-Rebounds sind keine eigenen Darlehensrückzahlungen. Keine Rückzahlungszuordnung ohne exaktes Event, Principal und Wallet-Abgang. Kein abgeleitetes Alt-/Neu-Verhältnis oder VOW-Collateral aus beliebigen Logs.

Optionen und Rebounds sind von den besicherten TLN-Darlehen unter Darlehen & Collateral sowie von Claims getrennt. Gold-Verarbeitung ist kein Cave-Reward-Eingang. Historischer Cave-Claim mit 20 % VOW-Gebühr ist seit 10.88 im Claim-Pfad vorhanden; Browser-Abnahme mit realen Belegen bleibt offen. Keine neue Steuerklassifikation.

# WalletTracking 10.108 · Build 20261223-164900

10.108 (23.12.2026) · Staking/Rewards und Referral Rewards zeigen bestätigte TLN-Eingänge auch ohne Staking-Detail-Snapshot. Ein fehlender Positionsnachweis bleibt separat ausgewiesen.

Die Projekt-Tabs lesen dieselbe geprüfte Antwort von tln_claims_read_1085 wie Claims, unabhängig von Seite und Zeitraum. Je Wallet, Kategorie, Transaktion und Token zählt der Beleg einmal. Der Referral-Beleg liefert Partner und Level. Ältere Summen ergänzen nur fehlende Token. Bei lückenhaften Quellen kann die sichtbare Summe unvollständig sein.

Für bekannte Rewards ist keine Erst-Discovery nötig. Die Positionsermittlung bleibt separat. Käufe und Wallet-Transfers zählen nicht als Rewards. Der TLN-Eingang erzeugt keinen zusätzlichen USD-Ertrag.

# WalletTracking 10.107 · Build 20261223-163600

10.107 (23.12.2026) · Referral-Rewards und Claims verwenden gemeinsame Regeln für Mint-Betrag, Elternkette und Zuordnung. Bei überlappenden Quellen hat der gespeicherte Nachweis je Wallet, Transaktion und Token Vorrang. Übersicht und Detailtabelle verwenden dieselben Referral-Zeilen.

js/tln-reward-verification-core.js ist die gemeinsame Quelle. Nach Änderungen node tools/build-tln-reward-edge.mjs ausführen und die erzeugte index.ts mitliefern. Die aktuelle Teamstruktur und der historische Beleg lesen unterschiedliche Daten. Bei den drei unterstützten TLN-Staking-Routen bleibt die Blockprüfung allein für die Buchung zuständig. Sie verwendet den bestehenden historischen Worker und dessen atomare SQL-Funktion. Kein neuer Job, keine Migration. Andere Token behalten ihren bisherigen Abschlussweg.

Ein bereits bestätigter Referral erscheint auch unter Claims. Das ist dieselbe Auszahlung. Die TLN-Bewertung erfolgt erst bei Einlösung. Überweisungen und eigene Käufe oder Swaps sind keine Referral-Rewards.

# WalletTracking 10.106 · Build 20261223-161200

10.106 (23.12.2026) · Historische TLN-Referrals aus zwei weiteren Staking-Verträgen. Bei direktem Staking und beim Staking über einen Wrapper werden Einsatz, Ereignisse, TLN-Mint und historische Elternkette geprüft. Der Aufrufer muss eine andere Wallet sein. Die Bewertung bleibt bis zur Einlösung aufgeschoben.

Überweisungen anderer Wallets und eigene Käufe oder Swaps wie VOW → TLN+ bleiben ausserhalb der Claims und Ertragssummen. Sie bleiben für die Mengenbilanz erhalten. Ein Mint allein belegt keinen Reward.

Die Migration ersetzt die Kandidatenauswahl, nächste Aufgabe und Speicherung der 10.105-RPCs. historical-referral-10105 prüft je Aufruf einen Beleg, auch nach der Tagesphase facts. 0x85f82230…0aa5f8 mit 0xa694fc3a und 0x98e2c67a…8f3703 mit 0xa7d545db ergänzen den bisherigen Legacy-Vertrag. Der beim Abruf festgestellte Vertrag muss beim Speichern noch zum Beleg passen. Vorläufige Mints werden nach Prüfung durch den bestätigten Claim ersetzt.

# WalletTracking 10.105 – Historische TLN-Referral-Rewards

Build 20261223-154845 · 23.12.2026 15:48:45 CET

10.105 (23.12.2026) · Historische TLN-Eingänge aus fremden Legacy-LPT-Stakings. Der bisherige Nachlauf liess die Prüfung der Referral-Kette offen. Die Anzeige berücksichtigt jetzt bereits den belegten Mint und zeigt nach der historischen Prüfung das bestätigte Level. Der Eingang bleibt bis zur Einlösung ohne USD-Ertrag. Bei der LPT-Einlösung zeigt die Zeile auch die eingesetzten TLN.

Der geschützte Modus historical-referral-10105 prüft pro Aufruf einen Kandidaten aus der Receipt-Stage für 0xa694fc3a am Legacy-LPT-Vertrag. Auch nach der Phase facts des Tagesworkers. Geprüft werden die eigene Empfängeradresse, der fremde Staker, der LPT-Einsatz, Receipt, Blockzugehörigkeit, TLN-Log und der SmartNode-Pfad über nodeIdOf, nodeRefererOf und nodeUserReferrerOf am exakten BSC-Block. Die Reihenfolge der Mint-Empfänger muss mit dem Pfad übereinstimmen. Die Menge folgt dem Wallet-Log. Weder aktuelle Teamdaten noch Prozentsätze ersetzen den Nachweis. Bis 20 Stufen, 63 RPC-Aufrufe und Zeitlimit pro Fall. Ausstehende Fälle werden frühestens nach einer Stunde erneut geprüft.

# WalletTracking 10.104 – Darlehen & Collateral

Build 20261223-123520 · 23.12.2026 12:35:20 CET.

10.104 (23.12.2026) · Darlehen & Collateral. Die gemeinsame Auswertung trennt belegte besicherte TLN-Bezüge und zugeordnete Rückzahlungen vor der Berechnung sämtlicher Claim-Summen ab. Ursprüngliche Staking-Rewards bleiben mit ihren eigenen Transaktionen erhalten. Der separate Tab zeigt Positionen, Belege, BNB-Kosten, historische USD-Werte und Bestände zum 31.12. in Schweizer Zeit. Keine abschliessende steuerliche Qualifikation.

Erkennung für bestehende und neue eigene Wallets mit bestätigtem Bezug und aktualisiertem ERC20-Verlauf erc20-history-v1. Der eingeschränkte Reward-Scan allein genügt nicht. Der geschützte Modus loan-return-10104 verarbeitet pro Aufruf höchstens eine Transaktion. Automatisch auch nach einer Replay-Phase des Tagesworkers. Kein neuer Zeitjob. Rückgaben stehen im zugriffsbeschränkten Cache tln_vow_loan_returns_10104. Bei fehlendem Beleg oder Preis erneute Prüfung nach einer Stunde. Unvollständige Historie, abweichende Contract-Muster und Teilrückzahlungen nicht als vollständige Tilgung behandeln. Offen bezeichnet den verfügbaren Belegstand.

# WalletTracking 10.103 – Gas- und Servicekosten

Build: 20261223-115102 · 23.12.2026 11:51:02 CET.

10.103 (23.12.2026): Reine Anzeigeänderung: Gas- und Servicekosten in Summen und Detailspalte, darunter Netzwerkgas und Servicebetrag einzeln; historische BNB-Bewertung, Netto, Filter, Gebühren- und Collateral-Rollen unverändert. DEV 10.102 R3 installiert (4/4 isolierte SQL-Tests, 12/12 Offline-Edge-Tests, API-Regression und Nachbackup bestanden). Einlösungs-Reproof: 69 zusätzliche bestätigte Vorgänge (53 vUSD, 14 vUSD mit Collateral, 2 TLN+); zwei Nachprüfungen nicht eindeutig, keine fälligen Reproof-Kandidaten mehr im bisherigen Scope. Browser: 53 vUSD-Einlösungen vollständig bewertet, Brutto 4759.53 USD, Gas und Service 40.12 USD, Netto 4719.41 USD. Offen: Browser-Abnahme der 14 Collateral-Fälle und der neuen Beschriftung, unabhängige Historienabdeckung, verbleibende Receipt-/Kosten-Retrys, nicht eindeutig klassifizierte TLN-/TLNx-Eingänge, TLNGOLD-Verarbeitung und MR-Token-Nachweis. DEV-Cron AUS, kein PROD.

# WalletTracking 10.102 – Historische TLN-Einlösungen

Build: 20261223-111043 · 23.12.2026 11:10:43 CET.

10.102 (23.12.2026): DEV 10.101 installiert; die 11 unabhängigen Referenz-Receipts wurden geprüft. Neue enge Einlösungsnachweise: tln_vusd_redemption (53 Kandidaten; tatsächlicher vUSD-Wallet-Zugang nach Transferreduktion, keine zusätzliche Claim-Gebühr), tln_vusd_collateral_redemption (14 Kandidaten; VOW-Collateral-Einlage separat zum historischen Kurs, nicht als Gebühr oder Abzug vom Netto; tatsächlicher vUSD-Zugang), und direkter Wrapper tln_plus_redemption (4 Kandidaten; gleicher Claim-Typ wie bisher). Exakte Transfer-/Event-/Call- und Blockidentität erforderlich; keine generelle Klassifizierung nach Selector. Reproof einmalig für passende, bisher nicht nachgewiesene Receipts; alte Nachweise und Zahlungsrollen werden beim erfolgreichen Reproof auditiert, bei nicht eindeutigem Resultat bleiben sie erhalten. Keine pauschale 1,6%-Annahme für v$; keine USD-Parität unterstellt. TLN und TLNx bleiben bis Einlösung aufgeschoben; individuelle Reward-Herkunft/Los-Zuordnung nicht bewiesen. TLNGOLD: VOW-Claim-Gebühr laut User 20%, ausschließlich tatsächliche belegte VOW-Zahlung bewerten, keine Rückrechnung. Offen: isolierte SQL-Abnahme, DEV-Installation, kontrollierter Replay und historische Kurs-/Kostenbewertung; Referral-Mints, sonstige TLN-Eingänge, TLNGOLD-Verarbeitungsfälle, offene Retry-Einträge, historische Abdeckung und PROD-Freigabe. DEV-Cron AUS.

# WalletTracking 10.101 – TLN-Ausgänge nachprüfen

Build: 20261222-231334 · 22.12.2026 23:13:34 CET.

10.101 (22.12.2026): DEV 10.100 erfolgreich installiert, Browser-Filter und separate Einlösungszeilen bestätigt. Diagnose der Wallet fa6d7ac6: 170 nachgewiesene TLN-Mints 171624.92535547 TLN, 66 nachgewiesene TLN-Einlösungen 97484.47563500 TLN; 22 weitere unklassifizierte TLN-Mints 99578.10716706 TLN, drei sonstige Eingänge; 71 unklassifizierte TLN-Ausgänge, davon 67 ohne Receipt und Retry-Eintrag aufgrund des bisherigen reinen TLNx-Ausgangsfilters. 10.101 erweitert SQL-Lease und Worker-Scope auf TLN-Ausgänge (bestehende TLNx-Ausgänge und Reward-Eingänge unverändert), prüft sie aus den vorhandenen RAW-Caches über NodeReal mit kanonischem Transaktions-/Receipt-/Blockbeleg und speichert auch reine TLN-Ausgänge als beobachtete, nicht klassifizierte Zahlungsflüsse. Kein neuer Claim-Typ; keine automatische Einlösung, Gebühren-, Collateral- oder Reward-Zuordnung, keine Änderung bestätigter Nachweise, kein RAW-Neustart, keine neue historische Abdeckung, keine Cron-/PROD-Änderung. Offen: isolierte SQL-Abnahme und DEV-Installation 10.101, kontrollierte Nachprüfung der 67 Ausgänge, fachliche Prüfung der 22 Mints und vier unbestätigten TLN+-Umwandlungen, TLNx-Mint (2612.5 TLNx) und individuelle Reward-Herkunft/Einlösungszuordnung; keine FIFO-Annahme. Ein bisheriger Receipt-Retry mit drei Fehlversuchen ist frühestens 23:38:53 CH erneut fällig. Historische Preisroute-Ausnahmen, unabhängige Historienabdeckung, vUSD-Tagescheck und PROD-Freigabe weiterhin offen.

# WalletTracking 10.100 – Claims-Filter

Build: 20261222-223901 · 22.12.2026 22:39:01 CET.

10.100 (22.12.2026): DEV 10.99 erfolgreich installiert; Edge 12/12, API-Regression, Vor-/Nachbackup bestanden. Historische Claims erhalten zwei kombinierbare lokale Filter: technischer Claim-Typ (nur DEV-Origin http://127.0.0.1:3000; aus aktuell geladenen Typen, inklusive Claim-Typ nicht verfügbar) und Bewertung bei Einlösung (alle, aufgeschobene TLN/TLNx-Einträge, nicht aufgeschobene Einträge). Wallet- und Zeitraumfilter gelten zusätzlich. Beide Zusatzkriterien müssen beim selben Eintrag erfüllt sein; bei mehreren Einträgen bleibt die ganze passende Transaktion sichtbar. Summen, Anzahl und Pagination beziehen sich auf alle vollständigen ausgewählten Transaktionen, Kosten werden nie pro Token aufgeteilt. Filterwechsel setzt Seite auf 1, Login-/Logout-Reset verwirft Filter, erneutes Laden beachtet die Auswahl. Leerresultate werden als Filterergebnis, nicht als fehlende Historie angezeigt. Keine neue Provider-Abfrage, kein Schreibvorgang, keine SQL-/Edge-/Cron-Änderung. Separat: laut letztem Receipt-Status ein offener Retry ab 22:31:26.518896 CH; ab 22:31:27 mit bestehendem DEV-Provider-Runner --run replay --steps 1 prüfen, Ergebnis noch offen; nicht mit unabhängig vollständiger Historie gleichsetzen. Offen: Installation/Browser-Abnahme 10.100, Ergebnis der Receipt-Wiederholung, fachliche Zuordnung 250 TLN+ und weitere Claim-Klassifikationen, unabhängige Historienabdeckung, vUSD-Tagescheck, PROD-Freigabe.

# WalletTracking 10.99 – DEV-Claim-Typ anzeigen

Build: 20261222-222656 · 22.12.2026 22:26:56 CET.

10.99 (22.12.2026): DEV 10.98 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Live-Check: no_due_claim, 89 valued und ein historischer TLN+-Claim mit belegten Kosten ohne Reward-Kurs; DEV-Cron AUS. Browser zeigt 3/3 eigene EVM-Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, zwei historische No-Route-Fälle; bekannte Brutto-USD 80'303.39, Kosten inkl. Servicebetrag 39.64 USD, Netto vollständig bewerteter TX 80'264.62 USD. Diese Beträge sind keine vollständige verifizierte Historie. Auf Wunsch wird in der Spalte Erhalten unter der fachlichen Bezeichnung der exakte gespeicherte interne claimProof1085.kind angezeigt (z. B. tln_plus_stake_bonus_mint für 250 TLN+ in TLN 2). Das ist eine WalletTracking-Klassifizierung aus dem Receipt-Nachweis, kein wörtlicher Smartcontract-Text. Anzeige ausschliesslich am lokalen DEV-Web-Origin http://127.0.0.1:3000, Legacy/fehlender Typ wird nicht erfunden; kein zusätzlicher Provider-Aufruf. Authentifizierter Own-Wallet-Read gibt nur den kompakten Typ bestätigter, konfliktfreier Ledger-Einträge mit; abweichende Diagnosefelder identischer Doppelwallets beeinflussen die Summen nicht. Klassifizierungsregeln, Preise, Kosten, Datenspeicherung und Cron unverändert. Offen: DEV-Installation und Browser-Abnahme 10.99, fachliche Prüfung des 250-TLN+-Stake-Rewards (Bonus vs. Staking), verbliebener Receipt-Retry laut letztem Status, Klassifikation weiterer Flows, unabhängige Historienabdeckung, vUSD-Tagescheck und spätere PROD-Freigabe.

# WalletTracking 10.98 – Historische Claims: belegte Kosten ohne Reward-Kurs

Build: 20261222-215147 · 22.12.2026 21:51:47 CET.

10.98 (22.12.2026): DEV 10.97 erfolgreich installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Live-Abnahme: alle vier eigenen EVM-Wallets bis Alchemy-Zielblock 140'807'230 durchsucht, 771 Reward-Transferkandidaten, 415 TX-Kandidaten, 414 reviewed, ein Receipt-Retry offen (2 Versuche, frühestens 22:31 CH); unabhängige Historienabdeckung bleibt ausdrücklich false. 261 historische Facts done; Browser für eigenes Konto 3/3 Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, 89 vollständig bewertete TX, bekannte Brutto-USD 80'303.39, Gas inkl. Servicebetrag 38.78, Netto 80'264.62; zwei TLN+-Rewards ohne nachgewiesene historische V2-Preisroute. Block 44'175'024: TLN+-Yield, Preis nicht verfügbar, Kostenbeleg 0.863503326024234 USD Gas inkl. Servicebetrag, Retry trotz nachgewiesener Preisabsenz. Neue SQL-Auswahl: unter unverändertem 1093-Preisroutenbeweis, exakt belegtem TX-Block, ohne widersprechenden Reward-Kurs und mit allen benötigten Kosten-Preispunkten kein erneuter Kostenlease (bestehendes physisches Retry-State pending bleibt erhalten; logischer Abschluss kosten_belegt_ohne_rewardkurs). Bei fehlenden Kostenpunkten bleibt der Kostenjob fällig gemäss Backoff und liest nur bekannte Preis-Punkte bzw. sucht fehlende Kostenpreise; keine erneute Archivsuche für den nachweislich fehlenden Reward-Kurs. Bei Registry-Wechsel, Konflikt oder neuem Preis greift diese Sperre nicht mehr. Kein Setzen des Reward-Kurses auf null/0 USD als Preis, keine Brutto-/Nettofiktion. Cache-only Ledger berechnet belegte Gebühren/Gas/Collateral beim no-route-Fall aus den SQL-seitig sachlich begrenzten exakt blockgleichen Preis-Punkten und dem verifizierten Receipt; keine Übernahme beliebiger pending-Valuation-JSON, keine Doppelzählung, Datumsnachweis zwingend. Mixed Stake/Claim (250 TLN+ bei Block 43'914'121) bleibt ohne Kostenzuordnung; kein fiktiver Nettoertrag. TLN/TLNx-Originaleinträge heissen Bewertung bei Einlösung statt Einlösung ausstehend; keine Aussage über offene/eingelöste Lots. Gas-Spalte benennt Servicebetrag ausdrücklich, offene Nachweise/Kurse beziehen sich auf die Anzeige und nicht auf die gesamte Receipt-Inventur. Bestehende Claim-Beweise, historischen Preis-Punkte und Caches unverändert; keine neuen Tabellen, kein Cron, kein PROD. Offen: SQL-Abnahme auf isolierter DEV-Kopie, echter Kostenjob und Browser (erwartet zusätzlicher bekannter Gas-Teilbetrag, Netto unverändert bei unverändertem Datenstand), letzter Receipt-Retry, separate unabhängig vollständige Historienabdeckung, weitere unverified Claim-Varianten und Lot-Zuordnung, MR-Kette/Contract, vUSD-Tagescheck; keine PROD-/Cron-Freigabe. Lokale Node-Regression: 520/529 bestanden; dieselben neun Altfehler aufgrund fehlender Dokumentations-/Hilfeartefakte und Generatoren in der Arbeitskopie wie bei 10.97 (516/525). Alle vier neuen Regressionen bestanden; PostgreSQL-Ausführung erst auf der isolierten DEV-Kopie.

# WalletTracking 10.97 – Reward-Discovery und unabhängiger Claim-Beleg

Build: 20261222-161234 · 22.12.2026 16:12:34 CET.

10.97 (22.12.2026): DEV 10.96 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Die Live-Diagnose belegt: Alchemy filtert die acht BSC-Tokenverträge über die ganze Historie; beim dichten SIS-Wallet null Reward-Transfers gemeldet, NodeReal liefert bei grossen expliziten Blockbereichen RPC -32000 bzw. beim unbeschränkten Index wiederholt Timeouts. Bis zu 6'000 unbeschränkte NodeReal-Eingangszeilen lagen ausserhalb des Reward-Scopes; weitere Seiten blieben offen. Beim bekannten Reward-Wallet stimmen fünf Ein- und fünf Ausgänge nach lokaler Filterung überein. Kein neuer Scope-Cursor und kein Claim durch diese Diagnose gespeichert. 10.97 trennt deshalb Kandidatensuche und Einzelbeweis: Alchemy-Discovery ab Genesis im neuen separaten Cache und Audit (alchemy-index-only-v1, coverage_verified zwingend false), separater Retry je Wallet, kein NodeReal-Transferindex im Tages-RAW. Konstanter Token-Scope wie 10.96, keine Sender-/Staking-Contract-Allowlist für Discovery; MR bleibt bis belegter Kette/Adresse offen. Alchemy: je zwei Abfragen pro Richtung (Discovery und exakte Präfix-Abfrage), zweimal stabiler Head-Hash, maximal sechs RPCs, 125 Zeilen je Richtung, 250 pro Commit, 24-Block-Überlappung, Lease-/Wallet-/Cursor-CAS und 14,5 s Budget. Bei unvollständigem Fenster, fehlenden alten Überlappungszeilen oder Konflikt kein Commit. Provider-Index-Fortschritt ist ausdrücklich kein unabhängiger Vollständigkeitsnachweis, auch bei null Treffern und Erreichen des Head. Replay aus altem allgemeinem, altem Dual-Index- oder neuem Discovery-Cache: NodeReal liest Transaktion, erfolgreiches Receipt und kanonischen Block (maximal drei Kern-RPCs, gemeinsames 12-s-Budget), prüft Block-/Transaktionshash, Aufnahme im Block und Logzuordnung; exakte Wallet-Transfers und vorhandene fachliche Claim-Regeln bleiben zwingend, kein Alchemy-Receipt-Fallback. Neue historische Receipts tragen die NodeReal-Quelle und den Blockhash; fehlender Nachweis bleibt im Retry. Unbekannter auszahlender Smartcontract allein erzeugt keinen Claim. Bereits bestätigte Claims, Preise, alter allgemeiner RAW-Cache, Dual-Index-Cache/Audit und dessen Retry-Zustand bleiben erhalten. Historische TLN-/TLNx-Einlösung, Kosten und Preisregeln unverändert; MR, weitere Claim-Varianten und vUSD-Tagescheck offen. Tageslimit, Guard, DEV-Cron AUS und PROD unverändert. Offen: isolierte SQL-Abnahme dieser Migration auf DEV-Kopie, echte Discovery-Audits pro Wallet, echte unabhängige Receipt-Prüfung und Browser-Abnahme. Unabhängige vollständige Historienabdeckung bleibt separate Pendenz; keine Freigabe des schreibenden Cron und keine automatische Vollständigkeitsmeldung.

# WalletTracking 10.96 – Historische Reward-Token statt allgemeiner Wallet-Transfers

Build: 20261222-114716 · 22.12.2026 11:47:16 CET.

10.96 (22.12.2026): DEV 10.95 installiert (Edge 12/12, API-Regression, Nachbackup); vier eigene EVM-Wallets, drei am Tages-Head 140'807'230, eines bei Block 7'877'671 mit 2'916 Transfers, davon 2'876 SIS; keine RAW-Fehler. 46 proven Receipt-Einträge, davon aufgeschobene ursprüngliche TLN-Rewards eingeschlossen; 45 historische Facts done. SIS ist kein registrierter TLN/VOW-Reward-Token und bremst den generischen ERC20-Scan. Die Claim-Tagesphase RAW verwendet deshalb einen separaten, unveränderlich versionierten BSC-Token-Scope (reward-bsc-1096-v1): TLN, TLN+, TLNGold, LPT, PCLP, TLNx, bestehender Legacy-LP-Nachweiskandidat und v$ (Einlösung). Keine Einschränkung auf bekannte auszahlende Smartcontracts; Adressen gelten für Token-Verträge, nicht für Sender oder aufgerufene Verträge. MR aus VOW.ID bleibt ausdrücklich offen, bis Kette und Token-Vertrag belegt sind. Keine Erkennung nach Symbol. Bei neuen Token-Adressen neuer Scope mit Genesis-Rückscan, niemals alten Cursor blind übernehmen. Zwei neue service-only RLS-Tabellen tln_vow_claim_scoped_raw_1096 und tln_vow_claim_scoped_raw_audit_1096; kein Löschen/Reset oder Umschreiben des bisherigen erc20-history-v1-Caches. Der scoped Erstimport beginnt für jede eigene EVM-Wallet bei Block 0; bestehende Receipt-/Claim-/Facts-Daten bleiben erhalten. Replay liest beide Quellen, bestehender TX-/Wallet-Retry verhindert Doppelverarbeitung; der vollständige Receipt-/Claim-Nachweis bleibt Voraussetzung (unbekannte auszahlende Contracts können unverified bleiben). v$-Eingänge nur Kandidaten, keine automatischen Claims. Beide Anbieter erhalten identische contractAddresses-Filter; jedes Ergebnis wird erneut auf den Scope geprüft. Vollständiger Multimengenvergleich, 24-Block-Überlappung, stabiler doppelter Head-Hash, globaler Tageslease, Wallet-Verschlüsselungs-CAS, max. 125 Transfers je Richtung, 250 je Commit, sechs NodeReal-Seiten je Richtung à 1'000, maximal 20 RPCs, 14,5 s Proof-Zeitbudget. Bei fehlendem Nachweis kein Commit; beim fälligen Retry desselben Tags begrenztes Fenster von höchstens 100'000 Blöcken, weiterhin Doppelbeweis. Dichte Einzelblöcke, 50'000-Zeilen-Grenze und Provider-Timeouts bleiben mögliche Grenzen. Der bisherige manuelle allgemeine RAW-Modus bleibt getrennt; keine automatische Vollständigkeitsmeldung. Der bestehende Tagesplan/Backoff und Guard bleiben unverändert, DEV-Cron AUS, kein PROD. Offen: isolierte SQL-Abnahme auf DEV-Kopie, Live-Provider-Abnahme der gefilterten Abfragen und tatsächlicher Scope-Audit/Cursor-Fortschritt, vollständige RAW-/Replay-/Facts-/Cost-Historie, weitere Claim-Klassifikationen (einschl. MR), Browser und vUSD-Tagescheck. Lokale Tests: 505/514 bestanden, genau dieselben neun Altfehler aus fehlenden Hilfe-/Dokumentationsarchiven und Generatoren in der verfügbaren Arbeitskopie. Die isolierte PostgreSQL-Abnahme sowie reale Provider-Filterprobe stehen noch aus.

# WalletTracking 10.95 – Grössere unabhängige NodeReal-Seiten

Build: 20261221-211720 · 21.12.2026 21:17:20 CET.

10.95 (21.12.2026): DEV 10.94 installiert und abgenommen (isolierte SQL-Tests 3/3, Edge 12/12, API-Regression, Nachbackup). Der erstmals gespeicherte kleine Indexed-Bereich mit nur 301 neuen Blöcken und 125 übereinstimmenden Transferzeilen bestätigt die 10.94-Korrektur. Vier eigene EVM-Wallets; letzter Probe-Stand: Cursor 7'843'916, 72'149'008, 137'867'387 und 140'655'478, eines am Tages-Head 140'655'478. Dichte ältere ERC20-Transfers (u.a. SIS, ohne Projekt-/Staking-Registry-Treffer) müssen bei der unabhängigen aufsteigenden NodeReal-Pagination gelesen werden; sie werden nicht pauschal ausgefiltert. Die rein lesende Realprobe mit 256 vs. 1'000 Zeilen pro NodeReal-Seite bestätigte bei 1'000 alle drei noch offenen Kandidatenfenster: 2'268, 29'008'436 und 2'788'091 neue Blöcke, insgesamt 31'798'795 Wallet-Blöcke; 147, 225 und 10 identische Transferzeilen, jeweils drei NodeReal-Seiten und elf RPC-Aufrufe, ohne Konflikte oder fehlende Überlappung. Mit 256 Zeilen waren zwei Fenster unvollständig, das dritte benötigte 18 RPC-Aufrufe und zehn NodeReal-Seiten statt elf und drei. Die Probe änderte weder RAW-Cursor noch Claim-Daten. 10.95 übernimmt exakt die getestete Seitengrösse in der Anfrage, der Antwort-Längenprüfung und der Erkennung voller Seiten ohne Fortsetzung. Pro Richtung weiterhin höchstens sechs NodeReal-Seiten, maximal 20 Blockchain-RPC-Aufrufe, 14,5 s belegbares Indexed-Zeitbudget (ggf. kürzer durch Gesamtlaufbudget), unveränderte Alchemy-Grenze 125 je Richtung und 250 zu speichernde Zeilen insgesamt. Vollständiger unabhängiger Multimengenvergleich, 24-Block-Überlappung, Head-Hash, Lease/CAS, Rückfallpfad, Cachegrenze, Scope und Guard bleiben unverändert. Kein Skip, keine Änderung der SQL-Speicherfunktion oder der kanonischen Claim-Regeln. Offen: Installation und echte auditierte Speicherung auf DEV 10.95, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen, Browser-Abnahme und vUSD-Tagescheck. Nicht nur erfolgreiche Worker-HTTP-Antworten, sondern Cursor und Audit kontrollieren. DEV-Cron AUS, Alchemy-Guard mit manueller CU-Überwachung, PROD unverändert.

Lokale Regression: 41/41 gezielte Tests; Gesamtsuite 497/506 bestanden, dieselben neun alten Hilfe-/Dokumentationstests (fehlende historische Archive/Generatoren im verfügbaren Arbeitsstand). Keine neue SQL-Migration; reale DEV-Abnahme nach Installation noch offen.

Ältere Angaben sind historisch.

# WalletTracking 10.94 – Dichte historische Claims schneller übernehmen

Build: 20261220-221712 · 20.12.2026 22:17:12 CET.

10.94 (20.12.2026): DEV 10.93 installiert und Provider-Check bestanden. TLN+-Bonus von 250 Token bleibt kanonisch; am historischen Claim-Block wurde die fehlende konfigurierte V2-Preisroute nachgewiesen (historical_no_route_verified; danach no_due_historical_fact), Browser zeigt korrekt Historischer Kurs nicht verfügbar. Letzter Browser-Stand: zehn Transaktionen, bekannte Bruttosumme 748.43 USD, Gas 1.02 USD, Netto nur vollständig bewertet 747.42 USD. Ein von vier eigenen EVM-Wallets erreichte den Tages-Head; drei haben noch Rückstand. Read-only-Diagnose 10.93: bei zwei dichten Wallets wurden 301 neue Blöcke (125 Transferzeilen, 12 RPCs) und 4’191 neue Blöcke (124 Zeilen, 12 RPCs) im begrenzten Zwei-Index-Versuch vollständig bestätigt; derselbe Kandidaten-Endblock wurde im installierten Verfahren wegen gain_too_small verworfen. Das dritte Wallet bestätigte im installierten Verfahren 531’580 Blöcke (140 Zeilen, 11 RPCs). Keine Speicherung durch die Probe. 10.94 trennt die Voraussetzung eines historischen Rückstands über 100’000 Blöcke von der Mindestgrösse eines einzelnen verifizierten Fensters. Ab einem neuen, vollständig bestätigten Block darf der vorhandene Indexed-Save mit Audit genutzt werden. Alchemy-Discovery über den bisherigen Bereich, unabhängige NodeReal-Folgeseiten, 24-Block-Überlappung, vollständiger Multimengenvergleich, Head-Hash-Gegenprüfung, 125 Zeilen je Richtung, 250 gesamt, RPC-/Zeitbudgets, Lease, CAS, Duplikat-/Identitätskontrolle und Rechte unverändert. Grosse Fenster bleiben möglich. Eine SQL-Migration ersetzt ausschliesslich die Mindestgewinn-Constraint im Audit und die entsprechende Prüfbedingung des Service-only-Save; alte Nachweise und Wallet-Daten bleiben erhalten. Regulärer adaptiver Scan bleibt Rückfallpfad. Keine Garantie über vollständige Historie oder gleichmässige Laufzeit: dichte Einzelblöcke, Provider-Timeouts, Pagination-Grenzen und 50’000-Zeilen-Cachegrenze bleiben zu überwachen. Offen: isolierte SQL-Abnahme, Installation, realer Audit-Nachweis kleiner und weiterer Fenster, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

Lokale Regression: 38/38 gezielte Tests; Gesamtsuite 494/503 bestanden, dieselben neun alten Hilfe-/Dokumentationstests (fehlende historische Archive/Generatoren im verfügbaren Arbeitsstand). PostgreSQL-Abnahme auf isolierter DEV-Kopie noch offen.

Ältere Angaben sind historisch.

# WalletTracking 10.93 – Historische Kursroute und Claims-Anzeige

Build: 20261220-212114 · 20.12.2026 21:21:14 CET.

10.93 (20.12.2026): DEV 10.92 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden). Der dichte RAW-Scan ist wieder vorangekommen (73 neue Blöcke, 72 Transfers, keine RAW-Fehler); vier eigene EVM-Wallets global, eines am Tages-Head, drei noch unvollständig. Browser-Abnahme mit drei eigenen EVM-Wallets für das angemeldete Konto: drei kanonische Claims (zwei LPT vollständig bewertet, 250 TLN+ Stake-Bonus am 11.11.2024 12:04:46 CH) und drei aufgeschobene TLN-Einträge. Bekannte Brutto-/Nettosummen 347.302712 / 346.773919 USD; Netto nur aus vollständig bewerteten Transaktionen. Am historischen BSC-Block 43914121 lieferte die Archiv-Preisroute für TLN+ keinen Preis; die aktiv konfigurierte V2-Factory meldete keine TLN+/VOW- oder TLN+/USDT-Pools, auch die zusätzlich geprüften fünf Quotetoken ohne Pool. Ein späterer Wert ist kein historischer Wert; fehlende Preisroute ist weder ein Nullwert noch ein Nachweis über sämtliche Märkte. 10.93 unterscheidet in der Facts-Queue eine unabhängig erneut bestätigte Abwesenheit sämtlicher TLN+/VOW- und TLN+/USDT-Pools der aktuellen V2-Konfiguration von temporären RPC-, Registry- oder Preisfehlern. Nur vollständige Nulladress-Antworten am exakten Block, gültiger Zeitnachweis, Registry-/Lease-CAS und unveränderte Fabrikliste erlauben die Speicherung des Nachweises je TX/Token/Block; kein Preisdatensatz, keine Schätzung, keine Wiederholung desselben Facts-Preisproblems. Konfigurationsänderungen können die Prüfung wieder öffnen; wenn später ein gültiger historischer Preis vorliegt, hat dieser Vorrang. Andere Token und vorhandene Kosten-/RAW-/Replay-Regeln bleiben unverändert. Anzeige: Historischer Kurs nicht verfügbar statt Preis/Zeit offen bei bestätigtem fehlendem Kursweg, offene Zeit und offene Kurse getrennt, bestätigte fehlende Kursroute separat gezählt. USD-Beträge auf zwei Nachkommastellen nur bei Darstellung gerundet, Tokenkurse weiterhin bis sechs, interne Werte unverändert. 250 TLN+ bleiben ein kanonischer Claim; gemischte Stake-/Claim-Kosten weiterhin nicht zugeordnet. Kurzzeitiger Alchemy-Timeout vom 20.12. behoben beim erneuten Test, keine Provider-Fallback-Änderung. Offen: isolierte SQL-Abnahme 10.93, Installation, realer Facts-Nachweis und Browser-Abnahme, verifizierter vollständiger RAW-/Replay-/Facts-/Cost-Verlauf für alle Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

Lokale Regression: 111/111 gezielte Tests; Gesamtsuite 491/500 bestanden, dieselben neun alten Hilfe-/Dokumentationsfehler wie bei 10.92 (historische Archive/Generatoren fehlen im verfügbaren Arbeitsstand). Kein PostgreSQL-Livetest in dieser Umgebung; isolierter SQL-Rollback-Test auf DEV-Kopie erforderlich.

# WalletTracking 10.92 – Dichte RAW-Fenster und gemischte Stake-Rewards

Build: 20261219-202949 · 19.12.2026 20:29:49 CET.

10.92 (19.12.2026): DEV 10.91 installiert, SQL-Tageswechsel mit safeupdate und echte Tagesläufe bestätigt; 6 beschleunigte RAW-Fenster, 152'441'492 übereinstimmend geprüfte Wallet-Blöcke, 60 RPC-Aufrufe im Audit; ein Wallet am Tages-Head, drei noch offen. Ein dichtes Wallet scheiterte bei 100'000 bis 6'250 Blöcken an der 250-Zeilen-Grenze, ein temporärer 25-Block-Scan mit 250 Transfers pro Seite lieferte 16 vollständige Zeilen (ohne Speicherung). 10.92 behält 24 Blöcke Überlappung, verkleinert reguläre RAW-Fenster bei Überlast/Timeout um Faktor vier bis auf mindestens Überlappung plus einen neuen Block (typisch 25), maximal acht Versuche und unverändertes 25-Sekunden-Budget; begrenzte Scan-Aufrufe und 250er Provider-Seiten, keine Fortschreibung unvollständiger Fenster, unveränderte Guard-/ACL-/CAS-/Backoff-Regeln. Der reale BSC-Beleg im Block 43914121 zeigt 500 USDT Anlagebetrag, gleich grosse eingehende und sofort gestakte LP-Menge, 250 TLN+ direkt ins Wallet aus dem belegten Stake-Vorgang. Der enge neue Klassifikator prüft Wrapper-Aufruf, beide Stake-Ereignisse, Wallet-Flows und die beobachtete 2:1-Betragsrelation; andere Empfänger, Kapitalbewegungen und unbekannte Varianten zählen nicht als persönlicher Claim. Historische Brutto-Bewertung über vorhandene Facts-Route am Claim-Block; Transaktionsgas und 0,001 BNB sind in der Belegstruktur beobachtet, aber bei dieser gemischten Stake-/Reward-Transaktion nicht dem Claim zugerechnet, Netto bleibt bis zur Kostenregel offen. Die gezielte einmalige Replay-Wiederprüfung erfasst ausschliesslich vorher unverified/unsupported_native_value markierte Belege des exakt passenden Wrappers/Selectors; frühere Belege bleiben im Audit, bestätigte Claims werden nicht überschrieben. Kein Datenreset, keine Cron- oder PROD-Änderung. Offen: isolierte SQL-Abnahme 10.92, DEV-Installation, erneuter realer Scan und Reproof inkl. historischem Kurs/Zeit-Nachweis, weitere Claim-Typen, vollständige Historie und Browser-Abnahme. Ein nicht lösbares RAW-Fenster bleibt blockiert/backoff; keine manuelle Cursor-Fortschreibung.

Lokale Regression: 120/120 gezielte Tests; Gesamtsuite 486/495 bestanden, dieselben neun bereits im 10.91-Arbeitsstand fehlgeschlagenen Hilfe-/Dokumentationstests (fehlende historische Hilfearchive bzw. Generatoren). Keine neue Testabweichung; echte SQL-/DEV-Abnahme noch ausstehend.

Eine SQL-Migration; geänderte Edge Functions: tln-vow-reward-refresh und wallet-private (gemeinsame Claims-Projektion).

Ältere Angaben sind historisch.

# WalletTracking 10.91 – REST-kompatibler Claims-Tageswechsel

Build: 20261219-161447 · 19.12.2026 16:14:47 CET.

10.91 (19.12.2026): DEV 10.90 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Provider-Check komplett bestanden (Alchemy BSC, NodeReal BSC, Ethereum LPT Archiv, Ledger 4/4). Erster regulärer Claims-Job über HTTP scheiterte vor Lease-Commit mit SQLSTATE 21000 (keine neuen RAW-Fenster). Direkter SQL-Call ohne REST-Schutz war erfolgreich; mit derselben PostgreSQL-Sitzungsbibliothek safeupdate nachweislich UPDATE requires a WHERE clause in wallettracking_tln_claim_daily_lease_1085 beim Tageswechsel. Die vorhandene Funktion aus 10.85 wird per CREATE OR REPLACE korrigiert: das Tagesreset-UPDATE enthält WHERE p.phase IN ('raw','replay','facts','cost'); dieselben vier zulässigen Phasen, unveränderte Signatur, Rechte, Sperre, Head, Backoff, Budget und Daten. Safeupdate bleibt aktiv; keine Datenreparatur, keine Edge- oder Cron-Änderung. Neu: isolierter SQL-Rollback-Regressionstest lädt safeupdate ausdrücklich, weist den Schutz mittels erwarteter Ablehnung nach und prüft anschliessend Tageswechsel, alle vier Phasen, ACL, Head, Backoff, Lease und Tageslimit. RAW-Präfix und beschleunigte Speicherung erneut mit aktivem safeupdate testen. Kandidat 10.91 noch nicht installiert; tatsächlicher beschleunigter RAW-Fortschritt, Replay/Facts/Cost und Claims-Browserabnahme weiter offen. DEV-Cron AUS, PROD unverändert.

Nur eine additive SQL-Migration (Funktionskorrektur); keine neue Edge Function, keine Cron-Änderung.

Ältere Angaben sind historisch.

# WalletTracking 10.90 – beschleunigter historischer Claims-Erstimport

Build: 20261218-232944 · 18.12.2026 23:29:44 CET.

10.90 (18.12.2026): DEV 10.89 erfolgreich installiert, API-Regression für tatsächliche Wallets, Backup mit bestehenden Caches und temporärer Provider-Worker korrigiert. Alchemy BSC, NodeReal BSC, Ethereum-Archiv und Ledger-Leseprobe 4/4 bestanden; Alchemy-Guard automatisch mit manueller Sperre initialisiert, in DEV bewusst bei manueller CU-Überwachung freigegeben, Cron AUS. Vier eigene EVM-Wallets (keine Partner, keine Solana-only), vier unabhängig belegte leere Anfangsbereiche mit 84’704’637 übersprungenen Blöcken. Read-only-Zwei-Index-Probe: 694 ERC20-Transfers, 4/4 Fenster identisch, 130’900’263 zusätzlich nachweisbare Blöcke, 28 RPC-Aufrufe; noch keine Speicherung dieser Fenster. Kandidat 10.90 beschleunigt bestehende historische RAW-Cursor mit begrenzten Alchemy-/NodeReal-Fenstern: höchstens 125 Transfers je Richtung, Abgrenzung vor dem letzten unvollständigen Block, erneute vollständige Alchemy-Abfrage und unabhängiger Multimengenvergleich (bis sechs NodeReal-Seiten je Richtung, 256 Zeilen je Seite, max. 20 Blockchain-RPCs je Versuch, Zeitbudget 19 s); beide Provider bestätigen denselben Head-Hash vor und nach dem Vergleich. Fehlende/unvollständige Pagination oder Abweichung erlaubt keinen grossen Sprung; regulärer 100’000-Block-Scan bleibt Rückfallpfad. Vorhandene Überlappungsereignisse und Cursor werden per Lease und CAS geschützt; service-only RPC und Audit speichern Rohdaten/Cursor/Nachweis atomar, kein Claim-/Preis-Write aus dem RAW-Schritt. Kein vollständiger historischer Nachweis, kein Cron-Start, keine PROD-Änderung. Neue Modul-/Worker-Tests 7/7; isolierter SQL-Rollback-Test und Live-Abnahme auf DEV noch offen. Anschliessend begrenzt Claims verarbeiten, Roh-/Replay-/Facts-/Cost-Fortschritt und CU-Verbrauch kontrollieren, danach Browser-Abnahme und Partner-vUSD/Team prüfen. NodeReal-Folgeseiten sind bisher nur mit synthetischem Test geprüft; bei Problemen bleibt der reguläre Scan.

Betroffene Edge Function: tln-vow-reward-refresh (JWT OFF): index.ts, claim-history-raw.mjs, neues claim-indexed-raw-1090.mjs. Eine additive SQL-Migration; keine Cron-Änderung.

Ältere Angaben sind historisch.

# WalletTracking 10.89 – Claims-Wallet-Scope

Build: 20261218-221419 · 18.12.2026 22:14:19 CET.

10.89 (18.12.2026): DEV 10.88 installiert; zwei reale Cave-Claims historisch nachgewiesen. Provider-Profil dauerhaft lokal eingerichtet (separater temporärer Provider-Worker, kein Cron); Alchemy BSC und historisches NodeReal BSC OK. Ethereum-Archiv am Mac erfolgreich, Wiederholung im Worker noch offen. API-Regression versionsunabhängig auf tatsächliche lokale DEV-Wallet-IDs, Benutzerzuordnung, Eigentümerflag und verschlüsselte Feldlängen umgestellt; alle acht Selbsttests und lokale API-Abnahme bestanden. DEV enthält vier eigene EVM-Wallets, ein eigenes Wallet ohne EVM-Adresse und ein Partner-EVM-Wallet. Die frühere Ledger-Vorschau meldete 5/6, weil sie Partner und verschlüsselte Leerwerte fälschlich mitzählte; auch die Raw- und weiteren SQL-Selektoren verwendeten teils einen zu weiten Scope. 10.89 filtert eigene EVM-Wallets bereits vor der Ledger-Inventargrenze, einschliesslich Legacy-NULL-Eigentümerflag, und schliesst NULL, leere Strings und das dokumentierte AES-GCM-v1-Leerformat aus (wie DAO). Andere fehlerhafte Nichtleerwerte bleiben prüfpflichtig; die tatsächliche Entschlüsselung bleibt erforderlich. Zehn bestehende SQL-Funktionen werden per CREATE OR REPLACE auf denselben Scope begrenzt (Raw-Auswahl/Save, Präfix, Replay, Zeit-/Preisfakten, Kosten und Ledger-Quelle), Signaturen und Service-only-ACL unverändert. Neue Migration schreibt keine Anwendungsdaten. Partnereinträge werden nicht gelöscht und der separate vUSD-/Team-Scope bleibt unverändert. Vor Installation isolierte SQL-Abnahme mit den aktuellen Wallets, danach Provider-Check (erwartet 4/4 eigene EVM-Wallets; keine Aussage über vollständige Historie). Erst anschliessend begrenzte manuelle historische Claims-Verarbeitung, Browser-Abnahme und vUSD-Tagescheck. DEV-Cron bleibt AUS, PROD 10.84 unverändert. Aktualisierung der alten Demo-/Leerbestands-Guards für echte aktuelle Wallet-Bestände separat offen.

Betroffene Edge Functions: tln-vow-reward-refresh und wallet-private (JWT OFF; gemeinsamer Ledger-Import). Dateien: supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs und die beiden index.ts. Eine neue SQL-Migration; keine Cron-Änderung.

Ältere Angaben sind historisch.

# WalletTracking 10.88 – TLNGOLD-Claimkosten

Build: 20261218-173725 · 18.12.2026 17:37:25 CET.

10.88 (18.12.2026): DEV 10.87 installiert; beide DeFi-Projekte und sichtbarer Claims-Tab in Safari bestätigt. Leere DEV-Historie (0 Rohcaches, Receipts, Claim-Zeilen und historische Kurspunkte) korrekt als nicht vollständig verifiziert angezeigt. Zehn BSC-Token-Metadaten gezielt aus verifiziertem PROD-Stand nach DEV übernommen (18 Decimals, ursprüngliche Nachweisfelder); Ursache des fehlenden DEV-Metadatenbestands in der Bereitstellung bleibt offen. Zwei echte Cave-TLNGOLD-Claims mit Selector 0xdb3367ed bestätigen jeweils 0,001 BNB tx.value zusätzlich zu 0,0000112965 BNB Netzwerkgas. Die alte Claim-Erkennung lehnte beide wegen unsupported_native_value ab. Der gemeinsame Classifier und die native Kostenprüfung akzeptieren für genau diesen belegten Cave-Payout jetzt 0 oder exakt 0,001 BNB; sonst unverified. Alle bisherigen Receipt-, Mint-, Fee- und Event-Prüfungen bleiben erhalten. Der zusätzliche beobachtete Transaktionswert wird gemäss bestehender Benutzerregel unter Gas gruppiert, separat zum Netzwerkgas nachweisbar und einmal pro TX bewertet; keine Aussage über etwaige Rückerstattungen. VOW-Zahlung bleibt tatsächliche Gebühr, keine Collateral-Annahme oder theoretische 20%-Gebühr. Realtest auf BSC-Block 139503553 (15.12.2026 14:14:09 UTC) mit dem exakt getesteten Kandidaten: Claim 22,891263106715706990 TLNGOLD, Brutto 1,6600542350663452 USD, VOW-Gebühr 0,3360787090904208 USD, Gas inkl. Call-Wert 0,4385789944872745 USD, Netto 0,88539653148865 USD vor etwaigen Rückerstattungen, 17 Preis-RPC + 5 Nachweis-RPC, 0 Fehler und Blockhash-Gegenprüfung OK. Preise aus historischen DEX-Reserven zum Blockende, USDT-/Stablecoin-Referenz als USD-Näherung. 103 gezielte Tests bestanden; im erweiterten Testlauf 455/464 erfolgreich, neun bereits in 10.87 reproduzierte Altfehler der Hilfe-/Dokumentationstests im verfügbaren Quellstand, keine neuen fachlichen Fehler. PROD bleibt 10.84, DEV-Cron AUS. Keine Migration: DEV vor Installation auf bereits abgelehnte Cave-Belege prüfen; falls vorhanden, gezielte Neuverarbeitung mit Erhalt der Nachweise zuerst planen. Alte rohe Transfers ohne bisherigen 10.85-Claim-Nachweis und künftige Transfers werden vom bestehenden Replay/Receipt-Worker nach der korrigierten Regel verarbeitet. Vollständige Wallet-Historie, Wiederholungs-/Cache-Abnahme, weitere reale Claim-Typen, vUSD-Tagescheck und Cron-/PROD-Freigabe bleiben offen.

Betroffene Edge Functions (JWT unverändert OFF): tln-vow-reward-refresh und wallet-private (gemeinsame Claim-Ledger-Imports). Geänderte Edge-Dateien: supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs sowie je ein Release-Hinweis in den beiden index.ts. Keine neuen Secrets, Provider, Preisregeln, SQL-Migrationen oder Cron-Änderungen. Nach DEV-Installation Claims-Tab prüfen, dann echten Nachweis am installierten Modul erneut ausführen; kein vollständiger Produktionsnachweis.

Ältere Angaben unten sind historisch.

# WalletTracking 10.87 – Claims-Tab erreichbar

Build: 20261218-163522 · 18.12.2026 16:35:22 CET.

DEV 10.86 installiert, Projektnavigation in Safari bestätigt. PROD bleibt 10.84; DEV-Cron bleibt AUS. 10.87 ändert ausschliesslich sichtbare TLN/VOW-Claims-Navigation, Hilfe, Dokumentation und Tests. Keine Migration, keine Edge Functions, keine Cron-Änderung.

10.87 (18.12.2026): DEV 10.86 installiert, API-Regression und Nachbackup erfolgreich, Safari: beide Projektzugänge und Wechsel in beide Richtungen bestätigt. Bei der anschliessenden fachlichen Abnahme fehlte der TLN/VOW-Claims-Tab: Das vorhandene Panel und der interne Button aus 10.85 waren nicht an die sichtbare Haupt-Unternavigation (.tln-vow-main-subtabs) angebunden. Ergänzt wird ausschliesslich der sichtbare Claims-Button mit openTlnDiscoveryTab('claims',this). Dieser benutzt den bestehenden Discovery-Wrapper, setzt den aktiven Tab, aktiviert das vorhandene Claims-Panel und dessen bestehenden Read-only-Loader. Keine Änderung an Wallet-Scoping, Claim-Erkennung, historischer Bewertung, SQL, Edge, Cron oder Provider-Abfragen. Regressionstest gleicht sichtbare und interne Tab-Routen ab und prüft die tatsächlichen JS-Navigationsfunktionen mit nachgebildeten DOM-Elementen. Safari-Abnahme des Claims-Tabs und der realen Daten weiterhin offen.

Test: `node --test tests/tln-claims-navigation-1087.test.mjs`. Anschliessend Safari → Dashboard → DeFi-Projekte → TLN / VOW → Claims; Darstellung, Datenstatus und Wallet-Filter kontrollieren. Ältere Angaben unten sind historisch.

## WalletTracking 10.86 – Projektnavigation

Build: 20261218-161719 · 18.12.2026 16:17:19 CET.

DEV 10.85, Build 20261218-104507, am 18.12.2026 erfolgreich installiert. PROD bleibt 10.84. DEV-Cron bleibt AUS. 10.86 ist ein reines Frontend-/Dokumentationsupdate; keine Änderung an SQL-Migrationen, Edge Functions oder Cron-Jobs. Fachliche Abnahme der historischen TLN-Claims und des vUSD-Tageschecks sowie die reale Browser-Abnahme bleiben offen.

Seit 10.86 sind TLN / VOW und DAO1 bereits mit mindestens einem gespeicherten eigenen EVM-Wallet zugänglich, auch ohne Bestände, Kurse oder Projektcache. Bisherige bestandsbasierte Zugänge bleiben erhalten. Die Anzeige ist kein Beteiligungsnachweis und startet keine zusätzlichen Blockchain-Abfragen.

10.86 (18.12.2026): DEV 10.85 erfolgreich installiert (12/12 isolierte Migrationen, 3/3 SQL-Rollback-Tests, 12/12 Offline-Edge- und API-Regressionstests, Nachbackup). Safari zeigte beide Projektzugänge nicht: vier Wallets, keine aktuellen Bestände, kein Preissnapshot und kein Daily-Cache. TLN/VOW war zusätzlich direkt in showTab bestandsabhängig gesperrt; DAO1 versteckte die Buttons und konnte beim Neuladen zurückspringen. Lösung: eigene gespeicherte EVM-Wallets berechtigen zur Navigation beider Projekte, unabhängig von Beständen/Preisen/Caches. Der bestätigte Wallet-Status wird beim Laden und erfolgreichen Speichern verwendet; bestehende Asset-basierte Zugänge und der bisherige TLN-Admin-Zugang bleiben erhalten. Projektbeteiligung, Summen, Dashboardkarten, Wallet-Scoping, Datenjobs und Provideraufrufe werden nicht verändert. Reine Frontend-Korrektur (keine Migration, Edge, Cron). Browser-Abnahme in DEV noch offen. Separat offen: fehlende/widersprüchliche Apertum-Metadaten für 0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f (symbol/decimals fehlen, unverified); diese Korrektur enthält keine geratenen Token-Metadaten.

Neue Regressionstests: `node --test tests/defi-project-navigation-1086.test.mjs` (9/9 Tests bestanden; zusätzlich 382/382 bestehende TLN-10.85- und DAO-10.84-Tests bestanden). Gegenprobe: echte Safari-Ansicht nach DEV-Installation mit leerem Cache, beide Projekte öffnen, wechseln und nach erneuter Datenaktualisierung prüfen. Die bisherigen Hinweise zu 10.85 unten sind historisch.

# WalletTracking 10.85 – Release-Kandidat

Build: 20261218-104507 · 18.12.2026 (Europe/Zurich) · Basis: installierte Version 10.84.

Paketrevision R3 (18.12.2026): R2 bestand alle zwölf Migrationen im isolierten DEV-Snapshot (SQL-Exit 0), ebenso Raw-Präfix- und Claim-Daily-Rollback-Test. Der dritte Test (vUSD-Scope-Replanung) scheiterte mit SQLSTATE 42702: scan_day ist zugleich OUT-Parameter und Tabellenspalte der Lease-Funktion. In Migration 20261217223000 wird die Plan-Tabelle nun eindeutig als p referenziert (p.id, p.scan_day, p.scope_revision). Die Fachlogik und Schnittstelle bleiben unverändert. R1/R2 nicht installieren. Alle zwölf Migrationen und drei SQL-Rollback-Tests vor Live-Installation von R3 erneut isoliert prüfen. DEV 10.84 und Cron AUS blieben unverändert; Snapshot erhalten.

Paketrevision R2 (18.12.2026): Die erste 10.85-Installation scheiterte in PostgreSQL mit SQLSTATE 42601. Die isolierte Kopie reproduzierte den Fehler; zwei CASE-Ausdrücke in der IF-Bedingung der Raw-Präfix-Migration 20261217225000 wurden eingeklammert. Keine Änderung an der fachlichen Regel. DEV 10.84 blieb nach Rückfall und erneuter Kontrolle aktiv, 10.85-Registereinträge: 0, DEV-Cron AUS. R1 nicht erneut installieren; Original-Snapshot bis zur erfolgreichen Abnahme erhalten.

DEV-Steuerprogramme wurden separat korrigiert: SQL-Transport über stdin/psql-gexec als einzelnes SQL-Paket (16 MiB Speichergrenze), vollständiges relatives Edge-Modullayout mit Rückfall; 25 bzw. 26 Selbsttests, isolierte Transaktionsprobe und Offline-Starttests 12/12 erfolgreich. Live-Installer muss PostgreSQL-Fehlerausgabe noch zuverlässig protokollieren. Vor erneutem Live-Install alle zwölf korrigierten Migrationen im isolierten Snapshot prüfen. Produktive SQL-/Provider-/Browser-Abnahme bleibt offen.

## Änderungen

- Historische TLN/VOW-Claims analog DAO: Original-TLN erst beim Umtausch in TLN+, LPT/PCLP bewerten; TLNx erst bei tatsächlicher Einlösung in v$. TLN+ und TLNGOLD echte Auszahlungen zum Claim-Zeitpunkt; Käufe, Transfers, Bridge und spätere Verkäufe nicht nochmals als Claim zählen.
- LPT zum historischen ETH-UNI-V2-VOW/vUSD-Underlying-Wert (BSC-Claim zeitlich zu ETH verankert); PCLP nach belegten Poolreserven und Supply. Der fast leere LPT/USDT-Pool ist keine Preisquelle. Keine heutigen Kurse für vergangene Claims.
- Tatsächliche TLNGOLD-VOW-Gebühr getrennt; Collateral getrennt, sofern belegt. Native 0,001 BNB Call-Zahlung bei belegtem Vorgang zusammen mit Gas; nur einmal pro Transaktion. Nicht belegte Preise/Kosten bleiben offen, keine fiktiven Nullen.
- Kanonische walletbezogene, historisch belegte Ledger-Projektion, gesicherter Read-only-Claims-Tab; Raw-, Replay-, Fakt- und Kostenphasen begrenzt und fortsetzbar; zweifach belegter Initialpräfix nur mit positiver Aktivitätsgrenze.
- Team-Graph: geprüfte Zusatzregistry-Evidenz getrennt stagen/promoten; inkrementelle Fortführung und tägliche vUSD-Bestandsprüfung des eigenen Teams. To-do bei aktuellem, nachgewiesenem vUSD-Wert > 1 USD auf BSC/ETH.
- 12 Migrationen, zwei Edge Functions, drei neue deaktivierte Cron-Entwürfe. Keine reale historische Datenübernahme, keine Cron-Aktivierung und keine PROD-Änderung durch dieses Paket.

## Abnahme

Paketvorprüfung: 372/372 neue Node-Tests und 13/13 ausgewählte bestehende DAO-/TLN-Regressionsfälle bestanden (Node 24.24.0, Prüf-Overlay). DEV-Installation, isolierte SQL-Abnahme des korrigierten Builds, fachliche Provider- und Browser-Abnahme stehen aus. Offline-Edge-Starttests des ersten Builds bestanden; erneute Prüfung beim Install. Historische Referral-, Herkunfts- und Kostenbelege sowie unvollständige Teamabdeckung bleiben offene Punkte. Siehe INSTALL.md, docs/ADMIN_DOCUMENTATION.md, docs/PROJECT_STATUS_OPEN_ITEMS.md und docs/NEW_CHAT_HANDOVER.md.

## Historische README (bis 10.84)

# WalletTracking 10.84 – DAO-Preisverarbeitung · 20261215-134000

**Paketrevision R2:** Der erste DEV-Installationsversuch wurde vor der Ausführung der SQL-Migration durch die SQL-Policy blockiert (30 s nicht zugelassen). R2 verwendet das bereits in der Policy vorgesehene `SET LOCAL statement_timeout = '60s';`. Keine Änderung an Fachlogik, Edge-Quellen, RPC-Zeitbudget, Migration-ID oder Installer. DEV-Installation und SQL-/Edge-Abnahme weiterhin ausstehend. R1 nicht erneut installieren. Der erste R2-Dateiname mit dem Zusatz `-r2` wurde vor der Paketprüfung vom Installer abgelehnt. Gültiger Paketname: `wt-update-10.84-20261215-142500.zip`; Build und Migration-ID bleiben unverändert.

## Stand 15.12.2026

10.83 am 15.12.2026 in DEV und PROD installiert, Build 20261215-075636. DEV-Installer erfolgreich inkl. 36/36 API-Tests und Nachbackup; PROD-Datenbackup (127 Tabellen) und separater Cron-Dump mit Prüfsummen, zwei SQL-Migrationen, sechs RPC-Fingerprints/ACL korrekt, Edge-Revisionen DAO 178 / TLN 214 / wallet-private 96, JWT jeweils OFF beibehalten, GitHub manuell veröffentlicht. Browser: Version, Dashboard, DeFi-Projekte, DAO1, Bot-Claims, Referral, Team und Partneraktivitäten mit realen Daten angezeigt. Cron-Konfiguration wiederhergestellt (6/16/17/19 aktiv, übrige 11 aus); 5/5 DAO-Cron-Aufrufe erfolgreich, 0 offene Leases; 0 rows beweist keine fachliche Verarbeitung. Nächster regulärer DAO-Lauf, Konsolen-/Edge-HTTP-Abnahme, vollständige Secret-Sicherung und Restore weiterhin offen.

PROD-Diagnose 15.12.: 3’135 Claim-Einträge, davon 3’107 mit USD-Wert; 9 positive Auszahlungen vor erstem belegten Poolmarktblock 88’356 und 19 Einträge mit Betrag 0 ohne Auszahlungsnachweis. Keine positive unbewertete Claim-Auszahlung nach Marktstart in dieser Abfrage. 75 wAPTM-Flüsse ohne Bewertung: 56 mit vorhandenem Preisanker (32 Eingänge/24 Ausgänge), 19 ohne Anker. Die bisherige allgemeine Auswahl verlangt native APTM-Claim-Eingänge; der Tagesjob arbeitet Claim-bezogen. Preis-Worker erhöhte eth_getLogs-Intervalle bis 250’000. Alte Kurshistorie: 553’604 Zeilen/210 MB, Zielanker: 7’929/3016 kB. Kein Löschen oder pauschales Neuberechnen.

10.84: nach vollständig belegtem Rohdatenimport im bestehenden DAO-Tagesworker unter dessen Wallet-Lease eine getrennte, optionale Preisphase. Zuerst bis 500 offene APTM/wAPTM-Flüsse je Wallet mit vorhandenen exakten Preisankern mittels bestehendem service_role-RPC bewerten (ohne Blockchain-Abfragen). Danach maximal ein Zielblock ohne Anker je erfolgreicher Wallet-Rohdatenphase, wechselnde deterministische Tagesreihenfolge, höchstens 16 RPC-Anfragen und 12 Sekunden RPC-Zeitbudget, Start nur innerhalb der ersten 65 Sekunden des Aufrufs. Bereits bewertete Flüsse und ungültige bestehende Anker nicht überschreiben; keine zusätzliche Claim-/Reward-Erstellung, kein zusätzlicher Cron, kein neues Datenregister. Alle eth_getLogs-Intervalle max. 2’048 Blöcke; kleinere Intervalle bei Providerfehlern, keine übergangenen Lücken. Bei fehlendem Beleg Fehler/Status protokollieren, nächsten regulären Lauf nutzen. Die Zeitgrenzen steuern RPC und den Start weiterer Arbeit; sie sind kein harter SQL-Gesamttimeout. Alte Claim-Auswahl und bestehende Claim-Finalisierung bleiben unverändert. Preis basiert wie bisher auf belegtem wAPTM/wUSDT-Poolverhältnis; keine neuen Annahmen zum Peg.

## Offene Punkte

Offen: tatsächliche SQL-/Edge-Abnahme in DEV und Freigabe PROD; Preisrückstand und Fehlerprotokolle mit realen Daten kontrollieren; Wiederholungen bei langem Provider-Ausfall oder grosser Sync-Distanz beobachten (kein persistenter Scan-Fortschritt in dieser Version). Ungültige/teilbewertete Flüsse separat auditieren. Historische Preisrichtigkeit bereits bewerteter Zeilen, Darstellung der 9 Prelaunch- und 19 No-payout-Einträge sowie sämtliche Leser/Schreiber und Archivierung der grossen APTM-Historie offen. Keine weitere Testinfrastruktur. Kein produktiver Eingriff in diesem Paket vor Freigabe.

TLN/VOW: analog DAO historisch bewertete Claims für TLNx, TLN+ und TLNGOLD integrieren. TLNx erst bei tatsächlicher Einlösung in v$ bewerten, nicht beim ursprünglichen Erhalt; doppelte Erfassung verhindern. TLN+ und TLNGOLD zum jeweiligen Claim-Zeitpunkt bewerten. Historischer Kurs/ USD-Wert, belegbare Kursquelle und Transaktionsnachweis; bei fehlendem Kurs offen belassen und gezielt nachermitteln, nicht den aktuellen Kurs einsetzen. Automatische Bewertung zukünftiger Claims; fachliche und technische Integration offen, keine Aktivierung bestehender TLN/VOW-Cron-Jobs.

Risikobasierte Entwicklung: echte Daten für fachliche Diagnose, vorhandenen Admin-/Debug-Modus und schreibgeschützte Preview gezielt nutzen; DEV für SQL, Worker, Rechte und kritische Änderungen. Keine zusätzlichen künstlichen Datenwelten oder Installer-Erweiterungen ohne Bedarf. GitHub manuell aktualisieren. Backup/Restore, DEV/PROD-Trennung und dokumentierte Pendenzen beibehalten.

Installation: siehe `INSTALL.md`; aktuelle Pendenzen: `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

---

## Historischer Stand 10.83 und älter – keine aktuellen Arbeitsanweisungen

# WalletTracking 10.83 – Konsolidierter Release-Kandidat · 20261215-075636

## Stand 15.12.2026

10.83 ist ein Release-Kandidat mit gemeinsamer Zielversion, zwei verschiedenen Ausgangsständen. DEV 10.82 → 10.83: ausschliesslich Dokumentation, Hilfe, Admin-Pendenzen und Versionsanzeige; keine neue Migration, kein Edge-Deploy. PROD 10.78 → 10.83: konsolidierte Originaldeltas 10.79–10.82 plus diese Dokumentationsänderungen. Keine neuen fachlichen Programmänderungen gegenüber DEV 10.82. PROD ist noch nicht freigegeben.

PROD-Delta: DAO-Preview-Queue und exakte Betragsumrechnung (fünf RPC-Definitionen, sechs ACL-Prüfungen), TLN/VOW URL-Guard und optionaler Support-Chat, wallet-private Edge-Build-Header. Beide Originalmigrationen und alle drei Edge-Einstiegsdateien byteidentisch erhalten. SQL 10.79 ändert Definitionen/Berechtigungen, nicht historische Datensätze; SQL 10.81 prüft Präzision und Berechtigungen. Keine Cron-Aktivierung.

DEV 10.82 am 14.12. installiert; ZIP-Löschung laut Nutzerprotokoll erfolgt, Staging-Original erhalten. DAO: leere Queue, positiver Import, Finalisierung und Regression bestanden; 75 Node-Tests gemäss bisherigem Testprotokoll. Browser: Dashboard, Personenfilter und Mining-Bot-Claim bestätigt; DAO-Übersicht erst nach direktem Aufruf. Team/Referral/Partnerkäufe synthetisch erzeugt, fachliche Browser-Abnahme zurückgestellt (nicht bestanden). Erweiterter Demomodus am 15.12. vollständig bereinigt, Testsperre frei. Kein Live-Provider-Nachweis.

## Entwicklungsstrategie

Fachliche Weiterentwicklung anhand realer Daten: vorhandene Admin-/Debug-/Preview-Funktionen für gezielte lesende Analysen nutzen; neue Auswertungen zuerst ohne produktive fachliche Schreibzugriffe validieren. Admin-Rechte und Schreibschutz serverseitig durchsetzen, Provider-Verbrauch begrenzen. Neue ausführbare PROD-Funktionen vor Deployment gezielt prüfen. Kleine Anzeigeänderungen gezielt prüfen; SQL, RLS, Verschlüsselung, Worker, Cron und Datenkorrekturen risikogerecht in DEV testen. Keine weiteren künstlichen Datenwelten oder Installer-Erweiterungen ohne konkreten Bedarf; vollständige PROD-Datenkopie vorerst zurückgestellt. Bestehende Tests und DEV/PROD-Trennung, Backup/Restore, Migrationsschutz und Prüfsummen bleiben erhalten.

## Offene Punkte

Offen: PROD-Freigabe, produktive JWT-/Cron-Konfiguration, Edge-Build-HTTP-Nachweis, DeFi-Projektnavigation, unnötige Explorer-Abfragen und lokales apertum-nft-history HTTP 404 (DEV/PROD-Ursache getrennt prüfen), Trading-RLS, PROD-Verschlüsselung personenbezogener Daten inkl. Schlüsselverwaltung und Backup-Schutz. Bare-Mac-/vollständiger Disaster-Recovery-Nachweis inkl. Secrets/Storage/Login und absichtlich ausgelöster Live-DEV-Rückfall bleiben zurückgestellt, nicht als bestanden markieren. Alle übrigen fachlichen Pendenzen bleiben erhalten.


Installation: siehe `INSTALL.md`; aktuelle Pendenzen: `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

---

## Historischer Stand 10.82 und älter – keine aktuellen Arbeitsanweisungen

# WalletTracking 10.82 – DEV-Installer-Abschlussrelease · 20261214-203605

## Stand 14.12.2026

Reguläres DEV-Dokumentationsdelta 10.81 → 10.82. Keine fachliche Änderung, keine SQL-Migration, kein Edge-Deployment, keine Cron-Änderung. PROD 10.78 unverändert; keine PROD-Freigabe. Installation 10.82 und automatische ZIP-Löschung noch nicht abgenommen.

- DEV 10.81 erfolgreich installiert: 127 historische und 1 ausgeführte Migration, 12/12 Offline-Edge-Starttests, 36/36 REST-Prüfungen, 888 Quelldateien und 29 Edge-Dateien. Backup/Restore 132/132 Tabellen inkl. Auth, 1’172 Schemaobjekte; 962 archivierte Dateien. PROD 10.78 unverändert.
- Installer 16.6.6: 16/16 Selbsttests bestanden. Nach erfolgreichem Update prüft der Installer ein Nachbackup und die Staging-Kopie; erst danach löscht er die konkret verwendete Download-ZIP. Bei Fehler bleibt das Paket soweit noch vorhanden erhalten; ein bereits erfolgreich installiertes Release wird wegen eines Bereinigungsfehlers nicht zurückgerollt. Praktische Abnahme bei 10.82 noch ausstehend.
- Konsolidierte lokale DEV-Sicherung 10.81: 70 Programme, 21 Komponentendokumentationen; Laufzeitarchiv mit 8’150 Dateien, 11 Container-Konfigurationen und 10 Image-Referenzen, Storage-Volume leer. Historische Baselines 10.79–10.81, Neuinstallationsanleitung R2 und Installer-Ergänzung gesichert. 22 redundante ZIPs und vier Backup-Ordner entfernt (18,8 MiB); Release-ZIPs erhalten. Sicherungen unter backups/dev-installation; Laufzeitarchiv enthält DEV-Secrets und darf nicht hochgeladen werden.
- Offen: praktische ZIP-Löschung 10.82, Browser-Abnahme und direkter Nachweis des Edge-Build-Headers, komplette Neuinstallation auf einem leeren Mac (Container, Rollenpasswörter, Secrets, Storage und Login), absichtlich ausgelöster Rückfall im aktiven DEV-System, PROD-JWT/Freigabe, Trading-RLS und fachliche Pendenzen. PROD: Verschlüsselung personenbezogener Daten inkl. Schlüsselverwaltung und Backup-Schutz prüfen und Lücken beheben; keine bestätigte Vollverschlüsselung behaupten. DEV-Signaturen bleiben optional.

## DEV-Installation

Im Projekt `~/work/wallet-tracking` mit `.venv/bin/python scripts/_wt-dev-install-live.py --install ZIP-DATEINAME SHA256`. DEV vollständig gestartet, separater Webserver aus, keine parallelen Zugriffe. Werkzeuge gemäss Neuinstallationsanleitung R2: Python 3.13.18, pglast 7.25, Docker/OrbStack, PostgreSQL 17.11 und vorhandene Deno-Container. Keine neue Abhängigkeit. Erwartet: 888 Quelldateien, 29 Edge-Dateien, 127 historische + 1 ausgeführte Migration, 36/36 REST-Prüfungen, Baseline 10.82, Nachbackup und `zip-cleanup.json` mit Phase `deleted`. Staging-Original bleibt erhalten. Bei Warnung Bereinigungsprotokoll prüfen, erfolgreiches Update nicht blind erneut installieren. PROD aktuelles und unmittelbar vorheriges Paket behalten; Backups separat verwalten.

---

## Historischer Dokumentationsstand 10.81 und älter

Die folgenden Abschnitte sind frühere Stände und keine aktuellen Installationsanweisungen.

# WalletTracking 10.81 – DEV-Installer-Folgeupdate · 20261214-200200

## Stand 14.12.2026

Reguläres DEV-Delta 10.80 → 10.81; PROD 10.78 bleibt unverändert. **Keine PROD-Freigabe.** Installation dieses Releases noch nicht abgenommen.

- DEV 10.80: erstes reguläres Update erfolgreich, 127 historische Referenzen im Migrationsregister, 36/36 REST-Prüfungen und Auth/Wallet-Tests bestanden. Unabhängige Baseline-Dateiprüfung 887 Quelldateien, 29 Edge-Dateien und 5 Steuerprogramme OK. Logisches Backup und isolierter Restore 132/132 Tabellen inkl. Auth, 1’172 Schemaobjekte und 961 archivierte Dateien bestanden. Sechs bekannte ACL-/Policy-Reihenfolgen normalisiert. Externe Secrets, Storage-Dateien und vollständiger Login-/Disaster-Recovery-Test bleiben offen.
- 10.81 prüft die vorhandene exakte DAO-Betragsberechnung und RPC-Berechtigungen durch eine reguläre SQL-Migration mit SET LOCAL. Keine fachlichen Daten- oder Schemaänderungen durch diese Migration; das DEV-Register erhält beim erfolgreichen Commit einen neuen Ausführungsnachweis. Historische Migrationen bleiben unverändert.
- Edge: `supabase/functions/wallet-private/index.ts` erhält den nicht personenbezogenen HTTP-Header `x-wallettracking-edge-build: 20261214-200200` für die Diagnose der tatsächlich geladenen Edge-Revision. Keine Änderungen an Authentifizierung, Verschlüsselung, CORS, Fachlogik, Secrets, Deno-Abhängigkeiten oder Cron. Im Browser sind keine neuen Bedienelemente erforderlich; der Header ist in HTTP-Diagnosen sichtbar, nicht zwingend für JavaScript über CORS lesbar.
- DEV-Sicherheit pragmatisch: Backup, Restore, Umgebungstrennung und Prüfsummen; Ed25519 optional. PROD: personenbezogene Daten, Schlüsselverwaltung und Backup-Schutz zwingend separat auf Verschlüsselung prüfen. Keine bestätigte Vollverschlüsselung behaupten.
- Offen: Live-Abnahme 10.81 (SQL, Migrationsregister und Edge-Header), Browser-Abnahme, vollständige DEV-Neuinstallationsdokumentation und konsolidierte Sicherung, automatische ZIP-Bereinigung, PROD-JWT/Freigabe sowie bestehende fachliche Pendenzen. Automatischer Rückfall auf dem aktiven DEV-Volume ist noch nicht absichtlich ausgelöst worden.

## DEV-Installation

Im lokalen Projekt `~/work/wallet-tracking` mit `.venv/bin/python scripts/_wt-dev-install-live.py --install ZIP-DATEINAME SHA256`. DEV vollständig gestartet, separater Webserver aus, keine parallelen Zugriffe. Werkzeuge wie 10.80: Python 3.13.18, pglast 7.25, Docker, aktives PostgreSQL-Image 17.11, bestehender Deno-Cache. Keine weiteren Abhängigkeiten. Erwartet: 127 historische + 1 ausgeführte Migration, 888 Quelldateien, 29 Edge-Dateien, 12/12 Offline-Edge-Starttests, Auth-/API-Regression und Baseline 10.81. Bei Fehler Journal, Snapshot, Backup und ZIP behalten; nicht blind wiederholen.

ZIP erst nach erfolgreicher Installation, Tests, Protokollierung und verifizierter konsolidierter DEV-Sicherung gezielt löschen. PROD aktuelles und unmittelbar vorheriges Paket behalten; Backups separat verwalten. Keine Wildcards.

---

## Historischer Dokumentationsstand 10.80 und älter

Die folgenden Abschnitte dokumentieren frühere Stände und sind keine aktuellen Installationsanweisungen.

# WalletTracking 10.80 – DEV-Dokumentationsrelease · 20261214-194755

## Stand 14.12.2026

Reguläres DEV-Delta von der installierten 10.79; PROD bleibt auf 10.78. **Keine PROD-Freigabe.** Die Installation dieses Releases ist vor Ausführung noch nicht abgenommen.

- Versionsunabhängiger DEV-Installer: Einzelkomponenten, logischer Restore (131 Tabellen), physischer Rückfall nach Commit, zwei aufeinanderfolgende Updates und Baseline-Wechsel in Testkopien bestanden. Zentraler Live-Installer: 11/11 Selbsttests. Aktive Installation und Fehler-Rückfall auf aktivem Volume noch offen.
- Dieses Release aktualisiert Dokumentation, Hilfe, Admin-Pendenzen und Versionsanzeige. Keine Änderungen der Fachlogik, keine Release-SQL-Migrationen und keine Edge-/Cron-Änderungen. Bei der ersten Installation initialisiert der Installer das interne Migrationsregister mit 127 historischen Referenzen, ohne diese historischen Migrationen erneut auszuführen.
- DEV: pragmatische Integritätsprüfungen, Backup/Restore und Umgebungstrennung; Ed25519 optional. PROD: Verschlüsselung personenbezogener Daten, Schlüsselverwaltung und Backup-Schutz zwingend separat prüfen. Keine bestätigte Vollverschlüsselung behaupten.
- Downloads: nach verifizierter konsolidierter DEV-Sicherung ausschliesslich das verwendete ZIP nach erfolgreicher Installation, Tests und Protokollierung löschen. Bei Fehler/Rückfall behalten. PROD: aktuelles und vorheriges Release behalten. Keine Wildcards.
- Offen: reguläre DEV-Installation, anschliessende Regression/Browser-Abnahme, echtes Folgeupdate mit SQL-/Edge-Delta, konsolidiertes DEV-Paket mit dokumentierter Neuinstallation und Abhängigkeiten, automatische ZIP-Bereinigung, PROD-Freigabe sowie bestehende fachliche Pendenzen. Externe Secrets, Storage und vollständiger Disaster-Recovery-Test weiterhin offen.

## DEV-Installation (lokaler Mac)

Voraussetzungen und Grenzen: siehe `scripts/_wt-dev-install-live.md` im lokalen Projekt. Python 3.13.18 / pglast 7.25, Docker-CLI/Engine, PostgreSQL 17.11 (aktives Image), bestehender Edge-/Deno-Cache; keine zusätzlichen Werkzeuge oder Signaturschlüssel. Der Aufruf erfolgt mit `.venv/bin/python scripts/_wt-dev-install-live.py --install ZIP-DATEINAME SHA256` im Projekt `~/work/wallet-tracking`. DEV muss vollständig laufen, der separate Webserver muss gestoppt sein. Kein paralleler DEV-Zugriff. ZIP bis zur konsolidierten Sicherung behalten. Bei Fehler das Installationsjournal, Backup und Snapshot behalten; nicht blind erneut ausführen.

---

## Historischer Dokumentationsstand 10.79 und älter

Die folgenden historischen Abschnitte sind keine aktuellen Installationsanweisungen; insbesondere ist 10.79 inzwischen auf DEV installiert.

# WalletTracking 10.79 – DEV-Release-Kandidat · 20261213-142200

## Stand 13.12.2026

**DEV-Kandidat, keine PROD-Freigabe.** PROD 10.78 (Build 20261209-170852); lokaler DEV-Arbeitsstand 10.79-r2, Frontend-Basis 10.78. Dieses Delta ist aus den Originaldateien 10.78 und dem geprüften 50-Dateien-Export erstellt; das konkrete ZIP wurde noch nicht installiert.

- DAO: Preview-Queue filtert verschlüsselt leere EVM-Adressen und falsche Schlüsselversionen; Fehler und unvollständige Queue werden nicht als Erfolg gemeldet. Präzise Dezimalumrechnung von Raw-Beträgen in fünf SQL-Pfaden (neun Stellen), vorhandener Helper, service_role-only. Keine nachträgliche Massenkorrektur.
- TLN/VOW: lokale Variable `URL` im Reward-Worker kollidierte mit dem globalen URL-Konstruktor; Guard-Erkennung korrigiert. Testmocks und Guard-Vollworker-Test aktualisiert. Produktive TLN-Jobs bleiben aus bis separater Abnahme.
- Browser: synchroner Fehler beim optionalen Support-Chat darf das Laden der Bestände nicht blockieren. DEV-Offline-Modus deaktiviert Chat-Realtime und automatische NFT-Bootstrap-Migration nur in der ausgelieferten DEV-Kopie, nicht im PROD-Frontend.
- DEV: Start/Stop/Status/Open, Download-Verwaltung, zentrale Tests, Backup/Restore, Paket-/Datei-/SQL-/Edge-Probeläufe abgenommen. 13.12. 14:14 CH: 12/12 Programme, 190/190 Node-Tests, 114 RPCs, 12 Edge-Boots, 66 s; DEV-Schema unverändert. Backup/Restore: 131/131 Tabellen einschliesslich Auth, 30 Rollen, 22 Mitgliedschaften; 1’168 Schema-Gruppen, sechs einzeln geprüfte Reihenfolgeabweichungen. Kein vollständiger Disaster-Recovery-Test.

**Offen:** ausführbarer Update-Installer, Installation dieses ZIP in DEV, neuer DEV-Referenzstand, Release-spezifische Regression und Browser-Abnahme, PROD-Installer und explizite PROD-Freigabe. JWT-Einstellung des TLN-Workers produktiv verifizieren; Manifest verwendet vorläufig `false` aus dem DEV-Probelauf, kein Auftrag zum Deployment. Cron-Liste ist konservative Prüfliste, keine Aktivierungsanweisung. Aktive Jobs vor PROD-Installation live prüfen, nur betroffene Jobs pausieren und ursprünglichen Zustand erhalten. Keine historischen Daten löschen. Vollständiger DR inkl. Secrets/Storage/Login, LAN-Isolierung, anonyme Trading-Leserechte, Solana/wUSDT-Metadaten, Alchemy Usage 429, TLN/VOW DB-Integration, fehlender APTM-Preisanker End-to-End, Partnerkäufe serverseitig und weitere Altpendenzen bleiben offen.

---

**Historische Dokumentation – frühere Arbeitsanweisungen nicht erneut ausführen.**

# WalletTracking 10.78 – lokal geprüfter Installationskandidat · 20261209-170852

RC2 (Build 20261209-165003): Deno 2.9.6 meldete beim Vergleich von 10.77 und RC1 jeweils dieselben zwölf Typfehler, keine neuen. Worker korrigiert: optionale Token-Metadaten, vollständige native Mint-Evidenz (fail closed), Preis-Preview-/Batch-Rückgabe, Paginierungsgrenze und optionale DAO-Backlog-Felder. Kein @ts-ignore, keine Änderungen an den drei SQL-Migrationen. 18 gezielte Node-Tests bestanden (davon fünf neue); Deno-Neuprüfung 2.9.6 / TypeScript 6.0.3 mit STATUS_RC2=0 und isolierter DAO-Worker-Funktionstest 8/8 beim Nutzer am 09.12. bestanden (echte AES-GCM-Testdaten, simulierte PostgREST-Antworten, kein Netzwerk, Cron-Authentifizierung). Live-Edge-/Provider-/Browser-Abnahme bleibt offen.

09.12.2026: Nutzerprotokolle bestätigen Backup inkl. interner Daten/Cron mit Prüfsummen; isolierter PostgreSQL 17.6 mit cron.launch_active_jobs=off; 94/94 Anwendungstabellen aus Schema-Dump wiederhergestellt (auth.jwt() aus Originaldefinition ergänzt); alle drei Originalmigrationen mit geprüften Hashes installiert; DAO 3/4 Kandidaten, beide Reservierungsphasen, RPC-Grants, Balance-Revision und RLS, 3/3 historische Cache-Zeilen unverändert, 7/7 SQL-Bestandsschutzprüfungen sowie zwei konkurrierende Verbindungen mit genau einer Lease bestanden. Kein vollständiger Daten-/Secrets-Restore, kein Live-Edge-/Provider-/Browser-Nachweis. Produktiver Precheck: 17 Wallets, 6 Benutzer, 1 leeres EVM-Feld, 121 Bestände, 55 Historienzeilen, 366 MiB, keine aktiven Leases. Vor Produktionsänderungen Precheck erneut ausführen und Fingerprints frisch sichern.

Nächster Schritt: Produktiven Precheck und Fingerprints unmittelbar vor der Umstellung erneut sichern, GitHub-/Edge-Rückfallstand und separate Schlüssel-/Secrets-Sicherung bestätigen, Wartungsfenster abstimmen. Erst nach ausdrücklicher Freigabe DAO-Job pausieren; danach Migrationen einzeln, Postcheck, Edge-Deploy und GitHub-Update gemäss INSTALL.md. Kein erneuter lokaler SQL-Import nötig. Dieses Paket enthält denselben geprüften Worker und dieselben drei Migrationen wie RC2, mit nachgeführter Dokumentation. Backup-Helper um interne und Cron-Daten erweitern bleibt offen.

**Nicht produktiv freigegeben.** Produktiver Ausgangsstand bleibt 10.77 Build 20261208-112803, teilweise abgenommen. Dieser Delta-Kandidat enthält lokale Programmkorrekturen, keine ausgeführten produktiven Änderungen. Zuerst `INSTALL.md` und `docs/audits/10.78-release-candidate.md` lesen. Einzelne SQL-Schritte nur nach Prüfung/Freigabe.

09.12.: DB 469 → 364 MiB, Cron 131 → 26 MiB; Job 19 erfolgreich DELETE 605. Wallet-Nachtjob 17/17, 6/6, 121/121 Chain-Bestände. Manueller Solana-Test 1/121 geändert, keine unerwartete Abweichung. DAO 7/17, Fehler aller 10 Wallets des Testkontos reproduziert. Offener Browser-Tab veraltet, Reload korrekt. Heartbeat-Schedule korrekt, automatisch noch nicht bestätigt. Alchemy Usage 429 bleibt offen. Vollständige Nachweise: `docs/audits/10.77-live-acceptance-20261209.md`.

Lokal umgesetzt: DAO EVM-Queue-Vorfilter und sichere Worker-Behandlung leerer Adressen; Apertum-Logintervalle max. 2’048 inklusiv mit Fehlerabbruch, versionierte neue Pair-Evidenz; Balance-Revision-RPC und Übernahme gespeicherter Bestände bei sichtbarem Tab alle fünf Minuten/bei Rückkehr; allgemeiner Refresh Bestände vor Preisen; Solana case-sensitive Promotion, explizite Discovery frisch, kleine positive Mengen sichtbar, Seed-Chain-Korrektur; native Claim-Nachbewertung über Zielanker ohne vorherigen Vollhistorien-Aufbau.

Noch nicht fertig: vollständige Solana-Metadaten und Standard-Mint-Abnahme, Preisanker-Umstellung aller Leser/Schreiber, historische Kursintegrität und Archiv-/Restore-Parität, Cron-Kopplung/Speicherwarnungen, Alchemy 429. Alte Pair-Cache-Zeilen bleiben erhalten, werden für neue 10.78-Berechnung nicht als belegte Evidenz gelesen; bei identischem Schlüssel verhindert Konfliktschutz das Ersetzen alter Zeilen, erneuter RPC-Abruf möglich. Kein Löschen historischer Daten. Testwallet bis erfolgreich nachgewiesenem DAO-Nachtlauf behalten. Keine heutigen Fehlerstatus zurücksetzen.


---

**Historischer Stand unten – keine aktuellen Arbeitsanweisungen.**

# WalletTracking 10.77 – Betriebsstand 08.12.2026

10.77 (Build 20261208-112803) ist am 08.12.2026 installiert und teilweise live abgenommen. SQL-Migration, Nachprüfung, beide Rollback-Tests, beide Edge-Deployments, GitHub und Heartbeat-Konfiguration bestätigt. 120 Chain-Bestände / 16 Wallets initialisiert; Historie, Cache und Abschluss-Fingerprints bei Migration und Solana-Einzeltest unverändert. Solana- und Apertum-Einzelrefresh erfolgreich; neue Solana-Testwallet mit automatischer SOL-Ermittlung und 6/6 Discovery-Treffern. Noch keine Gesamtabnahme: Dashboard-Refresh, WSOL-Zeitgleichheit, Token-Metadaten/Standard-Token, Providerfehler/Parallelität live, Nachtjob und Heartbeat 09.12. offen. Testwallet noch vorhanden; erwartete Anzahl neu prüfen.

Live nachgetragen: neun Solana-Standard-Token, Wormhole ETH chain solana → sol (Stammdaten und technische Metadaten), Job 15 aus, Job 19 täglicher Log-Cleanup aktiv (06:25 UTC, Erfolg 7 Tage/Fehler 30 Tage), 34’841 gesicherte Cron-Protokolle gelöscht. DB 469 MiB/Cron 131 MiB weiterhin belegt, APTM-Historie 210 MiB unverändert. Physische Reserve prüfen; kein VACUUM FULL oder Löschen von Kursdaten ohne gesonderte Prüfung. Alchemy Usage HTTP 429 offen. Details und Nachweise: `docs/audits/10.77-live-acceptance-20261208.md`.

10.78 noch nicht programmiert. Priorität: Apertum-RPC-Limit 2’048 statt 50’000, keine übersprungenen Bereiche, historische Kursprüfung und gezielte Preisanker statt Vollhistorie; danach Solana-Metadaten, Discovery, Chain-/Mint-Integrität, Cron-/Speicheroptimierung. Alle alten Pendenzen bleiben bestehen. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

Historischer Entwicklungs-/Installationsstand folgt; seine damaligen offenen SQL-Schritte sind nicht erneut auszuführen.

---

# WalletTracking 10.77 · 20261208-112803

10.77 ist ein neu erstelltes Delta auf den am 08.12.2026 abgenommenen Produktivstand 10.76 (16/16 Wallets, 6/6 Benutzer-Snapshots, DAO 16/16, keine Fehler; Nutzerangabe). Das bisherige gesperrte 10.77-Paket darf nicht installiert werden.

Manuelle und nächtliche normale Bestandsabrufe verwenden denselben serverseitigen Worker. Pro Wallet und Chain werden ausschliesslich vollständige bestätigte Bestände atomar gespeichert; Fehler behalten Betrag und letzten erfolgreichen Zeitstempel bei, kennzeichnen aber den fehlgeschlagenen Versuch. Eine belegte Null ist gültig; fehlende Daten sind keine Null. Einzelaktualisierung über Datenstand pro Wallet bzw. Chain-Detail ohne globale Bestandsabfrage. Wallet-Lease (vier Minuten) mit Token-Fencing gegen verspätete Antworten; unterschiedliche Wallets unabhängig, Chains derselben Wallet konservativ serialisiert. Manuell 01:00–04:00 CH gesperrt. Historischer Tagescache, Historie und Abschlussnachweise bleiben getrennt; nur der Nachtjob finalisiert automatisch. Manuelle Bestandsaufnahme bleibt getrennt. Solana-Discovery erhält auch unbekannte Mints, ohne diese automatisch als sicher zu übernehmen. Heartbeat täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer). Kein Wechsel der Alchemy-Guard-Regeln.

Lokale Abnahme: 36 bestehende und 23 neue gezielte Node-Tests/Testsuiten bestanden. SQL-Ausführung, echte Parallelität, vollständige Deno-Typprüfung und reale Provider-/Browser-Abnahme ausstehend. Kein Produktionszugriff, keine Produktionsänderung. Details siehe docs/audits/10.77-wallet-chain-current.md.

Installation und Abnahme: INSTALL.md.

---

# WalletTracking 10.76 · 20261207-213726

10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. Produktionsvorschau und Nachtlauf noch offen. Browser-Solana-Aktualisierung bleibt Alchemy-abhängig und kann Token-Programmfehler als leere Liste behandeln; separat nachhaltig korrigieren. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln.

Heartbeat: anonymer, tabellenfreier RPC wallettracking_heartbeat, SECURITY INVOKER, EXECUTE nur anon; GitHub Actions täglich 03:00 UTC (04:00 CH Winter/05:00 Sommer), manuell HTTP 200 bestätigt. Automatischer Lauf und Einfluss auf Supabase-Inaktivität noch offen.

Lokale Abnahme: 36 gezielte Node-Tests/Testsuiten erfolgreich (30 Solana-Diagnose-, Provider-, Produktionspfad- und Autorisierungstests, sechs bestehende Tagesjob-/Metadatenprüfungen). Der historische Metadaten-Test 808 hatte bereits im Basisstand eine VM-Fetch-Rekursion; Test-Harness auf Modul-Scope korrigiert, fachliche Assertions unverändert. JS-/TS-Syntax und generierte Markdown-Dokumente geprüft. Keine vollständige Deno-Typprüfung, keine lokale PostgreSQL-Ausführung. Live-Produktionsvorschau und Tageslauf ausstehend.

Installation und Abnahme siehe INSTALL.md.

---

# WalletTracking – 10.75 · 20261207-201952

10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert.

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Installation: Backup; einmal `supabase/migrations/20261207201952_alchemy_manual_monitoring_1075.sql` ausführen (identische Guard-Logik bereits live, keine Daten-/Cronänderung), danach GitHub-Delta übernehmen, Browser neu laden. Guard-Status und beide Admin-Anzeigen prüfen. Kein Edge-Deploy. Jobs unverändert. Ein SQL pro Schritt.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# WalletTracking – 10.74 · 20261207-104718

10.74: Atomare, streng geprüfte Bereinigung der drei am 01.11.2026 entstandenen identischen Legacy-NFT-Perioden (IDs 1837, 1839, 1842; zuerst gespeicherte IDs bleiben). 25 geprüfte UUID-Wallet-Tabellen und snapshot_items → snapshots erhalten zusammengesetzte Fremdschlüssel; bisherige CASCADE-Pfade bleiben, andere direkte Wallet-Löschungen werden bei Referenzen blockiert, vollständige Lösch-RPC bleibt unverändert. NFT-Constraints verhindern gleiche und überlappende belegte Perioden sowie mehrere aktuelle Perioden; benachbarte Blockgrenzen, unbekannter Erwerb und getrennte gleichblockige Eintritts-TXs bleiben möglich. Browser dedupliziert nur identische nicht gleichblockige Rekonstruktionen, weist Konflikte vor RPC ab; RPC validiert vor atomarem Ersatz. Worker 10.73 schreibt über dieselben DB-Constraints; kein Edge-Deploy. Bestehende Claims, Rewards und Kurse werden nicht verändert. Keine Cron-/Secret-/Provider-Änderung.

Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen.

Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme.

10.75 geplant: Tagesjob 07.12. 14/16 Wallets, 4/6 Benutzerbestände; beide Solana-Wallets dreimal durch Alchemy Guard blockiert, alle 14 erfolgreichen Cache-Einträge erhalten. Sechs betroffene Tage mit 12 fehlenden Benutzerbeständen; 02./03.12. keine nächtlichen Job-6-Protokolle, Deaktivierung nicht bewiesen. Retention 7 Tage täglich, bis 365 wöchentlich, danach monatlich bestätigt. Solana-Fallback, Sperr-/Retry-Logik, Nachholung ohne verfälschte Stichtage, Überwachung und Vollständigkeitsanzeige offen. Alchemy 10.72: sechs Fehler, Provider 429, 120 Min. Backoff, Guard usage-stale; 60 Min., Retry-After, Erholung und UI offen. Job 16 unverändert.

Installation: [INSTALL.md](INSTALL.md) · [Pendenzen](docs/PROJECT_STATUS_OPEN_ITEMS.md) · [Changelog](docs/releases/CHANGELOG.md).

Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert.


---

# WalletTracking – 10.73 · 20261207-080932

10.73 ergänzt den DAO-Worker um einen abgesicherten Besitznachweis für native zugeordnete Mining-Bot-Claims: vollständige Explorer-Instanzhistorie ab Mint, eindeutige Logpositionen, konsistente Transferkette, kein Transfer im Claim-Block, Absender und Reward-Events stimmen. Fehlende Zeiträume werden serverseitig im Benutzer-/Wallet-Scope ergänzt; bestehende Besitzperioden, Rewards und Preise nicht überschrieben. Unvollständige/konfliktbehaftete Nachweise bleiben offen. Browser-Neuaufbau atomar mit Snapshot-Vergleich; bei Konflikt erneut laden. Kandidatenauswahl berücksichtigt bisher blockierte Claims mit fehlendem historischem Nachweis; erfolglose Versuche unterliegen danach der bestehenden 24h-Neuprüfung. Die unveränderte Finalisierung prüft sämtliche Nachweise und bewertet/verbucht den Claim. Grenzen: maximal 20 Historienseiten/1’000 Transfers, 30 Sekunden Startbudget je Historienabruf; kein Beweis vollständiger Explorer-Indexierung allein. Keine Änderung an Cron, Secrets oder Alchemy.

Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen.

Lokale Abnahme: 80 gezielte Node-Tests bestanden (44 DAO-/Worker-Tests inkl. 12 neue Tests für Historienlogik und statische SQL/Worker/Browser-Verträge, 10 Hilfe-/Dokumentationstests und 26 Systemübersichtstests); JS- und TS-Syntaxprüfung. Keine lokale PostgreSQL-Ausführung und keine vollständige Deno-Typprüfung. SQL, Rollen, Browser-CAS/Rollback und echte Explorer-Antworten müssen vor produktiver Freigabe in Supabase bzw. Browser geprüft werden.

---

# WalletTracking – 10.72 · 20261206-224134

10.72: Alchemy-Verbrauch separat protokolliert, Lease und adaptive Wartezeit 30/60/120 Minuten; längeres Retry-After beachten. Guard unverändert, usage-stale live bestätigt. Keine historischen Fehler rückwirkend gezählt. Live-Abnahme offen. Verbindliche Release-Regel: Bei jedem Release Hilfe inklusive Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Chat-Übergabe prüfen und betroffene Inhalte synchron aktualisieren.

---

# WalletTracking – 10.71

**Build 20261206-222526 · 06.12.2026 22:25:26 CET**

Systemübersicht mit verständlichen Job-Zeitplänen, Datenaktualisierung je Bereich und separatem Betriebsstatus. SQL-Migration und Browser-Abnahme erforderlich; keine Worker- oder Job-Änderung.

---

# WalletTracking – 10.70

**Build 20261206-221126 · 06.12.2026 22:11:26 CET**

Admin-Systemübersicht: lesender Betriebsstatus, Queue-Fortschritt, Cronjobs und gespeicherte Datenstände. SQL-Migration und Browser-Abnahme erforderlich; keine Worker-Änderung.

---

# WalletTracking – 10.69

**Build 20261206-215058 · 06.12.2026 21:50:58 CET**

DAO-Reward-Kapazität: bis zu zehn einzeln reservierte Schritte, 40 s Startbudget, 256 Schritte pro Wallet/Tag. Live-Abnahme offen.

---

# WalletTracking – 10.68

**Build 20261206-213941 · 06.12.2026 21:39:41 CET**

Wallet-Ansicht gilt auch für Bestand per 31.12.; Hilfe und technische Dokumentation nachgeführt. Live-Abnahme offen.

---

# WalletTracking – 10.67

**Build 20261206-212640 · 06.12.2026 21:26:40 CET**

Support & Hilfe, ausführliche Nutzen-Erklärungen und kontextbezogene Fragezeichen für zentrale Ansichten. Hilfe-Texte werden aus der zentralen Benutzerhilfe wiederverwendet; zusätzliche Kurztexte für weitere Ansichten liegen in context-help.js. Systemübersicht noch offen.

---

# WalletTracking – 10.66

**Build 20261206-211752 · 06.12.2026 21:17:52 CET**

Technisches Admin-Handbuch nach Themen, Suche und gemeinsame Markdown-Quelle. [Handbuch](docs/ADMIN_DOCUMENTATION.md). Systemübersicht noch unverändert. Browser-Abnahme offen.

---

# WalletTracking – 10.65

**Build 20261206-211333 · 06.12.2026 21:13:33 CET**

Neue Benutzerhilfe (29 Anleitungen, Suche, Themen, gemeinsame Projektartikel). Technische Dokumentation und Systemübersicht bleiben vorerst unverändert.

---

# WalletTracking – aktueller Stand 10.64

**Build 20261206-205943 · 06.12.2026 20:59:43 CET**

Admin → Offene Punkte vereint Pendenzen und Ideen. Quelle `admin/ideas.js`; Markdown mit `node tools/sync-open-items.mjs` erzeugen. DAO-Abnahmetest 10.63 läuft unverändert.

---

# WalletTracking – aktueller Stand 10.63

**10.63 · Build 20261206-203526 (06.12.2026 20:35:26 CET)** — Delta auf dem laut Benutzer installierten 10.62. Installation/Live-Abnahme 10.63 offen.

Produktiver DAO-Tagesworker vorbereitet; neuer Cronjob wird inaktiv installiert. [Installation](INSTALL.md) · [Pendenzen](docs/PROJECT_STATUS_OPEN_ITEMS.md) · [Kurzübergabe](docs/NEW_CHAT_HANDOVER.md).

---

# WalletTracking – aktueller Stand 10.62

Vorbereiteter Build `20261206-195917` (06.12.2026 19:59:17 CET), Installation und Live-Abnahme offen. Kandidatenabgleich für bereits gespeicherte native DAO1/APTMDAO-Claims in gemeinsamer SQL-Prüf-/Markierungslogik und regulärem Edge-/Browser-Refresh. Nur die Kandidatenmarkierung wird synchronisiert; keine neuen Claim-Buchungen, keine Preisänderungen, kein Cron/Alchemy-Eingriff.

[Installation](INSTALL.md) · [Pendenzen](docs/PROJECT_STATUS_OPEN_ITEMS.md) · [Kurzübergabe](docs/NEW_CHAT_HANDOVER.md). Zuerst SQL-Migration, dann separates Live-Preview. Lokale Syntax-/Regressionstests; PostgreSQL-Live-Ausführung und vollständige Deno-Typprüfung offen.

---

## Historischer Stand (nachstehend, nicht aktuelle Anleitung)

# WalletTracking – aktueller Stand 10.40

Dokumentationsbuild: 20261130-203935 (30.11.2026 20:39:35 CET), Release 10.40. GitHub-Installation dieses Pakets noch offen. Letzter bestätigter Funktionsbuild: 20261130-172502. Keine funktionale Änderung; index.html nur Build-/Versionsanzeige und Cache-Parameter. Kein SQL, kein Edge-Deployment.


Installation bestätigt; Entwicklungsstopp bis Live-Abnahme. Aktuelle Anleitung: [INSTALL.md](INSTALL.md). Aktuelle Pendenzen und nächster Test: [PROJECT_STATUS_OPEN_ITEMS.md](docs/PROJECT_STATUS_OPEN_ITEMS.md). Kurzübergabe: [NEW_CHAT_HANDOVER.md](docs/NEW_CHAT_HANDOVER.md). Keine Anbieterwechsel.

---

## Historischer Dokumentationsbestand (unverändert; aktuelle Angaben oben haben Vorrang)

**10.40 · 30.11.2026 17:25:02 CET · Build 20261130-172502:** 10.39 live request 19224 HTTP 200: 10 caches, 2 backlog, 8 near-reference refresh due, zero RPC/writes; no production deferral. Trade sync (last changed 10.31) now memoizes chain heads and suitable fresh successful receipts within one invocation, bounded to 64 receipts, 200 logs and 65536 JSON characters per receipt, chain/hash/expected block keyed eligibility; cached head checks existing guard, refreshes if stored cursor ahead. Per-user writes, 20-block overlap, transfer pagination, providers and cron unchanged. rpcReuse counters headHits/headRequests/receiptHits/receiptRequests count logical requests, not transport retries or CU. No persistent receipt or transfer window reuse; no cross-invocation savings promised. Mock tests and TypeScript syntax passed; full Deno typecheck and live tests pending. Both holds remain active per last observation; no live RPC or SQL changes. All earlier pendencies remain open.

**10.39 · 30.11.2026 17:11:48 CET · Build 20261130-171148:** 10.38 live request 19222: 765 entries, 764 unique hashes, 667 structural receipt candidates, 98 transaction only, zero invalid rows, zero RPC, no persistence. New authenticated read-only `stored-raw-cadence-preview` inventories up to 100 existing BSC raw caches relative to maximum stored cursor, 100000-block backlog threshold and proposed 24h refresh age. No live head, no completeness or address-binding proof, no production deferral; actual cadence unchanged. Missing wallets not inventoried. Existing jobs, providers, holds, cursor and rewards unchanged. Local mock and syntax tests; live preview and actual cadence optimization pending. All earlier pendencies remain open.

**10.38 · 30.11.2026 17:04:02 CET · Build 20261130-170402:** Authenticated read-only `stored-chainfacts-readiness-preview` screens existing BSC legacy TX-chainfacts (up to 20 rows / 2000 entries, explicit truncation). Checks hash/key binding, basic transaction fields, receipt block/status, log structure and duplicate log indexes. Aggregate only; no RPC, writes, provider, cron or hold changes. Structural candidates are NOT trusted full receipts; provenance, completeness and canonical block verification remain open. Persistent reuse deliberately not enabled. Local structural inventory mock and 10.37 comparison regression and TypeScript syntax pass. Full Deno typecheck and live preview pending. 10.37 installed; both holds confirmed true at 30.11 17:00 CH, 30019674 CU used. All earlier pendencies remain open.

**10.37 · 30.11.2026 16:20:33 CET · Build 20261130-162033:** 10.36 live request 19208 HTTP 200: 10 wallets, 8 nonempty ranges, 25 projected events, zero RPC, no persistence. New authenticated `stored-raw-evidence-live-parity-preview` requires explicit confirmation and exact projected range, unique candidate, existing Alchemy gate approval. One wallet, max 5000 blocks, one page per direction, max two transfer RPC attempts, 20s scan deadline; incomplete pagination fails. Exact direction/ID/hash/block/contract/from/to/uint256 comparison. No evidence/claim/cursor writes; existing guard telemetry may change. Both holds remain active and jobs 7/8/14 paused; no live RPC performed for this release. No production reuse, provider changes or SQL migration. Mock comparison, 10.36 projection and 10.35 memo regression tests and TypeScript syntax pass; full Deno typecheck and live parity pending. Test first range 43914121–43919120 (9 projected events), after verified new quota and explicitly authorized manual hold release. Remaining seven ranges separately; no proof of independent historical completeness or historical address binding. All earlier pendencies remain open.

**10.36 · 30.11.2026 13:26:06 CET · Build 20261130-132606:** Authenticated read-only `stored-raw-evidence-projection-preview` projects one nonempty candidate range (max 5000 blocks) per raw-cache wallet (max 20) using current Job 7 registry, encrypted owner lookup and row-side validation. Self-transfers reconstruct both sides, duplicate IDs, invalid amounts, invalid scope and oversized events reject. Output aggregate only; no RPC, writes, staking calls, production reuse, cursor, cron or provider changes. Row consistency does not prove historical address binding, provenance or completeness. Local projection and 10.35 memo tests and syntax pass; live preview, independent positive parity and actual CU savings pending. 10.35 installed per operator; guard both holds true, job 7/8/14 paused, 4/6/15/16 active, usage 30019674 at 11:45 CH. Earlier pendencies remain open.

**10.35 · 30.11.2026 11:44:24 CET · Build 20261130-114424:** BSC receipt verification now reuses full fresh RPC transaction/receipt pairs within one invocation, keyed by hash and block, bounded to 32 pairs and 1000 logs per cached pair. Wallet-specific validation unchanged. Both delta-receipt-verify and delta-work-cycle use request-local memo; counters receiptRpcReuse. No persistent legacy cache reuse yet: reduced receipts lack proven complete logs and trusted provenance. SQL audit: 802 relevant unique transactions, 470 existing chainfacts, 400 existing receipts, 544/544 transfer logs match sender/recipient/amount/block/status; 2296/2323 covered filtered empty staging chunks, no nonempty parity. Local memo tests, 10.34 regression and TypeScript syntax passed. No SQL migration, no provider/cron/hold changes. Live tests and actual savings pending; 10.32 live cache and privilege checks pending. Legacy persistent reuse, raw evidence reuse, scheduling and DAO/Bitget pendencies remain open.

**10.34 · 30.11.2026 11:27:16 CET · Build 20261130-112716:** 10.33 live request 19123 HTTP 200: 30 chunks, 7 wallets, 17 empty matches, 13 not covered, zero actual transfers compared, zero RPC, no writes. New authenticated read-only `stored-evidence-raw-nonempty-parity-preview` selects nonempty BSC staging rows oldest first, page 0..99, up to 100 candidates, 20 wallet cache reads and 30 covered exact comparisons per request. Staking-only, uncovered, invalid and missing-cache candidates reported separately; budget omissions explicit. Existing 10.33 mode unchanged. Mock tests 10.33 and 10.34 and TypeScript parsing passed. Live query and positive transfer parity pending; no SQL migration, production reuse, provider, cursor, cron or hold changes. Both holds remain active and jobs 7/8/14 paused. No historical completeness or address-binding proof, no CU savings measured. 10.33 migration installed per operator; privilege verification and 10.32 live cache writes pending. All earlier TLN/DAO/Bitget pendencies remain open.

**10.33 · 30.11.2026 06:48:09 CET · Build 20261130-064809:** New authenticated `stored-evidence-raw-parity-preview` compares latest 30 stored BSC stage chunks to owner/wallet-scoped raw cache for the historical registry and full covered range. Compares direction+ID and hash/block/token/from/to/rawValue; reports missing, additional, changed, duplicates, self-transfers and separate staking calls. No RPC, writes, reuse authorization, provider changes or production-path changes. Empty matches are not positive evidence. Cache address binding, chain completeness, reorgs and future ranges remain unproven. 10.32 table/RLS live confirmed; manually granted direct INSERT/UPDATE unnecessary because worker uses guarded SECURITY DEFINER RPC. Migration `20261130064809_tln_relevance_least_privilege_1033.sql` restores original least privilege with transactional checks; live SQL and positive cache write still pending. Tests: new comparison mock + relevance + adaptive + cursor regressions passed, no live DB test. Both holds stay active; jobs 7/8/14 paused. Next: inspect actual parity results before enabling any reuse. RPC providers unchanged; deduplication, cadence, CU measurement and all previous TLN/DAO/Bitget items remain open.

**10.32 · 29.11.2026 20:00:13 CET · Build 20261129-200013:** 10.31 live: job 16 at 19:30 and 19:45 HTTP 200; trade skip BSC/ETH six HTTP 200 responses from 19:26, admin screenshot shows red bar, countdown, refresh button and data through 19:57. New guarded raw-scan relevance memo for wallets without existing historical evidence: successful negative observations expire after 24h, positive observations persist for matching ciphertext/owner/token-registry fingerprint, deleted wallets cascade; existing historical evidence remains authoritative. RPC failures remain unknown, do not create negative records; retries remain subject to guard. Only explicitly committing guarded raw mode can write memo metadata; read-only guarded preview reads memo without writes, other modes remain live-only. Metadata can be saved before raw scan fails; `persisted` remains RAW cache status. No cursor, reward, cron or hold changes. Duplicate address mapping now keyed by user+wallet. New aggregate relevanceCache counters; no CU measurement. Migration `20261129200013_tln_wallet_relevance_1032.sql` before Edge deployment. Mock tests pass, SQL and live cache reuse pending. Existing raw cache address-binding and historical completeness not proven. All prior TLN/DAO/Bitget pendencies remain open.

**10.31 · 29.11.2026 19:14:13 CET · Build 20261129-191413:** 10.30 live request 18830: CU 30019674/30000000, rest 0, both holds true, admin screenshot matches. New 15-minute usage cron and admin-only refresh queue with shared 60s cooldown; async queue is not success. Gate denies stale/expired usage; manual hold never clears. Existing quota hold clears only on fresh next period via 10.28 writer. Countdown and bar colours; trade guard skip no longer HTTP 500 (other errors preserved). Jobs 7/8/14 remain paused. SQL, browser, trade and scheduler live tests pending. Manual hold UI, other worker controlled skips, admin denial live test, relevance cache, RPC optimization and all prior pending items remain open.

**10.30 · 29.11.2026 19:04:18 CET · Build 20261129-190418:** 10.29 live diagnostic 18827: missing usageLimit; totals.monthToDate.amount 30019674, unit ALCHEMY_COMPUTE_UNIT, period end 2026-12-01 00:00 UTC. Support both formats, configured fallback 30m CU, derived remaining/percent, stale data rejection, admin-only read RPC and Admin → Alchemy Guthaben (stored data only, 80% warning). Manual hold unchanged; jobs 7/8/14 paused. SQL/Edge/browser live acceptance, scheduled usage refresh, global guard coverage, controlled skip, relevance cache, standard RPC and all prior pending items remain open.

> **10.28 · 28.11.2026 11:17:10 CET · Build 20261128-111710: initial global operator hold for Alchemy due to exhausted quota. Jobs 7/8/14 remain paused; no cursor, reward or cron changes. Server guard in four workers; browser app.js fetch guard, authenticated read-only gate. Service-only event and usage writes; monthly quota latched, transient cooldown, 95% threshold on manually refreshed usage. Separate usage endpoint, no scheduler yet; requires Usage-scoped ALCHEMY_USAGE_ACCESS_KEY and existing TLN_REWARD_CRON_SECRET. Operator hold never auto-clears; quota hold clears only on verified newer billing period or explicit SQL operator action. Browser errors local only, old clients and standalone tests outside guard. DB installation, deployment and live tests pending. Admin UI, scheduled usage refresh, comprehensive endpoint inventory, concurrency admission, relevance cache, RPC migration, duplicate scans and all previous pendencies remain open. 10.27 audit: 140 successful, 556 failed, 12,713,901 gross blocks, 44 raw rows, zero incomplete, 8/10 near highest stored cursor; no independent historical completeness. Actual CU savings not measured.**

> **10.27 · 27.11.2026 23:32:52 CET · Build 20261127-233252: 10.26 Live PASS: commit 17239, duplicate 17240 rejected; Wallet 6 cursor 7393359 -> 29779394 (22’386’035 blocks), audit committed; subsequent regular scan PASS at 29829346, 2 transfers, first block captured. Historical completeness and rollback live test remain open. Job 14 permanent adaptive 100k, no Edge change, no cursor or other job changes; audit collector remains active. Migration `supabase/migrations/20261127233252_tln_vow_permanent_100000_1027.sql` strictly checks expired 10.21 command and existing 100k constraint. New pilot_end is an audit epoch marker, not a deadline; evaluate by queued_at and requested_blocks. Live migration and sustained 100k audit pending. Wallet 1 independent check, relevance cache, differentiated diagnostics, adaptive reduction live, historical completeness, CU measurement, duplicate RPC, cadence, retention and all remaining TLN/DAO/Bitget items remain open.**

> **10.26 · 27.11.2026 23:16:38 CET · Build 20261127-231638: 10.25 Live PASS (17222). Wallet 6 Betreiber-BscScan 29779395; Wallet 1 offen. Neuer expliziter Commit-Modus, separate DB-Freigabe (24h), erneute RPC-Prüfung, Eigentümer-Lock, Cache-CAS und atomarer Audit. Migration legt keine Freigabe an, ändert keine Cursor/Cronjobs. Rollback nur solange Cache unverändert; sonst manuelle Reconciliation. Kein unabhängiger Vollständigkeitsnachweis. Live-DB-Abnahme, Freigabe, Commit und Nachaudit offen. Andere Pendenzen unverändert. Details: `docs/releases/10.26-tln-atomic-prefix-cursor.md`.**

> **10.25 · 27.11.2026 23:12:30 CET · Build 20261127-231230:** 10.24 Live PASS (17176), BscScan-Gegenprüfung laut Betreiber für Wallet 6 bei Block 29779395; Wallet 1 anderes Benutzerkonto, keine Gegenprüfung. Neuer gezielter rein lesender Cursor-Vorschaumodus mit exakter Benutzer-/Wallet-Zuordnung, leerem Cache, sechs Alchemy-Abfragen und Konfliktprüfung. Kein Cursor-Sprung, kein persistentes Audit, keine SQL-/Cron-Änderung. Live-Abnahme, atomarer CAS samt dauerhaftem Audit und separate Schreibfreigabe offen. Restliche TLN-/DAO-/Bitget-Pendenzen unverändert. Details: `docs/releases/10.25-tln-scoped-cursor-preview.md`.

> **10.24 · 27.11.2026 22:43:13 CET · Build 20261127-224313 (vorbereitet):** 10.23 Live-Test 17159 HTTP 200, zwei Wallets, früheste ERC-20-Blöcke 44875914 und 29779395; potenziell 60’572’817 Leerblöcke nach den damaligen Cursorn. Neuer geschützter lesender Modus `encrypted-wallet-scan-empty-prefix-preview`: je Wallet früheste Aktivität erneut ermitteln, beide Richtungen im Bereich 0 bis erster Block minus 1 sowie am ersten Block separat abfragen. Maximal zwei leere relevante Caches, dynamisch nach Cursor ausgewählt; maximal sechs Transferabfragen je Wallet plus Vorprüfung, gemeinsames 25s Transferbudget. `providerPrefixConfirmed` ist nur eine Konsistenzprüfung desselben Providers, kein unabhängiger Abdeckungsnachweis. Kein Cursor-Sprung, keine Writes, kein Cron/SQL-Update. Live-Abnahme, unabhängige Gegenprüfung, geschützte Cursor-Optimierung, Relevanz leerer Wallet nahe Head, Fehlerdiagnostik, Relevanzcache, 100k-Standard, adaptive Reduktion live, historische Vollständigkeit, Receipt-/Reward-/Referral-Abnahme, CU-Messung, Doppelabfragen, Kadenzen und Audit-Aufbewahrung offen. DAO: fünf Ownership-Fälle, 190 wUSDT-Flows, Referral-Abnahme, produktiver Tagesjob und Gesamtaudit offen; Cron 13 aus. Bitget unverändert. Mock-Tests 10.24, 10.23 und adaptiver Rohscan 10.06 bestanden; kein Live-Test 10.24. Edge-Datei `supabase/functions/tln-vow-reward-refresh/index.ts` ersetzen und deployen.

> **10.23 · 27.11.2026 22:29:06 CET · Build 20261127-222906 (vorbereitet):** Geschützter rein lesender Modus `encrypted-wallet-scan-first-activity-preview`. Maximal zwei relevante Wallet-Caches mit leerem Payload, Startblock 0 und Cursor unter BSC-Head, aufsteigend nach Cursor ausgewählt. Je Richtung eine unbeschränkte ERC-20-Suche ab Genesis bis festem Head, `order: asc`, `maxCount: 0x1`, inklusive Nullwert-Transfers; keine Token-Filterung. Ergebnis nur Blocknummern, Cursor und Prüfmerkmale. Kein Schreibpfad, kein Cursor-Sprung, keine historische Vollständigkeitsfreigabe. Live-Test offen. 100k-Pilot 30/30 gespeichert, 2’356’925 Bruttoblöcke, 2 Seiten/Scan, keine Konflikte; Rückfall 25k bestätigt. Drei HTTP 503 nach Pilot, Vorprüfung nicht differenziert. Parität Block 133509998: 6/6 Identitäten, keine fehlenden/zusätzlichen. 10 Caches, 3’427 gespeicherte Transfers, zwei leere Caches bei rund 6,9 Mio., ein weiterer leerer Cache nahe Head. Offen: früheste Aktivität live verifizieren, unabhängige Abdeckung leerer Bereiche vor Cursor-Sprung, Relevanz leerer Wallet nahe Head, Fehlerdiagnostik, Relevanzcache, 100k-Standard, adaptive Reduktion live, historische Vollständigkeit, Receipt-/Reward-/Referral-Abnahme, CU-Messung, Doppelabfragen, Kadenzen, Audit-Aufbewahrung. DAO unverändert: fünf Ownership-Fälle, 190 wUSDT-Flows, Referral-Abnahme, produktiver Tagesjob und Gesamtaudit offen; Cron 13 aus. Bitget unverändert. Keine SQL-/Cron-Änderung. Nur Edge-Datei `supabase/functions/tln-vow-reward-refresh/index.ts` ersetzen und deployen. Simulierter Integrationstest (eine Wallet), bestehender adaptiver Regressionstest bestanden; keine Live-Abnahme.

> **10.21 vorbereitet · Build 20261127-164256.** Der Abschlussaudit 10.20 war PASS. 30 von 30 Pilot-Scans wurden gespeichert. 1’290’133 Bruttoblöcke, zwei Transferseiten pro Scan, null Rohdatenzeilen. Der Rückfall auf 25’000 wurde live bestätigt. Der lesende 100’000er-Test 16583 war vollständig. Die ersten beiden Versuche lieferten HTTP 503 in der Vorprüfung. Der 30-Minuten-Pilot startet erst nach Ausführung der Migration `20261127164256_tln_vow_100000_pilot_1021.sql`. Automatischer Rückfall auf 25’000. Live-Abnahme, Null-Rohdaten und historische Vollständigkeit offen. Siehe [Release 10.21](docs/releases/10.21-tln-100000-pilot.md).

> **10.20 (27.11.2026 15:50:34 CET, Build 20261127-155034):** 10.19 Live-Abnahme: 169/169 abgeschlossene Scans gespeichert, 1 pending, 0 Fehler/Konflikte/unvollständige Scans; 155 volle 10k-Chunks (91,72 %), 1’663’616 Bruttoblöcke, 9’843,88 pro Scan, 2 Pagination-Seiten pro Scan, 0 gemeldete Rohdaten. Lesender 50k-Test vollständig erfolgreich. Migration erweitert Audit-Constraint um 50k, erhält alte Daten und Collector, Job 14 startet 30-Minuten-Pilot 50k, danach 25k. Keine Edge-Änderungen. Offen: Live-Pilot und Rückfall, 100k, adaptive Reduktion, Null-Rohdaten und historische Vollständigkeit pro Wallet, Receipt-/Reward-/Referral-Abnahme, Alchemy-CU-Messung und Job-Kadenz. DAO unverändert: fünf Ownership-Fälle, 190 wUSDT-Flows, Referral-Abnahme, produktiver Tagesjob und Gesamtaudit offen; Cron 13 aus. Bitget unverändert.

> **10.14 (26.11.2026, Build 20261126-081745):** 10.13 Live: öffentliche API HTTP 200/00000, authentifizierte Classic/UTA Browser-Proben nicht lesbar (CORS-Verdacht, nicht bewiesen). Neuer Edge-Test bitget-probe nur für angemeldete Nutzer und feste GET-Pfade mit servergenerierten ungültigen Platzhaltern; keine echten Keys, keine DB-Writes, kein Cron. Deployment und Live-Test offen. Cloud-Verarbeitung, IP-Bindung und Bitget-Supportklärung weiterhin offen. Sync Agent zurückgestellt. TLN/VOW und DAO unverändert.

> **10.13 (26.11.2026, Build 20261126-081017):** Browser-Pilot statt macOS-Agent 10.12 (zurückgestellt, nicht erforderlich). Öffentlicher GET sowie Classic-/UTA-Konto-GET mit ausdrücklich ungültigen Platzhalter-Headern prüfen lesbare CORS-Antworten; keine echten Zugangsdaten, keine Speicherung, kein Proxy. Lesbare Fehlerantwort ist kein Authentifizierungsnachweis; Browserfehler ist nicht eindeutig CORS. Live-Test offen. Danach ggf. lokale verschlüsselte Browser-Verwaltung, Sicherheitsprüfung, Read-only-Authentifizierung und Synchronisierung bei geöffneter App. IP-Whitelist und Bitget-Supportklärung offen. Keine DB/Edge/Cron-Änderungen; TLN/VOW und DAO unverändert.

> **10.11 (25.11.2026 23:27:03 CET, Build 20261125-232703):** 10.10 Live Classic PASS 6/6, Read-only bestätigt, 21 Datensätze (keine Positionszählung). Erweiterter lokaler Classic-Pilot: optionale Finanzfeld-Ausgabe, Futures-Positionen, aktive/historische SL/TP, Spot-/Futures-Fills, Funding und Margin-Zinsen; Margin-Fills für maximal fünf aus Isolated-Beständen erkannte Paare. Erste Seite je Abfrage, 7 Tage Historie, keine Vollständigkeit. Keine dauerhafte Speicherung, keine USD-Umrechnung oder Positionsrekonstruktion. UTA-Erweiterung, vollständiger Import, Bots/Copy, Schlüsselverwaltung, UI-Anbindung, DB und Job offen. Zehn simulierte Tests bestanden; Live-Abnahme offen. Keine DB/Edge/Cron-Änderungen.

> **10.10 (25.11.2026 23:03:53 CET, Build 20261125-230353):** Bitget-Pilot: HTTP 400 / 40084 aus V3 löst gezielten Classic-V2-Fallback aus; Kontotyp erst nach erfolgreicher Antwort bestätigt. Classic authorities strikt auf coor/cpor/stor/smor/ttor begrenzt; UTA ebenfalls explizite Allowlist. Spot, drei Futures-Typen und Cross/Isolated Margin lesende GET-Proben; nur Status und Anzahl ausgegeben. PARTIAL bei unvollständigem Abruf. Keine Speicherung, keine DB/Edge/Cron-Änderung. Sieben simulierte Tests bestanden; Live-Abnahme, insbesondere Margin-Endpunkte und Kontotyp, offen. OAuth und zulässige Cloud-Architektur weiterhin offen. Details: `docs/releases/10.10-bitget-classic-fallback.md`.

> **10.09 (25.11.2026 22:12:00 CET, Build 20261125-221200):** Lokaler Bitget-HMAC-Pilot mit ausschliesslichen GET-Endpunkten, Read-only-Guard, UTA-/Classic-Spot-Probe; keine Speicherung, keine DB/Edge/Cron-Änderung. Live-Test, Classic-Berechtigungsnachweis falls v3-Info nicht verfügbar, Futures/Margin, OAuth und Cloud-Architektur offen. Details: `docs/releases/10.09-bitget-local-pilot.md`.

> **10.08 (25.11.2026 21:55:00 CET, Build 20261125-215500):** Trading und Einstellungen/Börsenkonten als deaktivierte Bitget-Anbindungsgrundlage ergänzt. Keine API-, DB-, Edge- oder Cron-Änderung. Offen: OAuth/Read-only/Kosten, Cloud-Schlüsselverbot und zulässige Architektur, Endpunkt-/Historienmatrix, Datenmodell, Import, Journal, Dashboard und Pilot. TLN/VOW und DAO unverändert. Browser-Abnahme offen. Details: `docs/releases/10.08-bitget-foundation.md`.

> **10.07 (25.11.2026 21:33:09 CET, Build 20261125-213309):** 10.06 Pilot 30/30 vollständige 10’000er Scans gespeichert, 300’000 Bruttoblöcke, keine Konflikte; danach 293/293 gespeichert, 1’372’685 Bruttoblöcke, 5 Rohdaten, 0 Konflikte. Zwei 25-s-Timeouts nach Pilot, vermutlich Handel, nicht sicher zugeordnet. Neuer 30-Minuten-Pilot 25’000, danach 10’000 als Standard. Erst lesenden 25k-Test durchführen. Keine Edge-Änderung. DAO unverändert, Cron 13 aus. Historische Vollständigkeit, adaptive Reduktion live und Reward-Abnahme offen. Details: `docs/releases/10.07-tln-vow-adaptive-25000-pilot.md`.

> **10.06 (25.11.2026 14:44:58 CET, Build 20261125-144458):** TLN 10.05 Live-Abnahme 14:43: 9/9 separate Rohscans, 0 Konflikte, Evidence-only bestätigt. Neue explizit bestätigte adaptive Rohscan-Grösse bis 100’000 (nur 10’000 im 30-Minuten-Pilot), bei geeigneten Fehlern kleinere zusammenhängende Präfixe, max. fünf Versuche, 25 s RPC-Scanbudget; bestehender CAS, keine Reward-Buchung. Nach Pilot automatisch 5’000. Korrektur 10.05: FOR UPDATE entfernt, bereits live ausgeführt. DAO 34/34 intern auditiert, 5 Ownership-Fälle, 190 wUSDT-Flows, Referral und Produktivbetrieb offen, Cron 13 aus. TLN historische Vollständigkeit, weitere Grössen und Reward-Abnahme offen. Details: `docs/releases/10.06-tln-vow-adaptive-raw-catchup.md`.

> **10.05 (25.11.2026 14:14:34 CET, Build 20261125-141434):** Dauerhafte TLN-Job-Trennung: Cron 7 Evidence-only alle 5 Minuten, bestehender Cron 14 Rohscan jede Minute, 5’000 Blöcke, HTTP-Timeout 45 s. Pilot 29/30 gespeicherte Rohscans, 145’000 Bruttoblöcke, 0 CAS-Konflikte, ein nicht eindeutig zugeordneter 25-s-Timeout; Rückfall 9/9 bestätigt. DAO 34/34 automatisch gebuchte Mining-Rewards intern auditiert (571.821131255075937907 APTM, 27.85786553551225423128210676676568089600 USD), Cron 13 deaktiviert. Offen: fünf mehrdeutige Ownership-Fälle, 190 ungeprüfte wUSDT-Flows, Referral und DAO-Produktivbetrieb; TLN Live-Abnahme, adaptive Blockgrösse, historische Vollständigkeit und Reward-Verarbeitung. Keine Edge-Änderung. Details: `docs/releases/10.05-tln-vow-separate-raw-catchup-permanent.md`.

> **10.04 (25.11.2026 12:53:23 CET, Build 20261125-125323):** TLN Rohscan-Trennung als 30-Minuten-Pilot. Cron 7 bleibt alle 5 Minuten für Evidence, separater Cron jede Minute nutzt vorhandenen geschützten 5’000-Block-Commit; danach automatischer Rückfall auf 10.01-Kombination. Keine Edge-Änderung, DAO unverändert. Live-Abnahme offen. Details: `docs/releases/10.04-tln-vow-separate-raw-catchup-pilot.md`.
> Offen: Installation, Live-HTTP-/RPC-/Cache-Audit, dauerhafte Trennung, adaptive Grössen. DAO 10.03 Batch-Abnahme weiterhin offen.

> **10.03 (25.11.2026 12:34:33 CET, Build 20261125-123433):** DAO-Test 25.11.: 15/16 completed, eine Wallet blocked nach 32 Schritten, 39/39 Auszahlungen verifiziert, 29 ohne exakten Preisanker, 10 Zuordnungsfälle, 190 ungeprüfte wUSDT-Flows; keine neuen Claims. Cron 13 deaktiviert. Automatische exakte Preisermittlung je verifiziertem, preisblockiertem Claim mit bestehender exact-v13-Logik, 24h Versuchssperre, erneuter geschützter Finalizer. TLN unverändert. Offen: Migration, Deployment, kontrollierte Queue-Wiederaufnahme, Live-Preis-/Claim-Abnahme, Zuordnung, Referral und produktiver Cron. Details: `docs/releases/10.03-dao-automatic-exact-price.md`.

> **10.02 (24.11.2026 21:56:42 CET, Build 20261124-215642):** DAO-Pilot 24.11.: 16/16 Raw Staging, 15/16 Wallets completed; Reto 581 Kandidaten, 39 offen (27 pending, 9 verifiziert blockiert, 3 NFT #21 mehrdeutig), 16 bekannte fehlgeschlagene TX. Cron 13 manuell deaktiviert. Automatischer Metadaten-Finalizer übernimmt strenge Mining-Eigentums- und atomare Claim/Transaktions-Guards; blockierte Queue mit Diagnose und 32-Schritt-Limit. **Offen:** Migration/Edge-Deployment, Live-Abnahme, Preis-/Eigentums-/wUSDT-Audit, negative Authentifizierungstests, produktiver Cron. TLN/VOW unverändert. Details: `docs/releases/10.02-dao-guarded-miner-reward-queue.md`.

> **10.01 (24.11.2026 20:58:07 CET, Build 20261124-205807):** TLN/VOW-Pilot 6/6 HTTP-200-Rohscans, 10 Caches/3’419 Transfers, 0 Duplikate/ungültige Grenzen/CAS-Konflikte; automatischer Rückfall bestätigt. Dauerbetrieb vorbereitet, nur Cron 7 nach Migration geändert; keine Reward-Buchungen. **Offen:** Installation, Live-Abnahme, Receipt-HTTP-Nachweis, historische Abdeckung und Reward-Klassifizierung. Details: `docs/releases/10.01-tln-vow-raw-catchup-permanent.md`. DAO-Stand 10.00 unverändert.

> **10.00 (24.11.2026 20:50:36 CET, Build 20261124-205036):** DAO-Tagespilot vom 24.11.2026 dokumentiert: 16/16 Raw Staging, 2/16 Rewards `completed`, 14 `staged`, 19 Schritte, 0 Fehler (letzter gemeldeter Stand). Temporärer Cron 13, Live-Worker aus, produktiver Cron nicht freigegeben. Gateway-JWT-Einstellung im Repo nachgeführt; keine Änderung der Worker-Logik. wUSDT-/Claim-/Coverage-Audit, negative Authentifizierungstests und Pilotbereinigung offen. Details: `docs/releases/10.00-dao-daily-pilot-status.md`.
> Frühere Einträge sind historische Entwicklungsstände; für DAO gilt der obige Zwischenstand. TLN/VOW bleibt unverändert.

## Phase 8.40 – Nullbestands-Token in Snapshot-Spalten ausblenden (14.11.2026 12:07:26 CET)
- Zeilen werden nur angezeigt, wenn ein aktueller positiver Bestand, ein positiver gestakter LP-Bestand oder ein positiver Bestand in einem geladenen angezeigten Snapshot vorliegt.
- Historische Token-Zeilen und zusätzliche Chain-Karten werden nicht länger durch ausschliessliche Nullbestände und gespeicherte Kurse erzeugt.
- Früher positiv gehaltene Token bleiben als «nur historisch» sichtbar, wenn der positive Stichtag in den angezeigten Snapshots liegt. Fehlende Daten bleiben «–» und werden nicht als Null angenommen.
- Die fünf neuesten automatischen Snapshot-Spalten und die Option «Alle Snapshots anzeigen» bleiben bestehen; sämtliche gespeicherten Positionen bleiben unverändert. Kein SQL und kein Edge-Deployment.
- Noch offen: Langfristige Verdichtung weiter beobachten und Bitcoin-Fallback bei tatsächlichem Provider-Ausfall nachweisen.

## Phase 8.39 – Fünf automatische Snapshot-Spalten als Standard (14.11.2026 12:00:00 CET)
- Unter «Wallet-Bestände» erscheinen **ohne manuelle Auswahl** die fünf neuesten verfügbaren automatischen Stichtage als historische Spalten in Summary und Wallet-Details, auch wenn die Verlaufsliste zugeklappt ist.
- Checkbox «Alle Snapshots anzeigen» im automatischen Bestandsverlauf blendet sämtliche verfügbaren archivierten Stichtage als Spalten ein; beim Abwählen wieder die fünf neuesten. Keine einzelne Tagesauswahl und keine Begrenzung auf vier Stichtage mehr.
- Gespeicherte Tages-/Wochen-/Monatsaufnahmen werden unverändert gelesen, keine Änderung der Verdichtungsregel (7 Tage täglich, danach wöchentlich, danach monatlich). Fehlende historische Wallet-Positionen bleiben «–».
- Historische Positionen werden nur für eingeblendete Tage in kleinen Gruppen mit der bestehenden benutzergebundenen RLS-Berechtigung abgefragt. Keine Datenänderungen, keine SQL-Migration und kein Edge-Deployment.
- Test: fünf Standardstichtage, «Alle»-Einblendung, Rückkehr auf fünf, Wiederverwendung bereits geladener Daten und Benutzerisolation bestanden. Live-Test im Browser offen.
- Weiter offen: tatsächlicher Bitcoin-Fallback-Einsatz bei HTTP 429 noch nicht nachgewiesen; langfristige Snapshot-Verdichtung beobachten.

## Phase 8.38 – Automatische historische Bestände in Snapshot-Spalten (14.11.2026 11:51:11 CET)
- Auswahl im automatischen Bestandsverlauf ergänzt. Maximal vier automatische Stichtage als zusätzliche Spalten in den Wallet- und Summary-Tabellen; historische Beträge aus dem vorhandenen Archiv, manuelle Snapshots unverändert.
- Fehlende historische Wallets/Token: „–“ statt Null; nur historisch vorhandene Tokens entsprechend gekennzeichnet. Kein SQL, keine Edge Function.
- Live-Test der Spaltenauswahl offen; Bitcoin-Fallback unter tatsächlichem HTTP 429 weiterhin nicht direkt nachgewiesen.

## Phase 8.37 – GoPlus-Cache und Rate-Limit-Steuerung (14.11.2026 11:16:58 CET)
- Ursache: GoPlus meldete `api-code-4029` (Anfragelimit erreicht); bisherige Einzel-Fallbacks erzeugten zusätzliche Requests.
- `token-risk` verwendet einen gemeinsamen, benutzerunabhängigen Cache pro EVM-Chain-ID und öffentlicher Contract-Adresse: erfolgreiche GoPlus-Bewertung 24 Stunden; nicht verfügbare Einzelergebnisse 15 Minuten (ausser bei 4029). Cachewerte sind Risikosignale, keine Freigabe.
- Serverseitige, transaktionsgesperrte GoPlus-Anfragefreigabe: mindestens 3 Sekunden Abstand zwischen Freigaben, 60 Minuten Cooldown bei `api-code-4029` oder HTTP 429. Maximal ein GoPlus-Batch pro Edge-Aufruf, keine automatischen Einzel-Retries bei Teilergebnissen. Die tatsächliche Verarbeitung kann bei hoher Last gedrosselt sein; nicht geprüfte Contracts bleiben als solche gekennzeichnet.
- Diagnose: `providerStatus` unterscheidet `ok`, `api-code-4029`, `api-code-4029-cooldown`, `request-throttled` und sonstige Providerfehler; Cache-Treffer `cacheStatus: hit`. Bekannter BscScan-Phishing-Contract bleibt als Warnsignal. Manuelle Spam-Bestätigung unverändert.
- Zugriff: JWT weiterhin Pflicht, Cache speichert ausschliesslich öffentliche Contract-Daten; Tabellen mit RLS ohne `anon`/`authenticated`-Zugriff, RPC nur für `service_role`. Bei Cache-/Gate-DB-Fehler keine unkontrollierten GoPlus-Anfragen.
- **Installation in dieser Reihenfolge:** SQL-Migration `20261114111546_token_risk_goplus_cache_837.sql` einmalig in Supabase ausführen, ZIP einspielen, anschliessend `token-risk/index.ts` neu deployen. Kein anderer Edge-Worker und keine Änderung an Wallets/DAO/Cron.
- Lokale Tests: Cache-Hit ohne zweiten Provider-Aufruf, API-Code 4029 und Abkühlzeit, Fail-Closed-Verhalten bestanden. Live-Abnahme offen (GoPlus-Limit kann noch aktiv sein).
- Danach: Bitcoin-Fallback 8.25 unter realem HTTP 429 prüfen, Snapshot-Betrieb weiter beobachten.

## Phase 8.36 – GoPlus-Provider-Diagnose (14.11.2026 11:05:55 CET)
- Live-Retest 8.35: Zwei BSC-Contracts lieferten `checked:false`, obwohl einer zuvor geprueft wurde und die direkte Browser-Abfrage fuer den zweiten `code=1` lieferte. Die Ursache ist noch nicht identifiziert; Netzwerkfehler, Rate-Limits, Zeitueberschreitungen und fehlende Datensaetze wurden bisher gleich behandelt.
- `token-risk` liefert nun `providerStatus` pro Contract (`http-429`, `http-403`, `timeout`, `network-error`, `invalid-json`, `api-code-*`, `missing-contract-result`, `ok`) ohne Geheimnisse oder unkontrollierte Provider-Nachrichten. Bei nicht verfuegbaren Daten bleibt `checked:false` und die manuelle Spam-Kennzeichnung unveraendert.
- Installation: Edge Function `token-risk/index.ts` neu deployen; keine SQL-Migration. Anschliessend Network-Response fuer `0xed019f84763497417c211107705742bbb061da9b` und `0x2ca0ce162ae5ca5fc1c735772b71b9cedcfd4681` pruefen; `providerStatus` mitteilen. Bitcoin-Fallback danach offen.

## Phase 8.35 – GoPlus-Teilantworten pro Contract nachpruefen (14.11.2026 10:49:00 CET)
- Bei GoPlus-Sammelantworten mit fehlenden Contract-Eintraegen folgt eine einmalige, begrenzte Einzelabfrage je fehlender Adresse (maximal 10 Zusatzanfragen, Gruppen zu 3). Auch HTTP-200-Teilantworten werden nicht als Vollstaendigkeit missverstanden.
- Nur `code=1` und ein nichtleerer Datensatz fuer die exakt angefragte Adresse gelten als geprueft; Felder wie `is_open_source=0` bleiben Warnhinweise, kein Betrugsbeweis.
- Fehlen auch nach Einzelabfrage Daten, bleibt `checked:false` / «GoPlus nicht verfuegbar». Bekannte Phishing-Labels und manuelle Spam-Markierung unveraendert.
- Edge Function `token-risk/index.ts` neu deployen; keine SQL-Migration. Lokale Regressionstests und Live-Test des BSC-Contracts `0xed019f84763497417c211107705742bbb061da9b` nach Deployment erforderlich.
- Offen danach: Bitcoin-Fallback bei echtem HTTP 429, Snapshot-Monitoring.

## Phase 8.34 – Token-Risiko-Chain-Aliase (14.11.2026 10:34:28 CET)
- `token-risk`: `arb`/`arbitrum`, `avax`/`avalanche`, `matic`/`polygon`/`pol` korrekt zugeordnet; Fehlerantworten für Adressen, unbekannte Chains und nicht unterstützte Non-EVM-Prüfungen getrennt.
- Manuelle Spam-Bestätigung unverändert; GoPlus-Ausfall ist weiterhin keine Freigabe.
- Edge-Deployment `token-risk/index.ts` erforderlich. Keine SQL-Migration. Tests lokal; authentifizierter Live-Retest offen.
- Danach offener Bitcoin-Fallback-Livetest und historische Snapshot-Kontrolle.

#### Phase 8.33 – Vereinheitlichte Chain-Aliase (14.11.2026 10:04:32 CET)
- Technische Token-Metadaten: UI-Schlüssel `arbitrum`, `avalanche`, `polygon`, `solana` werden nur für `public.chains` zu `arb`, `avax`, `matic`, `sol` normalisiert; Original-Keys in Token-/Cache-Tabellen bleiben erhalten.
- SQL-Migration und `token-metadata/index.ts` erforderlich. Live-Tests Polygon WETH, Avalanche WETH.e und Solana-Mint offen. Sicherheits-/Bitcoin-Fallback-Retest weiterhin offen.

## Phase 8.32 – Arbitrum-Metadaten-Alias (13.11.2026 14:49:48 CET)
- Ursache `unknown-chain`: UI-/Token-Key `arbitrum`, Datenbank-Registry `public.chains.chain_key = arb` (EVM Chain-ID 42161).
- Edge Function `token-metadata/index.ts` liest Konfiguration über `arb`, behält `arbitrum` für vorhandene Stammdaten und Metadaten-Cache bei. Die Chain-ID wird vor `eth_call` verifiziert; Arbitrum-RPC-Fallback verwendet den registrierten Key.
- SQL-Migration: `wallettracking_metadata_address` erkennt den Alias, ohne `chains`, `predefined_tokens` oder historische Werte umzubenennen.
- Deployment: **zuerst SQL-Migration einmalig ausführen**, danach `token-metadata/index.ts` neu deployen. Test: Arbitrum WETH `0x82af49447d8a07e3bd95bd0d56f35241523fbab1` via Admin → Vordefinierte Token → Prüfen. Erwartete technische Dezimalstellen: 18, verifiziert on-chain.
- Kein Eingriff in Preise, Wallet-Bestände, Rewards, DAO-Jobs oder Cron. Token-Sicherheitsprüfung bleibt getrennt. Danach Bitcoin-Fallback- und Snapshot-Retest fortsetzen.

### Phase 8.31 – Risikosignale und Metadaten-Diagnose (13.11.2026)
- Neue authentifizierte `token-risk` Edge Function (GoPlus, bei BSC best-effort Explorer-Label, fehlende Prüfbarkeit sichtbar); dokumentierter BSC `Fake_Phishing1123827`-Contract als Verdacht. Technische Dezimalstellen ≠ Sicherheitsfreigabe.
- `token-metadata` liefert verständliche Diagnose beim Einzelaufruf und lesenden Arbitrum-RPC-Fallback. Beide Edge Functions nach ZIP-Installation neu deployen. Keine SQL.
- Details, Grenzen, Tests: `docs/releases/8.31-token-risk-metadata-diagnostics.md`. Danach Bitcoin-Fallback und Snapshot-Historie prüfen.

### Phase 8.30 – Automatische Batch-Verarbeitung technischer Token-Metadaten (13.11.2026)
- Admin → Vordefinierte Token: Der bestehende Sammel-Button prüft nach einem Klick alle Token in seriellen, vom vorhandenen `token-metadata`-Dienst gelieferten Batches zu je maximal zwölf Einträgen; kein erneutes Klicken pro Batch mehr nötig.
- Laufende Zähler für geprüft, bestätigt, Pooladressen, Konflikte und offene/fehlgeschlagene Ergebnisse, dazu verarbeitete Batches; Abschlussmeldung.
- Bei Request-/Netzwerkfehler bleibt der Cursor für die nächste Wiederaufnahme erhalten. Wiederholte/ungültige Cursors und maximal 200 Batches stoppen sicher; es gibt keinen unbeschränkten Aufruf-Loop.
- Auch der persönliche Button „Technische Metadaten prüfen“ verwendet den gleichen Ablauf. Einzel-Token-„Prüfen“ bleibt verfügbar.
- Keine neuen SQL-Migrationen oder Edge-Function-Änderungen. Datenbank-Konfliktregeln, Rate-Limits, Preise und Walletbestände unverändert. Keine stillschweigend angenommenen Dezimalstellen.
- Live-Abnahme: mindestens eine Tokenliste mit mehr als 12 Einträgen vollständig durchlaufen lassen, Fortschrittsanzeige und abschliessende offene Token prüfen.
- Nach Live-Abnahme: Bitcoin-Fallback 8.25 und Bestandsverlaufs-Retention 8.27 weiter prüfen.


### Phase 8.29 – Token-Metadaten gezielt prüfen (13.11.2026)
- In Admin → Vordefinierte Token erscheint bei technischen Dezimalstellen „offen“/„Konflikt“ ein Knopf **Prüfen** pro Token.
- Umgeht die 12er-Paginierung des Sammelimports und fordert eine erneute serverseitige Prüfung des konkreten Contracts an.
- `token-metadata` akzeptiert `refresh:true` nur mit Admin-JWT oder Service-Role und meldet Status/Grund zurück. Keine geratenen Token-Dezimalstellen, kein Schreiben von Kursen oder Beständen.
- Diagnose XAUt (`0x68749665ff8d2d112fa859aa293f07a622782f38`) und DSYNC (`0xf94e7d0710709388bce3161c32b4eea56d3f91cc`): technische Werte derzeit unverified; Live-Bestätigung nach Deployment offen.
- **Deployment nötig:** `supabase/functions/token-metadata`; reine ZIP-Installation aktualisiert diese Funktion nicht.

> **Phase 8.28 (13.11.2026 10:19:50 CET):** Beim Übernehmen eigener sicherer Token in die vordefinierte Liste werden die technischen Dezimalstellen unmittelbar über den gemeinsamen Metadaten-Dienst aufgelöst. Das Dashboard-Kursübersicht-Flag ist auch bei allgemeinen Token (ohne DeFi-Projekt) bedienbar; bestehende Bestands-/Preis- und Projekt-Zugehörigkeitsregeln bleiben gültig. Keine SQL-Migration, kein Edge-Deployment. Siehe `docs/releases/8.28-token-promotion-dashboard-flag.md`.

> **Phase 8.27 (13.11.2026 09:59:58 CET):** SQL-Retention für automatischen Bestandsverlauf korrigiert: 7 Kalendertage inklusive heute, danach ISO-wöchentlich bis 365 Tage, danach monatlich. Bereits am 13.11.2026 in Supabase manuell installiert; Migration ist die verbindliche nachgelieferte Projektdatei und muss **nicht nochmals ausgeführt** werden. Keine Edge-Funktion verändert. Siehe `docs/releases/8.27-balance-history-retention.md`.

> Phase 8.26 (13.11.2026 08:11:57 CET): Wallet-Verwaltung standardmaessig geschlossen, je Wallet sowie alle auf-/zuklappen. Nur Browser-UI; keine Migration oder Edge-Deploy. Siehe `docs/releases/8.26-wallet-collapsible-editor.md`.

> Phase 8.25 (13.11.2026): Bitcoin-Fallback in `supabase/functions/wallet-daily-refresh/index.ts` ergänzt. Edge Function nach ZIP-Installation **separat neu deployen**. Keine SQL-Migration; Live-Test offen. Details: `docs/releases/8.25-bitcoin-daily-provider-fallback.md`.

**DAO-Übergabe (Stand 12.11.2026 13:17:11 CET):** Neue Live-Tests und aktuelle offenen Aufgaben in [docs/NEW_CHAT_HANDOVER.md](docs/NEW_CHAT_HANDOVER.md) und [docs/PROJECT_STATUS_OPEN_ITEMS.md](docs/PROJECT_STATUS_OPEN_ITEMS.md). Version 8.21 unverändert; DAO-Automatik aus.

## WalletTracking 8.21 · 12.11.2026 10:05:13 CET · 20261112-100513
DAO1 Legacy-MineBot-Nachzahlungen vom belegten wAPTM-Absender werden auch beim serverseitigen Staging-Scan pro Wallet als prüfbare ERC-20-Transaktion sichtbar. Bestehende Token-Flows werden ohne neue Blockchain-Abfrage beim folgenden Staging-Lauf nachgezogen (paginierter, insert-only Abgleich). Manuelle Aktualisierung hatte bereits den entsprechenden Transaktionsdatensatz erzeugt. Bestätigte Auszahlungen werden als „Miner-Nachzahlung (bestätigt) · Alte MineBots“ angezeigt; NFT-ID bleibt unbestimmt. Bestehende Bestätigungen, Beträge, Preise und Rewards werden nicht geändert. DAO-Cron weiterhin AUS. **Für den Serverpfad ist ein erneutes Deployment der geänderten Edge Function nötig.** Details: `docs/releases/8.21-dao-legacy-miner-payouts.md`.

## WalletTracking 8.20 · 12.11.2026 07:59:11 CET · 20261112-075911
DAO1-Browser speichert neue native Claim-Asset-Flows nur mit aus Explorer-Logs oder erfolgreichen internen Transfers belegtem originalem Wei-Betrag. Kein synthetischer `amount_raw` mehr; fehlende Rohbelege bleiben offen statt vorgetäuschter Auszahlung. Bestehende Claims/Preise/Buchungen und SQL unverändert; siehe `docs/releases/8.20-dao-native-wei-provenance.md`. DAO-Live-Worker/Cron aus.

## WalletTracking 8.19 · 11.11.2026 06:37:58 CET · 20261111-063758
Manuell autorisierter DAO1-Rohdaten-Batch `cron-multi-wallet-batch`: hoechstens zehn Schritte, 65-Sekunden-Startbudget, Einzelwallet-Leases und Fehlerisolierung. Kein Reward-Posting, kein Cron, keine SQL-Migration. Siehe `docs/releases/8.19-dao-manual-staging-batch.md`. DAO-Live-Worker bleibt deaktiviert.

## WalletTracking 8.18 · 10.11.2026 22:33:32 CET · 20261110-223332
Bei DAO1-Rohimporten werden Gegenparteien anderer eigener Wallets wie im Browser nicht erneut als Klartext gespeichert. Externe Contract-/Null-Adressen bleiben für Nachweise erhalten. Keine historischen Daten oder Rewards umgeschrieben; siehe `docs/releases/8.18-dao-internal-transfer-privacy.md`. DAO-Cron und Live-Worker bleiben aus.

## WalletTracking 8.17 · 10.11.2026 20:03:18 CET · 20261110-200318
Constraint-Hotfix für `reward_running` als eigene idempotente Migration, DAO-Edge-Fehlerformatierung und Korrektur des ungenutzten Browser-Zählers; siehe `docs/releases/8.17-dao-scan-hardening.md`. Cron und Live-Worker bleiben deaktiviert.

## WalletTracking 8.16 · 10.11.2026 06:41:13 CET · 20261110-064113
Geschützte DAO1-Staged-Reward-Phase ohne Cron-Aktivierung; siehe `docs/releases/8.16-dao-staged-reward-phase.md`.

> **8.15 · 09.11.2026 21:38:12 CET · Build 20261109-213812:** DAO-Multi-Wallet-Staging unterscheidet explizit bestätigte leere Historien von unvollständigen Scans; zweifache Explorer-Prüfung, `empty_verified`, Guard für `staged`. Keine kanonischen Reward-Änderungen, kein Cron. Details: `docs/releases/8.15-dao-empty-history-proof.md`.

## Release 8.14 · 09.11.2026 21:18:27 CET · 20261109-211827
Geschützte DAO1-Multi-Wallet-Staging-Queue: Lease-Token, begrenzte Schritte und Fehlversuche, nur manueller Test. Keine automatische Reward-Verbuchung oder Cron-Aktivierung. Siehe `docs/releases/8.14-dao-multi-wallet-queue.md`.

## Release 8.13 · 09.11.2026 20:53:16 CET · 20261109-205316
Einzelwallet-Cron-Probelauf `cron-test-wallet-one` mit eigenem DAO-Secret, nur bei Testimport-Freigabe und deaktiviertem Live-Worker. Schreibt optional Rohdaten und höchstens einen belegten Claim; keine Reward-Doppelbuchung oder Queue-Abschluss. Kein Cron aktiviert. Siehe `docs/releases/8.13-dao-fixed-wallet-cron-rehearsal.md`.

## Release 8.12 · 09.11.2026 20:19:02 CET · 20261109-201902
Dedicated DAO cron secret `DAO_REWARD_CRON_SECRET` replaces the previous accidental reuse of the wallet-daily-refresh credential. New fixed modes `cron-auth-check` (read-only) and `cron-stage-one` (single bounded raw staging pass, only after explicit `DAO_REWARD_ENABLE_LIVE_WORKER=true`). All other cron modes denied. No SQL migration; no cron or secrets created automatically. DAO canonical claim/Referral finalization and end-to-end completion are **not** production-ready. See `docs/releases/8.12-dao-cron-auth-preparation.md`.

## Release 8.11 · 09.11.2026 17:12:22 CET · 20261109-171222
Historische DAO1-NFT-Zuordnung in gemeinsame SQL-RPC für Browser und Edge Function überführt; 125 Fälle als Prüfziel, Live-Backfill noch offen. Beträge, Preise und Rewards unverändert. DAO-Cron bleibt deaktiviert. Siehe `docs/releases/8.11-historical-nft-claims.md`.

**WalletTracking Phase 8.10 · Build 20261109-161726 · 09.11.2026 16:17:26 CET**

8.10: Referral-Audit 504-Timeout: DB-Abfragen von N×40-TX-Reads auf zwei parallel paginierte Datenströme reduziert, gemeinsames 30s-Abbruchsignal pro Datenstrom, harte Seitenbegrenzung und explizite Fehler bei unvollständigen Daten. Geschäftsregeln, Rewards und NFT-Zuordnung unverändert. 27 DAO-/Reward-Regressionstests lokal bestanden. Kein SQL, kein Cron. Edge Function `dao-reward-refresh` neu deployen.

**WalletTracking Phase 8.09 · Build 20261109-132934 · 09.11.2026 13:29:34 CET**

8.09: DAO1-Referral-Rewards serverseitig aus bereits vorhandenen verifizierten Transaktionen und Asset-Flows auswerten; keine zweite Reward-Buchung. Admin-Read-only-Audits für Referral-Zuordnung und fehlende NFT-Claim-Zuordnung. 16 gezielte lokale Tests bestanden. Kein SQL, kein Cron, Live-Worker deaktiviert. Nach ZIP-Installation `dao-reward-refresh` neu deployen. Details: [8.09](docs/releases/8.09-dao-server-referrals-nft-audit.md).

**WalletTracking Phase 8.08 · Build 20261108-224554 · 08.11.2026 22:45:54 CET**

8.08 erweitert technische Metadaten auf alle zwölf aktuell unterstützten Chains und eigene sichere Token. Gemeinsame neue Edge Function token-metadata für Browser, DAO-Claim-Pfad und täglichen Bestandsjob. Globale öffentliche Contract-/Mint-Metadaten liegen in wallettracking_internal.token_metadata (nicht über die Data API exponiert, RLS aktiv, keine Client-Tabellenrechte). Keine User-ID, Wallet-Adresse oder private Safe-Token-Bezeichnung in diesem Cache. Bekannte Masterwerte in predefined_tokens werden gespiegelt; nichtleere technische Werte, Namen und Bezeichnungen bleiben geschützt. Persönliche Anzeige- und Summary-Dezimalstellen bleiben separat bei safe_tokens und werden nur für die eigene Liste geladen.

241 relevante lokale Tests bestanden; im breiten Lauf sind zwei unverändert reproduzierbare ältere Testfehler dokumentiert. 8.08 ist noch nicht live abgenommen; fehlende Werte anderer Chains werden erst nach Installation/Deployment ermittelt. Kein Metadaten-Cron, DAO-Cron und Live-Worker bleiben aus.

**Nächster Schritt:** Nur `supabase/migrations/20261108222813_cross_chain_token_metadata_808.sql` vollständig im Supabase SQL Editor ausführen. Mehrere DDL-/Funktionsanweisungen in einer atomaren Transaktion; keine separaten SELECT-Resultsets. Keine Provider-Abfrage und kein Cron beim Ausführen. Erst nach Rückmeldung Deployment anleiten.

Details und spätere Deployment-Abhängigkeiten: [8.08](docs/releases/8.08-cross-chain-token-metadata.md). Führender Status: [PROJECT_STATUS_OPEN_ITEMS.md](docs/PROJECT_STATUS_OPEN_ITEMS.md).

---

Die folgenden Abschnitte dokumentieren frühere Releases; für den aktuellen Stand gelten die obigen Angaben und die zentrale Statusdatei.

**Aktueller Projektstand / offene Punkte:** [`docs/PROJECT_STATUS_OPEN_ITEMS.md`](docs/PROJECT_STATUS_OPEN_ITEMS.md) (Stand 08.11.2026). DAO: 388 Claims live gekennzeichnet; 4 frühe Preis-Ausnahmen dauerhaft markiert; 3 Null-Reward-TXs dauerhaft und wiederholt als no_payout_evidence geprüft; vier frühe positive Payouts seit 8.04 separat verifiziert, USD NULL. Cron deaktiviert.

**Version 8.00 · Build 20261108-102027** – DAO: Native APTM-Claim-Kennzeichnung verwendet in beiden SQL-Funktionen denselben exakten Dezimalvergleich der Original-Wei-Beträge mit begrenzter Toleranz von 0.000000000000001 APTM für historisch gespeicherte JS-Werte. Erwartet 384 bereits markierte und genau 4 weitere belegte Claims; Abbruch/Rollback bei jeder Abweichung. Siehe `docs/releases/8.00-dao-bounded-decimal-match.md`. Apple-iCloud-Passwörter-Erweiterung in Chrome (macOS) erkennt WalletTracking trotz Zuordnungsversuchen nicht: offener Punkt.
**Version 7.99 · Build 20261108-095652** – DAO: Nativer Claim-Abgleich in SQL auf denselben binären Number-Vergleich wie im geprüften JavaScript-Audit vereinheitlicht; 284-Treffer-Guard und atomarer Rollback bleiben. Mac-Safari-Loginformular mit explizitem `autocomplete=on`, persistenten Feldnamen und nativer Formularvalidierung. Pro Rückfrage nur eine auszuführende SQL-Abfrage/Testanweisung. Siehe `docs/releases/7.99-dao-float-match-safari-autofill.md`.
**Version 7.94 · Build 20261107-190138** – DAO-Checkpoint-Fortsetzung: `updated_at` wird beim Speichern explizit aktualisiert, gespeicherter Seiten-Cursor direkt zurückgelesen, unveränderte Explorer-Cursor führen zum kontrollierten Abbruch; manueller Test zeigt Start-/End-Fortschritt. Keine SQL-Migration, keine Cron-Aktivierung. Siehe `docs/releases/7.94-dao-checkpoint-progress.md`.
**Version 7.93 · Build 20261107-184337** – Sichere manuelle Klassifikation bereits vorhandener, bewerteter nativer DAO-Miner-Claims in der Prüfliste (keine Änderung an Rewards/Preisen). Siehe `docs/releases/7.93-dao-existing-claims.md`.
**Version 7.92 · Build 20261107-172219** – Separat freigegebener, manuell gestarteter DAO-Einzel-Wallet-Rohdatenimport (eine Explorer-Seite pro Datenstrom; keine Reward-, Preis- oder Snapshot-Änderungen). Siehe `docs/releases/7.92-dao-single-wallet-import.md`.

**Version 7.91 · Build 20261103-152003** – DAO-Test mit authentifiziertem Admin-JWT statt Wallet-Daily-Secret; übriger Worker unverändert deaktiviert. Siehe `docs/releases/7.91-dao-admin-jwt-test.md`.

**Version 7.90 · Build 20261103-145850** – Manueller, rein lesender DAO-Referral-Wallet-Test ohne Cron und Datenbank-Schreibzugriff. Einzelheiten `docs/releases/7.90-dao-readonly-referral-test.md`.

## WalletTracking 7.89 – DAO-Live-Readiness-Audit

Nur lesender aggregierter SQL-Audit unter `sql/audits/dao-reward-live-readiness-789.sql`. Keine Datenbankmigration und keine Cron-Aktivierung. Der Worker bleibt deaktiviert bis zur Prüfung der echten Supabase-Ergebnisse.

## Version 7.88 — 03.11.2026

Build 20261103-141328. DAO: bestehende exakt zielblockgebundene `aptm_price_anchors` (canonical exact-v13) werden im Worker für native APTM bzw. den verifizierten wAPTM-Contract übernommen. Keine neue historische Preisermittlung, kein Predecessor-Fallback, keine Token-Symbol-Erkennung für ERC20, keine Überschreibung bestehender Preise. Fehlende Anker bleiben unbewertet. Migration `20261103141328_dao_exact_target_anchor_prices_788.sql` vor künftigem Worker-Deployment ausführen. Worker/Cron bleibt deaktiviert bis zum Live-Test und Abschluss der fachlichen Reward-Pipeline.

## Version 7.87 — 03.11.2026

Build 20261103-135703. DAO-Worker: Bewertungslücken werden ausschliesslich aus bereits kanonisch bewerteten Flows derselben Wallet, desselben Tokens/Contracts, derselben Decimals und exakt desselben Blocks ergänzt. Konfliktierende Preise/Quellen, fehlende Bewertung und manuelle Werte bleiben unangetastet. Keine neue Preisroute. Serverseitige RPC nur Service Role. Vollständiger Live-Test und Cron weiterhin offen.

## Version 7.86 — 03.11.2026

Build 20261103-135010. DAO-Referral-wUSDT erhält einen separaten, fortsetzbaren serverseitigen ERC-20-Transferscan, nur für die im vorhandenen DAO-Code verifizierte Referral-Wallet. Der neue Scan nutzt denselben eindeutigen Flow-Key wie der allgemeine Token-Scan, prüft eingehende Token/Wallet-Richtung nach und lädt Contract-Transaktionen bei Bedarf aus Blockchain-Details nach. Ein blosser wUSDT-Eingang ist keine Referral-Bestätigung. Unvollständige Seiten halten die Queue auf `partial`. Keine eigenen Reward-Summaries oder Snapshots. Kein neuer Cron und keine Datenbankmigration; Edge Function noch nicht deployen, vollständige Reward-Pipeline und Live-Test weiterhin offen.

## Version 7.85 — 03.11.2026

- DAO: Verifizierte neue Miner-Claims ohne belegte NFT-ID können als «Nicht zugeordnet» im bestehenden `project_nft_claims` gespeichert werden. Voraussetzung sind vollständige TX-/Flow-Evidenz, identischer Token/Rohbetrag und bereits vorhandene historische Bewertung. Keine Bot-ID-Erfindung, kein zweiter Preisweg.
- SQL: `20261103134421_dao_verified_unassigned_miner_claims_785.sql`. DAO-Worker noch NICHT deployen / Cron nicht aktivieren; Live-Test steht aus.

## Version 7.84 — 03.11.2026

- Neue, eindeutig historisch verifizierte Legacy-DAO-Claims können aus bestehenden, bewerteten Auszahlungs-Flows in `project_nft_claims` angelegt werden; neue Miner ohne NFT-ID bleiben unzugeordnet.
- Keine Preis-Fallbacks und keine Überschreibung vorhandener Claims. Reward-Cron bleibt deaktiviert bis Live-Abgleich.

## Version 7.83 · 03.11.2026

DAO: Verifizierte historische Auszahlungs-Flows können vorhandene, noch nicht bewertete NFT-Claim-Datensätze transaktional vervollständigen, sofern der applikationsweite Preisweg die Flows bereits bewertet hat. Kein eigenständiger Preisrechner und keine neuen Claim-Datensätze. Migration `20261103111756_dao_canonical_payout_reconcile_783.sql` vor einem zukünftigen Worker-Deployment ausführen. DAO-Worker bleibt deaktiviert bis zur vollständigen Claim-/Referral-Pipeline und Live-Tests.

# WalletTracking · Phase 7.83

## Update 7.82 – Unzugeordnete Legacy-Claims (Staging)

- Bisher nicht erfasste `claimReward`-Transaktionen ohne eindeutige NFT-ID werden als `unassigned_legacy` gespeichert.
- Sie gelangen zur gesonderten Auszahlungsprüfung, **ohne** eine Bot-ID, einen Reward-Betrag oder einen Preis zu behaupten.
- Neue `Miner Claim`-Fälle bleiben getrennt als `unassigned_miner`.
- Weiterhin kein produktiver DAO-Cron; die kanonische Claim-/Referral-Verarbeitung fehlt noch.
- Migration: `20261103111113_dao_unassigned_legacy_claims_782.sql`; DAO-Edge-Function **nicht** deployen.
- Build: `20261103-111113` (CET).


## Update 7.81 – Neue Miner-Claims ohne eindeutige NFT-ID (Staging)

Der serverseitige DAO-Rohdaten-Worker nimmt neue `Miner Claim`-Transaktionen auch dann in die dauerhaft gespeicherte Prüfliste auf, wenn noch keine eindeutige historische Bot-/NFT-Zuordnung erkennbar ist. Diese Fälle erhalten `status=unassigned_miner`, leere NFT-Vertrags-/ID-Felder und können ihre tatsächlich belegte Auszahlung separat nachweisen. Legacy-Claims ohne eindeutige NFT-ID werden **nicht** pauschal so behandelt. Staging-Status und Auszahlungsnachweis ersetzen **keine** bestätigte Bot-Zuordnung, historische Preisbewertung oder Reward-Summe.

**Installation:** SQL-Migration `supabase/migrations/20261103110156_dao_unassigned_miner_candidates_781.sql` ausführen; Webdateien veröffentlichen. `dao-reward-refresh` weiterhin **nicht deployen/aktivieren**. 42 lokale DAO-Tests erfolgreich; kein Live-End-to-End-Test.

## Update 7.80 – DAO-Auszahlungsnachweise erneut prüfen

DAO-Claim-Kandidaten mit `payout_status=needs_review` werden nach mindestens 24 Stunden erneut mit den mittlerweile importierten On-Chain-Flows verglichen. Neue `pending`-Kandidaten haben Vorrang. Insgesamt werden pro Lauf höchstens 20 Kandidaten geprüft. Bereits bestätigte (`verified`) Nachweise werden weder zurückgesetzt noch verändert. Damit bleiben zuvor fehlende Explorer-Transfers nicht dauerhaft ungeprüft.

**Installation:** Nur geänderte Dateien einspielen und veröffentlichen. Keine SQL-Migration; `dao-reward-refresh` weiterhin **nicht deployen oder per Cron aktivieren**, da die vollständige Claim-/Referral-/Preiszuordnung sowie TLN/VOW weiter offen sind. Tests: 43 lokale DAO-/Reward-Tests bestanden; kein Live-End-to-End-Test.

## Update 7.79 – DAO-Auszahlungsnachweis (Staging)

Der DAO-Worker speichert für historisch bestätigte Claim-Kandidaten einen nachgewiesenen Token-Vertrag, den exakten Rohbetrag, die Dezimalstellen und die Zahl der belegenden Blockchain-Flows. Mehrdeutige, gemischte oder nicht belegte Auszahlungen werden nicht automatisch bestätigt. Bereits als verifiziert markierte Fälle aus 7.78 ohne Betragsnachweis werden zur erneuten Prüfung vorgemerkt. Es werden **keine Reward-Summen, Preise, Bot-Zuordnungen oder Snapshots geändert**.

**Installation:** Migration `supabase/migrations/20261103084538_dao_payout_evidence_amount_779.sql` nach 7.77/7.78 in Supabase SQL Editor ausführen; dann Dateien veröffentlichen und Phase 7.79 prüfen. **`dao-reward-refresh` nicht deployen oder per Cron aktivieren.** Der vollständige serverseitige Claim-/Referral- und Preisabgleich sowie TLN/VOW fehlen noch. Einzelheiten: `docs/releases/7.79-dao-payout-amount.md`.


## Update 7.68

Täglicher serverseitiger Wallet-Bestandsjob für die 12 konfigurierten Chains. Neue Edge Function `wallet-daily-refresh`, Service-only Wiederaufnahme/Fehlerprotokoll, gemeinsame atomare Snapshot-Speicherung und beibehaltene Browser-Live-Prüfung beim ersten Öffnen. Bestehende LP-/Staking-Caches werden nach dem Laden weiter eingeblendet; die komplexe Projekt-Discovery bleibt separat.

**Installation:** Die verbindliche Installations- und Testanleitung steht unter [`docs/releases/README-7.68.md`](docs/releases/README-7.68.md). Zuerst beide SQL-Migrationen, dann Edge Function und Secrets, manueller Testlauf, erst danach Cron und Veröffentlichung der Hauptseite. Keine Dateien mit API- oder Cron-Secrets committen. Die historische Trade-Cron-Migration enthält nur noch Platzhalter; der frühere Trade-Secret muss trotzdem rotiert werden.

## Update 7.55
Admin → Vordefinierte Token: neue Option „In der Dashboard-Kursübersicht anzeigen“ je Projekt-Token, standardmäßig aktiviert. Globale Stammdateneinstellung für alle Nutzer. Projekt muss beim jeweiligen User aus Bestand oder bestätigtem Projekt-Summary vorhanden sein. Ausblenden hat Vorrang vor positivem Bestand und „Im Dashboard immer anzeigen“. Nichtprojekt-Token behalten ihre Regeln; Bestände, Vermögen, historische Bewertung und Kurse im Projekt bzw. in Projekt-Kacheln bleiben erhalten.

Zuerst SQL 093 (sql/093-project-token-dashboard-price-visible.sql) ausführen: 3 Statements in Reihenfolge, BEGIN/ALTER TABLE/COMMIT; keine SELECT-Resultsets. Webdateien übernehmen/veröffentlichen und neu laden. Kein Edge-Deployment. SQL 092 aus 7.54 bleibt Voraussetzung für belegte Claims ohne NFT-ID.

Im lokalen wallet-tracking-Ordner _wt-docs-cleanup.command einmal ausführen, bevor du commitest/veröffentlichst. Der Helfer archiviert ausschließlich die bekannten README-7.33.md bis README-7.44.md unter docs/releases/; identische Root-Duplikate werden entfernt. Abweichende Inhalte bleiben erhalten und werden gemeldet. README.md bleibt der aktuelle Einstieg; CHANGELOG.md bleibt die chronologische Kurzfassung, die archivierten Release-Berichte bleiben historische Detailstände. Ein ZIP entfernt bestehende Dateien nicht von selbst.

User bestätigt am 09.10.2026 APTM-24h und Entdecken als OK. TLN/VOW-24h, DID-/Wallet-Zuordnung, wAPTM-Nachzahlungen, Aufgaben-Namen, Kurslayout und Datenlöschung bereits bestätigt. Claims ohne NFT-ID nach SQL 092 noch nicht ausdrücklich produktiv bestätigt. LPT-Kursermittlung eingestellt, historische Bewertung erhalten. Restore zurückgestellt; Cross-User/RLS-/Admin-Negativtests offen.

Prüfung: 22 lokale Regressionsdateien bestanden, einschließlich Projekt-/Flag-Gates, erfolgreicher/fehlgeschlagener Speicherung und realem Cleanup-Helfer (abweichende Inhalte, Archivkonflikte, Wiederholung). JavaScript-/Shell-Syntax und ZIP geprüft. Produktive SQL-/UI-Prüfung nach Installation ausstehend.

### Zu testen · 7.55
Zu testen: 1. Admin → Vordefinierte Token → Apertum: wUSDT und wAPTM/wUSDT-LP abwählen. Dashboard-Kursübersicht ohne diese Zeilen, Vermögenszahlen und Projekt-Kurse unverändert. 2. „Im Dashboard immer anzeigen“ aktiviert lassen: ausgeblendete Tokens bleiben aus der Kursübersicht weg. 3. Wieder aktivieren: bisherige Regeln Bestand > 1 USD oder immer anzeigen gelten. 4. Neu laden: Einstellung bleibt erhalten. 5. User ohne DAO1-Projekt: diese Projekt-Token trotz aktivierter Flags nicht anzeigen; Nichtprojekt-Token unverändert. 6. Cleanup-Helfer zweimal ausführen: Root bleibt frei von alten Release-READMEs, Archive vollständig, README.md bleibt; GitHub Desktop zeigt nur diese Verschiebungen plus Updatedateien. Wallet hinzufügen, Wallet löschen, sämtliche Daten löschen bleiben im Regressionskatalog; gezielte Cross-User/RLS-/Admin-Negativtests offen, Restore zurückgestellt.

## Update 7.54
APTM/wAPTM: aufgelöste Bewertungsroute direkt übergeben, globalen Preissnapshot auf v6 erneuert. Belegte Claims ohne NFT-ID speichern und als Nicht zugeordnet anzeigen. Aktuelle LPT-Kursermittlung auf Userentscheid eingestellt; historische Bewertungen erhalten.

Installation: zuerst sql/092-claims-nullable-nft-id.sql ausführen (3 Statements: BEGIN, ALTER TABLE, COMMIT; keine SELECT-Resultsets). Danach Webdateien veröffentlichen, Seite neu laden, Daten aktualisieren und zentralen Preisrefresh ausführen. Kein neues Edge-Deployment. SQL 091 bleibt Voraussetzung für separate wAPTM-Entscheidungen.

User bestätigt am 08.10.2026: DID-/Wallet-Zuordnung, wAPTM-Nachzahlungen, Aufgaben-Namen, Kurslayout und Datenlöschung scheinen OK; TLN/VOW-24h OK. APTM/wAPTM-24h und Claims ohne NFT-ID nach 7.54 erneut testen. Entdecken Alle Wallets/Spam-Sammelaktion, Cross-User/RLS-/Admin-Negativtests weiter offen. Restore zurückgestellt.

Prüfung 7.54: 20 lokale Regressionsdateien bestanden, einschließlich beider Apertum-Preiswege mit label-only Stammdaten sowie gemischter Claims mit/ohne NFT-ID. Syntax und ZIP geprüft. SQL-Installation und produktive APTM/wAPTM-/Claim-Prüfung beim Anwender noch ausstehend.

## Update 7.53
Bestehende historische Preisermittlung wiederverwendet: taxEvmBlockByTime (ohne neue userbezogene Zeitcache-Schreibvorgänge), taxDirectV2Price (optionaler exakter Pool) und taxV2LpHistoricalPrice (optionaler Routenresolver). Apertum verwendet weiterhin seine bestehenden Sync-/Transfer-Event-Nachweise; V3-slot0 ergänzt nur die fehlende historische Poolabfrage. Bisherige Aufrufer und Bewertungsformeln bleiben unverändert.

24-Stunden-Vergleich für DEX-Kurse über dieselbe aktuelle Bewertungsroute; globaler Cache, ehrliche Lücken und Referenzkennzeichnung. CoinGecko-Änderungen unverändert. V2/V3-Routen und LP-Reserve-/Supply-Bewertung werden am Block vor 24h nachgerechnet; kein Anbieter-/Marktwechsel. Nur im zentralen Preisjob, nicht beim Dashboard-Öffnen. Temporärer globaler Vergleichscache im bestehenden Snapshot (v5), keine neue Tabelle oder langfristige Preisreihe. Fehlende Route/Archive-/frische Kursdaten bleiben – mit Tooltip; aktuelle Preise erhalten. Konstante USD-Referenz gesondert erklärt.

Installation: Webdateien übernehmen, veröffentlichen, neu laden. Kein neues SQL/Edge-Deployment.

Zu testen: Preis-Refresh, BSC-Voucher/VOW/TLNGOLD, ETH-V2/V3, APTM/wAPTM, LP, Reload und zweiter Nutzer, Archive-Fehler, CoinGecko unverändert. Lokale Regressionen bestanden; Live-RPC-Proben aus dieser Umgebung HTTP-abgewiesen, produktive Abdeckung offen. Wallet hinzufügen/löschen, sämtliche Daten löschen und Account-/Admin-Negativtest bleiben Teil des Audits; Restore zurückgestellt.

## Update 7.52
Kurse: zwei Tabellen bei ausreichender Bereichsbreite, sonst eine gemeinsame Tabelle; Contract-Adressen kleiner auf zweiter Zeile. Container-Query ab 1400 px Innenbreite; bei weniger Platz gleiche Spalten in einer gemeinsamen Tabelle. Adressen gekürzt und kopierbar. Chain-/Tokensortierung, Preisquellen, Filter und Ladezeitpunkte bleiben. Kein neues SQL/Edge-Deployment. Zu testen: Safari/Brave, breite/schmale Fenster, Navigation ein-/ausgeklappt, Hell/Dunkel, Adresskopieren. Browser-Retest offen.

## Update 7.51
Aktuelle Kurse in einer gemeinsamen Tabelle mit einem Tabellenkopf und durchgehend ausgerichteten Spalten. Volle Breite und horizontaler Scroll bleiben. Sortierung nach zentraler Chain-Reihenfolge, innerhalb der Chain nach Tokenname. Filter, Kursquellen und Datenabrufe unverändert. Kein neues SQL/Edge-Deployment. Zu testen: Safari/Brave, breite/schmale Fenster, Navigation ein-/ausgeklappt, Hell/Dunkel.

## Update 7.50
Aktuelle Kurse über volle Dashboard-Breite; Tabellenaufteilung nach verfügbarer Breite, horizontaler Scroll bei schmalen Ansichten. Preislogik und Datenabrufe unverändert. Kein neues SQL/Edge-Deployment. Zu testen: Safari/Brave, schmale/breite Fenster, Navigation ein-/ausgeklappt, Hell/Dunkel.

## Update 7.49
Namen in „Was muss ich tun?“ sind ausschließlich zusätzliche Angaben: TLN-IDs und andere Kennungen bleiben erhalten. Besitzer und gespeicherter Partneralias werden dedupliziert ergänzt, einschließlich Token-/Bestandschecks, Miner-Nachzahlungen und Partner-Stakings. Userbezogener Alias-RAM lazy beim ersten Dashboard mit Aufgaben, ein deduplizierter wallet-private-Read; nach Alias-Save erneuert. Keine RPC-/Team-Discovery für Namen; TLN/DAO/APTMDAO-Namensräume bleiben getrennt.

Legacy-LPT auf BSC: vorhandene deaktivierte historical_only-Stammdaten werden zur Klassifikation gelesen, nicht für neue Balance-/Discovery-Scans aktiviert. Die vorhandene Cross-Chain-Formel ist historisch. Aktueller verifizierter Projektpreis wird weitergegeben; ohne diesen bleibt der Preis offen mit Erklärung. Historische Bewertung und BSC-Dust-DEX-Kurs werden nicht als aktueller Wert übernommen. Aktueller Rücktausch-/Bewertungsnachweis bleibt offen.

Installation: geänderte Webdateien übernehmen, veröffentlichen und neu laden. Kein zusätzliches SQL/Edge-Deployment. SQL 091 aus 7.48 bleibt Voraussetzung für die Bot-Claim-Entscheidungen.

Zu testen: zusätzliche Namen bei erhaltenen TLN-IDs 17265/11674/11283; Besitzer+Partner zugleich; fehlende Namen/Sonderzeichen; gleiche TLN-/DAO-ID; Walletfilter, Aliasänderung und Userwechsel. LPT-Hinweis nach Preisrefresh, keine historische/Dust-Preisübernahme. Wallet hinzufügen/löschen, sämtliche Daten löschen und Account-/Admin-Negativtest; Restore zurückgestellt. Lokale Regressionen bestanden, produktiver Retest offen.


Separate wAPTM-Nachzahlungen: positiver Eingang nur vom Sender `0x6d0539de11b95e18cb202a55098e3854b0313022` und Tokencontract `0x110ac02ba3384bc055c13a87766049a74517beda`. Je Wallet bestätigen/ignorieren, nur aktuell angezeigte TXs. Offen unter „Was muss ich tun?“ und Bot-Claims mit Datum/Betrag/TX. Bestätigt unter NFT „Nicht zugeordnet“ und in Claim-/Dashboard-Summen; ignorierte und offene Zahlungen zählen nicht. Keine vermutete Einzelbot-ID.

**Installation 7.48:** Zuerst `sql/091-dao-bot-claim-reviews.sql` im Supabase SQL Editor komplett ausführen (**13 Statements in Reihenfolge**, BEGIN/COMMIT, keine SELECT-Resultsets). Danach geänderte Webdateien veröffentlichen, Seite neu laden und Daten aktualisieren. Kein neues Edge-Deployment. `apertum-rpc-proxy` aus 7.46 bleibt Voraussetzung für die DID-Korrektur.

Entscheidungen gespeichert in `dao_bot_claim_reviews`, je User/Wallet/TX, FK auf vorhandene Transaktion, RLS auth.uid(), kein anon-Zugriff, keine Klartext-Walletadresse/-namen. Löschung via bestehende Transaktions-/Auth-Cascades; Blockchain-Daten bleiben unverändert. Erstread je User-/Wallet-Scope, erneuter cache-only Read beim Claims-/Referral-Öffnen und Dashboard-Summary. Kein zusätzlicher Explorer-/RPC-Scan; neue Zahlungen über vorhandenen Tages-/manuellen Delta-Sync.

**Zu testen 7.48:** Bestätigen/ignorieren je Wallet, Abbrechen, neue TX nach Bestätigung, Reload, Nicht zugeordnet, Claim-/Dashboard-Summen und Personenfilter; Wallet hinzufügen/löschen, sämtliche Daten löschen, Kontolöschung und Admin-Sperre. Lokale Regressionen bestanden; produktiver Supabase-/RLS-/Cascade-Test offen. Restore-Test zurückgestellt.

Entdecken startet mit Alle Wallets. Scans und Sperren bleiben walletbezogen. Die Sammelaktion markiert alle offenen entdeckten Tokens als Spam, auch ohne Verdacht; bereits sichere Tokens bleiben ausgeschlossen. Anzahl dedupliziert je Chain/Adresse, Speicherung je Wallet. Einzelaktion Als sicher hinzufügen bleibt erhalten. 7.47 ersetzt die sichere Sammelaktion aus 7.46.

DAO1/APTMDAO: aktuelle DID-Partnerbesitzer getrennt über ownerOf(latest), maximal vier parallele Aufrufe pro System und fünf Minuten RAM-Cache. Mint-Wallet und Parent bleiben unverändert im historischen Graph-Cache. Aktuelle Details, Bots und Partnerzahlen verwenden den aktuellen Owner; bei Fehlern bleibt dieser offen.

Installation 7.47: geänderte Dateien übernehmen und veröffentlichen, Seite neu laden. Kein zusätzliches Edge-Deployment. Voraussetzung aus 7.46: **supabase/functions/apertum-rpc-proxy/index.ts deployen**, falls noch nicht erledigt. Keine SQL-Migration, keine Wallet löschen/neu hinzufügen, keine historischen Graph-Caches leeren. Danach Seite neu laden und Daten aktualisieren. Ohne neuen Proxy kann die Legacy-Besitzerprüfung nicht laufen.

Zu testen: Entdecken Alle/Einzelwallet, gemischte Scan-Sperren, Chainfilter, Spam-Sammelaktionen und einzelne sichere Freigabe; Monica DAO1 #21044 → Carmen #18438 auf 0x568281…fe4940, APTMDAO #7803 → Chris #7315; 9 Mining-Bots und 1 Trading-Bot getrennt zugeordnet; Besitzerwechsel/RPC-Fehler. Wallet hinzufügen/löschen, sämtliche Daten löschen, normale Kontolöschung und Admin-Negativtest bleiben Teil des End-to-End-Audits. Restore-Test zurückgestellt.

7.48: Separate wAPTM-Auszahlungen werden manuell bestätigt. Company-Absender und einzelne Bot-Zuordnung bleiben extern unbestätigt; gewöhnliche Token-Transfers werden nicht ungeprüft gezählt.

Dokumentation: Admin → Systemübersicht, Audit, Dokumentation, Ideen/Umbau; allgemeine und DAO1-Hilfe; docs/releases/CHANGELOG.md. Historische SQL-Migrationen erhalten.

## Erwerb ohne Zahlung
„Mint ohne Zahlung in dieser TX“ bedeutet: erfolgreicher ERC-721-Mint dieses Bots an die Erwerbswallet, vollständige Token-/Internal-Transferlisten und TX-Details, kein positiver ERC-20- oder nativer Zahlungsfluss in dieser TX. Gas ist kein Kaufpreis. Frühere oder externe Zahlungen bleiben möglich; Kaufpreis bleibt nicht ermittelt, niemals automatisch 0. Bei Abruffehlern oder unvollständigen Daten bleibt die Prüfung offen.

NFT zeigt den Hinweis beim Erwerb, DAO-Baum/Bot-Tabelle in Erwerbsart. Kaufpreis bleibt „nicht ermittelt“. Gefundene historische Zahlungen und Upgrade-Kaufpreise haben Vorrang. Same-TX-Abschluss wird separat als sameTxPaymentCheckComplete / mintWithoutPayment gespeichert; checked bleibt der Kaufpreisnachweis. Keine NFTs/Tx-IDs werden hardcodiert. Positive Zahlungen von Dritten verhindern ebenfalls die Negativklassifizierung. Strikte Transferpagination bricht bei Limit oder fehlendem items-Array ab; Fehlerantworten aus toleranten Claim-Caches werden nicht für den Abschlussnachweis benutzt. Fehlende/ungültige Beträge und fehlende TX-Erfolgsdaten bleiben unvollständig.

Resolver-Versionen: reguläre NFTs 4, Upgrade-NFTs 6. Bestehende zentrale Nachweise werden einmal neu geprüft; kein permanenter Scan beim NFT-Öffnen. Speicherung weiter im privaten NFT-Cache, keine neue Tabelle. Keine globale Schema-/Grant-Änderung.

## Verifikation
Lokale Regression mit screenshot-abgeleiteten synthetischen Daten für #15541/#15542 und #120469/#120470; Zahlungen, unbekannte Werte, fehlerhafte/abgebrochene Pagination, fehlende Internals/TX-Details, NFT-/DAO-Darstellung und Trennung vom Kaufpreis. Bestehende Regressionen und JS-Syntax geprüft. Produktive API-Roundtrips hier nicht geprüft.

Produktiver Test: nach Veröffentlichung neu laden, Daten aktualisieren, die vier Bots unter NFT und im DAO-Detail prüfen. Erwartet: „Mint ohne Zahlung in dieser TX“ bei vollständigem Abruf, Kaufpreis nicht ermittelt, Erwerbs-TX weiterhin verlinkt. Vorhandene Kaufpreise müssen erhalten bleiben. Fehler bleiben offen, niemals als gratis klassifiziert.

## Noch offen
- Übrige ungeklärte Bot-Kaufpreise anhand eigener Erwerbs-TX prüfen; separate Zahlung nicht heuristisch zuordnen.
- Externe Metadaten #120469 fehlen (404 produktiv bestätigt, technische Behandlung funktioniert).
- Vollständiger Konto-Löschtest samt Admin-Negativtest und Neu-/Alt-Wallet-Importvergleich noch nicht abschließend belegt.
- Monica: Trading-Bot im alten DAO1-Zweig separat kontrollieren.
- Legacy-Claim #10294 ohne Auszahlung: niedrige Priorität.
- Restore-Test weiter zurückgestellt; Backup und Master-Key gesichert.

## Dokumentation
Diese README.md wird künftig aktualisiert. Ältere README-7.xx.md sind Release-Historie und für die App nicht erforderlich. SQL-/Baseline-Dokumentation in sql/ und technische Dokumentation in docs/ bleiben separat erhalten. Nutzerhilfe und Systemübersicht stehen in der App.


### 7.95 · DAO-Delta-Scan transparenter
- Abgeschlossene Referral-/Flow-Scans werden als `incremental-delta` ausgewiesen. Ohne neuere Blocks (`upToDate: true`) wird der verifizierte Cursor nicht erneut geschrieben. Der erste Explorer-Seitenaufruf bleibt für den Sicherheits-Overlap notwendig.
- Historisch unvollständige Transaktionen bleiben im Modus `resume-history`; ein manueller Import verarbeitet weiterhin maximal eine Seite je Datenstrom.
- Kein Cron und keine automatische Reward-Freigabe.

### 7.96 · DAO-Reward-Bestandsaudit (nur lesend)
- Neuer manuell geschützter Edge-Function-Modus `audit-test-wallet` für die feste DAO1-Testwallet. Nur Benutzer mit Admin-UUID und `DAO_REWARD_ENABLE_TEST_INSPECT=true`.
- 395 Claim-Kandidaten (bzw. aktuelle tatsächliche Anzahl) nach tatsächlichem DB-Stand in getrennte Klassen: bereits kanonisch markiert, bewertet ohne separate Kennzeichnung, Null-/fehlende Rewards, fehlende historische Bewertung unter/über der exact-v13-Untergrenze. Ergebnis enthält Methodenverteilung und einzelne Ausnahmen.
- Wichtig: `canonical_existing_verified` ist eine **separate boolesche Spalte**, nicht `status='canonical_existing'`. Positive `claim_reward_aptm` und vorhandene USD-Bewertung sind noch kein gesonderter Auszahlungsnachweis.
- Die bestehende zentral verwendete `wallettracking_dao_apply_exact_target_anchors`-Funktion verlangt `block_number >= 88356`. Vier positiv bezifferte historische Claims (Blöcke 60731, 72665, 81698, 81700) liegen darunter. Keine neue/fiktive Preisquelle, kein Predecessor-Fallback, kein Umbewerten.
- Keine Datenmigration, keine automatischen Änderungen. DAO-Live-Worker und Cron bleiben aus.

### 7.97 · DAO-Claim-Abgleich vor Kennzeichnung
- Neuer nur lesender Admin-Testmodus `reconcile-test-wallet` trennt bestehende Markierungen, exakte Native-Payout-Nachweise, Token-Auszahlungen und fehlende Blockchain-Auszahlungsbelege. Kein automatisches Markieren der 288 USD-bewerteten Claims.
- Migration erweitert bestehende Klassifizierungs-RPC kontrolliert auf ältere Claim-Selektoren, **nur** bei exakter nativer Zahlung mit identischem Betrag und eindeutiger Transaktion. ERC20 und unvollständige Belege bleiben offen.
- `DAO_REWARD_ENABLE_LIVE_WORKER=false`, Cron aus. Keine Änderung der kanonischen Rewards, USD-Preise, NFT-Zuordnung und Wallet-Snapshots.

### 7.98 · Guarded DAO-Kennzeichnung (nur feste Testwallet)
- `mark-matched-existing-test-wallet` verlangt einen echten Admin-JWT, `DAO_REWARD_ENABLE_TEST_IMPORT=true`, deaktivierten Live-Worker und die erwarteten Zähler `expectedAlreadyMarked` / `expectedStrictMatches`.
- Neue DB-RPC zählt die tatsächlich streng belegten nativen Zahlungen innerhalb einer Transaktion, verlangt exakt die erwartete Anzahl und markiert nur bislang unmarkierte Kandidaten. Zählabweichungen verursachen kompletten Rollback; wiederholter Aufruf mit neuen Sollzahlen ist idempotent.
- Bei Ergebnis 284/100: `markedAfter=384`; die vier abweichenden sowie vier frühen unbewerteten und drei Null-Rewards bleiben unverändert. Kein Freigeben neuer Rewards.
- Automatischer DAO-Cron und Live-Worker bleiben deaktiviert.

### 8.01 · Dauerhafte Einordnung sehr früher DAO-Rewards
- Vier bekannte positive DAO1/APTM-Claims vor der verifizierten Preisgrenze (Apertum-Block 88'356) werden in einer separaten Kandidaten-Spalte als `unpriced_before_exact_anchor` erfasst. Ihre APTM-Mengen bleiben erhalten, USD bleibt unbekannt. Die Markierung bestätigt **keine** on-chain-Auszahlung und ist nicht `canonical_existing_verified`.
- Guarded, wiederholbare Migration: nur vier fest benannte Transaktionen, Abbruch bei unerwartetem Datenzustand. Keine Reward-Neuberechnung.
- Drei Null-Reward-Calls ohne erfasste Asset-Flows bleiben ungeklärt; erst Belegabgleich, keine vorschnelle Aussage „keine Auszahlung“.
- DAO-Live-Worker und Cron bleiben deaktiviert. Chrome/Apple-Passwörter-Autofill bleibt offen.


## 10.15 · 20261126-094413 – Bitget Browser-Pilot
10.14 Server-Erreichbarkeit PASS; 40037 mit Platzhaltern. Neuer separater bitget-relay: feste GET-Endpunkte, interne Auth-Prüfung, Browser-HMAC, keine dauerhafte Schlüsselhaltung im Anwendungscode. API-Key, Passphrase und Signatur passieren den Edge-Dienst; Secret nicht. Keine echten Keys bis zur Klärung der Bitget-Freigabe und Plattform-Protokollierung. Offen: JWT-Negativtest, Live-Test, IP-Bindung, Speicherung, Synchronisierung, UTA-Live-Test, Trading-Daten und Dashboard. Keine SQL-/Cron-Änderungen.


# Phase 10.16 · Build 20261126-100358

10.15 live: Classic 6/6, Read-only bestätigt, JWT ohne/ungültig jeweils 401. Browser-HMAC und Relay mit echten Zugangsdaten technisch erfolgreich. Bitget-Freigabe, IP-Bindung und Hosting-Protokollierung noch offen.

10.16: lokales IndexedDB-Depot pro Supabase-UID und Konto-ID; AES-256-GCM, PBKDF2-SHA256 600000 Iterationen, zufälliger Salt/IV und UID/Konto-ID als AAD. Kontoname und IDs sind lokale Klartext-Metadaten. Passwort mindestens 12 Zeichen, keine Wiederherstellung. Mehrere Konten separat entsperrbar, Löschung lokal, alle sperren, Sessionwechsel sperrt. Synchronisierung bei sichtbarer App alle fünf Minuten und manuell; erneute Read-only-Prüfung pro Abruf; unvollständiger Abruf überschreibt letzten vollständigen Stand nicht. Anzeige im Arbeitsspeicher, Nullbestände ausgeblendet, keine Summierung oder USD-Bewertung. Kein Supabase-Finanzdatenimport. Freigabe und Protokollierungsprüfung vor echten Anfragen; separater Testmodus nur für fest definierte Dummy-Zugangsdaten. Keine Edge-, DB- oder Cron-Änderungen.

Tests: 8 neue Kryptotests + 4 bestehende Relay-Tests bestanden; JS-Syntax geprüft. IndexedDB, Safari, UI, Timer, Sessionwechsel und mehrere Konten noch nicht live geprüft. Browser-Vault schützt nicht vor kompromittiertem JavaScript, XSS, Browser-Erweiterungen oder kompromittiertem Gerät; Browserdaten können gelöscht werden. Keine Garantie gegen Browser-/OS-Backups. Kein autonomer Hintergrunddienst. Offen: Bitget-Supportantwort, IP, Hosting-Logs, UTA-Live, Sicherheitsreview, Datenmodell, Historie/Positionen, Dashboard und Journal. TLN/VOW und DAO unverändert.


## Phase 10.17 · Build 20261126-114703

10.16 Live: Testkonto nach Reload vorhanden, falsches Passwort abgelehnt, korrektes Passwort entsperrt; UI blockiert ohne Freigabe. Testmodus blockiert wegen widersprüchlicher Dummy-Passphrase: Formular und Relay erlauben nur alphanumerische Zeichen, bisheriger Vergleich verlangte Bindestrich. 10.17 verwendet test-api-key / test-secret-key / TestBitget2026Ab7X9Km4P2. Exakt alte Dummy-Kombination wird beim Entsperren normalisiert. Test- und Echtmodus exklusiv; Testmodus erlaubt nur exakte Dummy-Daten. Testantwort 40037 wird separat ausgewiesen, Konto bleibt entsperrt; keine echten Bestandsabfragen im Testmodus. Countdown und letzter Versuch, spezifische Sperrmeldungen, Formular schliesst nach Speicherung. 12 lokale Tests (8 Kryptografie, 4 Testmodus), Syntax geprüft. Live: Testmodus, Timer, Sperren, Entfernen und Netzwerkkontrolle noch offen. Kein SQL, Edge-Deployment oder Cron erforderlich. Bitget-Freigabe, IP und Protokollierung offen; keine echten Anfragen bis Klärung. TLN/VOW und DAO unverändert.

## Phase 10.18 · Build 20261126-220004

TLN/VOW: 10.07 Cron 30/30, Pilot-HTTP-Nachweis wegen bestätigter pg_net-TTL 6 h verloren; Rückfall auf 10’000 mit 356 gespeicherten Antworten bestätigt. 10.18 erfasst Request-ID atomar mit Queue-Eintrag für Job 14, separater Audit-Collector jede Minute, nur typisierte/allowlist-basierte Metadaten im internen Schema, RLS und Rechteentzug. 25’000-Pilot erneut 30 geplante Minutenläufe, Rückfall 10’000. Installation, Collector-Live-Test, Pilotabschluss und Rückfall offen. Weitere TLN-Pendenzen: 50k/100k, adaptive Reduktion live, historische Vollständigkeit, Receipts, Reward-/Referral-Klassifizierung und Buchung, Trade-/RPC-Fehler. DAO unverändert: 34/34 intern auditiert, fünf Ownership-Fälle, 190 wUSDT-Flows, Referral-Abnahme, produktiver Tagesjob und Gesamtaudit offen; Cron 13 aus. Bitget unverändert, alle bisherigen offenen Punkte bleiben bestehen. Keine Edge-Deployments. Audit ohne Wallet-ID kann keine walletübergreifende lückenlose historische Abdeckung belegen. Migration nicht live ausgeführt.


## Phase 10.19 · Build 20261127-125543

TLN/VOW: 10.18 Live-Abnahme 30/30 gespeicherte 25k-Scans, 324’428 Bruttoblöcke, 60 Seiten, 12 volle/18 kurze Chunks, keine Konflikte oder Fehler; Rückfall 860 gespeicherte 10k-Scans, 1 HTTP 503, 1 pending. 50k Dry Run 16212 HTTP 200, nur 1’356 Blöcke, keine Writes. Null gemeldete Rohdaten und historische Abdeckung offen. 10.19 priorisiert volle historische Chunks nach Bootstrap; über eine Stunde alte Caches erhalten Vorrang, innerhalb einer Klasse ältester zuerst. Kein Skip, kein geänderter Cursor/CAS, keine neue Kadenz. Standard bleibt 10k bis Live-Test; 25k Standard, 50k/100k Pilot, adaptive Reduktion live, Wallet/Chain-Abdeckung, Receipt-/Reward-/Referral-Abnahme, RPC-Deduplizierung, CU-Messung und Admin-Statistik offen. DAO unverändert: fünf Ownership-Fälle, 190 ungeprüfte wUSDT-Flows, Referral-Abnahme, produktiver Tagesjob/Gesamtaudit offen; Cron 13 aus. Bitget unverändert. Deployment und Live-Abnahme offen; keine SQL-Migration.


## Phase 10.29 · Build 20261129-185609

10.28 installiert; Guard manuell gesperrt, Handelsjob meldet Guard blocked als HTTP 500 (kontrolliertes Skip-Verhalten offen). Usage-Function: JWT-Gateway deaktiviert, eigener Secret-Test 18824 HTTP 403 bestanden; autorisierter Request 18825 HTTP 502 invalid-usage-summary. 10.29 ergänzt authentifizierten Modus usage-diagnostic-preview, ausschliesslich lesend gegenüber Supabase, allowlist-basierte Feldtypen und sichere Werte, keine Rohantwort oder Secrets, keine Änderung der bestehenden Speicherung/Validierung. Live-Diagnose, Parser-Korrektur, periodische Usage-Abfrage, Admin-Anzeige, 80%-Warnung, vollständige Guard-Abnahme, persistente Relevanz, Standard-RPC, Deduplizierung und historische Vollständigkeit offen. Jobs 7/8/14 pausiert, 4/6/15 aktiv. DAO/Bitget unverändert. Keine Migration. Ein Edge-Deployment alchemy-usage-refresh/index.ts.

R3: Die isolierte Migration des R2-Builds brach mit SQLSTATE 42601 ab; die IF-Bedingung verwendet jetzt explizite Selector-/Claim-Typ-/Token-Kombinationen statt eines ungekapselten CASE-Ausdrucks. Die vollständige isolierte PostgreSQL-Abnahme bleibt erforderlich.
