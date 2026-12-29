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

Paketrevision R2 · Nur Build 20261223-154845 verwenden. Die DEV-SQL-Prüfung blockierte R1 vor der Migration. Die Kandidatenauswahl verwendet jetzt eine lesende SQL-Funktion mit Aufruferrechten und Ausführungsrecht für service_role. Installer und Prüfregeln bleiben unverändert.

Build 20261223-154845 · 23.12.2026 15:48:45 CET

Die Regressionstests prüfen die aktuellen 34 Hilfeartikel und 22 technischen Artikel.
10.105 (23.12.2026) · Historische TLN-Eingänge aus fremden Legacy-LPT-Stakings. Der bisherige Nachlauf liess die Prüfung der Referral-Kette offen. Die Anzeige berücksichtigt jetzt bereits den belegten Mint und zeigt nach der historischen Prüfung das bestätigte Level. Der Eingang bleibt bis zur Einlösung ohne USD-Ertrag. Bei der LPT-Einlösung zeigt die Zeile auch die eingesetzten TLN.

Der geschützte Modus historical-referral-10105 prüft pro Aufruf einen Kandidaten aus der Receipt-Stage für 0xa694fc3a am Legacy-LPT-Vertrag. Auch nach der Phase facts des Tagesworkers. Geprüft werden die eigene Empfängeradresse, der fremde Staker, der LPT-Einsatz, Receipt, Blockzugehörigkeit, TLN-Log und der SmartNode-Pfad über nodeIdOf, nodeRefererOf und nodeUserReferrerOf am exakten BSC-Block. Die Reihenfolge der Mint-Empfänger muss mit dem Pfad übereinstimmen. Die Menge folgt dem Wallet-Log. Weder aktuelle Teamdaten noch Prozentsätze ersetzen den Nachweis. Bis 20 Stufen, 63 RPC-Aufrufe und Zeitlimit pro Fall. Ausstehende Fälle werden frühestens nach einer Stunde erneut geprüft.

# WalletTracking 10.104 – Darlehen & Collateral

Build 20261223-123520 · 23.12.2026 12:35:20 CET.

10.104 (23.12.2026) · Darlehen & Collateral. Die gemeinsame Auswertung trennt belegte besicherte TLN-Bezüge und zugeordnete Rückzahlungen vor der Berechnung sämtlicher Claim-Summen ab. Ursprüngliche Staking-Rewards bleiben mit ihren eigenen Transaktionen erhalten. Der separate Tab zeigt Positionen, Belege, BNB-Kosten, historische USD-Werte und Bestände zum 31.12. in Schweizer Zeit. Keine abschliessende steuerliche Qualifikation.

Die alte interne Bezeichnung tln_vusd_collateral_redemption bleibt für gespeicherte Nachweise kompatibel. Bezug über 0xdd467064 mit TLN-Einsatz, VOW-Einlage und Positions-Event. Der separate vUSD-Abgang des Contracts ist keine Wallet-Gebühr. Rückzahlung über 0x86d1a69f ohne Positionsargument. Zuordnung innerhalb der eigenen BSC-Wallet über Contract und Event-ID, exakte Rohbeträge, vUSD-Split, VOW-Rückfluss, Reihenfolge, erfolgreiche Receipt und Blockzugehörigkeit. Die Reduktion ist im Wallet-Abgang enthalten. Gespeicherte Belege kommen aus wallettracking_tln_claim_sources_10104. Das Lesen löst keine Blockchain-Abfrage aus. Jahresbestände sind Tokenmengen, Bewertungen beziehen sich auf den jeweiligen Transaktionsblock. Fehlende Preise bleiben offen.

Erkennung für bestehende und neue eigene Wallets mit bestätigtem Bezug und aktualisiertem ERC20-Verlauf erc20-history-v1. Der eingeschränkte Reward-Scan allein genügt nicht. Der geschützte Modus loan-return-10104 verarbeitet pro Aufruf höchstens eine Transaktion. Automatisch auch nach einer Replay-Phase des Tagesworkers. Kein neuer Zeitjob. Rückgaben stehen im zugriffsbeschränkten Cache tln_vow_loan_returns_10104. Bei fehlendem Beleg oder Preis erneute Prüfung nach einer Stunde. Unvollständige Historie, abweichende Contract-Muster und Teilrückzahlungen nicht als vollständige Tilgung behandeln. Offen bezeichnet den verfügbaren Belegstand.

Auch der Test 10.35 prüft jetzt die seit 10.97 vorhandene unabhängige Receipt-Quelle und das zusätzliche Argument stakingContracts.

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

# Changelog – WalletTracking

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

## Historie bis 10.84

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

# 10.77 – Dokumentationsnachtrag 08.12.2026

10.77 (Build 20261208-112803) ist am 08.12.2026 installiert und teilweise live abgenommen. SQL-Migration, Nachprüfung, beide Rollback-Tests, beide Edge-Deployments, GitHub und Heartbeat-Konfiguration bestätigt. 120 Chain-Bestände / 16 Wallets initialisiert; Historie, Cache und Abschluss-Fingerprints bei Migration und Solana-Einzeltest unverändert. Solana- und Apertum-Einzelrefresh erfolgreich; neue Solana-Testwallet mit automatischer SOL-Ermittlung und 6/6 Discovery-Treffern. Noch keine Gesamtabnahme: Dashboard-Refresh, WSOL-Zeitgleichheit, Token-Metadaten/Standard-Token, Providerfehler/Parallelität live, Nachtjob und Heartbeat 09.12. offen. Testwallet noch vorhanden; erwartete Anzahl neu prüfen.

Live nachgetragen: neun Solana-Standard-Token, Wormhole ETH chain solana → sol (Stammdaten und technische Metadaten), Job 15 aus, Job 19 täglicher Log-Cleanup aktiv (06:25 UTC, Erfolg 7 Tage/Fehler 30 Tage), 34’841 gesicherte Cron-Protokolle gelöscht. DB 469 MiB/Cron 131 MiB weiterhin belegt, APTM-Historie 210 MiB unverändert. Physische Reserve prüfen; kein VACUUM FULL oder Löschen von Kursdaten ohne gesonderte Prüfung. Alchemy Usage HTTP 429 offen. Details und Nachweise: `docs/audits/10.77-live-acceptance-20261208.md`.

10.78 noch nicht programmiert. Priorität: Apertum-RPC-Limit 2’048 statt 50’000, keine übersprungenen Bereiche, historische Kursprüfung und gezielte Preisanker statt Vollhistorie; danach Solana-Metadaten, Discovery, Chain-/Mint-Integrität, Cron-/Speicheroptimierung. Alle alten Pendenzen bleiben bestehen. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

Historischer Entwicklungs-/Installationsstand folgt; seine damaligen offenen SQL-Schritte sind nicht erneut auszuführen.

---

# WalletTracking 10.77 · 20261208-112803

10.77 ist ein neu erstelltes Delta auf den am 08.12.2026 abgenommenen Produktivstand 10.76 (16/16 Wallets, 6/6 Benutzer-Snapshots, DAO 16/16, keine Fehler; Nutzerangabe). Das bisherige gesperrte 10.77-Paket darf nicht installiert werden.

Manuelle und nächtliche normale Bestandsabrufe verwenden denselben serverseitigen Worker. Pro Wallet und Chain werden ausschliesslich vollständige bestätigte Bestände atomar gespeichert; Fehler behalten Betrag und letzten erfolgreichen Zeitstempel bei, kennzeichnen aber den fehlgeschlagenen Versuch. Eine belegte Null ist gültig; fehlende Daten sind keine Null. Einzelaktualisierung über Datenstand pro Wallet bzw. Chain-Detail ohne globale Bestandsabfrage. Wallet-Lease (vier Minuten) mit Token-Fencing gegen verspätete Antworten; unterschiedliche Wallets unabhängig, Chains derselben Wallet konservativ serialisiert. Manuell 01:00–04:00 CH gesperrt. Historischer Tagescache, Historie und Abschlussnachweise bleiben getrennt; nur der Nachtjob finalisiert automatisch. Manuelle Bestandsaufnahme bleibt getrennt. Solana-Discovery erhält auch unbekannte Mints, ohne diese automatisch als sicher zu übernehmen. Heartbeat täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer). Kein Wechsel der Alchemy-Guard-Regeln.

Lokale Abnahme: 36 bestehende und 23 neue gezielte Node-Tests/Testsuiten bestanden. SQL-Ausführung, echte Parallelität, vollständige Deno-Typprüfung und reale Provider-/Browser-Abnahme ausstehend. Kein Produktionszugriff, keine Produktionsänderung. Details siehe docs/audits/10.77-wallet-chain-current.md.

---

# WalletTracking 10.76 · 20261207-213726

10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. Produktionsvorschau und Nachtlauf noch offen. Browser-Solana-Aktualisierung bleibt Alchemy-abhängig und kann Token-Programmfehler als leere Liste behandeln; separat nachhaltig korrigieren. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln.

Heartbeat: anonymer, tabellenfreier RPC wallettracking_heartbeat, SECURITY INVOKER, EXECUTE nur anon; GitHub Actions täglich 03:00 UTC (04:00 CH Winter/05:00 Sommer), manuell HTTP 200 bestätigt. Automatischer Lauf und Einfluss auf Supabase-Inaktivität noch offen.

Lokale Abnahme: 36 gezielte Node-Tests/Testsuiten erfolgreich (30 Solana-Diagnose-, Provider-, Produktionspfad- und Autorisierungstests, sechs bestehende Tagesjob-/Metadatenprüfungen). Der historische Metadaten-Test 808 hatte bereits im Basisstand eine VM-Fetch-Rekursion; Test-Harness auf Modul-Scope korrigiert, fachliche Assertions unverändert. JS-/TS-Syntax und generierte Markdown-Dokumente geprüft. Keine vollständige Deno-Typprüfung, keine lokale PostgreSQL-Ausführung. Live-Produktionsvorschau und Tageslauf ausstehend.

Installation und Abnahme siehe INSTALL.md.

---

# 10.75 – Alchemy manuelle Guthabenkontrolle · 20261207-201952

10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert.

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Installation: Backup; einmal `supabase/migrations/20261207201952_alchemy_manual_monitoring_1075.sql` ausführen (identische Guard-Logik bereits live, keine Daten-/Cronänderung), danach GitHub-Delta übernehmen, Browser neu laden. Guard-Status und beide Admin-Anzeigen prüfen. Kein Edge-Deploy. Jobs unverändert. Ein SQL pro Schritt.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# 10.74 – NFT- und Referenzintegrität · 20261207-104718

10.74: Atomare, streng geprüfte Bereinigung der drei am 01.11.2026 entstandenen identischen Legacy-NFT-Perioden (IDs 1837, 1839, 1842; zuerst gespeicherte IDs bleiben). 25 geprüfte UUID-Wallet-Tabellen und snapshot_items → snapshots erhalten zusammengesetzte Fremdschlüssel; bisherige CASCADE-Pfade bleiben, andere direkte Wallet-Löschungen werden bei Referenzen blockiert, vollständige Lösch-RPC bleibt unverändert. NFT-Constraints verhindern gleiche und überlappende belegte Perioden sowie mehrere aktuelle Perioden; benachbarte Blockgrenzen, unbekannter Erwerb und getrennte gleichblockige Eintritts-TXs bleiben möglich. Browser dedupliziert nur identische nicht gleichblockige Rekonstruktionen, weist Konflikte vor RPC ab; RPC validiert vor atomarem Ersatz. Worker 10.73 schreibt über dieselben DB-Constraints; kein Edge-Deploy. Bestehende Claims, Rewards und Kurse werden nicht verändert. Keine Cron-/Secret-/Provider-Änderung.

Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen.

Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme.

10.75 geplant: Tagesjob 07.12. 14/16 Wallets, 4/6 Benutzerbestände; beide Solana-Wallets dreimal durch Alchemy Guard blockiert, alle 14 erfolgreichen Cache-Einträge erhalten. Sechs betroffene Tage mit 12 fehlenden Benutzerbeständen; 02./03.12. keine nächtlichen Job-6-Protokolle, Deaktivierung nicht bewiesen. Retention 7 Tage täglich, bis 365 wöchentlich, danach monatlich bestätigt. Solana-Fallback, Sperr-/Retry-Logik, Nachholung ohne verfälschte Stichtage, Überwachung und Vollständigkeitsanzeige offen. Alchemy 10.72: sechs Fehler, Provider 429, 120 Min. Backoff, Guard usage-stale; 60 Min., Retry-After, Erholung und UI offen. Job 16 unverändert.

Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert.


---

# 10.73 – DAO-Besitzzeiträume · 20261207-080932

10.73 ergänzt den DAO-Worker um einen abgesicherten Besitznachweis für native zugeordnete Mining-Bot-Claims: vollständige Explorer-Instanzhistorie ab Mint, eindeutige Logpositionen, konsistente Transferkette, kein Transfer im Claim-Block, Absender und Reward-Events stimmen. Fehlende Zeiträume werden serverseitig im Benutzer-/Wallet-Scope ergänzt; bestehende Besitzperioden, Rewards und Preise nicht überschrieben. Unvollständige/konfliktbehaftete Nachweise bleiben offen. Browser-Neuaufbau atomar mit Snapshot-Vergleich; bei Konflikt erneut laden. Kandidatenauswahl berücksichtigt bisher blockierte Claims mit fehlendem historischem Nachweis; erfolglose Versuche unterliegen danach der bestehenden 24h-Neuprüfung. Die unveränderte Finalisierung prüft sämtliche Nachweise und bewertet/verbucht den Claim. Grenzen: maximal 20 Historienseiten/1’000 Transfers, 30 Sekunden Startbudget je Historienabruf; kein Beweis vollständiger Explorer-Indexierung allein. Keine Änderung an Cron, Secrets oder Alchemy.

Lokale Abnahme: 80 gezielte Node-Tests bestanden (44 DAO-/Worker-Tests inkl. 12 neue Tests für Historienlogik und statische SQL/Worker/Browser-Verträge, 10 Hilfe-/Dokumentationstests und 26 Systemübersichtstests); JS- und TS-Syntaxprüfung. Keine lokale PostgreSQL-Ausführung und keine vollständige Deno-Typprüfung. SQL, Rollen, Browser-CAS/Rollback und echte Explorer-Antworten müssen vor produktiver Freigabe in Supabase bzw. Browser geprüft werden.

Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen.

---

# 10.72 – Alchemy-Verbrauchsprüfung · 20261206-224134

10.72: Alchemy-Verbrauch separat protokolliert, Lease und adaptive Wartezeit 30/60/120 Minuten; längeres Retry-After beachten. Guard unverändert, usage-stale live bestätigt. Keine historischen Fehler rückwirkend gezählt. Live-Abnahme offen. Verbindliche Release-Regel: Bei jedem Release Hilfe inklusive Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Chat-Übergabe prüfen und betroffene Inhalte synchron aktualisieren.

---

# 10.71 – Verständliche Systemübersicht · 20261206-222526

Job-Aufgaben, lesbare Zeitfenster, mögliche nächste Takte, aktive/inaktive/abgelaufene Jobs, Datenaktualisierung pro Bereich, Client-/Server-Unterscheidung. DB-Kürzel in der manuellen Spalte ersetzt. Safe Admin-RPC 1071 ergänzt 1070; keine Änderung an Jobs oder Worker. Live-Abnahme offen.

---

# 10.70 – Systemübersicht · 20261206-221126

Admin-only read-only RPC, Betriebsübersicht mit Queue, Bestandslauf, Cronjobs, Alchemy-Snapshot und Team-Caches; historischer Baum und Audit erhalten. Keine Änderungen an Jobs, Edge Functions oder Providerzugriff. Live-Abnahme offen.

---

# 10.69 – DAO-Reward-Kapazität · 20261206-215058

Bis zu zehn sequenzielle abgesicherte Reward-Schritte pro Aufruf, 40 s Startbudget, 256 Schritte je Wallet/Tag; unveränderte Nachweislogik. SQL-Migration, Edge-Deployment, Live-Abnahme erforderlich. Job 17 nicht aktivieren.

---

# 10.68 – Stichtags-Wallet-Filter · 20261206-213941

Globaler Personenfilter für Stichtagsbestände, exakte Wallet-IDs, Scope-gebundene Coverage, Schutz vor verspäteten Antworten und vor fremden Positionsänderungen. Kursrefresh ohne Bestandslöschung. Hilfe/Doku synchronisiert, lokale Tests bestanden, Live-Abnahme offen.

---

# 10.67 – Kontextbezogene Hilfe · 20261206-212640

Support & Hilfe, ausführlichere Einleitungen für 29 Artikel und acht Themen, Entdecken-Nutzen, Fragezeichen an zugeordneten statischen und dynamischen Titeln (Hover, Tastatur, Touch). Keine fachliche Datenlogik geändert.

---

# 10.66 – Technische Dokumentation · 20261206-211752

14 thematische Artikel, Suche, Filter, synchronisiertes Markdown, archivierte Alttexte, unveränderte Exportlogik und vereinfachte Werkzeuganzeige. Kein Eingriff in Daten oder Worker. Systemübersicht und Browser-Abnahme offen.

---

# 10.65 – Benutzerhilfe · 20261206-211333

29 Anleitungen, Suche und Themenfilter; gemeinsame Quelle für allgemeine Hilfe und Projekthilfen. Bisherige Hilfemodule archiviert. Kein Eingriff in Daten oder Worker. Technische Dokumentation und Systemübersicht noch offen.

---

# 10.64 – Offene Punkte

**Build 20261206-205943 · 06.12.2026 20:59:43 CET**

Pendenzen und Ideen im Admin-Tab zusammengeführt; eindeutige Doppelungen vereinigt; historische Markdown-Datei archiviert. Automatisch erzeugte Markdown-Liste, Filterkorrektur und Admin-Anzeigeprüfung. Keine Änderung an Worker/Cron/SQL.

---

# 10.63 · 06.12.2026 20:35:26 CET · Build 20261206-203526

**10.63 · Build 20261206-203526 (06.12.2026 20:35:26 CET)** — Delta auf dem laut Benutzer installierten 10.62. Installation/Live-Abnahme 10.63 offen.

- Produktiver DAO-Worker `cron-daily-step-1063` mit eigener Freigabe und Ausschluss alter Cron-Schreibmodi; bestehende strenge Staging-/Claim-Logik wiederverwendet.
- Gemeinsame Reservierungssperre, 10-Minuten-Lease, abgelaufene heutige Leases zählen als Fehler, ausgeschöpftes Schrittbudget sichtbar. Neuer Cronjob inaktiv installiert, bestehende Jobs unverändert. Keine unabhängige Referral-Verbuchung/Partnerkäufe. Live-Abnahme offen.

**Lokale Abnahme:** 28 gezielte Node-Tests (8 neue, 20 bestehende), TypeScript-Strip-/Syntaxprüfung bestanden. SQL-Checks statisch, keine PostgreSQL-Live-Ausführung, keine vollständige Deno-Typprüfung.

---

# 10.62 · 06.12.2026 19:59:17 CET · Build 20261206-195917

- DAO1/APTMDAO: native vorhandene kanonische Claims über eine gemeinsame SQL-Prüfbedingung abgleichen; exakter Wei-Vergleich per Multiplikation, begrenzte Dezimaltoleranz, Bot-/Block-/Flow-/Bewertungsprüfung; nur kanonische Kandidatenmarkierung. Browser-RPC auf eigene Wallet begrenzt, bestehende Service-RPCs bleiben service-only; Edge-Abgleich vor Auswahl und im regulären Importpfad, Raw-Staging unverändert.
- Live-Diagnose: bisherige Vergleichslogik 1/37, neue Rohbetrag-/Toleranzprüfung 37/37. Keine finanziellen Änderungen an diesen 37 Claims erforderlich. Gesamtes neues Prädikat noch live zu prüfen. Kein bestehender Kandidat in Produktion verändert. Keine Cron-/Alchemy-Änderung.
- Installationsreihenfolge und Preview in `INSTALL.md`; lokale Regression und Syntax geprüft, Live-SQL/Deployment/Deno-Volltypprüfung ausstehend.

---

# Nachtrag 10.40 – Installationsbestätigung 30.11.2026

Dokumentationsbuild: 20261130-203935 (30.11.2026 20:39:35 CET), Release 10.40. GitHub-Installation dieses Pakets noch offen. Letzter bestätigter Funktionsbuild: 20261130-172502. Keine funktionale Änderung; index.html nur Build-/Versionsanzeige und Cache-Parameter. Kein SQL, kein Edge-Deployment.


GitHub und Trade Edge Function laut Benutzer installiert. Entwicklungsstopp bis kontrollierter Abnahme; keine neue Migration oder funktionale Programmänderung. Aktuelle Pendenzen: `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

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

> **10.07 (25.11.2026 21:33:09 CET, Build 20261125-213309):** 10.06 Pilot 30/30 vollständige 10’000er Scans gespeichert, 300’000 Bruttoblöcke, keine Konflikte; danach 293/293 gespeichert, 1’372’685 Bruttoblöcke, 5 Rohdaten, 0 Konflikte. Zwei 25-s-Timeouts nach Pilot, vermutlich Handel, nicht sicher zugeordnet. Neuer 30-Minuten-Pilot 25’000, danach 10’000 als Standard. Erst lesenden 25k-Test durchführen. Keine Edge-Änderung. DAO unverändert, Cron 13 aus. Historische Vollständigkeit, adaptive Reduktion live und Reward-Abnahme offen. Details: `docs/releases/10.07-tln-vow-adaptive-25000-pilot.md`.

> **10.06 (25.11.2026 14:44:58 CET, Build 20261125-144458):** TLN 10.05 Live-Abnahme 14:43: 9/9 separate Rohscans, 0 Konflikte, Evidence-only bestätigt. Neue explizit bestätigte adaptive Rohscan-Grösse bis 100’000 (nur 10’000 im 30-Minuten-Pilot), bei geeigneten Fehlern kleinere zusammenhängende Präfixe, max. fünf Versuche, 25 s RPC-Scanbudget; bestehender CAS, keine Reward-Buchung. Nach Pilot automatisch 5’000. Korrektur 10.05: FOR UPDATE entfernt, bereits live ausgeführt. DAO 34/34 intern auditiert, 5 Ownership-Fälle, 190 wUSDT-Flows, Referral und Produktivbetrieb offen, Cron 13 aus. TLN historische Vollständigkeit, weitere Grössen und Reward-Abnahme offen. Details: `docs/releases/10.06-tln-vow-adaptive-raw-catchup.md`.

> **10.05 (25.11.2026 14:14:34 CET, Build 20261125-141434):** Dauerhafte TLN-Job-Trennung: Cron 7 Evidence-only alle 5 Minuten, bestehender Cron 14 Rohscan jede Minute, 5’000 Blöcke, HTTP-Timeout 45 s. Pilot 29/30 gespeicherte Rohscans, 145’000 Bruttoblöcke, 0 CAS-Konflikte, ein nicht eindeutig zugeordneter 25-s-Timeout; Rückfall 9/9 bestätigt. DAO 34/34 automatisch gebuchte Mining-Rewards intern auditiert (571.821131255075937907 APTM, 27.85786553551225423128210676676568089600 USD), Cron 13 deaktiviert. Offen: fünf mehrdeutige Ownership-Fälle, 190 ungeprüfte wUSDT-Flows, Referral und DAO-Produktivbetrieb; TLN Live-Abnahme, adaptive Blockgrösse, historische Vollständigkeit und Reward-Verarbeitung. Keine Edge-Änderung. Details: `docs/releases/10.05-tln-vow-separate-raw-catchup-permanent.md`.

> **10.04 (25.11.2026 12:53:23 CET, Build 20261125-125323):** TLN Rohscan-Trennung als 30-Minuten-Pilot. Cron 7 bleibt alle 5 Minuten für Evidence, separater Cron jede Minute nutzt vorhandenen geschützten 5’000-Block-Commit; danach automatischer Rückfall auf 10.01-Kombination. Keine Edge-Änderung, DAO unverändert. Live-Abnahme offen. Details: `docs/releases/10.04-tln-vow-separate-raw-catchup-pilot.md`.
> Offen: Installation, Live-HTTP-/RPC-/Cache-Audit, dauerhafte Trennung, adaptive Grössen. DAO 10.03 Batch-Abnahme weiterhin offen.

> **10.03 (25.11.2026 12:34:33 CET, Build 20261125-123433):** DAO-Test 25.11.: 15/16 completed, eine Wallet blocked nach 32 Schritten, 39/39 Auszahlungen verifiziert, 29 ohne exakten Preisanker, 10 Zuordnungsfälle, 190 ungeprüfte wUSDT-Flows; keine neuen Claims. Cron 13 deaktiviert. Automatische exakte Preisermittlung je verifiziertem, preisblockiertem Claim mit bestehender exact-v13-Logik, 24h Versuchssperre, erneuter geschützter Finalizer. TLN unverändert. Offen: Migration, Deployment, kontrollierte Queue-Wiederaufnahme, Live-Preis-/Claim-Abnahme, Zuordnung, Referral und produktiver Cron. Details: `docs/releases/10.03-dao-automatic-exact-price.md`.

> **10.02 (24.11.2026 21:56:42 CET, Build 20261124-215642):** DAO-Pilot 24.11.: 16/16 Raw Staging, 15/16 Wallets completed; Reto 581 Kandidaten, 39 offen (27 pending, 9 verifiziert blockiert, 3 NFT #21 mehrdeutig), 16 bekannte fehlgeschlagene TX. Cron 13 manuell deaktiviert. Automatischer Metadaten-Finalizer übernimmt strenge Mining-Eigentums- und atomare Claim/Transaktions-Guards; blockierte Queue mit Diagnose und 32-Schritt-Limit. **Offen:** Migration/Edge-Deployment, Live-Abnahme, Preis-/Eigentums-/wUSDT-Audit, negative Authentifizierungstests, produktiver Cron. TLN/VOW unverändert. Details: `docs/releases/10.02-dao-guarded-miner-reward-queue.md`.

> **10.01 (24.11.2026 20:58:07 CET, Build 20261124-205807):** TLN/VOW-Pilot 6/6 HTTP-200-Rohscans, 10 Caches/3’419 Transfers, 0 Duplikate/ungültige Grenzen/CAS-Konflikte; automatischer Rückfall bestätigt. Dauerbetrieb vorbereitet, nur Cron 7 nach Migration geändert; keine Reward-Buchungen. **Offen:** Installation, Live-Abnahme, Receipt-HTTP-Nachweis, historische Abdeckung und Reward-Klassifizierung. Details: `docs/releases/10.01-tln-vow-raw-catchup-permanent.md`. DAO-Stand 10.00 unverändert.

## 9.77 · 23.11.2026 07:43:34 CET · Build 20261123-074334

- Gemeinsame, strikt lesende Vorschau für alle vier bestehenden TLN/VOW-Finalizer. Kein neuer Reward-Entscheid.
- Untermodus-Fehler stoppen den gesamten Vorschauablauf; `commit=true` wird abgewiesen.
- Neuer separater, inaktiver täglicher Vorschau-Cron; drei bestehende Schreib-Crons bleiben inaktiv.
- Keine Freigabe von kanonischen Claims oder historischer/Wallettyp-Vollständigkeit.

## 9.70 · 22.11.2026 22:05:23 CET · Build 20261122-220523
- Staking-Zähler «x Position(en) gefunden» verwendet neu die Theme-Schriftfarbe `var(--text)` statt des fest verdrahteten sehr hellen `#d8e9ff`. Dadurch kontrastreich im Hellmodus und weiterhin hell im Dunkelmodus. CSS-Cache-Busting aktualisiert. Nur UI, kein SQL/Edge/Cron. `9.70-tln-vow-staking-count-contrast.md`.

## 9.69 · 22.11.2026 21:58:14 CET · Build 20261122-215814
- Die TLN/VOW-Referral-Übersicht lädt neue, owner-isolierte und zeitlich belegte Ledger-Claims DB-only zu den bisherigen manuellen Discovery-Snapshots und entfernt Duplikate pro Tx/Token/Wallet. Netto-Mengen und echte historische Block-Zeitstempel werden verwendet. 9.68-Finalizer schreibt bei explizitem Commit künftig `wallet_net_raw` sowie nach begrenztem Alchemy-Block-RPC den echten `block_timestamp`; ohne Zeitnachweis kein Commit. Alte Aggregate ohne Einzeltransaktionen werden nicht vermischt. Kein Cron oder automatischer Claim-Commit. `9.69-tln-vow-referral-ledger-overview.md`.

## 9.68 · 22.11.2026 21:46:44 CET · Build 20261122-214644
- Separater kanonischer, per Wallet/Tx/Token deduplizierter Ledger `tln_vow_reward_referral_claims` mit owner-only RLS; opt-in Edge-Finalizer `referral-claim-finalize` (standardmässig read-only) verarbeitet bestehende 9.67-Receipt-Belege. Erneute Prüfung des **gleichen** manuellen starken Step-5-Entscheids, SmartNode-Pfades und der exakten Mint-/Netto-/Log-Identität; schon im Discovery-Snapshot gespeicherte Claims werden ausgeschlossen. Keine Snapshot- oder Dashboard-Änderung, kein Cron. `9.68-tln-vow-referral-ledger-finalizer.md`.

## 9.67 · 22.11.2026 21:39:15 CET · Build 20261122-213915
- Die laufende 5-Minuten-Receipt-Verarbeitung speichert für bereits nach **identischer manueller Step-5-Regel** als stark erkannte Referral-Mints nun die exakten, receipt-verifizierten Rohbeträge, zugehörigen eindeutigen Log-Indizes und den positiven Wallet-Nettozufluss je Token. Mehrere Mint-Logs einer Transaktion werden zusammengeführt; Duplikate, Zero-/Netto-Null und nicht verifizierte Receipts werden ausgeschlossen. Noch keine Claim-Buchung, täglicher Reward-Cron bleibt inaktiv. `9.67-tln-vow-referral-mint-exact-amounts.md`.

## 9.66 · 22.11.2026 21:31:16 CET · Build 20261122-213116
- Der bestehende direkte Claim-Finalizer lädt beim Tageslauf die gesamte Receipt-Evidence in stabil sortierten Seiten à 200 bis zu 4'000 Einträgen; bei Überschreitung oder Ladefehler erfolgt **kein** Claim-Commit. Die gemeinsame manuelle strikte Direct-Staking-Claim-Regel und der idempotente Ledger bleiben unverändert. Bonus/Referral bleiben separat; Tages-Cron weiter inaktiv. `9.66-tln-vow-daily-claim-pagination.md`.

## 9.65 · 22.11.2026 21:24:18 CET · Build 20261122-212418
- Einmaliger anonymer read-only historischer Parent-RPC-Regressionstest: eine verifizierte gespeicherte SmartNode-Kante wird über denselben Getter-/Join-Fallback live verglichen. Keine Reward- oder Cache-Schreibzugriffe, kein Cron. `9.65-tln-vow-smartnode-parent-rpc-check.md`.

## 9.64 · 22.11.2026 21:17:47 CET · Build 20261122-211747
- Fehlende SmartNode-Parent-Beziehungen bei belegten Referral-Mints können jetzt serverseitig mit denselben neun manuellen Parent-Gettern, begrenztem Alchemy-Join-Transaktionsfallback und `nodeIdOf(address)` geprüft werden. Fehlende/unvollständige Nachweise bleiben ungeklärt, keinerlei neue Claim-/Cron-/SQL-Schreiboperation. `9.64-tln-vow-onchain-referral-fallback.md`.

## 9.63 · 22.11.2026 18:14:05 CET · Build 20261122-181405
- Für bereits belegte automatische Referral-Mint-Kandidaten wird nun die im manuellen Step 5 genutzte SmartNode-Upline-Struktur **cache-first**, strikt begrenzt und fail-closed geprüft: verifizierter globaler Graph, eindeutige Identity-Cache-TLN-IDs, maximal 20 Parent-Schritte, kein Kreis/Mehrdeutigkeit. `referralMintPathVerified` in Receipt-Evidence und 5-Minuten-Job. Keine neuen Claims, keine SQL-/Cron-Änderung; ungecachte On-Chain-Getter-/Join-Fallbacks bleiben offen. `9.63-tln-vow-cached-referral-upline.md`.

## 9.62 · 22.11.2026 15:11:58 CET · Build 20261122-151158
- Bestehender 5-Minuten-Scanner erfasst die drei manuell festgelegten Referral-Mint-Contracts und verwendet Receipt-/Stake-Belege mit dem gemeinsamen Step-5-Strong-Entscheid. Neue starke Kandidaten werden nur in bestehendem Receipt-Evidence-Staging gespeichert; Zähler `referralMintCandidates` in Jobantworten. Kein neues Cron, kein Claim-/Reward-Commit. `9.62-tln-vow-automatic-referral-mint-evidence.md`.

## 9.61 · 22.11.2026 15:02:50 CET · Build 20261122-150250
- Exakte manuelle Step-5-Strong-/Candidate-Entscheidung aus dem Browser in den gemeinsamen Browser-/Edge-Kern übernommen. Neuer rein lesender historischer Vergleich gegen gespeicherte Step-5-Referenzzeilen, ohne neue Reward-Zuordnung, Blockchain-Scan oder Cron. `9.61-tln-vow-shared-step5-referral-parity.md`.

## 9.60 · 22.11.2026 14:56:25 CET · Build 20261122-145625
- Rein lesender historischer Bestandstest der gemeinsamen expliziten Bonus- und Referral-Selectoren auf bereits belegten TLN/VOW-Reward-Zeilen (`historical-bonus-referral-evidence`). Anonyme Summen statt neuer Klassifikationen. Keine kanonischen Claims, kein RPC, keine Writes und keine Cron-Änderung. `9.60-tln-vow-historical-bonus-referral-evidence.md`.

## 8.99 · 18.11.2026 16:06:16 CET · Build 20261118-160616
- Neuer strikt manueller `cron-daily-step-899` verbindet die bewährte v2-Rohdaten-Queue und die v3-Reward-Phase, jeweils höchstens ein geleaster Schritt pro Request. Neue Tageswallets werden durch v2 initialisiert; Reward erst wenn kein auswählbarer Raw-Schritt verbleibt. Keine SQL-Migration, kein Cron, kein Live-Worker oder unabhängiges Referral-Posting. 15/15 der Testwallets am 18.11. bereits abgeschlossen. `8.99-dao-manual-daily-orchestration.md`.

## 8.98 · 18.11.2026 14:47:26 CET · Build 20261118-144726
- Manueller DAO-Reward-Stage-Batch `cron-staged-batch-898`: bis zu fünf Wallets je Call über denselben guardierten Reward-Einzelschritt, eigene Leases, Stop bei Fehler oder unvollständiger Readiness, 45s Startzeitbudget. Für 11 verbleibende Staged-Wallets nach vier erfolgreich abgeschlossenen Einzeltests. Keine SQL-Migration, kein Cron/Live-Worker/Referral-Posting. Historischer einmaliger Queue-Recovery-Reset ausschliesslich im nicht ausführbaren Manual-Archiv dokumentiert. `8.98-dao-reward-staged-batch.md`.

## 8.97 · 18.11.2026 14:28:07 CET · Build 20261118-142807
- SQLSTATE 42702 im ersten DAO-`cron-staged-one` nach 15/15 erfolgreichen Tages-Staging-Wallets: Record und Tabellenalias `c` kollidierten in `wallettracking_dao_next_native_claim_candidate`. Nur PL/pgSQL-Record auf `v_candidate` umbenannt; Kandidatenlogik und Service-Role-Gates unverändert. Fehlgeschlagene Queue-Wallet muss **separat** kontrolliert erneut staged werden; Migration setzt sie nicht zurück. Kein Edge-Deploy/Cron/Live-Worker. `8.97-dao-reward-candidate-sql-alias-fix.md`.

## 8.96 · 18.11.2026 14:12:07 CET · Build 20261118-141207
- Historische DAO-Gesamtabnahme 2'807/2'807 ohne festgestellte Unstimmigkeit; alle 15 Wallet-Rohscans `complete` oder `empty_verified`. Korrigiert ausschliesslich `wallettracking_dao_reward_readiness_v3`: die 16 unabhängig belegten `failed_transaction`-Kandidaten der Reto-Wallet blockieren die Reward-Phase nicht mehr; bei unbekannten/ungeschützten Fehlerfällen bleibt sie blockiert. SQL-only, keine Daten-/Cursor-/Reward-/Cron-Writes, kein Edge-Deploy. `8.96-dao-readiness-failed-transaction-exception.md`.

## 8.95 · 18.11.2026 06:45:30 CET · Build 20261118-064530
- Admin-only, ausdrücklich bestätigter Maximal-3er-Commit für die 16 per 8.94 vollständig lesend geprüften DAO-Claim-Aufrufe ohne belegten Payout. Pro Stapel erneute vollständige Explorer-Prüfung **vor** jeder Änderung; bestehendes guarded `wallettracking_dao_record_payout_check` schreibt nur Payout-Evidenz/History je Transaktion. Kein SQL, Cron, Claim, Flow, Reward oder Preisupdate. `8.95-dao-zero-payout-guarded-commit.md`.

## 8.94 · 17.11.2026 21:33:35 CET · Build 20261117-213335
- Streng begrenzte, nur lesende Edge-Admin-Vorschau der 16 erfolgreichen DAO-Claim-Transaktionen ohne positive Reward-/Flow-Daten: drei feste Wallets (9/6/1), maximal 3 pro Aufruf, bestehende Explorer-Transaktions-/Payout-Coverage wiederverwendet. Keine Status-, Claim-, Flow-, Preis- oder Cursor-Änderung; Live-Abnahme vor Klassifizierung offen. `8.94-dao-zero-claim-evidence-preview.md`.

## 8.93 · 17.11.2026 20:13:40 CET · Build 20261117-201340
- DAO1 8.91-Reconciliation korrigiert ausschliesslich die zu enge Transaktionsziel-Prüfung auf die drei SQL-bestätigten historischen Contracts (1'698 + 7 + 1 Kandidaten). Nur SQL-Migration mit unveränderten weiteren Guards, keine Datenänderung bei Installation. Preview/Commit separat. `8.93-dao-historical-contract-reconciliation.md`.

## 8.92 · 17.11.2026 17:58:21 CET · Build 20261117-175821
- TLN/VOW 5-Minuten-Trade-Indexer gegen Alchemy HTTP 429/503 und fehlende Batch-Receipts abgesichert: gedrosselte Requests, begrenzte exponentielle Wiederholungen, individueller Receipt-Fallback. Keine Daten überspringen, keine verfrühten Checkpoints. Nur Edge Function ändern und neu deployen; SQL/Cron/DAO unverändert. Produktiver Retest offen. `8.92-tln-vow-trade-rpc-resilience.md`.

## 8.91 · 17.11.2026 17:06:53 CET · Build 20261117-170653
- Nach vollständiger unabhängiger SQL-Abnahme aller 164 historischen Native-Flows: neuer SQL-only, standardmässig lesender und optional atomarer Gesamt-Abgleich von genau 1'690 vorhandenen Claims/Flows. 16 ohne Flow und 1 Prelaunch USD NULL werden bewahrt; ausschliesslich `canonical_existing_verified/checked_at` werden beim späteren expliziten Commit gesetzt. Kein Edge-Deploy, kein Cron. `8.91-dao-existing-native-reconciliation.md`.

## 8.90 · 17.11.2026 15:42:20 CET · Build 20261117-154220
- Nach erfolgreichem 8.89-Realtest (3/3 Native-Flows, je 1 Claim, Original-Wei und USD korrekt, Kandidaten abgeschlossen) können die restlichen 161 in seriellen, frischen und atomaren Dreierstapeln ergänzt werden. Einmalige Admin-Bestätigung, Stopptaste, Fortschritts-Checkpoint, kein automatischer Retry bei Fehler. **Nur Frontend-Update**, kein SQL/Edge-Deploy/Cron. `8.90-dao-historical-flow-sequential-commit.md`.

## 8.89 · 17.11.2026 11:31:08 CET · Build 20261117-113108
- Streng begrenzte atomare Übernahme der ersten maximal 3 von 164 historischen kanonischen DAO-Claims ohne Eingangsflow, erst nach neuen Live-Trace/Mint-/NFT-Belegen und ausdrücklicher Admin-Bestätigung. Neuer service-only SQL-Finalizer ergänzt nur Native-Flows und Kandidatenstatus; Claims/Preise unangetastet. Cron/Live-Worker AUS. Details `8.89-dao-historical-canonical-flow-commit.md`.

## 8.88 · 17.11.2026 10:59:47 CET · Build 20261117-105947
- Vollständiger automatischer, abbrechbarer **Read-only**-Prüfdurchlauf der 164 historischen DAO1-Claims ab zuletzt bestätigtem Offset. Edge-Live-Belege bleiben unverändert dreierweise; Checkpoint, sofortiger Stopp bei Abweichung, kein SQL/Edge-Deploy/Schreiben. Erste 6 unter 8.87 bereits verifiziert. Details: `8.88-dao-historical-flow-full-read-only-check.md`.

## 8.52 · Live-Abnahme-Nachtrag 14.11.2026 21:39:51 CET (Dokumentation, kein neuer Build)
- 8.52-Migration installiert, kanonischen Erstclaim repariert und neu angelegten Claim mit exact-v13 bestätigt.
- 125 historische NFT-ID-Lücken (1+124) nach Gleichheits-/Wallet-Guards behoben; 2'078/2'078 damals konsistent.
- 377/377 verifizierte native APTM-Reto-Claims kanonisch übernommen. Abschlussaudit: 393 Kandidaten, 377 abgeschlossen, 16 nicht verifiziert, 0 verifizierte ohne Claim, 0 kanonische Abweichungen. DAO-Cron/Live-Worker bleiben deaktiviert.
- Kein weiterer App-Build, kein neuer Produktiv-SQL-Deploy. Details in 8.52-Release-Dokument und Status/TODO.

## 8.52 · 14.11.2026 20:49:27 CET
- DAO1 kanonische Reward-Felder bei neuen Claims atomar vervollständigt; bewachte Einzel-Reparatur ergänzt. Installation und Live-Test offen.

## 8.08 · 08.11.2026 22:45:54 CET · Build 20261108-224554

- Neue gemeinsame technische Metadaten-Funktion für alle aktuell unterstützten Chains, Master-/Custom-Token, Native-/Pool-Sonderfälle und dauerhaftes Konfliktprotokoll im internen Schema.
- Persönliche Anzeige-/Summary-Einstellungen eigener sicherer Token, strikt eigene Lese-/Schreibpfade; Namen und bestehende globale Werte geschützt. Browser, DAO und Bestandsjob verwenden zentrale Einheiten.
- 241 relevante lokale Tests bestanden. Breiter Lauf: 262/264, zwei bereits auf 8.07 reproduzierte alte Tests fehlerhaft; Details im Release. Kein 8.08-Live-Lauf, kein Cron.

> Live-Nachtrag 8.07 · 08.11.2026 22:23:00 CET: zwölf Apertum-ERC20-/LP-Token mit 18 technischen Dezimalstellen und unveränderten Anzeige-Einstellungen per Edge-Antwort und Live-SQL bestätigt. Zehn NULL-Werte ergänzt; natives APTM bleibt 18, ERC20-Prüfstatus dort nicht anwendbar. Andere Chains/eigene sichere Token neu als offener Umfang gemeldet; Bestandsdiagnose vor weiterer Umsetzung. Kein Cron. Führend: docs/PROJECT_STATUS_OPEN_ITEMS.md.

## 8.06 · 08.11.2026 21:45:35 CET · Build 20261108-214535

- Einzel-Claim-Pfad unterstützt bekannte wAPTM/wUSDT/wUSDC-Verträge, mehrere Transfers desselben Assets und technische Decimale per historischer Contract-Abfrage. Native Route bleibt native-only kompatibel.
- Eine gemeinsame Contract-/Quote-Regeldatei für Browser und Worker; Symbol-/Namens-Parität entfernt, zentrale Anker/Preisreuse TX-begrenzt. Keine neue Preisroute und keine Überschreibung vorhandener Bewertungen.
- ERC20-Einheiten exakt und getrennt von nativen APTM, Asset-Evidenz persistiert; DID-Identitäten und bestehende Transaktions-USD-Rewards vor falscher/doppelter Claim-Neuanlage geschützt.
- 198 DAO-/Reward-Tests inkl. PostgreSQL und vier vorhandene Preis-/Dashboard-Skripte bestanden. Live-Test offen, Referral/Gesamttagesqueue weiter offen, Cron aus.

### Live-Nachtrag 8.05 · 08.11.2026 20:29:33 CET

- Migration/Deployment erfolgt, Einzel-Claim-Aufruf meldet no_eligible_claim und keine Neuanlage. Alle drei Importströme im vollständigen Delta-Modus ohne neuere Ereignisblöcke.
- Separate SQL-Kontrolle: Referenzbestand unverändert 395 / 388 / 4 / 3 / 0 offene zusätzliche Payouts / 0 blockierte Pipeline-Fälle. Beobachtungszähler sind keine Insert-Zahlen.
- Neue native Claim-Neuanlage noch nicht live bewiesen. Nächste Analyse 8.06: ERC20-Payouts im begrenzten Einzelpfad, gleiche zentrale Preislogik. Tagesjob/Cron weiterhin nicht freigegeben.

## 8.05 · 08.11.2026 13:25:24 CET · Build 20261108-132524

- Manueller Einzel-Claim-Pfad: eine Rohimport-Seite je Strom, danach höchstens ein neuer nativer Claim mit getrennten Owner-/Payout-Belegen und bestehendem zentralem Preisanker. Historische 388/4/3-Referenzen geschützt.
- Gemeinsame TX-begrenzbare exact-v13-Ankernutzung; keine neue Preisroute. Blockierungsgründe/Prüfzeit, 24h-Retry oder explizite manuelle Neuprüfung; atomare Claim-Neuanlage/Preisergänzung/Abschluss.
- 173 lokale Tests inkl. PostgreSQL bestanden, Live-Lauf offen. Kein Tagesqueue-Abschluss, DAO-Cron bleibt aus; Token-/Referral-/Gesamtpipeline weiter offen.

### Live-Nachtrag 8.04 · 08.11.2026 13:13:35 CET

- Alle vier frühen nativen Auszahlungen live als verified bestätigt; Rawbeträge dauerhaft gespeichert, Preis-Ausnahme und USD NULL erhalten, canonical_existing_verified bleibt false.
- Wiederholung checked=0/results leer; separate SQL-Prüfung bestätigt je einen Protokolleintrag. Zusätzliche pending-Payout-Prüfungen abgeschlossen.
- Nächster Schwerpunkt: neuer Claim im serverseitigen inkrementellen Gesamtprozess, keine neue Klassifikation bereits geklärter historischer Fälle. DAO-Cron bleibt deaktiviert, Phase/Build unverändert.

## 8.04 · 08.11.2026 13:02:39 CET · Build 20261108-130239

- Kontrollierter Admin-Test für maximal vier offene native Payouts: bestehende TX-/Flow-/Betragsevidenz unabhängig vom USD-Kurs, atomar und wiederholbar. Keine neuen Rewards/Preise oder canonical_existing-Kennzeichnungen.
- Exakte Grenze 1'000 Wei ohne rundende Division; fehlende/mehrdeutige Belege bleiben Review, negative und bereits verifizierte Fälle geschützt.
- Neue service-only SQL-Funktion, später index.ts deployen; Helper aus 8.03 unverändert. 151 lokale Tests inkl. PostgreSQL bestanden, Live-Test offen. DAO-Cron bleibt aus.

### Live-Nachtrag 8.03 · 08.11.2026 12:49:07 CET

- Drei Null-Reward-TXs vollständig geprüft und dauerhaft als no_payout_evidence bestätigt; SQL-Persistenz und erneute manuelle Prüfung erfolgreich. Automatischer 24h-Wiederanlauf bleibt separat offen.
- Vier pending-Payouts live den frühen positiven unpriced_before_exact_anchor-Claims zugeordnet; USD NULL, Auszahlung noch nicht verifiziert.
- Nächste Entwicklung: kontrollierter positiver Payout-Prüfpfad, danach inkrementelle Gesamtpipeline. DAO-Cron bleibt aus; Phase/Build unverändert.

## 8.03 · 08.11.2026 12:41:04 CET · Build 20261108-124104

- DAO: Internal-TX-Prüfer akzeptiert Blockscout `success=true` ohne `status`; explizite Fehler, Widersprüche und fehlende Erfolgsbelege bleiben Review.
- Echte vollständige 17-Aufrufe-Antwort als Regression-Fixture; sechs neue Tests, insgesamt 137 lokale DAO-/Reward-Tests inkl. PostgreSQL bestanden.
- Keine SQL-Migration, index.ts unverändert; nur Hilfsmodul erneut deployen. Korrigierter Drei-TX-Live-Test steht aus, DAO-Cron bleibt deaktiviert.

## 8.02 · 08.11.2026 11:16:25 CET · Build 20261108-111625

- DAO1/APTMDAO: `no_payout_evidence` als allgemeiner wiederprüfbarer Auszahlungsstatus nach vollständiger TX-lokaler Explorer-Prüfung; unbekannte/unvollständige Daten bleiben Review.
- Coverage, zehn letzte Versuche, SQL-Zeilensperre/CAS, geschützte Revalidierung nach 24h und begrenzter Admin-Drei-TX-Test. Keine Änderung kanonischer Rewards/Preise/NFTs.
- Inkrementelle Queue bleibt bei `pending`-Payout-Rest `partial`; 131 lokale DAO-/Reward-Tests inklusive PostgreSQL bestanden. Live-Abnahme offen, DAO-Cron bleibt aus.
- Zentrale Status-/Übergabedokumentation, Admin-Systemübersicht/-Doku/Ideen und DAO-Hilfe nachgeführt; Browser-Cache-Timestamps aktualisiert.

# Änderungshistorie

- 7.68: Täglicher serverseitiger Wallet-Bestandsjob für alle 12 aktivierten Chains, verschlüsselte Wallet-Adressen, Service-only Job-Queue, sichere Fehlerbehandlung und atomare automatische Snapshots. Browser prüft beim ersten Öffnen pro Sitzung erneut live; LP-/Staking-Projektcaches bleiben getrennt. Handelsjob-Secret aus historischer Repository-SQL entfernt; Rotation weiterhin erforderlich. Installation mit gesonderter Freigabe nach beobachtetem manuellem Edge-Test.

- 7.55: Projekt-Token aus der Dashboard-Kursübersicht ausblenden; standardmäßig sichtbar, weiterhin nur bei vorhandenem Projekt. Release-READMEs unter docs/releases archiviert; Usertests APTM-24h und Entdecken bestätigt. Neue globale Admin-Option predefined_tokens.dashboard_price_visible (SQL 093, DEFAULT true); nur Kursübersicht gefiltert, Projekt-Kacheln/Bestände/Bewertung erhalten. Keine neue Tabelle/keine neuen Refresh-Jobs. Dokumentation vollständig nachgeführt; Cleanup-Helfer mit Inhaltsprüfung.

- 7.54: APTM/wAPTM: aufgelöste Bewertungsroute direkt übergeben, globalen Preissnapshot auf v6 erneuert. Belegte Claims ohne NFT-ID speichern und als Nicht zugeordnet anzeigen. Aktuelle LPT-Kursermittlung auf Userentscheid eingestellt; historische Bewertungen erhalten. SQL 092 erlaubt NULL-NFT-ID; Schlüssel, RLS/Grants und kanonische Flows unverändert. Audit, Systemübersicht, Ideen und Hilfen aktualisiert; bestätigte Usertests nachgeführt, verbleibende produktive Tests ausdrücklich offen.

- 7.53: Bestehende historische Block-/V2-/LP-Funktionen wiederverwendet, Apertum-Sync-Events erhalten; optionale Pool-/Routenbindung ohne Änderung bisheriger Aufrufer.  24-Stunden-Vergleich für DEX-Kurse über dieselbe aktuelle Bewertungsroute; globaler Cache, ehrliche Lücken und Referenzkennzeichnung. V2-/V3-/LP-Replay, Block-/Pool-/Decimals-Deduplizierung; nur zentraler Preisjob und bestehender globaler Snapshot v5. Kein aktueller Preiswechsel/keine langfristige Historie/neue Tabelle. CoinGecko bleibt; – mit Ursache bei fehlendem Nachweis, 0 % bei USD-Modellreferenz erklärt. Dokumentation und Regressionen ergänzt, produktive Archive-Abdeckung offen. Kein SQL/Edge-Deployment.

- 7.52: Kurse: zwei Tabellen bei ausreichender Bereichsbreite, sonst eine gemeinsame Tabelle; Contract-Adressen kleiner auf zweiter Zeile. Ab 1400 px verfügbarer Innenbreite zwei Tabellen, darunter eine gemeinsame Tabelle. Adressen gekürzt/kopierbar, Datenquelle ohne lange Inline-Contracts. Sortierung und Preislogik unverändert. Dokumentation aktualisiert; kein SQL/Edge-Deployment.

- 7.51: Aktuelle Kurse in einer gemeinsamen Tabelle mit einem Tabellenkopf und durchgehend ausgerichteten Spalten. Sortierung nach zentraler Chain-Reihenfolge, innerhalb der Chain nach Tokenname. Die bisherige Halbierung der Kursliste entfällt; volle Breite und horizontaler Scroll bleiben. Preislogik/Datenabrufe unverändert; kein SQL/Edge-Deployment. Dokumentation aktualisiert.

- 7.50: Aktuelle Kurse über volle Dashboard-Breite; Tabellenaufteilung nach verfügbarer Breite, horizontaler Scroll bei schmalen Ansichten. Keine Änderung an Preisquellen, Filtern oder Ladezeitpunkten; kein SQL/Edge-Deployment. Dokumentation nachgeführt.

- 7.49: Zusätzliche Besitzer-/Partnernamen für alle Wallet-/Partner-Aufgaben; TLN-ID und bisherige Kennungen bleiben immer sichtbar. Userbezogener lazy Alias-RAM, deduplizierte Reads/Save-Refresh, namespaces getrennt. Legacy-LPT-Klassifikation auch bei deaktivierten historischen Stammdaten; Erklärung ohne geprüften aktuellen Projektkurs. Historische/Dust-Werte sind kein heutiger Preis; aktueller Bewertungsnachweis bleibt offen. Dokumentation und Regressionen ergänzt. Kein neues SQL/Edge-Deployment.

- 7.48: Separate wAPTM-Nachzahlungen nur mit exaktem Token-/Senderfilter als Kandidaten. Je Wallet bestätigen/ignorieren für aktuell angezeigte TXs; dauerhafte User+Wallet+TX-Entscheidung, neue Eingänge weiter offen. Bestätigt in Bot-Claims unter Nicht zugeordnet und in kanonischen Summen; Dashboard-Prüfaufgabe nach Walletfilter. SQL 091 (13 Statements) vor Veröffentlichung erforderlich, kein neues Edge-Deployment. RLS/kein anon/keine Klartext-Wallets; Wallet-/Daten-/Kontolöschung per Cascade. Dokumentation vollständig aktualisiert, lokale Regressionen bestanden; Live-Supabase-Verifikation offen.

- 7.47: Korrigierte Anforderung: sichere Sammelaktion aus 7.46 ersetzt durch Alle entdeckten Tokens als Spam markieren. Auch ohne Verdacht, bereits sichere Tokens ausgeschlossen, Umfang ausgewählte Wallets/Chains. Bestätigung mit eindeutiger Tokenzahl; Speicherung je Wallet, Teilfehler bleiben offen; keine Safe-Token-Inserts/Chain-Refreshs. Einzelne sichere Freigabe bleibt. Dokumentation und Regression angepasst; kein zusätzliches SQL/Edge-Deployment.

- 7.46: Entdecken für alle Wallets default; sichere Sammelaktion; walletbezogene Spam-Persistenz. Aktuelle DID-Partnerbesitzer über getrennte ownerOf-Prüfung, historische Graph-Caches bleiben erhalten; apertum-rpc-proxy deployen, kein SQL. Dokumentation vollständig nachgeführt; separate wAPTM-Auszahlung wartet auf bestätigte Quelle.
- 7.45: Mint ohne Zahlung in dieser TX nur nach vollständiger Prüfung; unbekannter Kaufpreis bleibt offen.
- 7.44: Erwerbs-TX und abweichender Wallet-Transfer verlinkt, auch ohne Kaufpreis.
- 7.43: Externe NFT-Metadaten-404 korrekt behandeln; Recovery erzeugt keine Konten.
- 7.42: Endgültige Kontolöschung mit Admin-Sperre (SQL 090 und wallet-private); Registrierungsmeldung bestätigt nur Anfrage.

- 7.41: Gespeicherte Bot-Kaufpreise nach Datenaktualisierung ohne Seiten-Refresh anzeigen; Sitzungscache übernimmt neue Nachweise; APTMDAO (neu) als Team-Standard.

- 7.40: Original-Erwerbsdatum und Tx unabhängig vom Kaufpreis aus alter Bot-Historie; Resolver v5; HTTP-500-Historienfehler als offener Prüfpunkt.

- 7.39: Read-only Datenbank-Backup-Helper inkl. Auth und privaten Daten; ursprüngliches Kaufdatum und Upgrade-Datum getrennt.
- 7.38: Prelaunch-Auszahlungen separat von offenen USD-Preisen; Claim-Prüfpunkt mit niedriger Priorität.

- 7.37: Admin-Stammdatenexport (Migration 089), tatsächliche Sticky-Spaltenbreiten, zentrale Restore-Dokumentation.
- 7.36: Queue-Deadlock korrigiert; orange technische Chain-Spalten.
- 7.35: RPC-Retry, Bestandserhalt bei Fehlern, Abschlussstatus und sichere Snapshots.
- 7.34: Mining-Bot-Upgrade übernimmt historischen Kaufpreis; keine Doppelzählung.
- 7.33: Nutzerbegrenzte private Partnernamen; Edge wallet-private muss aktualisiert sein.

Detaillierte ursprüngliche Release-Berichte liegen hier zur Nachvollziehbarkeit. Die aktuelle Betriebs-/Restore-Anleitung steht in Admin → Dokumentation.
## 8.52 · Nachtrag 15.11.2026 · Schritte 53–70 (nur Dokumentation)
- Globaler `exact-v13`-Audit nach letztem Batch: 2454/2454 konsistent, 0 Abweichungen.
- Reto-Bestand endgültig geklärt: 377/377 verifizierte Claims kanonisch abgeschlossen; 16 weitere Claim-Versuche bereits als `failed_transaction` klassifiziert; 0 weiter verarbeitbar.
- Beispielhafter Explorer-Abgleich: `NothingToClaim()` / `status=error`, keine internen oder Token-Auszahlungen. 8.42-Audit-Klassifikation der 16 Fälle bereits vorhanden; kein SQL-/Code-Deploy oder Reward-Write erforderlich.
- DAO-Cron und Live-Worker deaktiviert. Allgemeine DAO-Pipeline weiter offen.

## 8.53 · 15.11.2026 16:07:37 CET · Build 20261115-160737
- DAO Miner `RewardClaimed`-Event: strikte read-only Einzel-Preview mit Historien-, Payout-, NFT- und Wallet-Guards, ohne neuen DB-Write. Vier neue Parser-Regressionen. Zwei Edge-Dateien gemeinsam deployen, danach nur einen Admin-Preview testen.
- 73 zusätzliche unzugeordnete Mining-Claims mit nativen APTM-Flows entdeckt; ein Pilot-Payout live verifiziert und persistiert, NFT-Eigentum belegt. 377 kanonische Reto-Claims, 16 Fehl-TXs und 2'454 `exact-v13`-Konsistenz nicht verändert. DAO-Cron/Live-Worker deaktiviert.

## 8.54 · 15.11.2026 16:21:31 CET · Build 20261115-162131
- 8.53 Preview für genau eine Reto-Claim-TX live `ready=true`, keine Datenänderungen.
- 8.54: Streng bewachte, service-role-only und auf eine Pilot-TX fest begrenzte NFT-Identitätszuordnung. Frischer Blockchain-Event-/Ownership-Preview vor SQL-Commit. Ausschliesslich Kandidaten-NFT-Felder und Status, kein kanonischer Claim/Reward/Preis-Write. SQL-Installation und Edge-Live-Test offen.
- Version/Build/Dokumentation/TODO/Regressionen aktualisiert. DAO-Cron und Live-Worker bleiben deaktiviert.

## 8.55 · 15.11.2026 16:27:00 CET · Build 20261115-162700
- 8.54-Live-Test scheiterte ohne erfolgreichen Write: Kandidatentabelle hat kein `updated_at`. Neue Migration ersetzt nur die bestehende 8.54-Funktion ohne diese Spaltenreferenz; Guard- und Transaktionslogik unverändert, kein Edge-Deploy. Historische Migration 8.54 bleibt erhalten.
- Doku/TODO/Version und gezielter Regressionstest ergänzt. Nur SQL 8.55 installieren, danach Rückmeldung abwarten. DAO-Cron/Live-Worker AUS.

## 8.56 · 15.11.2026 16:35:45 CET · Build 20261115-163545
- 8.55-Korrektur live bestätigt; genau ein zusätzlicher Reto-Miner-Claim (NFT #37084) durch Event, Ownership, Auszahlung, NFT-Zuordnung und 8.52-Finalizer kanonisch übernommen. SQL-Audit in beiden Tabellen konsistent, global 2'455/2'455 `exact-v13` ohne Abweichung. 72 weitere Miner + 76 Legacy bleiben offen.
- Neue admin-authentifizierte read-only Drei-Kandidaten-Preview mit Event-, Payout-, Eigentums-, Coverage- und Preis-Guards; keine SQL-Migration, keinerlei DB-Writes. Edge-Deployment und Live-Test offen. DAO-Cron/Live-Worker AUS.

## 8.57 · 15.11.2026 16:45:00 CET · Build 20261115-164500
- 8.56 Read-only-Preview live: drei Kandidaten wegen mehrfacher RewardClaimed-Events blockiert, keine DB-Änderung. Explorer zeigt mehrere Collection-IDs pro NFT/Staker.
- 8.57 ergänzt strikte Aggregation aller vollständigen TX-lokalen RewardClaimed-Events zu einem NFT-Claim, exakte Wei-Summe und Payout-/Flow-Gleichheit; Misch-IDs, Index-Duplikate, fehlende Historie bleiben blockiert. Keine SQL-/Reward-/Claim-Writes. Live-Retest und Deployment offen; DAO-Cron/Live-Worker aus.

## 8.58 · 15.11.2026 17:52:45 CET · Build 20261115-175245
- 8.57-Live-Vorschau 3/3 bereit; 499/500/500 Events pro TX belegen die gleiche NFT und mehrere Collection-IDs. Erste Auszahlung 54.477996600093324995 APTM erfolgreich verifiziert; SQL bestätigt 1 unveränderten exact-v13-Flow und noch 0 kanonische Claims.
- Neue eng auf die erste TX begrenzte Admin-Route `admin-miner-multi-nft-assign-858` und SQL-Funktion: vollständige paginierte Event-Summe, einzigartige Log-Indizes/Collections, identischer Staker/NFT, retraceter nativer Payout, unveränderter historischer Flow, Eigentumsintervall und kompletter Transfernachweis; SQL-Reprüfung mit Sperren. Nur Kandidaten-NFT-Zuordnung; kein Canonical/Reward/Preis-Write. DAO-Cron und Live-Worker deaktiviert.
- Abnahme bewusst schrittweise: zuerst SQL-Migration, dann Edge, danach genau ein Live-Assign-Test; keine automatische Batch-Aktivierung.

## 8.59 · 15.11.2026 18:17:55 CET · Build 20261115-181755
- Zweiter Multi-Event-Claim aus 8.58 erfolgreich kanonisch übernommen, Reward/Flow exakt identisch; global 2'456/2'456 `exact-v13` Claims konsistent, 0 Abweichungen.
- Nachfolgende 71 unassigned Miner kontrolliert geprüft: die ältesten drei 3/3 read-only bereit (500/500/237 Events). Erste weitere Auszahlung (50.945303137912696144 APTM) via 8.43 Explorer-Trace verifiziert, SQL bestätigt candidate-only verified.
- 8.59 installiert noch nichts automatisch: neue streng auf TX `0xed7beb78…` begrenzte Admin-Route und eigene SQL-NFT-Zuordnung (500 Events, Collections 33387–33886, NFT #37084). Keine Canonical-/Reward-/Preis-Writes; DAO-Cron/Live-Worker bleiben aus.

## 8.60 · 15.11.2026 18:29:07 CET · Build 20261115-182907
- 8.59-Pilot live abgeschlossen: NFT #37084 und 50.945303137912696144 APTM, ein kanonischer Claim; globale Kontrolle 2'457/2'457 exact-v13 konsistent.
- `admin-miner-page-preview-860`: schrittweise Read-only-Abnahme der 70 übrigen Miner mit stabil sortiertem Block/Hash-Fortsetzungspunkt. Maximal drei überprüfte Kandidaten und höchstens vier Datenbank-Kandidaten je Aufruf; keine Schreibzugriffe. Wiederverwendung derselben strikten 8.57-Event-Aggregation und 8.56-Payout-/Ownership-Evidenz.
- Response mit `continuation` (Block/Hash), `hasMore`, kompakter Collection-Spanne und Event-Anzahl; Zeitbudget darf keinen ungeprüften Kandidaten überspringen. Keine SQL-Migration, keine generische NFT-/Claim-Schreibroute, DAO-Cron/Live-Worker AUS.

## 8.61 · 15.11.2026 19:06:27 CET · Build 20261115-190627
- 8.60-Live-Preview erfolgreich über zwei Seiten: jeweils 3/3 Miner bereit, strikt aufsteigende Block/Hash-Reihenfolge und gültiger Cursor, kein Write.
- Neue allgemeine, manuelle Einzel-NFT-Zuordnung ohne hartcodierte Transaktions-ID, NFT-ID, Eventzahl oder Betrag. Routen `admin-miner-nft-preview-861` (reines Read-only) und `admin-miner-nft-assign-861` (erst nach Payout verified, genau eine Kandidaten-NFT-Zuordnung).
- SQL-Funktion `wallettracking_dao_assign_multi_miner_nft_861`: service_role-only, verschlossene Transaktions-/Wallet-Scope, exakter nativer Payout, unveränderter exact-v13-Flow, historische NFT-Eigentümerschaft und komplette Transfer-Coverage mit Sperren. Explorer-Events werden in Edge vollständig revalidiert. Kein automatischer Claim-/Reward-/Preis-Write und keine Batch-Freigabe; Cron/Live-Worker AUS.
- Stufenweise Installation und Live-Abnahme: zuerst SQL, dann Edge, dann eine Payout-Verifikation, Read-only-NFT-Preview, guarded NFT-Assign und erst danach separater kanonischer Finalizer.

## 8.62 · 15.11.2026 19:11:12 CET · Build 20261115-191112
- 8.61-SQL-Installationsversuch fehlgeschlagen (SQLSTATE 42601, `OR` nach `COMMIT`). Ursache: verdoppelter SQL-Suffix hinter dem gültigen Funktionsblock in der ausgelieferten Migrationsdatei. Kein Daten- oder Schema-Write erfolgt.
- Neue korrigierte 8.62-Migration installiert dieselbe generische, service_role-geschützte Funktion. Zur Sicherung künftiger Projekt-Replays wurde die **nicht erfolgreich ausgeführte** 8.61-Quellmigration im Archiv ebenfalls korrigiert. Keine Änderung der Edge-Guards, Preis-/Reward-/Claim-Tabellen oder Jobs.
- Nächster Schritt nur 8.62 SQL installieren, danach Edge-Deploy separat. DAO-Cron/Live-Worker AUS.

## 8.63 · 15.11.2026 20:33:13 CET · Build 20261115-203313
- Neuer manueller Admin-Dreierbatch für historische Miner: `admin-miner-batch-plan-863` (schreibgeschützter Plan) und `admin-miner-batch-commit-863` (höchstens drei sequenziell geprüfte TX, Start-Hash-Bindung). Ausschliesslich bestehende service_role-RPCs für Auszahlung, NFT-Zuordnung und finalen Claim; kein neuer SQL-/Cron-Worker.
- Für den Wiederanlauf werden unverifizierte, verifizierte und bereits NFT-zugeordnete Kandidaten unterschieden. Nach jeder Mutation prüft der Batch frische DB-Evidenz; bei Fehler oder Zeitbudget stoppt er ohne weitere TX. Kein Batch-Retry durch blindes Wiederholen derselben Start-TX: immer neuen Plan abrufen.
- Letzter manueller Live-Audit vor Release: 2'465/2'465 `exact-v13`-Claims konsistent, keine Abweichung. Zwei unterschiedliche NFTs #42474/#42475 mit derselben Collection-Spanne einzeln via Explorer-Logs belegt und jeweils finalisiert. Ein weiterer Kandidat NFT #42475, Block 14711369 ist **nur NFT-zugeordnet**, noch nicht finalisiert: absichtlicher Resume-Test für 8.63.
- DAO-Cron und Live-Worker bleiben deaktiviert; kein Test in Supabase vor Edge-Deploy. Neue Testdatei und aktualisierte Dokumentation.

## 8.64 · 15.11.2026 20:40:36 CET · Build 20261115-204036
- Hotfix: der neue 8.63-Batch-Plan wies gültige Wallet-UUIDs irrtümlich zurück, da der Eingabeguard sechs statt fünf UUID-Gruppen verlangte. Korrigiert auf Standardformat 8-4-4-4-12; zusätzlicher Regressionstest mit dem echten (nicht geheimen) Test-Wallet-Identifier.
- 8.63-Read-only-Plan lieferte `Invalid guarded miner batch request`; die Anfrage kam nicht bis zur DB, daher kein Daten-Write. **Nur `dao-reward-refresh/index.ts` neu deployen**, keine SQL-Migration, Cron/Live-Worker bleiben AUS. Dann denselben 8.63-Batch-Plan erneut testen.

## 8.65 · 15.11.2026 20:51:05 CET · Build 20261115-205105
- Manueller Admin-10er-Batch als **neue Modi** `admin-miner-batch-plan-865` und `admin-miner-batch-commit-865`. Maximal 10 Kandidaten; derselbe 45-Sekunden-Abbruch, Hash-Bindung, strikt sequenzielle Payout-/NFT-/Claim-Einzel-RPCs und Wiederanlauf wie 8.63. Die beiden bisherigen 8.63-Modi bleiben bei maximal drei Kandidaten unverändert verfügbar.
- Vorher produktiv bestätigt: zwei 3er-Batches vollständig erfolgreich (6/6 kanonische neue Claims), Wiederanlauf sowie alter Start-Hash abgewiesen. Global letzter Audit **2'471/2'471 `exact-v13` konsistent, 0 Abweichungen**. Letzte Bestandszählung **56 offene `unassigned_miner`**, alle mit `payout_status=pending` und `claim_pipeline_status=pending`.
- Keine neue SQL-Migration, keine Aktivierung von Cron, Live-Worker, Queue oder Cursor. Erst ZIP deployen, dann ausschliesslich `admin-miner-batch-plan-865` read-only testen; Commit separat freigeben. Lokal statische Regressionen, produktiver 10er-Lauf noch nicht getestet.

## 8.83 · 17.11.2026 · kontrollierte Legacy-Stapel
- Alte versteckte 8.79–8.81-Commit-Buttons aus Admin entfernt; nur abgesicherter wiederverwendbarer 8.82-Commit sichtbar, Zähler der offenen bewertbaren Claims ergänzt.
- 36 verbleibende Claims als **ungeprüfte Live-Annahme**, kein DB-Write durch Update. Siehe `8.83-legacy-remaining-and-audit-cleanup.md`. Audit-/RPC-Drops erst nach Abhängigkeitsprüfung. DAO-Cron/Worker AUS.

## 8.84 · 17.11.2026 · vier frühe Legacy-Claims ohne USD
- Fest auf vier verifizierte Preanchor-MineBot-Transaktionen begrenzte service-only SQL-Funktion, Live-Mint-Preview und manuell doppelt bestätigter atomarer Commit. Kein Preisanker und keine künstliche Bewertung; kanonische USD-Felder bleiben NULL. Nur vorbereitet, kein Live-Write.
- Nachweisbarer 8.83-Live-Abschluss: 36/36 bewertbare Legacy-Claims übernommen und unabhängig abgenommen. Vier weitere frühe Legacy-Claims stehen separat aus.
- Dokumentierter Apertum-Pair-Logbereichsfehler (Provider-Limit 2048 Blöcke) bleibt separat offen. DAO-Cron/Worker AUS. Details `8.84-dao-four-preanchor-unpriced-claims.md`.

## 8.85 · 17.11.2026 · Legacy-Abschluss und Stilllegung

- Nutzer-Abnahme: 76/76 historische MineBot-Claims der festen Test-Wallet kanonisch verarbeitet; zuletzt vier Pre-Anker-Rewards mit USD NULL, 4/4 Claims und Flows korrekt, kein offener Legacy-Kandidat.
- Fünf veraltete Admin-Audit-Bedienkarten samt Skripteinbindungen entfernt; Legacy-Sonderrouten aus DAO-Edge-Funktion entfernt.
- Guarded SQL-Retirement für sechs einmalige Commit-RPCs, ausschliesslich nach Live-Zählprüfung, `RESTRICT` und Transaktions-Rollback. Regulärer DAO-Worker, exakte zentrale Preislogik und Finalizer unverändert.
- SQL- und Edge-Installation offen; DAO-Cron/Live-Worker bleiben AUS. Siehe `8.85-dao-completed-legacy-retirement.md`.

## 8.86 · 17.11.2026 · Historische Native-Flow-Lücken lesend prüfen

- 15 DAO-Wallets mit `staged`, 1'870 fehlende Candidate-Markierungen trotz 1'870 schon vorhandenen korrekten kanonischen Claims. 1'690 Flows mit Betrags- und Senderkonsistenz; 164 positive historische Claims ohne irgendeinen Flow/Raw-Coverage; 16 erfolgreiche Claim-Aufrufe ohne erfasste Auszahlung.
- Neuer strikt begrenzter Admin-Nachweis: höchstens drei der 164 historischen Claim-TX pro manuellem Aufruf; Live-Minter-Trace und Mint-Event, exakter BigInt-Rohbetrag mit enger historischer Präzisionsprüfung, geprüftes NFT-Intervall, vollständiger Stopp bei Abweichung. 0 Writes, keine SQL, kein Cron.
- Neue Edge-Hilfsdatei `legacy-flow-proof-886.js`, Änderung `dao-reward-refresh/index.ts`, neue Admin-Karte und JS; 8.85-Sonderrouten bleiben entfernt. Deployment/Live-Nachweise offen.
- Details: `8.86-dao-historical-native-flow-preview.md`.

## 8.87 · 17.11.2026 · Live-NFT-Besitznachweis in der historischen Vorschau

- Erster 8.86-Live-Test stoppt korrekt bei NFT #89892, dessen gespeicherter Erwerb nicht verifiziert ist. SQL-Ergebnis: 131/164 Claims bereits durch komplette NFT-Transfercache-Historien gedeckt; 33 Claims von zwei NFTs ohne Transfercache.
- Neue streng lesende historische Besitzprüfung via vollständige erforderliche Explorer-ERC-721-Instanztransfer-Seiten für jeden Claim; nur bei eindeutigem Vor-Claim-Empfänger, ohne gleichzeitige/mehrdeutige Transfers und ohne Pagination-Probleme erfolgreich. Kein SQL, keine Flows, keine Preise, kein Cron.
- Nur Edge `dao-reward-refresh/index.ts` und sichtbare Versionsanzeige verändert, plus Dokumentation/Testanpassung. Deployment/Live-Retest offen. Details `8.87-dao-live-historical-nft-proof.md`.

## 9.40 · 20.11.2026 14:09:41 CET · Build 20261120-140941
- Gemeinsame pure Reward-Top-up-Reconciliation wird bei jedem neuen Edge-Receipt automatisch ausgeführt: nur eindeutige manuelle Storage-/Reward-Belege plus bestätigte Mint-Logs werden als Hinweise im separaten Receipt-Staging gespeichert. Keine kanonischen Claims, keine neue Migration, Rewards-Cron aus. `9.40-tln-vow-automatic-proof-reconciliation.md`.

## 9.41 · 20.11.2026 14:44:22 CET · Build 20261120-144422
- Server erkennt in echten verifizierten Receipts selbständig neue, noch nicht bewertete Zero-Mint-Kandidaten mit Staking-/Lifecycle-Bezug, ohne vorheriges Browser-Discovery-Proof. Separate technische Evidence-Persistenz; keine Reward-/Referral-/Claim-Klassifizierung, kein Cron-Wechsel, keine SQL-Migration. `9.41-tln-vow-new-mint-candidates.md`.

## 9.42 · 21.11.2026 12:03:08 CET · Build 20261121-120308
- Gemeinsame Browser-/Edge-Methodenliste für Claim-, Reward-, Harvest-, Yield-, Referral- und Bonus-Intents im automatischen Receipt-Worker. Nur bei registriertem Staking-Contract, Wallet-Absender und kausalem On-chain-Payout werden differenzierte, weiterhin unbestätigte Kandidaten im Evidence-Staging gespeichert. Keine kanonischen Claims oder SQL-Migration. `9.42-tln-vow-explicit-claim-methods.md`.

## 9.43 · 21.11.2026 12:11:14 CET · Build 20261121-121114
- Begrenzte autonome historische State-Delta-Probes für geeignete direkte Staking-Contract-Payouts im Receipt-Worker. Nutzt gemeinsame Reward-Flow-Logik; nur unbestätigte Evidence-Kandidaten, keine Reward-/Claim-Schreibvorgänge. `9.43-tln-vow-historical-reward-state.md`.

## 9.44 · 21.11.2026 15:59:17 CET · Build 20261121-155917
- Server-Cron erfasst neu auch externe Wallet-Aufrufe an die 14 konfigurierten Staking-/Entry-Contracts, selbst wenn keine der erfassten ERC20-Transfers vorliegt. Alchemy-Pagination wird vollständig geprüft; bei Fehlern wird kein Abschnitt fortgeschrieben. Der Receipt-Worker verifiziert Transaktionssender, Ziel, Hash und Block. Keine SQL-Migration und keine kanonischen Claim-Schreibvorgänge. `9.44-tln-vow-staking-call-capture.md`.

## 9.45 · 21.11.2026 16:16:22 CET · Build 20261121-161622
- Gemeinsame reine Browser-/Edge-Regel für eine eindeutige Zuordnung vorhandener Receipt-Reward-Kandidaten zu genau einer Staking-Position. Contract-Bezug, Wallet-Absender, Lifecycle-Ausschluss und Kapital-/Underlying-Token-Ausschluss erforderlich; doppelte und mehrdeutige Kandidaten verworfen. Die Zuordnung wird als technische Evidence gespeichert und im Work-Cycle gezählt, noch nicht als kanonischer Reward verbucht. `9.45-tln-vow-unique-lot-reward-assignment.md`.

## 9.46 · 21.11.2026 16:45:44 CET · Build 20261121-164544
- Neue streng begrenzte, ausdrücklich aufzurufende kanonische Ledger-Verarbeitung `direct-claim-finalize` für direkte Staking-Claim-Transaktionen mit expliziter Methodensignatur, verifiziertem Receipt, genau einem positionsbezogenen Reward-Transfer ohne Kapital- oder Swap-Fluss und eindeutigem Staking-Lot. Idempotente Speicherung in neuer Service-Role-Tabelle `tln_vow_reward_direct_claims`, ohne vorhandene manuelle Ergebnisse umzuschreiben. SQL-Migration erforderlich. Cron bleibt bewusst unverändert (nur technische Evidence). `9.46-tln-vow-direct-claim-finalizer.md`.

## 9.47 · 21.11.2026 22:19:14 CET · Build 20261121-221914
- Die vorhandene, bereits manuell verifizierte Schritt-4-Regel für Rewards innerhalb derselben Stake-Transaktion wurde ohne neue Heuristik nach `js/tln-reward-verification-core.js` extrahiert. Browser und Edge greifen nun auf denselben Selector zu. Der Edge-Worker kann die vorhandene Stake-Mint-Zuordnung mit einem vollständig bestätigten Receipt und exakter Rohmenge abgleichen; nur technische Evidence, bereits im Browser verbuchte Rewards werden nicht nochmals kanonisch geschrieben. `9.47-tln-vow-manual-stake-reward-parity.md`.

## 9.48 · 22.11.2026 10:26:15 CET · Build 20261122-102615
- TLN/VOW: Die exakte Browser-Step-2-Intent-Regel (`stake()`, `stake(uint256)`, `unstake()`, `unstake(uint256)`, expliziter Rebound-Ausschluss) wird über den gemeinsamen Core auch im Edge-Receipt-Stage verwendet. Empfangene Belege enthalten neu `manualPositionEvidence`; kein blindes neues Lot, keine Dauerbehauptung, keine Canonical-/Cron-Änderung. Tests: `tln-vow-manual-position-intent-948.test.mjs` und gesamte TLN-Suite. Details: `9.48-tln-vow-position-intent-parity.md`.

## 9.49 · 22.11.2026 10:31:26 CET · Build 20261122-103126
- TLN/VOW: Browser-Step-2-Fallback zur Unstake-/Lot-Zuordnung als gemeinsame `manualUniqueUnstakeLotIndex`-Regel ausgelagert und im Edge-Receipt-Stage für bestehende Positionen aktiviert. Exakter Contract-/Zeit-/Block-/Eindeutigkeitsnachweis; parallele Positionen bleiben unzugeordnet. Keine neuen Lots oder Canonical Claims, keine Änderung an Cron oder Migration. Test `tln-vow-shared-unstake-lifecycle-949.test.mjs`, gesamte TLN-Suite.

## 9.50 · 22.11.2026 10:41:59 CET · Build 20261122-104159
- TLN/VOW: Exakte Browser-Storage-Kontinuitätsprüfung für On-chain-bestätigte Staking-Aufstockungen in den gemeinsamen Core extrahiert (`manualTopUpStorageContinuity`). Browser und Edge verwenden dieselbe Root-/Offset-/Timestamp-/State-Mutations-Regel. Edge kann bei bereits gespeicherten getrennten Lots mit vollständigen Storage-Belegen technische Kandidaten prüfen, schreibt jedoch keine kanonischen Positionen/Claims. Keine Migration, keine Cron-Änderung, keine automatische Vollständigkeitsbehauptung.

## 9.51 · 22.11.2026 10:56:02 CET · Build 20261122-105602
- TLN/VOW: Neue read-only Edge-Mode `known-topup-storage-replay` liest die tatsächlichen historischen Storage-Slots eines bereits im manuellen Browser verifizierten Top-ups über gesonderten `NODEREAL_BSC_RPC_URL`-Secret. Die Slot-Berechnung ist EVM-Keccak/ABI-kompatibel und der Verdict nutzt die identische geteilte Browser-Regel. Maximal 8 Offsets und 32 Archive-Reads, kein unbekannter Root-Scan, keine Position-/Claim-/Cursor-/Cron-Schreibvorgänge. Optionaler Secret erforderlich, sonst 503 statt falschem Proof.

## 9.52 · 22.11.2026 11:14:48 CET · Build 20261122-111448
- TLN/VOW: Browser-`archiveStorageScan`-Reihenfolge A1 (Roots 0–16), bei Bedarf A2 (17–64), B (Offsets 0–8), C (Offsets 9–16) als begrenzte serverseitige Archiv-RPC-Vorschau `known-stake-root-discovery` übernommen. Bekannter historischer Stake aus Snapshot; Mapping-Root/Timestamp-Offset werden aus echten Before-/After-Werten bestimmt. Maximal 512 Reads, keine Speicherung oder automatische Freigabe. Neues Mock-RPC-Testmuster findet Root 3/Offset 2 mit 52 historischen Reads. Keine SQL-/Cron-/Reward-Änderung.

## 9.53 · 22.11.2026 11:23:31 CET · Build 20261122-112331
- TLN/VOW: Neuer strikt read-only Modus `staged-new-stake-root-preview` verbindet neue, unabhängig verifizierte ERC20-Stake-Receipts aus dem bestehenden Stage mit der manuellen A1/A2/B/C-Archive-Root-Erkennung. Die Transaktion darf nicht bereits als Stake/Top-up/Unstake in den Discovery-Lots enthalten sein; sie muss einen erfolgreichen Receipt, registrierten Stake-Intent, Wallet-Sender und positiven Principal-Abfluss zum Staking-Contract haben. Blockzeit wird separat vom Archive-RPC gelesen. Kein neuer Lot/Reward/Claim, keine Canonical-/Cron-Änderung. Neue Regressionstests.

## 9.54 · 22.11.2026 11:30:21 CET · Build 20261122-113021

- Die bestehende Browser-Step-2-Rekonstruktion der Staking-Lots als reine gemeinsame Funktion `manualBuildDiagnosticLots` für Browser und Edge verfügbar gemacht: chronologische FIFO-Unstakes, parallele unabhängige Stakes, explizit positionsidentifizierte Aufstockungen und deduplizierte gespiegelte Unstake-Transfers.
- Browser verwendet die gemeinsame Funktion für die initialen Lots; bestehender Fallback bleibt vorhanden.
- Edge `cached-lot-reconstruction-preview` vergleicht die rekonstruierten initialen Stake-Tx-Identitäten anonymisiert mit gespeicherten Discovery-Lots (Ordinal je Wallet). Kein separater erfundener Reward-Algorithmus.
- Rein lesend: keine neuen Lots, keine verifizierten Reward-/Referral-Claims, keine Cursor-/Cache-Schreibzugriffe, kein zusätzlicher Cron. Nachträglich bewiesene Storage-Top-ups und Contract-Reconciliations sind **nicht** Teil dieses initialen Replays.

## 9.55 · 22.11.2026 11:41:04 CET · Build 20261122-114104

- Manuelle Browser-Step-2-Funktion `mergeProvenTopUpPosition` in den gemeinsamen Browser-/Edge-Core extrahiert (`manualMergeProvenTopUpPosition`). Der Browser verwendet sie nur nach dem bisherigen unabhängigen On-chain-Preflight; kein neuer Top-up-Erkennungsweg.
- Edge `cached-lot-reconstruction-preview` spielt nun bereits **im manuellen Discovery-Snapshot gespeicherte** nachgewiesene Storage-Top-ups zur Positionsnormalisierung nach (`manualReplayRecordedTopUps`). Vorher/nachher Positionenzahl, Merge-/Proof-Lücken und Stake-Tx-Abgleich separat ausgewiesen.
- Keine neue Verifikation der gespeicherten Storage-Nachweise; der historische `known-topup-storage-replay` bleibt der unabhängige Archiv-RPC-Test. Nicht zugeordnete Roh-Unstakes sind ohne finale Contract-Receipt-Zuordnung keine sichere Fehlermeldung.
- Nur read-only Edge-Preview, keine automatischen kanonischen Reward-/Referral-Buchungen und kein Reward-Commit-Cron. Browser-Regressions- und TLN/VOW-Tests bestanden.

## 9.56 · 22.11.2026 11:48:40 CET · Build 20261122-114840

- Die bestehende Browser-Step-2-Unstake-Zuordnung (`reconcileLotsWithContractCalls`) als reine gemeinsame Funktion `manualReconcileUnstakeContractCalls` in Browser und Edge zusammengeführt. Priorität wie bisher: erfolgreiche Contract-Tx mit echtem LP-Return in Receipt und passender Contract-/Zeit-/Principal-Beziehung; danach eindeutiger erfolgreicher Unstake-Selector auf dem exakt passenden Contract-Pfad. Parallele ununterscheidbare Lots werden nicht geschlossen.
- Edge-Modus `cached-lot-reconstruction-preview` führt die gemeinsame Zuordnung auf gespeicherten Discovery-ContractCalls nach bereits nachgewiesener Top-up-Normalisierung aus. Ausgewiesen werden Anzahl gespeicherter ContractCalls, LP-Receipt-Closures, eindeutiger Unstake-Call-Closures und nicht eindeutige Unstake-Calls.
- Die diagnostischen ursprünglichen LP-Unstake-Rohereignisse bleiben separat sichtbar. Vorhandene On-chain-Evidenz wird im Cache-Replay nicht neu unabhängig geprüft; keine eigenständige neue Discovery, neue Lots, Reward-/Referral-Claims, Cursor- oder Cache-Schreibzugriffe, kein Reward-Commit-Cron.
- Tests: neuer Mehrfachpositionen-/LP-Return-/Pfad-Regressionstest und komplette TLN/VOW-Testserie bestanden.

## 9.57 · 22.11.2026 11:57:01 CET · Build 20261122-115701

- Neuer begrenzter Edge-Modus `daily-direct-claim-cycle` verwendet ausschliesslich die bereits vorhandene gemeinsame strenge `verifiedDirectStakingClaim`-Regel und die idempotente Tabelle `tln_vow_reward_direct_claims`. Bereits in manuellen Snapshots belegte Claims werden wie zuvor ausgeschlossen.
- Standard ist **read-only** (`commit` nicht `true`); kanonisches Speichern erst mit explizitem `commit:true`. Strenger Fail-Closed-Guard bei mehr als 200 gespeicherten Receipt-Zeilen, kein stilles Überspringen weiterer Seiten. Der vorhandene `direct-claim-finalize` bleibt erhalten.
- SQL-Migration legt `tln-vow-direct-claims-daily` für 03:10 UTC als **inaktiven** Job an. Erst autorisierten Read-only-Live-Test und Umfang prüfen, dann getrennt über Aktivierung entscheiden. Keine Secrets in Migration/Kommando; Vault-Auflösung bei Ausführung.
- Erfasst nur direkte, belegte Staking-Claims mit eindeutigem Positionsbezug; **keine** indirekten Staking-Rewards, Mints, Bonus- oder Referral-Rewards, kein belegter historischer Vollständigkeits-Scan. Keine Änderung bestehender Evidence-Crons.
- Alle TLN/VOW-Tests bestanden.

## 9.58 · 22.11.2026 12:05:29 CET · Build 20261122-120529

- Edge read-only `historical-manual-reward-parity` führt für alle vorhandenen TLN/VOW-Discovery-Snapshots die **bestehenden** gemeinsamen manuellen Step-4-Prüfregeln `verifiedStakeTxRewardClaims` und `verifiedTopUpMintCandidates` auf historisch bereits belegten Reward-Zeilen aus.
- Prüft die neu berechneten eindeutigen Kandidaten gegen im selben Snapshot manuell gespeicherte Lot-Reward-Claims; gibt anonyme Summen und pro Snapshot nur Ordnungsnummer/Zählwerte zurück. Erkennt damit Abweichungen ohne neue Transaktionen abzuwarten.
- Kein RPC, keine neue Claim-Klassifikation, keine Cache-, Cursor- oder Claim-Writes. Die gespeicherten Blockchain-Proofs werden nicht unabhängig neu verifiziert. Kein Vollständigkeitsbeweis für indirekte/Bonus-/Referral-Rewards oder andere verschlüsselte Wallets.
- Keine Cron-Änderung; `tln-vow-direct-claims-daily` bleibt inaktiv. Alle TLN/VOW-Tests einschliesslich neuer historischer Proof-/Ambiguitäts-Fälle bestanden.

## 9.59 · 22.11.2026 13:00:16 CET · Build 20261122-130016

- Die vorhandene Browser-Step-4-Klassifikation der expliziten `claimBonus()`-/`claimBonus(address)`-Methoden ist als identische reine Funktion `manualBonusEvidenceForClaim` im gemeinsamen Browser-/Edge-Core verfügbar. Der Browser nutzt diese Funktion für bestehende Bonus-Reward-Ansichten.
- Der aktive Edge-Receipt-Evidence-Pfad trennt bereits anderweitig receipt-geprüfte explizite `bonus`-Claims und `referral`-Claims/Referral-State-Änderungen in eigene **Kandidatenfelder**, inklusive Zähler `bonusClaimCandidates` und `referralClaimCandidates` in den 5-Minuten-Jobantworten.
- Die Klassifikation basiert weiterhin auf der bekannten gemeinsamen `classifyExplicitClaimReceipt`-/`classifyStateDeltaReceipt`-Prüfung. Keine Auszahlung und keine finale Bonus-/Referral-Claim-Buchung; Kandidaten sind ohne weitere vollständige Positions-/Referenzprüfung nicht kanonisch.
- Keine SQL-/Cron-Änderung, kein neuer Scanner, keine historischen Daten neu bewertet. Direct-Claim-Tagescron bleibt inaktiv. Alle TLN/VOW-Regressionstests bestanden.



## 9.71 · 22.11.2026 22:21:06 CET · Build 20261122-222106
- Eigener owner-isolierter, idempotenter Bonus-Claim-Ledger und `daily-bonus-claim-cycle`: wiederverwendete **exakte manuelle Step-4-claimBonus-Regel** plus bestätigte Receipts, Nettozufluss, Log-Identität, konfigurierte Staking-Contracts, historischer Blockzeitpunkt, Snapshot-Duplikatschutz. Standardmässig nur Vorschau, `commit:true` bewusst opt-in; kein Cron. Andere Bonus-/indirekte Rewards noch nicht vollständig automatisiert. `9.71-tln-vow-bonus-claim-finalizer.md`.

## 9.72 · 22.11.2026 22:27:20 CET · Build 20261122-222720
- Automatisch verifizierte Bonus-Claims aus dem owner-isolierten 9.71-Ledger werden jetzt im TLN/VOW-Projekt unter Bonus-Rewards sowie in den Dashboard-Bonuszeiträumen angezeigt. Gleiche Tx/Token-Paare aus manuellen Discovery-Snapshots werden nur einmal gezählt; unbekannte Token-Dezimalstellen werden nicht geraten, die Anzeige wartet auf verifizierte Metadaten. Fehlerhafte/unvollständige Ledger-Ladevorgänge werden nicht als vollständig dargestellt. UI-only, kein SQL-/Edge-/Cron-Update. `9.72-tln-vow-bonus-ledger-ui.md`.

## 9.73 · 22.11.2026 22:33:39 CET · Build 20261122-223339
- Die 5-Minuten-Receipt-Prüfung zieht für verifizierte Wallet→Staking-Contract-Claims mit indirekten Token-Eingängen die tatsächlichen internen Aufrufadressen über `debug_traceTransaction` (Fallback `trace_transaction`) nach, exakt wie Browser-Step-4. Nur mit positivem Trace wird die **bereits gemeinsam genutzte** `classifyRewardTransferFlow`-Regel auf die vollständigen Receipt-Transfers angewendet; bestätigt indirekte Kandidaten als Belege, noch nicht als kanonische Rewards. Trace-/Providerfehler bleiben neutral. Keine SQL-, UI- oder Cron-Änderung. `9.73-tln-vow-indirect-call-traces.md`.

## 9.74 · 22.11.2026 22:41:01 CET · Build 20261122-224101
- Fehlerbehebung für wiederholtes HTTP 409 `Noncontiguous staged range`: Der vor dem ERC20-Cache-Refresh ursprünglich persistierte Startblock bleibt als Anker gültig, auch wenn der rohe ERC20-Cache inzwischen einen neueren Overlap-Start errechnet. **Alle** gespeicherten Intervalle müssen weiterhin ohne Lücke/Überlappung und innerhalb des Chain-Heads aufeinander folgen; ein neuer Scan ohne vorhandene Abschnitte beginnt weiterhin exakt am aktuellen Cache-Anker. Keine Stage-/Cache-Bereinigung, keine SQL-/Cron-Änderung. `9.74-tln-vow-immutable-stage-anchor.md`.

## 9.75 · 22.11.2026 22:53:49 CET · Build 20261122-225349
- Bereitet die tägliche TLN/VOW-Claim-Abfolge aus den **bestehenden Finalizern** vor: direkte Staking-Claims (bereits 9.57 um 03:10 UTC), Bonus-Claims (03:15 UTC) und Referral-Claims (03:20 UTC). Neue Cron-Einträge sind explizit `active=false`, alle Secrets werden erst zur Ausführung aus Vault geladen. Bestehende verifizierte, idempotente Ledger-Routinen werden nicht ersetzt. Das ist noch **kein** vollständiger oder atomarer End-to-End-Rewardjob: indirekte Claims, verschlüsselte Wallet-Abdeckung und unabhängige Historienvollständigkeit sind weiterhin offen. Kein Worker wird durch die Migration aktiviert. `9.75-tln-vow-daily-jobs-disabled.md`.

## 9.76 · 22.11.2026 23:03 CET

- TLN/VOW: `indirect-claim-finalize` für einen eindeutig zugeordneten, trace-gestützten indirekten Staking-Claim. Gemeinsame manuelle Step-4-Prüfung, vollständige Receipt-Pagination, erneute Trace-Prüfung vor optionaler Buchung; `commit` standardmässig `false`.
- Neues isoliertes Ledger `tln_vow_reward_indirect_claims` mit nutzergebundener Leseberechtigung, idempotenten Claims. TLN/VOW-Reward-Summary lädt die Einträge nur lesend und vermeidet Doppelzählung mit Snapshot-Claims.
- Kein automatischer Commit, keine Snapshot-/Cursor-Änderung, kein Cron aktiviert. Kein Beleg für vollständige historische Reward-/Referral-Abdeckung.


R3: Die isolierte Migration des R2-Builds brach mit SQLSTATE 42601 ab; die IF-Bedingung verwendet jetzt explizite Selector-/Claim-Typ-/Token-Kombinationen statt eines ungekapselten CASE-Ausdrucks. Die vollständige isolierte PostgreSQL-Abnahme bleibt erforderlich.
