# DEV 10.119 → 10.120 · 20261229-105048

10.120: DAO1 (alt) zeigt in DID-Details einen getrennten historischen Bereich für MineBot-Mints auf früheren DID-Wallets. Der aktuelle Bestand, die Zuordnung zu heutigen DIDs, die Lifecycle-Speicherung, Summen und Referral Rewards bleiben unverändert. Öffentliche Apertum-Transferketten für DID und NFT, exakte DID im Model-Mint-Event, Besitzer zum Mint-Block und erfolgreiches Receipt werden verifiziert. Modell beim Mint, Erwerbs-Wallet, Datum, Erwerbs-TX und letzter belegter NFT-Besitzer mit Transfer-TX werden angezeigt. Nur bei eindeutigem Einzelmint und wUSDT-Abfluss der Käufer-Wallet wird der TX-Abfluss separat angezeigt, keine Ableitung aus Provisionen. Kein Eigentumswechsel oder Verkauf wird erfunden. Grenzen: alte MineBot-Collection, frühere Wallets, strikt zwischen DID-Transferblöcken, max. fünf Besitzintervalle, 20 Kandidaten und je 100 Einträge, keine vollständige historische Trading-/Upgrade-/Membership-Prüfung. Bei fehlender oder widersprüchlicher Quelle Warnung und Wiederholung; keine persistente Speicherung. Zwei authentifizierte lesende wallet-private-Actions, keine DB-/Cron-/Berechtigungsänderung.

DEV und PROD 10.119 installiert; PROD-Baseline 10.119 publiziert, 4/18 Cron aktiv, Register 160. Referral-Herkunft im PROD-Browser bestätigt. Referenz DID #32934: drei belegte frühere MineBot-Mints #54618 Lunar, #54621 Galactic, #61610 Nova. DID wurde am 19.07.2026 separat auf eine neue Wallet übertragen; #54618 blieb auf Erwerbs-Wallet, #54621 und #61610 wechselten zur dritten Wallet. Aktueller leerer DID-Bestand ist fachlich richtig. Historische Darstellung in 10.120 technisch vorbereitet; echte Provider-/Browser-Abnahme ausstehend. Tests verwenden Transfer-/Modelldaten aus Diagnose und synthetische Receipt-/Zahlungsvarianten. Generischer SQL-Delta-Pfad, vollständige historische Bot-Discovery und serverseitige Partnerkaufprüfung weiter offen.

Nächster Schritt: Standard-DEV-Installer, Port 3000 frei, DEV bereit. Browser-Abnahme und gezielte Referenzprüfung vor PROD; PROD R7.1 mit neuer Baseline und manueller GitHub-/Browser-Abnahme.

Historische Stände folgen.

# DEV 10.118 → 10.119 · 20261228-213357

Standard-DEV-Installer; DEV-Infrastruktur bereit, Webserver Port 3000 frei, SHA256 und Pakettests prüfen. 10.119: DAO1 Referral Rewards: Empfänger-DID und auslösende Partner-DID/Alias, Käufer-Wallet, Betrag je Gutschrift und Kauf-TX getrennt. Historische wUSDT-Gutschriften des belegten DAO1-Reward-Contracts über vier Kauf-Contract-Versionen; chronologische, exakte Ganzzahl-Abstimmung vollständiger Auszahlungen. Bei Sammelauszahlungen mehrere Kaufbelege, keine zusätzlichen Erträge. Unbekannte Contracts, unvollständiger Ledger, Teilzahlungen, nicht unterstützte Assets (z.B. wSOL), fehlende oder widersprüchliche Receipts bleiben offen; keine Zuordnung geraten. Keine Änderung der vorhandenen Reward-Buchungen, historischen Bewertungen, SQL, Cron, Berechtigungen oder Kauf-/NFT-Evidenz. Automatisch beim Öffnen/Walletwechsel, begrenzt auf 24 Auszahlungen/40 Edge-Aufrufe je Durchlauf, Wiederholung über Herkunft prüfen / weitere laden. Erfolgreiche öffentliche Belege nur in der laufenden Sitzung, benutzerbezogen; keine persistente Herkunftsspeicherung in 10.119. Routescan-Timeout/Limit bleibt möglich. Zwei Read-only-Actions in wallet-private mit bestehender JWT-Identitätsprüfung.

Referenzdiagnose: 11/11 Gutschrift-Receipts, neun Auszahlungen, sechs DIDs mit Mint-Wallet und Upline #21043 identisch, 10’197.25 wUSDT exakt (Membership 10’195, Affiliate-Abo 2.25). Lokale Replay-Prüfung: 20 Ledger-Events, erster vollständiger Kauf-Receipt; weitere Kauf-Receipt-Ausschnitte belegen beide Eventformate, vollständige UI-/Edge-Abnahme in DEV offen. Keine Installationsfreigabe für PROD. DEV 10.118 installiert und Browser geprüft; PROD 10.118 Edge-/Dateiinstallation und Browser bestätigt, abschliessendes --finish-Protokoll hier nicht belegt. PROD R7.1 erfolgreiches Delta-Deployment inkl. 55 Dateien/13 wallet-private-Importen; generischer SQL-Pfad weiterhin offen.

PROD erst nach DEV-Abnahme und ausdrücklicher Freigabe via generischem PROD-Installer R7.1, Ausgangsversion 10.118 erst nach bestätigtem Abschluss von 10.118. GitHub manuell pushen, Browserprüfung, --finish mit Journal.

Historische Anleitungen folgen.

# DEV 10.117 → 10.118 · 20261228-184915

DEV-Infrastruktur muss laufen, Webserver Port 3000 frei. Prüfe ZIP-SHA256, Node-Regressionen in temporärem Staging und nutze Standard-DEV-Installer mit Backup, Offline-Edge-/API-Tests und Nachbackup. 10.118: Alte MineBot-Modelle werden anhand desselben exakten Mint-Event-Belegs ermittelt: 1 Lunar, 2 Solar, 3 Nebula, 4 Nova, 5 Galactic. 10.117 in DEV und PROD abgenommen: DID 52802 zeigt alle zehn Solar. 10.118 ergänzt Lunar (Live-Mint #37174, Code 1, Name im Lifecycle-Cache, identische Erwerbs-TX 0xc3b16e16dd74c3a3961e657c17c06287bd87b305c9eee6f46720cabd0c9c4c56) und Nebula (Live-Mints #88285, #88298, #88299, #88300, Code 3; bekannte Nebula-Referenzen #88285/#88300). Browser-Abnahme 10.118 ausstehend: DID 52219 muss alle vier Nebula zeigen; DID 52802 bleibt korrekt. Vollständigkeit aller Partner-/künftigen Modelle ist nicht bewiesen. Routescan-Timeouts bleiben ein offener Punkt; alternativer Receipt-Pfad bisher nur Diagnose, nicht Teil des Releases. Keine Änderung an bestehenden Namen/Upgrades, Kaufpreis, Erwerb, Owner, Rewards, Alt/Neu-Bäumen, Cache-Identität, Scope oder Berechtigungen. Unbekannte Codes bleiben offen. Keine SQL-Migration, kein Cron. Edge: nur dao-minebot-name-10117.mjs geändert; index.ts, tln-claim-read-1085.mjs und tln-options-read-10110.mjs unverändert. Browser js/app.js akzeptiert dieselbe Zuordnung. Tests verwenden synthetische Modellvarianten; Live-Referenzen stammen aus den Diagnoseausgaben.

PROD erst nach DEV-Abnahme und ausdrücklicher Freigabe via scripts/prod-installer/generic-r7-1/scripts/_wt-prod-update.py --from-version 10.117. GitHub manuell pushen, fachliche Browserprüfung, --finish --journal mit ausgegebenem Journal. Keine SQL-, Cron-Konfigurations- oder JWT-Änderung.

Historische Anleitungen folgen.

# DEV 10.116 → 10.117 · 20261228-164316

DEV-Webserver vor der Installation beenden. Paket-Hash prüfen, Node-Tests in temporärem Staging, Standard-DEV-Installer mit Backup, Offline-Edge-Test, API-Regression und Nachbackup verwenden. Edge geändert: wallet-private/index.ts und neues dao-minebot-name-10117.mjs; tln-claim-read-1085.mjs und tln-options-read-10110.mjs bleiben byteidentisch; JWT-Konfiguration unverändert (verify_jwt false; Handler auth:user). Keine neue SQL-Migration, kein Cron. DEV bleibt isoliert; Offline-Browser kann keine echte Providerantwort erwarten. Für echte Providerprüfung gezielt den freigegebenen Providerpfad verwenden oder nach gesonderter PROD-Freigabe/Deployment browserseitig DID #52802 abnehmen. Nicht alle denkbaren Modelle sind belegt. Keine PROD-Änderung durch DEV-Installation.

Historische Anleitungen folgen; nur die aktuelle Version installieren.

# DEV 10.115 → 10.116 · 20261227-231709

DEV-Webserver beenden. SHA256-Prüfung, isolierte SQL-Abnahme (12 Rollback-Tests) vor Standard-DEV-Installer. Anschliessend maximal sieben fällige Original-Belege einmalig erneut prüfen. Keine neuen Cron-Jobs, kein PROD-Deployment. 10.116: Alle sieben noch ungeklärten Original-Loan-Receipts haben genau 0.001 BNB nativen Transaktionswert und dieselben vier Token-/Contract-Logs. IDs 5722, 4919, 5002, 5239, 4813, 4741, 4373; 3’570 TLN+, 2’927.4 vUSD ausgezahlt, 642.6 vUSD einbehalten. Eingabeparameter-Adresse null oder TLN+-Contract, Event-Adresse null: beide separat nachweisen; nur diese beiden beobachteten Kombinationen bei exakt 0.001 BNB akzeptieren. Die 0.001 BNB separat anzeigen, nicht als Gas, Zins, Gebühr oder Rückzahlung behaupten. Technische Belege in Wei, Scope, Chronologie und Transfer-/Collateral-Beträge unverändert streng. Vorbeleg 10115 einmalig neu prüfen und separat auditieren; bereits verifizierte Original Loans bleiben unverändert.

# DEV 10.114 → 10.115 · 20261227-225101

DEV-Webserver beenden. ZIP und Diagnose-Launcher exakt per SHA256 prüfen, Projekt-Downloadordner verwenden. Vor Live-DEV-Installation zuerst isolierte SQL-Abnahme mit dem mitgelieferten Launcher durchführen (neuer Original-Test plus 10 bestehende Rollback-Tests; Node, DEV Cron AUS, kein PROD). Nach Erfolg Standard-DEV-Installer nutzen. Danach begrenzten manuell ausgelösten bestehenden Options-Replay durchführen, Original #1489 und weitere Original Loans/Extended prüfen. Keine Cron-Aktivierung, kein PROD-Deployment.

Original Loans: der historische FUND-Vertrag mit Selector 0x66dfbfb4 wird als eigener Eröffnungsweg behandelt. Referenz #1489: 1’185 TLN+ verbrannt, 10’533.333333333333333333 VOW hinterlegt, 971.7 vUSD aus dem Vertrag erhalten (kein Mint), 213.3 vUSD einbehalten (18 %). Exakte Rohwerte; keine behauptete Rückzahlung, kein Claim-Ertrag. Wallet + Contract + ID bildet den Schlüssel; Extended löst einen Vorgänger nur bei eindeutigem Receipt-Link und identischer Sicherheit ab. Unvollständige oder abweichende Logs bleiben ungeklärt. Bestehende canonical not_option-Belege dieser Route einmalig im vorhandenen Replay neu prüfen; Vorbeleg auditieren, Claim-Belege erhalten. Keine neue Tabelle, kein Cron, keine automatische Providerverarbeitung.

# DEV 10.113 → 10.114 · 20261226-164000

Frontend, Tests und Dokumentation. Keine Migration, keine Edge Function, kein Cron. Zuerst wt-dev-check-10114.py mit exakt geprüftem ZIP und SHA-256 (reines Staging), dann kontrollierter DEV-Webserver-Stopp und --install, separat --postcheck. Safari: DID #52802 und Bot-Übersicht mit bezahlten und unbezahlten Mints; Namensauflösung, unveränderte Preise, Wiederöffnung, Konsole und Cache prüfen. Bei HTTP 403 keine unkontrollierten Wiederholungen. Live-Metadatenabnahme offen; keine PROD-Freigabe.

# DEV 10.112 → 10.113 · 20261226-125400

Nur Anzeige/CSS, Hilfe, Dokumentation und lokaler Layout-Regressionstest. Keine Migration, keine Edge Function, keine Abhängigkeit oder Cron-Änderung. DEV-Webserver beenden, Paket mit SHA-256 prüfen, Staging vor Installation. Dieser Build ersetzt den bisherigen 10.113-Build, Ausgangsversion bleibt 10.112. Nach Standardinstallation Safari neu laden, Loans und Rebounds mit horizontalem Scrollen bis zu den Rohspalten und vertikalem Scrollen innerhalb der Tabelle prüfen: Kopfzeile bleibt sichtbar und die Spalten bleiben ausgerichtet. Sollwerte bei unverändertem DEV-Datenstand: 52 Loans, 20 Rebounds, 23 Extended, eine Ablösung, null Rückzahlungsbelege; #1433 → #28586 unverändert. Keine erneute Providerverarbeitung nötig.

# DEV 10.111 → 10.112 · 20261226-115000

Frontend, eine Migration, zwei Edge Functions (tln-vow-reward-refresh und wallet-private), Hilfe und Tests. DEV-Webserver beenden. Vorprüfung mit wt-dev-sql-diagnose-10112.py und SHA-256 des exakten ZIP, inklusive isolierter physischer Kopie und Rollback-Tests. Erst nach Abnahme --install. Danach begrenzte erneute Prüfung der Extended-Vorgänger durch den bestehenden Options-Receipt-Worker. Browser-Abnahme mit Einzelwallet und Aggregat: 52 Loans, 20 Rebounds, 23 Extended-Vorgänger nach erfolgreichem Replay, kein RPC beim Öffnen. Keine neue Tabelle, kein Cron, keine PROD-Freigabe. Bestehende Sicherungs- und Downloadregeln gelten.

# DEV 10.110 → 10.111 · 20261224-231100

Frontend, eine Migration, zwei Edge Functions (tln-vow-reward-refresh und wallet-private), Hilfe und Tests. Vorprüfung mit wt-dev-sql-diagnose-10111.py und SHA-256 des ZIP bei beendetem DEV-Webserver; isolierte physische Kopie und Rollback-Tests. Erst nach Abnahme --install. Danach begrenzter Options-Receipt-Replay im vorhandenen Worker, Browser-Abgleich; keine neue Tabelle, kein Cron, keine PROD-Freigabe. Download-Regel und Sicherungen unverändert.

# DEV 10.109 → 10.110 · 20261224-140000

Frontend, eine Migration, zwei Edge Functions (tln-vow-reward-refresh und wallet-private), Hilfe und Test. Keine neuen Abhängigkeiten, Tabellen oder Cron-Jobs. DEV-Cron bleibt aus. Vorprüfung per wt-dev-sql-diagnose-10110.py mit exakt geprüftem ZIP und SHA-256; DEV-Webserver zuvor kontrolliert beenden. Reale DEV-Daten werden ausschliesslich in einer isolierten physischen DB-Kopie für Migration und Rollback-Tests verwendet. Standardinstallation danach per --install; nachgelagert kontrollierter Options-Receipt-Replay im bestehenden Provider-Worker, keine Aktivierung von Cron, keine PROD-Freigabe. Browser: einzelne Wallet und Aggregat, Loans und Rebounds, Belegstand neu laden, Filterwechsel, keine externen RPCs durch diese Ansicht. Die vorhandene History-Queue wird weiterverwendet. Unbekannte Lifecycle-/Typ-Evidenz und fehlende RAW-Abdeckung sind keine Nullbestände.

# DEV 10.108 → 10.109 · 20261223-223400

Frontend, Hilfe und Tests. Keine Migration, kein Edge-Deployment, keine neuen Abhängigkeiten. DEV-Cron bleibt aus. Vorprüfung über wt-dev-check-10109.py mit ZIP und SHA-256; vorhandener DEV-Receipt-Stand wird ausschliesslich lesend geprüft. Danach DEV-Webserver beenden, Standardinstallation über denselben Helfer mit --install und separat --postcheck. Bestehende Sicherungs-, Rollback- und Bereinigungsregeln gelten.

Alle alten DEV-Browser-Tabs schliessen und neu laden. Loans und Rebounds zuerst je eigener Wallet und dann aggregiert prüfen. Die 43 belegten Options-IDs aus 33 GOLD-Verarbeitungs-Txs dürfen je Wallet/Position nur einmal erscheinen; weitere ältere Optionen können vorhanden sein. Der bestehende Loader benötigt für Typ und Lifecycle aktuelle Receipts. Kein Admin-Vollscan für diese Abnahme. Darlehen & Collateral und Claims unverändert prüfen. Keine PROD-Freigabe.

# DEV 10.107 → 10.108 · 20261223-164900

Frontend, Hilfe und Tests. Keine Migration, kein Edge-Deployment, keine neuen Abhängigkeiten. DEV-Cron bleibt aus. DEV-Vorprüfung über wt-dev-check-10108.py mit ZIP und SHA-256, bestehendem Prüfhelfer wt-dev-referrals-10106.py und Node 24. Danach DEV-Webserver beenden, Standardinstallation über denselben Helfer mit --install und separat --postcheck. Bestehende Sicherungs-, Rollback- und Bereinigungsregeln gelten.

Browser mit neuem Build laden. Referral Rewards und Staking/Rewards vor Claims ohne Erst-Discovery öffnen, Projektfilter einzeln und alle prüfen. Bestätigte Beträge mit Claims vergleichen, keine erfundenen Positionen. Keine PROD-Freigabe.

# DEV 10.106 → 10.107 · 20261223-163600

Bestehende DEV-Werkzeuge, keine neuen Abhängigkeiten. DEV-Webserver stoppen. DEV-Datenbank laufen lassen.

1. wt-dev-check-10107.py mit wt-update-10.107-20261223-163600.zip und SHA256 für Staging, Offline-Tests und lesende Stichprobe der 22 gespeicherten Referrals ausführen. Keine Migration und kein Providerlauf.
2. Nach erfolgreicher Prüfung denselben Helfer mit --install vor dem Dateinamen aufrufen. Standardinstaller mit den bestehenden Backup-, Test-, Rollback- und Bereinigungsregeln verwenden.
3. Geänderte Dateien der Edge Function tln-vow-reward-refresh sind index.ts und legacy-referral-10105.mjs. Gemeinsame Browserquelle js/tln-reward-verification-core.js, generierter Edge-Code und projects/tln-vow/tln-vow-discovery.js gemeinsam aktivieren.
4. Vor Browserabnahme die 22 Belege auf DEV 10.107 lesend nachprüfen. Keine erneute Verbuchung. DEV-Cron bleibt aus, PROD unverändert. Frühere Anleitungen sind historisch.

# DEV 10.105 → 10.106 · 20261223-161200

Keine neuen Abhängigkeiten. DEV-Webserver stoppen, DEV-Dienste laufen lassen. Nur wt-update-10.106-20261223-161200.zip verwenden.

1. wt-dev-sql-diagnose-10106.py mit ZIP-Namen und SHA256 ausführen. Sieben Rollback-Tests in der DEV-Kopie. Der neue Stichprobentest erwartet vier direkte und drei Wrapper-Belege im bekannten DEV-Stand vor dem Nachlauf.
2. Erst nach Abnahme denselben Helfer mit --install vor dem ZIP-Namen verwenden. Bestehende Backup-, Rollback-, Test- und Bereinigungsregeln bleiben gültig.
3. Migration 20261223161200_tln_referral_10106.sql. Edge Function tln-vow-reward-refresh ersetzt nur legacy-referral-10105.mjs. Keine Cron-Änderung.
4. Nach Installation geschützten DEV-Nachlauf historical-referral-10105 und Browser prüfen. Erwartet werden sieben zusätzliche Claims, zwei auf Level 1 und fünf auf Level 2. Bestehende 15 bleiben erhalten. Frühere Installationsabschnitte sind historisch.

# Installation 10.105 ab DEV 10.104

Paketrevision R2 · Nur Build 20261223-154845 verwenden. Die DEV-SQL-Prüfung blockierte R1 vor der Migration. Die Kandidatenauswahl verwendet jetzt eine lesende SQL-Funktion mit Aufruferrechten und Ausführungsrecht für service_role. Installer und Prüfregeln bleiben unverändert.

Build 20261223-154845. Keine neuen Werkzeuge. Webserver mit Ctrl+C stoppen. DEV-Dienste laufen lassen. Nur die passende geprüfte ZIP wt-update-10.105-20261223-154845.zip verwenden.

1. Isolierte Prüfung über .venv/bin/python download/wt-dev-sql-diagnose-10105.py DATEINAME.zip SHA256 mit sechs Rollback-Tests. Die Prüfung verändert keine Live-Claims.
2. Erst nach Erfolg denselben Helfer mit --install vor dem Dateinamen starten. Der Standardinstaller führt Backup, Register, Migration, Installation und Regression aus. Die ZIP bleibt bei Fehler erhalten. Bereinigung wie bisher erst nach geprüftem Nachbackup.
3. Migration 20261223150500_tln_referral_10105.sql. Bei tln-vow-reward-refresh werden index.ts und claim-ledger.mjs ersetzt und legacy-referral-10105.mjs ergänzt. Bei wallet-private wird tln-claim-read-1085.mjs ersetzt. Beide Edge Functions gemeinsam installieren.
4. Nach Installation mit ausgeschaltetem Cron den geschützten DEV-Aufruf historical-referral-10105 kontrolliert bis idle wiederholen und offene Fälle prüfen. Anschliessend DEV-Webserver separat starten. Alle Claim-Typen, gesamte Historie und alle Bewertungsarten auswählen. Frühere Darlehen bleiben getrennt.

Prüfwerte aus der separaten Live-Diagnose auf DEV 10.103 für die untersuchte Wallet. 15 bestätigte Pfade, davon 8 auf Level 1, 6 auf Level 2 und 1 auf Level 3. Zusammen 77’879.615543718056155 TLN. Am 07.10.2023 um 20:20:16 CH gingen 99.999 TLN und am 27.10.2023 um 21:31:56 CH weitere 3’450.8278422618 TLN ein. Beide Level 1. Rest nach Einlösung von 3’675 TLN im erfassten Verlauf ab null 0.8123660041752302 TLN. Die frühere Diagnose hat keine Claims geschrieben.

# Installation 10.104 – DEV zuerst

Ausgangsstand DEV 10.103. Paket wt-update-10.104-20261223-123520.zip und wt-dev-sql-diagnose-10104.py mit separat mitgeteilter SHA-256 prüfen. Gleiche Werkzeuge und Pfade wie 10.103, keine zusätzlichen Abhängigkeiten. Laufenden DEV-Webserver mit Ctrl+C beenden. DEV-Dienste laufen lassen.

1. Zuerst mit .venv/bin/python download/wt-dev-sql-diagnose-10104.py DATEINAME.zip SHA256 die isolierte Abnahme durchführen. Erwartet sind fünf Rollback-Tests. Die Live-Datenbank bleibt unverändert.
2. Nach bestandenem Test denselben Helfer mit --install vor dem Dateinamen verwenden. Der bestehende Installer übernimmt Backup, Register, Migration, Edge-Aktualisierung, API-Regression und Nachbackup. ZIP nur nach vollständigem Erfolg und nach bisheriger Wiederherstellbarkeitsregel entfernen. Bei Fehler oder Rollback behalten.
3. Migration 20261223122000_tln_loans_10104.sql. Edge tln-vow-reward-refresh ersetzt index.ts, claim-ledger.mjs und claim-price-adapter.mjs und ergänzt loan-return-10104.mjs. Edge wallet-private ersetzt tln-claim-read-1085.mjs. Beide Funktionen gemeinsam über den Installer aktualisieren.
4. DEV mit ausgeschaltetem Cron belassen. Nach Installation den geschützten Worker loan-return-10104 kontrolliert bis idle ausführen, fehlende Kurse und Belege prüfen. Erst danach Browser-Abnahme mit dem separat gestarteten DEV-Webserver. Das Öffnen des Tabs lädt keine externen Belege.

DEV 10.103 bestätigt. Sollwerte nach vollständiger Belegprüfung für die untersuchten Wallets am 26.08.2024: 14 Rückzahlungen, 34’155 vUSD Wallet-Abgang = 33’608.52 beim Contract + 546.48 Transferreduktion. 17’666.983101998537015894 VOW vollständig zurück. Für diese 14 Positionen am 31.12.2024 kein Restbestand. Bisherige Claim-Summen dieser Gruppe: 13’862.49 USD brutto, 7.38 USD Gas, 13’855.11 USD netto. Diese Beträge müssen entfallen. Die 53 unbesicherten vUSD-Einlösungen bleiben unverändert.

# Installation 10.103 – DEV zuerst

Build 20261223-115102; Basis DEV 10.102. Paket wt-update-10.103-20261223-115102.zip, SHA256 separat. Keine Migration, Edge Function oder Cron-Änderung; keine isolierte SQL-Abnahme erforderlich. Den laufenden DEV-Webserver zuerst mit Ctrl+C beenden. Installieren mit download/wt-dev-sql-diagnose-10102-r3.py --install DATEINAME.zip SHA256 (Prüfsumme des vorhandenen Hilfsskripts zuerst prüfen). Standardinstaller mit Backup, Staging und API-Regression. Danach DEV-Webserver separat starten und im Browser beide Tabellenüberschriften, Netzwerkgas/Servicebetrag und unveränderte Beträge prüfen.

10.103 (23.12.2026): Reine Anzeigeänderung: Gas- und Servicekosten in Summen und Detailspalte, darunter Netzwerkgas und Servicebetrag einzeln; historische BNB-Bewertung, Netto, Filter, Gebühren- und Collateral-Rollen unverändert. DEV 10.102 R3 installiert (4/4 isolierte SQL-Tests, 12/12 Offline-Edge-Tests, API-Regression und Nachbackup bestanden). Einlösungs-Reproof: 69 zusätzliche bestätigte Vorgänge (53 vUSD, 14 vUSD mit Collateral, 2 TLN+); zwei Nachprüfungen nicht eindeutig, keine fälligen Reproof-Kandidaten mehr im bisherigen Scope. Browser: 53 vUSD-Einlösungen vollständig bewertet, Brutto 4759.53 USD, Gas und Service 40.12 USD, Netto 4719.41 USD. Offen: Browser-Abnahme der 14 Collateral-Fälle und der neuen Beschriftung, unabhängige Historienabdeckung, verbleibende Receipt-/Kosten-Retrys, nicht eindeutig klassifizierte TLN-/TLNx-Eingänge, TLNGOLD-Verarbeitung und MR-Token-Nachweis. DEV-Cron AUS, kein PROD.

# Installation 10.102 – DEV zuerst

Build 20261223-111043; Basis DEV 10.101. Paket wt-update-10.102-20261223-111043.zip, SHA256 separat. Zuerst isolierte SQL-Abnahme mit wt-dev-sql-diagnose-10102-r3.py; erst nach Erfolg DEV installieren. Webserver vor Installation beenden; danach separat starten. Keine PROD-/Cron-Änderung.

10.102 (23.12.2026): DEV 10.101 installiert; die 11 unabhängigen Referenz-Receipts wurden geprüft. Neue enge Einlösungsnachweise: tln_vusd_redemption (53 Kandidaten; tatsächlicher vUSD-Wallet-Zugang nach Transferreduktion, keine zusätzliche Claim-Gebühr), tln_vusd_collateral_redemption (14 Kandidaten; VOW-Collateral-Einlage separat zum historischen Kurs, nicht als Gebühr oder Abzug vom Netto; tatsächlicher vUSD-Zugang), und direkter Wrapper tln_plus_redemption (4 Kandidaten; gleicher Claim-Typ wie bisher). Exakte Transfer-/Event-/Call- und Blockidentität erforderlich; keine generelle Klassifizierung nach Selector. Reproof einmalig für passende, bisher nicht nachgewiesene Receipts; alte Nachweise und Zahlungsrollen werden beim erfolgreichen Reproof auditiert, bei nicht eindeutigem Resultat bleiben sie erhalten. Keine pauschale 1,6%-Annahme für v$; keine USD-Parität unterstellt. TLN und TLNx bleiben bis Einlösung aufgeschoben; individuelle Reward-Herkunft/Los-Zuordnung nicht bewiesen. TLNGOLD: VOW-Claim-Gebühr laut User 20%, ausschließlich tatsächliche belegte VOW-Zahlung bewerten, keine Rückrechnung. Offen: isolierte SQL-Abnahme, DEV-Installation, kontrollierter Replay und historische Kurs-/Kostenbewertung; Referral-Mints, sonstige TLN-Eingänge, TLNGOLD-Verarbeitungsfälle, offene Retry-Einträge, historische Abdeckung und PROD-Freigabe. DEV-Cron AUS.

# Installation 10.101 – DEV zuerst

Build 20261222-231334; Basis DEV 10.100. Paket wt-update-10.101-20261222-231334.zip, SHA256 separat. Zuerst isolierte SQL-Abnahme mit wt-dev-sql-diagnose-10101.py gegen physische DEV-Kopie; Original-DEV unverändert. Danach Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Migration supabase/migrations/20261222231000_tln_claim_outgoing_tln_10101.sql; Edge Function tln-vow-reward-refresh (verify_jwt=false unverändert), Dateien index.ts, claim-history-replay.mjs, claim-valuation.mjs. DEV-Webserver kontrolliert stoppen. Nach Installation zunächst --run replay --steps 1 und lesende Prüfung docs/diagnostics/tln-claim-outgoing-tln-status-10101.sql; danach begrenzte Stapel mit Guard und Retry-Stopp. Kein PROD, Cron AUS.

10.101 (22.12.2026): DEV 10.100 erfolgreich installiert, Browser-Filter und separate Einlösungszeilen bestätigt. Diagnose der Wallet fa6d7ac6: 170 nachgewiesene TLN-Mints 171624.92535547 TLN, 66 nachgewiesene TLN-Einlösungen 97484.47563500 TLN; 22 weitere unklassifizierte TLN-Mints 99578.10716706 TLN, drei sonstige Eingänge; 71 unklassifizierte TLN-Ausgänge, davon 67 ohne Receipt und Retry-Eintrag aufgrund des bisherigen reinen TLNx-Ausgangsfilters. 10.101 erweitert SQL-Lease und Worker-Scope auf TLN-Ausgänge (bestehende TLNx-Ausgänge und Reward-Eingänge unverändert), prüft sie aus den vorhandenen RAW-Caches über NodeReal mit kanonischem Transaktions-/Receipt-/Blockbeleg und speichert auch reine TLN-Ausgänge als beobachtete, nicht klassifizierte Zahlungsflüsse. Kein neuer Claim-Typ; keine automatische Einlösung, Gebühren-, Collateral- oder Reward-Zuordnung, keine Änderung bestätigter Nachweise, kein RAW-Neustart, keine neue historische Abdeckung, keine Cron-/PROD-Änderung. Offen: isolierte SQL-Abnahme und DEV-Installation 10.101, kontrollierte Nachprüfung der 67 Ausgänge, fachliche Prüfung der 22 Mints und vier unbestätigten TLN+-Umwandlungen, TLNx-Mint (2612.5 TLNx) und individuelle Reward-Herkunft/Einlösungszuordnung; keine FIFO-Annahme. Ein bisheriger Receipt-Retry mit drei Fehlversuchen ist frühestens 23:38:53 CH erneut fällig. Historische Preisroute-Ausnahmen, unabhängige Historienabdeckung, vUSD-Tagescheck und PROD-Freigabe weiterhin offen.

# Installation 10.100 – DEV zuerst

Build 20261222-223901; Basis DEV 10.99. Paket wt-update-10.100-20261222-223901.zip, SHA256 separat. Keine SQL-Migration, keine Edge Functions; keine isolierte SQL-Abnahme erforderlich. Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Frontend-Dateien index.html und projects/tln-vow/tln-claims-1085.js sowie Dokumentation, Hilfen und UI-Regressionstest aktualisieren. Vor Installation DEV-Webserver kontrolliert stoppen; danach scripts/_wt-dev-web-start.command und Browser-Abnahme: Wallet-/Zeitraumfilter, beide Zusatzfilter, kombinierte Auswahl, fehlender Typ und Summen prüfen. Keine PROD-/Cron-Änderung.

10.100 (22.12.2026): DEV 10.99 erfolgreich installiert; Edge 12/12, API-Regression, Vor-/Nachbackup bestanden. Historische Claims erhalten zwei kombinierbare lokale Filter: technischer Claim-Typ (nur DEV-Origin http://127.0.0.1:3000; aus aktuell geladenen Typen, inklusive Claim-Typ nicht verfügbar) und Bewertung bei Einlösung (alle, aufgeschobene TLN/TLNx-Einträge, nicht aufgeschobene Einträge). Wallet- und Zeitraumfilter gelten zusätzlich. Beide Zusatzkriterien müssen beim selben Eintrag erfüllt sein; bei mehreren Einträgen bleibt die ganze passende Transaktion sichtbar. Summen, Anzahl und Pagination beziehen sich auf alle vollständigen ausgewählten Transaktionen, Kosten werden nie pro Token aufgeteilt. Filterwechsel setzt Seite auf 1, Login-/Logout-Reset verwirft Filter, erneutes Laden beachtet die Auswahl. Leerresultate werden als Filterergebnis, nicht als fehlende Historie angezeigt. Keine neue Provider-Abfrage, kein Schreibvorgang, keine SQL-/Edge-/Cron-Änderung. Separat: laut letztem Receipt-Status ein offener Retry ab 22:31:26.518896 CH; ab 22:31:27 mit bestehendem DEV-Provider-Runner --run replay --steps 1 prüfen, Ergebnis noch offen; nicht mit unabhängig vollständiger Historie gleichsetzen. Offen: Installation/Browser-Abnahme 10.100, Ergebnis der Receipt-Wiederholung, fachliche Zuordnung 250 TLN+ und weitere Claim-Klassifikationen, unabhängige Historienabdeckung, vUSD-Tagescheck, PROD-Freigabe.

# Installation 10.99 – DEV zuerst

Build 20261222-222656; Basis DEV 10.98. Paket wt-update-10.99-20261222-222656.zip, SHA256 separat. Keine SQL-Migration; keine isolierte SQL-Migrationsabnahme erforderlich. Lokalen Webserver auf Port 3000 bei Belegung kontrolliert stoppen; Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Edge Functions (JWT OFF unverändert): tln-vow-reward-refresh/claim-ledger.mjs und wallet-private/tln-claim-read-1085.mjs. Frontend: projects/tln-vow/tln-claims-1085.js und index.html. Nach erfolgreicher DEV-Installation Webserver mit scripts/_wt-dev-web-start.command starten, Claims neu laden, technische Typzeile für TLN 2 und übrige Claims prüfen; Beträge und Status unverändert. Keine PROD-/Cron-Änderung.

10.99 (22.12.2026): DEV 10.98 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Live-Check: no_due_claim, 89 valued und ein historischer TLN+-Claim mit belegten Kosten ohne Reward-Kurs; DEV-Cron AUS. Browser zeigt 3/3 eigene EVM-Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, zwei historische No-Route-Fälle; bekannte Brutto-USD 80'303.39, Kosten inkl. Servicebetrag 39.64 USD, Netto vollständig bewerteter TX 80'264.62 USD. Diese Beträge sind keine vollständige verifizierte Historie. Auf Wunsch wird in der Spalte Erhalten unter der fachlichen Bezeichnung der exakte gespeicherte interne claimProof1085.kind angezeigt (z. B. tln_plus_stake_bonus_mint für 250 TLN+ in TLN 2). Das ist eine WalletTracking-Klassifizierung aus dem Receipt-Nachweis, kein wörtlicher Smartcontract-Text. Anzeige ausschliesslich am lokalen DEV-Web-Origin http://127.0.0.1:3000, Legacy/fehlender Typ wird nicht erfunden; kein zusätzlicher Provider-Aufruf. Authentifizierter Own-Wallet-Read gibt nur den kompakten Typ bestätigter, konfliktfreier Ledger-Einträge mit; abweichende Diagnosefelder identischer Doppelwallets beeinflussen die Summen nicht. Klassifizierungsregeln, Preise, Kosten, Datenspeicherung und Cron unverändert. Offen: DEV-Installation und Browser-Abnahme 10.99, fachliche Prüfung des 250-TLN+-Stake-Rewards (Bonus vs. Staking), verbliebener Receipt-Retry laut letztem Status, Klassifikation weiterer Flows, unabhängige Historienabdeckung, vUSD-Tagescheck und spätere PROD-Freigabe.

# Installation 10.98 – DEV zuerst

Build 20261222-215147; Basis DEV 10.97. Paket wt-update-10.98-20261222-215147.zip, SHA256 separat. Eine SQL-Migration, zuerst isolierte SQL-Abnahme wt-dev-sql-diagnose-1098.py (3 Rollback-Tests); keine Installation in diesem Schritt. DEV-Webserver Port 3000 bei Belegung nur kontrolliert stoppen. Danach Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Edge Functions (JWT OFF, unverändert): tln-vow-reward-refresh (claim-price-adapter.mjs, claim-price-retry.mjs, claim-ledger.mjs, claim-accounting.mjs) und wallet-private (tln-claim-read-1085.mjs, importiert das gemeinsame Ledger). Kein Cron. Nach erfolgreicher Installation read-only Status docs/diagnostics/tln-claim-no-route-cost-status-1098.sql, gezielter Provider-Kostenlauf und Browser prüfen. ZIP und Protokolle bei Fehler behalten.

10.98 (22.12.2026): DEV 10.97 erfolgreich installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Live-Abnahme: alle vier eigenen EVM-Wallets bis Alchemy-Zielblock 140'807'230 durchsucht, 771 Reward-Transferkandidaten, 415 TX-Kandidaten, 414 reviewed, ein Receipt-Retry offen (2 Versuche, frühestens 22:31 CH); unabhängige Historienabdeckung bleibt ausdrücklich false. 261 historische Facts done; Browser für eigenes Konto 3/3 Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, 89 vollständig bewertete TX, bekannte Brutto-USD 80'303.39, Gas inkl. Servicebetrag 38.78, Netto 80'264.62; zwei TLN+-Rewards ohne nachgewiesene historische V2-Preisroute. Block 44'175'024: TLN+-Yield, Preis nicht verfügbar, Kostenbeleg 0.863503326024234 USD Gas inkl. Servicebetrag, Retry trotz nachgewiesener Preisabsenz. Neue SQL-Auswahl: unter unverändertem 1093-Preisroutenbeweis, exakt belegtem TX-Block, ohne widersprechenden Reward-Kurs und mit allen benötigten Kosten-Preispunkten kein erneuter Kostenlease (bestehendes physisches Retry-State pending bleibt erhalten; logischer Abschluss kosten_belegt_ohne_rewardkurs). Bei fehlenden Kostenpunkten bleibt der Kostenjob fällig gemäss Backoff und liest nur bekannte Preis-Punkte bzw. sucht fehlende Kostenpreise; keine erneute Archivsuche für den nachweislich fehlenden Reward-Kurs. Bei Registry-Wechsel, Konflikt oder neuem Preis greift diese Sperre nicht mehr. Kein Setzen des Reward-Kurses auf null/0 USD als Preis, keine Brutto-/Nettofiktion. Cache-only Ledger berechnet belegte Gebühren/Gas/Collateral beim no-route-Fall aus den SQL-seitig sachlich begrenzten exakt blockgleichen Preis-Punkten und dem verifizierten Receipt; keine Übernahme beliebiger pending-Valuation-JSON, keine Doppelzählung, Datumsnachweis zwingend. Mixed Stake/Claim (250 TLN+ bei Block 43'914'121) bleibt ohne Kostenzuordnung; kein fiktiver Nettoertrag. TLN/TLNx-Originaleinträge heissen Bewertung bei Einlösung statt Einlösung ausstehend; keine Aussage über offene/eingelöste Lots. Gas-Spalte benennt Servicebetrag ausdrücklich, offene Nachweise/Kurse beziehen sich auf die Anzeige und nicht auf die gesamte Receipt-Inventur. Bestehende Claim-Beweise, historischen Preis-Punkte und Caches unverändert; keine neuen Tabellen, kein Cron, kein PROD. Offen: SQL-Abnahme auf isolierter DEV-Kopie, echter Kostenjob und Browser (erwartet zusätzlicher bekannter Gas-Teilbetrag, Netto unverändert bei unverändertem Datenstand), letzter Receipt-Retry, separate unabhängig vollständige Historienabdeckung, weitere unverified Claim-Varianten und Lot-Zuordnung, MR-Kette/Contract, vUSD-Tagescheck; keine PROD-/Cron-Freigabe. Lokale Node-Regression: 520/529 bestanden; dieselben neun Altfehler aufgrund fehlender Dokumentations-/Hilfeartefakte und Generatoren in der Arbeitskopie wie bei 10.97 (516/525). Alle vier neuen Regressionen bestanden; PostgreSQL-Ausführung erst auf der isolierten DEV-Kopie.

# Installation 10.97 – DEV zuerst

Build 20261222-161234; Basis DEV 10.96. Paket wt-update-10.97-20261222-161234.zip, SHA256 separat. Eine SQL-Migration: zuerst isolierte SQL-Abnahme wt-dev-sql-diagnose-1097.py (3 Rollback-Tests). DEV-Webserver Port 3000 bei Belegung nur kontrolliert stoppen. Danach Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Eine Edge Function tln-vow-reward-refresh (JWT OFF): index.ts, claim-daily-1085.mjs, claim-history-replay.mjs, claim-discovery-raw-1097.mjs, claim-independent-receipt-1097.mjs. Kein Cron. Nach Installation begrenzte Claim-Läufe und docs/diagnostics/tln-claim-discovery-status-1097.sql prüfen. Alte Caches nicht löschen. ZIP und Protokolle bei Fehler behalten.

10.97 (22.12.2026): DEV 10.96 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Die Live-Diagnose belegt: Alchemy filtert die acht BSC-Tokenverträge über die ganze Historie; beim dichten SIS-Wallet null Reward-Transfers gemeldet, NodeReal liefert bei grossen expliziten Blockbereichen RPC -32000 bzw. beim unbeschränkten Index wiederholt Timeouts. Bis zu 6'000 unbeschränkte NodeReal-Eingangszeilen lagen ausserhalb des Reward-Scopes; weitere Seiten blieben offen. Beim bekannten Reward-Wallet stimmen fünf Ein- und fünf Ausgänge nach lokaler Filterung überein. Kein neuer Scope-Cursor und kein Claim durch diese Diagnose gespeichert. 10.97 trennt deshalb Kandidatensuche und Einzelbeweis: Alchemy-Discovery ab Genesis im neuen separaten Cache und Audit (alchemy-index-only-v1, coverage_verified zwingend false), separater Retry je Wallet, kein NodeReal-Transferindex im Tages-RAW. Konstanter Token-Scope wie 10.96, keine Sender-/Staking-Contract-Allowlist für Discovery; MR bleibt bis belegter Kette/Adresse offen. Alchemy: je zwei Abfragen pro Richtung (Discovery und exakte Präfix-Abfrage), zweimal stabiler Head-Hash, maximal sechs RPCs, 125 Zeilen je Richtung, 250 pro Commit, 24-Block-Überlappung, Lease-/Wallet-/Cursor-CAS und 14,5 s Budget. Bei unvollständigem Fenster, fehlenden alten Überlappungszeilen oder Konflikt kein Commit. Provider-Index-Fortschritt ist ausdrücklich kein unabhängiger Vollständigkeitsnachweis, auch bei null Treffern und Erreichen des Head. Replay aus altem allgemeinem, altem Dual-Index- oder neuem Discovery-Cache: NodeReal liest Transaktion, erfolgreiches Receipt und kanonischen Block (maximal drei Kern-RPCs, gemeinsames 12-s-Budget), prüft Block-/Transaktionshash, Aufnahme im Block und Logzuordnung; exakte Wallet-Transfers und vorhandene fachliche Claim-Regeln bleiben zwingend, kein Alchemy-Receipt-Fallback. Neue historische Receipts tragen die NodeReal-Quelle und den Blockhash; fehlender Nachweis bleibt im Retry. Unbekannter auszahlender Smartcontract allein erzeugt keinen Claim. Bereits bestätigte Claims, Preise, alter allgemeiner RAW-Cache, Dual-Index-Cache/Audit und dessen Retry-Zustand bleiben erhalten. Historische TLN-/TLNx-Einlösung, Kosten und Preisregeln unverändert; MR, weitere Claim-Varianten und vUSD-Tagescheck offen. Tageslimit, Guard, DEV-Cron AUS und PROD unverändert. Offen: isolierte SQL-Abnahme dieser Migration auf DEV-Kopie, echte Discovery-Audits pro Wallet, echte unabhängige Receipt-Prüfung und Browser-Abnahme. Unabhängige vollständige Historienabdeckung bleibt separate Pendenz; keine Freigabe des schreibenden Cron und keine automatische Vollständigkeitsmeldung.

# Installation 10.96 – DEV zuerst

Build 20261222-114716; Basis DEV 10.95. Paket wt-update-10.96-20261222-114716.zip, SHA256 separat. Eine SQL-Migration; zuerst isolierte SQL-Abnahme wt-dev-sql-diagnose-1096.py (3 Rollback-Tests), keine Installation in diesem Schritt. DEV-Webserver port 3000 bei Belegung nur kontrolliert stoppen. Danach Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Eine Edge Function tln-vow-reward-refresh (JWT OFF): index.ts, claim-daily-1085.mjs, claim-history-replay.mjs, claim-scoped-raw-1096.mjs (indizierte Helper claim-indexed-raw-1090.mjs bleiben unverändert). Kein Cron. Nach erfolgreicher Installation echte begrenzte Claim-Läufe und separaten Audit prüfen. Alte Caches nicht löschen. ZIP und Protokolle bei Fehler behalten.

10.96 (22.12.2026): DEV 10.95 installiert (Edge 12/12, API-Regression, Nachbackup); vier eigene EVM-Wallets, drei am Tages-Head 140'807'230, eines bei Block 7'877'671 mit 2'916 Transfers, davon 2'876 SIS; keine RAW-Fehler. 46 proven Receipt-Einträge, davon aufgeschobene ursprüngliche TLN-Rewards eingeschlossen; 45 historische Facts done. SIS ist kein registrierter TLN/VOW-Reward-Token und bremst den generischen ERC20-Scan. Die Claim-Tagesphase RAW verwendet deshalb einen separaten, unveränderlich versionierten BSC-Token-Scope (reward-bsc-1096-v1): TLN, TLN+, TLNGold, LPT, PCLP, TLNx, bestehender Legacy-LP-Nachweiskandidat und v$ (Einlösung). Keine Einschränkung auf bekannte auszahlende Smartcontracts; Adressen gelten für Token-Verträge, nicht für Sender oder aufgerufene Verträge. MR aus VOW.ID bleibt ausdrücklich offen, bis Kette und Token-Vertrag belegt sind. Keine Erkennung nach Symbol. Bei neuen Token-Adressen neuer Scope mit Genesis-Rückscan, niemals alten Cursor blind übernehmen. Zwei neue service-only RLS-Tabellen tln_vow_claim_scoped_raw_1096 und tln_vow_claim_scoped_raw_audit_1096; kein Löschen/Reset oder Umschreiben des bisherigen erc20-history-v1-Caches. Der scoped Erstimport beginnt für jede eigene EVM-Wallet bei Block 0; bestehende Receipt-/Claim-/Facts-Daten bleiben erhalten. Replay liest beide Quellen, bestehender TX-/Wallet-Retry verhindert Doppelverarbeitung; der vollständige Receipt-/Claim-Nachweis bleibt Voraussetzung (unbekannte auszahlende Contracts können unverified bleiben). v$-Eingänge nur Kandidaten, keine automatischen Claims. Beide Anbieter erhalten identische contractAddresses-Filter; jedes Ergebnis wird erneut auf den Scope geprüft. Vollständiger Multimengenvergleich, 24-Block-Überlappung, stabiler doppelter Head-Hash, globaler Tageslease, Wallet-Verschlüsselungs-CAS, max. 125 Transfers je Richtung, 250 je Commit, sechs NodeReal-Seiten je Richtung à 1'000, maximal 20 RPCs, 14,5 s Proof-Zeitbudget. Bei fehlendem Nachweis kein Commit; beim fälligen Retry desselben Tags begrenztes Fenster von höchstens 100'000 Blöcken, weiterhin Doppelbeweis. Dichte Einzelblöcke, 50'000-Zeilen-Grenze und Provider-Timeouts bleiben mögliche Grenzen. Der bisherige manuelle allgemeine RAW-Modus bleibt getrennt; keine automatische Vollständigkeitsmeldung. Der bestehende Tagesplan/Backoff und Guard bleiben unverändert, DEV-Cron AUS, kein PROD. Offen: isolierte SQL-Abnahme auf DEV-Kopie, Live-Provider-Abnahme der gefilterten Abfragen und tatsächlicher Scope-Audit/Cursor-Fortschritt, vollständige RAW-/Replay-/Facts-/Cost-Historie, weitere Claim-Klassifikationen (einschl. MR), Browser und vUSD-Tagescheck. Lokale Tests: 505/514 bestanden, genau dieselben neun Altfehler aus fehlenden Hilfe-/Dokumentationsarchiven und Generatoren in der verfügbaren Arbeitskopie. Die isolierte PostgreSQL-Abnahme sowie reale Provider-Filterprobe stehen noch aus.

# Installation 10.95 – DEV zuerst

Build 20261221-211720; Basis DEV 10.94. Paket wt-update-10.95-20261221-211720.zip, SHA256 separat. Keine neue SQL-Migration; keine separate isolierte SQL-Abnahme erforderlich. DEV-Webserver bei Portbelegung nur kontrolliert stoppen. Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256; eine Edge Function tln-vow-reward-refresh (JWT OFF): index.ts, claim-indexed-raw-1090.mjs. Keine Cron-Änderung. Nach Installation begrenzte manuelle Claims-Läufe und gespeicherte RAW-Audit-Fenster kontrollieren. Bei Fehler ZIP und Logs behalten. Kein Cache-Reset.

10.95 (21.12.2026): DEV 10.94 installiert und abgenommen (isolierte SQL-Tests 3/3, Edge 12/12, API-Regression, Nachbackup). Der erstmals gespeicherte kleine Indexed-Bereich mit nur 301 neuen Blöcken und 125 übereinstimmenden Transferzeilen bestätigt die 10.94-Korrektur. Vier eigene EVM-Wallets; letzter Probe-Stand: Cursor 7'843'916, 72'149'008, 137'867'387 und 140'655'478, eines am Tages-Head 140'655'478. Dichte ältere ERC20-Transfers (u.a. SIS, ohne Projekt-/Staking-Registry-Treffer) müssen bei der unabhängigen aufsteigenden NodeReal-Pagination gelesen werden; sie werden nicht pauschal ausgefiltert. Die rein lesende Realprobe mit 256 vs. 1'000 Zeilen pro NodeReal-Seite bestätigte bei 1'000 alle drei noch offenen Kandidatenfenster: 2'268, 29'008'436 und 2'788'091 neue Blöcke, insgesamt 31'798'795 Wallet-Blöcke; 147, 225 und 10 identische Transferzeilen, jeweils drei NodeReal-Seiten und elf RPC-Aufrufe, ohne Konflikte oder fehlende Überlappung. Mit 256 Zeilen waren zwei Fenster unvollständig, das dritte benötigte 18 RPC-Aufrufe und zehn NodeReal-Seiten statt elf und drei. Die Probe änderte weder RAW-Cursor noch Claim-Daten. 10.95 übernimmt exakt die getestete Seitengrösse in der Anfrage, der Antwort-Längenprüfung und der Erkennung voller Seiten ohne Fortsetzung. Pro Richtung weiterhin höchstens sechs NodeReal-Seiten, maximal 20 Blockchain-RPC-Aufrufe, 14,5 s belegbares Indexed-Zeitbudget (ggf. kürzer durch Gesamtlaufbudget), unveränderte Alchemy-Grenze 125 je Richtung und 250 zu speichernde Zeilen insgesamt. Vollständiger unabhängiger Multimengenvergleich, 24-Block-Überlappung, Head-Hash, Lease/CAS, Rückfallpfad, Cachegrenze, Scope und Guard bleiben unverändert. Kein Skip, keine Änderung der SQL-Speicherfunktion oder der kanonischen Claim-Regeln. Offen: Installation und echte auditierte Speicherung auf DEV 10.95, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen, Browser-Abnahme und vUSD-Tagescheck. Nicht nur erfolgreiche Worker-HTTP-Antworten, sondern Cursor und Audit kontrollieren. DEV-Cron AUS, Alchemy-Guard mit manueller CU-Überwachung, PROD unverändert.

Lokale Regression: 41/41 gezielte Tests; Gesamtsuite 497/506 bestanden, dieselben neun alten Hilfe-/Dokumentationstests (fehlende historische Archive/Generatoren im verfügbaren Arbeitsstand). Keine neue SQL-Migration; reale DEV-Abnahme nach Installation noch offen.

# Installation 10.94 – DEV zuerst

Build 20261220-221712; Basis DEV 10.93. Paket wt-update-10.94-20261220-221712.zip, SHA256 separat. DEV-Webserver vor isolierter SQL-Abnahme mit wt-dev-sql-diagnose-1094.py kontrolliert stoppen. Erst nach 3/3 Rollback-Tests regulärer Installer scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Eine SQL-Migration, Edge tln-vow-reward-refresh (JWT OFF): index.ts, claim-history-raw.mjs, claim-indexed-raw-1090.mjs. Kein Cron. Nach Installation den realen Audit-Fortschritt prüfen, keine Cache-Löschung.

10.94 (20.12.2026): DEV 10.93 installiert und Provider-Check bestanden. TLN+-Bonus von 250 Token bleibt kanonisch; am historischen Claim-Block wurde die fehlende konfigurierte V2-Preisroute nachgewiesen (historical_no_route_verified; danach no_due_historical_fact), Browser zeigt korrekt Historischer Kurs nicht verfügbar. Letzter Browser-Stand: zehn Transaktionen, bekannte Bruttosumme 748.43 USD, Gas 1.02 USD, Netto nur vollständig bewertet 747.42 USD. Ein von vier eigenen EVM-Wallets erreichte den Tages-Head; drei haben noch Rückstand. Read-only-Diagnose 10.93: bei zwei dichten Wallets wurden 301 neue Blöcke (125 Transferzeilen, 12 RPCs) und 4’191 neue Blöcke (124 Zeilen, 12 RPCs) im begrenzten Zwei-Index-Versuch vollständig bestätigt; derselbe Kandidaten-Endblock wurde im installierten Verfahren wegen gain_too_small verworfen. Das dritte Wallet bestätigte im installierten Verfahren 531’580 Blöcke (140 Zeilen, 11 RPCs). Keine Speicherung durch die Probe. 10.94 trennt die Voraussetzung eines historischen Rückstands über 100’000 Blöcke von der Mindestgrösse eines einzelnen verifizierten Fensters. Ab einem neuen, vollständig bestätigten Block darf der vorhandene Indexed-Save mit Audit genutzt werden. Alchemy-Discovery über den bisherigen Bereich, unabhängige NodeReal-Folgeseiten, 24-Block-Überlappung, vollständiger Multimengenvergleich, Head-Hash-Gegenprüfung, 125 Zeilen je Richtung, 250 gesamt, RPC-/Zeitbudgets, Lease, CAS, Duplikat-/Identitätskontrolle und Rechte unverändert. Grosse Fenster bleiben möglich. Eine SQL-Migration ersetzt ausschliesslich die Mindestgewinn-Constraint im Audit und die entsprechende Prüfbedingung des Service-only-Save; alte Nachweise und Wallet-Daten bleiben erhalten. Regulärer adaptiver Scan bleibt Rückfallpfad. Keine Garantie über vollständige Historie oder gleichmässige Laufzeit: dichte Einzelblöcke, Provider-Timeouts, Pagination-Grenzen und 50’000-Zeilen-Cachegrenze bleiben zu überwachen. Offen: isolierte SQL-Abnahme, Installation, realer Audit-Nachweis kleiner und weiterer Fenster, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

Lokale Regression: 38/38 gezielte Tests; Gesamtsuite 494/503 bestanden, dieselben neun alten Hilfe-/Dokumentationstests (fehlende historische Archive/Generatoren im verfügbaren Arbeitsstand). PostgreSQL-Abnahme auf isolierter DEV-Kopie noch offen.

# Installation 10.93 – DEV zuerst

Build 20261220-212114; Basis DEV 10.92. Paket wt-update-10.93-20261220-212114.zip, SHA256 separat. Vor Installation DEV-Webserver regulär stoppen und isolierte SQL-Abnahme mit wt-dev-sql-diagnose-1093.py auf DEV-Kopie ausführen. Erst bei 3/3 bestandenen Rollback-Tests Standardinstaller scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256 nutzen. Eine SQL-Migration, zwei Edge Functions (JWT OFF), kein Cron. Bei Fehler ZIP/Logs behalten, keine PROD-Installation. Nach erfolgreicher Installation begrenzter manueller Claims-Lauf, Facts-Nachweis in DB und Browser prüfen.

10.93 (20.12.2026): DEV 10.92 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden). Der dichte RAW-Scan ist wieder vorangekommen (73 neue Blöcke, 72 Transfers, keine RAW-Fehler); vier eigene EVM-Wallets global, eines am Tages-Head, drei noch unvollständig. Browser-Abnahme mit drei eigenen EVM-Wallets für das angemeldete Konto: drei kanonische Claims (zwei LPT vollständig bewertet, 250 TLN+ Stake-Bonus am 11.11.2024 12:04:46 CH) und drei aufgeschobene TLN-Einträge. Bekannte Brutto-/Nettosummen 347.302712 / 346.773919 USD; Netto nur aus vollständig bewerteten Transaktionen. Am historischen BSC-Block 43914121 lieferte die Archiv-Preisroute für TLN+ keinen Preis; die aktiv konfigurierte V2-Factory meldete keine TLN+/VOW- oder TLN+/USDT-Pools, auch die zusätzlich geprüften fünf Quotetoken ohne Pool. Ein späterer Wert ist kein historischer Wert; fehlende Preisroute ist weder ein Nullwert noch ein Nachweis über sämtliche Märkte. 10.93 unterscheidet in der Facts-Queue eine unabhängig erneut bestätigte Abwesenheit sämtlicher TLN+/VOW- und TLN+/USDT-Pools der aktuellen V2-Konfiguration von temporären RPC-, Registry- oder Preisfehlern. Nur vollständige Nulladress-Antworten am exakten Block, gültiger Zeitnachweis, Registry-/Lease-CAS und unveränderte Fabrikliste erlauben die Speicherung des Nachweises je TX/Token/Block; kein Preisdatensatz, keine Schätzung, keine Wiederholung desselben Facts-Preisproblems. Konfigurationsänderungen können die Prüfung wieder öffnen; wenn später ein gültiger historischer Preis vorliegt, hat dieser Vorrang. Andere Token und vorhandene Kosten-/RAW-/Replay-Regeln bleiben unverändert. Anzeige: Historischer Kurs nicht verfügbar statt Preis/Zeit offen bei bestätigtem fehlendem Kursweg, offene Zeit und offene Kurse getrennt, bestätigte fehlende Kursroute separat gezählt. USD-Beträge auf zwei Nachkommastellen nur bei Darstellung gerundet, Tokenkurse weiterhin bis sechs, interne Werte unverändert. 250 TLN+ bleiben ein kanonischer Claim; gemischte Stake-/Claim-Kosten weiterhin nicht zugeordnet. Kurzzeitiger Alchemy-Timeout vom 20.12. behoben beim erneuten Test, keine Provider-Fallback-Änderung. Offen: isolierte SQL-Abnahme 10.93, Installation, realer Facts-Nachweis und Browser-Abnahme, verifizierter vollständiger RAW-/Replay-/Facts-/Cost-Verlauf für alle Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

Lokale Regression: 111/111 gezielte Tests; Gesamtsuite 491/500 bestanden, dieselben neun alten Hilfe-/Dokumentationsfehler wie bei 10.92 (historische Archive/Generatoren fehlen im verfügbaren Arbeitsstand). Kein PostgreSQL-Livetest in dieser Umgebung; isolierter SQL-Rollback-Test auf DEV-Kopie erforderlich.

# Installation 10.92 – DEV zuerst

Build 20261219-202949; Basis 10.91. Paket wt-update-10.92-20261219-202949.zip, SHA256 separat. Vor Installation isolierte SQL-Abnahme mit wt-dev-sql-diagnose-1092.py im DEV-Klon. DEV-Webserver bei Bedarf kontrolliert stoppen. Danach normal mit scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256; anschliessend Provider-Check und manuelle begrenzte Claim-Jobs. Kein Cron aktivieren. Keine alten Caches oder Belege löschen.

10.92 (19.12.2026): DEV 10.91 installiert, SQL-Tageswechsel mit safeupdate und echte Tagesläufe bestätigt; 6 beschleunigte RAW-Fenster, 152'441'492 übereinstimmend geprüfte Wallet-Blöcke, 60 RPC-Aufrufe im Audit; ein Wallet am Tages-Head, drei noch offen. Ein dichtes Wallet scheiterte bei 100'000 bis 6'250 Blöcken an der 250-Zeilen-Grenze, ein temporärer 25-Block-Scan mit 250 Transfers pro Seite lieferte 16 vollständige Zeilen (ohne Speicherung). 10.92 behält 24 Blöcke Überlappung, verkleinert reguläre RAW-Fenster bei Überlast/Timeout um Faktor vier bis auf mindestens Überlappung plus einen neuen Block (typisch 25), maximal acht Versuche und unverändertes 25-Sekunden-Budget; begrenzte Scan-Aufrufe und 250er Provider-Seiten, keine Fortschreibung unvollständiger Fenster, unveränderte Guard-/ACL-/CAS-/Backoff-Regeln. Der reale BSC-Beleg im Block 43914121 zeigt 500 USDT Anlagebetrag, gleich grosse eingehende und sofort gestakte LP-Menge, 250 TLN+ direkt ins Wallet aus dem belegten Stake-Vorgang. Der enge neue Klassifikator prüft Wrapper-Aufruf, beide Stake-Ereignisse, Wallet-Flows und die beobachtete 2:1-Betragsrelation; andere Empfänger, Kapitalbewegungen und unbekannte Varianten zählen nicht als persönlicher Claim. Historische Brutto-Bewertung über vorhandene Facts-Route am Claim-Block; Transaktionsgas und 0,001 BNB sind in der Belegstruktur beobachtet, aber bei dieser gemischten Stake-/Reward-Transaktion nicht dem Claim zugerechnet, Netto bleibt bis zur Kostenregel offen. Die gezielte einmalige Replay-Wiederprüfung erfasst ausschliesslich vorher unverified/unsupported_native_value markierte Belege des exakt passenden Wrappers/Selectors; frühere Belege bleiben im Audit, bestätigte Claims werden nicht überschrieben. Kein Datenreset, keine Cron- oder PROD-Änderung. Offen: isolierte SQL-Abnahme 10.92, DEV-Installation, erneuter realer Scan und Reproof inkl. historischem Kurs/Zeit-Nachweis, weitere Claim-Typen, vollständige Historie und Browser-Abnahme. Ein nicht lösbares RAW-Fenster bleibt blockiert/backoff; keine manuelle Cursor-Fortschreibung.

Lokale Regression: 120/120 gezielte Tests; Gesamtsuite 486/495 bestanden, dieselben neun bereits im 10.91-Arbeitsstand fehlgeschlagenen Hilfe-/Dokumentationstests (fehlende historische Hilfearchive bzw. Generatoren). Keine neue Testabweichung; echte SQL-/DEV-Abnahme noch ausstehend.

# Installation 10.91 – DEV zuerst

Build 20261219-161447; Basis 10.90. Paket wt-update-10.91-20261219-161447.zip, SHA256 separat. Vor Installation die isolierte SQL-Abnahme mit wt-dev-sql-diagnose-1091.py vollständig bestehen lassen. DEV-Webserver bei Bedarf kontrolliert stoppen. Danach normal über scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256 installieren; neuer Testlauf mit --run claims --steps 4, Datenstand/Audit und Provider-Verbrauch überprüfen. Kein Cron, kein PROD.

10.91 (19.12.2026): DEV 10.90 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Provider-Check komplett bestanden (Alchemy BSC, NodeReal BSC, Ethereum LPT Archiv, Ledger 4/4). Erster regulärer Claims-Job über HTTP scheiterte vor Lease-Commit mit SQLSTATE 21000 (keine neuen RAW-Fenster). Direkter SQL-Call ohne REST-Schutz war erfolgreich; mit derselben PostgreSQL-Sitzungsbibliothek safeupdate nachweislich UPDATE requires a WHERE clause in wallettracking_tln_claim_daily_lease_1085 beim Tageswechsel. Die vorhandene Funktion aus 10.85 wird per CREATE OR REPLACE korrigiert: das Tagesreset-UPDATE enthält WHERE p.phase IN ('raw','replay','facts','cost'); dieselben vier zulässigen Phasen, unveränderte Signatur, Rechte, Sperre, Head, Backoff, Budget und Daten. Safeupdate bleibt aktiv; keine Datenreparatur, keine Edge- oder Cron-Änderung. Neu: isolierter SQL-Rollback-Regressionstest lädt safeupdate ausdrücklich, weist den Schutz mittels erwarteter Ablehnung nach und prüft anschliessend Tageswechsel, alle vier Phasen, ACL, Head, Backoff, Lease und Tageslimit. RAW-Präfix und beschleunigte Speicherung erneut mit aktivem safeupdate testen. Kandidat 10.91 noch nicht installiert; tatsächlicher beschleunigter RAW-Fortschritt, Replay/Facts/Cost und Claims-Browserabnahme weiter offen. DEV-Cron AUS, PROD unverändert.

# Installation 10.90 – DEV zuerst

Build 20261218-232944; Basis 10.89. Paket wt-update-10.90-20261218-232944.zip, SHA256 separat. DEV-Webserver kontrolliert beenden, isolierte SQL-Abnahme mit wt-dev-sql-diagnose-1090.py im aktuellen DEV-Clone; erst nach Bestehen regulär mit scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256 installieren. Nach Installation Provider-Check und begrenzte manuelle RAW-/Claim-Schritte; Audit und Cursor gegenprüfen. Cron bleibt AUS. Kein PROD-Deployment.

10.90 (18.12.2026): DEV 10.89 erfolgreich installiert, API-Regression für tatsächliche Wallets, Backup mit bestehenden Caches und temporärer Provider-Worker korrigiert. Alchemy BSC, NodeReal BSC, Ethereum-Archiv und Ledger-Leseprobe 4/4 bestanden; Alchemy-Guard automatisch mit manueller Sperre initialisiert, in DEV bewusst bei manueller CU-Überwachung freigegeben, Cron AUS. Vier eigene EVM-Wallets (keine Partner, keine Solana-only), vier unabhängig belegte leere Anfangsbereiche mit 84’704’637 übersprungenen Blöcken. Read-only-Zwei-Index-Probe: 694 ERC20-Transfers, 4/4 Fenster identisch, 130’900’263 zusätzlich nachweisbare Blöcke, 28 RPC-Aufrufe; noch keine Speicherung dieser Fenster. Kandidat 10.90 beschleunigt bestehende historische RAW-Cursor mit begrenzten Alchemy-/NodeReal-Fenstern: höchstens 125 Transfers je Richtung, Abgrenzung vor dem letzten unvollständigen Block, erneute vollständige Alchemy-Abfrage und unabhängiger Multimengenvergleich (bis sechs NodeReal-Seiten je Richtung, 256 Zeilen je Seite, max. 20 Blockchain-RPCs je Versuch, Zeitbudget 19 s); beide Provider bestätigen denselben Head-Hash vor und nach dem Vergleich. Fehlende/unvollständige Pagination oder Abweichung erlaubt keinen grossen Sprung; regulärer 100’000-Block-Scan bleibt Rückfallpfad. Vorhandene Überlappungsereignisse und Cursor werden per Lease und CAS geschützt; service-only RPC und Audit speichern Rohdaten/Cursor/Nachweis atomar, kein Claim-/Preis-Write aus dem RAW-Schritt. Kein vollständiger historischer Nachweis, kein Cron-Start, keine PROD-Änderung. Neue Modul-/Worker-Tests 7/7; isolierter SQL-Rollback-Test und Live-Abnahme auf DEV noch offen. Anschliessend begrenzt Claims verarbeiten, Roh-/Replay-/Facts-/Cost-Fortschritt und CU-Verbrauch kontrollieren, danach Browser-Abnahme und Partner-vUSD/Team prüfen. NodeReal-Folgeseiten sind bisher nur mit synthetischem Test geprüft; bei Problemen bleibt der reguläre Scan.

# Installation 10.89 – DEV zuerst

Build 20261218-221419. Basis DEV 10.88. Paket wt-update-10.89-20261218-221419.zip, SHA256 separat. Vor der Installation isolierte SQL-Abnahme (aktueller DEV-Clone) mit dem Diagnoseprogramm; keine Live-Migration bei offenem Test. DEV-Webserver auf Port 3000 beenden. Regulärer Installer scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256. Eine neue Migration, beide Edge Functions mit JWT OFF, kein Cron. Nach erfolgreicher Installation Provider-Check mit gespeicherten Zugangsdaten; erst bei 4/4 Ledger und funktionsfähigem Archiv manuelle Claims-Verarbeitung. Keine PROD-Freigabe. Bei Fehler ZIP und Protokolle behalten.

10.89 (18.12.2026): DEV 10.88 installiert; zwei reale Cave-Claims historisch nachgewiesen. Provider-Profil dauerhaft lokal eingerichtet (separater temporärer Provider-Worker, kein Cron); Alchemy BSC und historisches NodeReal BSC OK. Ethereum-Archiv am Mac erfolgreich, Wiederholung im Worker noch offen. API-Regression versionsunabhängig auf tatsächliche lokale DEV-Wallet-IDs, Benutzerzuordnung, Eigentümerflag und verschlüsselte Feldlängen umgestellt; alle acht Selbsttests und lokale API-Abnahme bestanden. DEV enthält vier eigene EVM-Wallets, ein eigenes Wallet ohne EVM-Adresse und ein Partner-EVM-Wallet. Die frühere Ledger-Vorschau meldete 5/6, weil sie Partner und verschlüsselte Leerwerte fälschlich mitzählte; auch die Raw- und weiteren SQL-Selektoren verwendeten teils einen zu weiten Scope. 10.89 filtert eigene EVM-Wallets bereits vor der Ledger-Inventargrenze, einschliesslich Legacy-NULL-Eigentümerflag, und schliesst NULL, leere Strings und das dokumentierte AES-GCM-v1-Leerformat aus (wie DAO). Andere fehlerhafte Nichtleerwerte bleiben prüfpflichtig; die tatsächliche Entschlüsselung bleibt erforderlich. Zehn bestehende SQL-Funktionen werden per CREATE OR REPLACE auf denselben Scope begrenzt (Raw-Auswahl/Save, Präfix, Replay, Zeit-/Preisfakten, Kosten und Ledger-Quelle), Signaturen und Service-only-ACL unverändert. Neue Migration schreibt keine Anwendungsdaten. Partnereinträge werden nicht gelöscht und der separate vUSD-/Team-Scope bleibt unverändert. Vor Installation isolierte SQL-Abnahme mit den aktuellen Wallets, danach Provider-Check (erwartet 4/4 eigene EVM-Wallets; keine Aussage über vollständige Historie). Erst anschliessend begrenzte manuelle historische Claims-Verarbeitung, Browser-Abnahme und vUSD-Tagescheck. DEV-Cron bleibt AUS, PROD 10.84 unverändert. Aktualisierung der alten Demo-/Leerbestands-Guards für echte aktuelle Wallet-Bestände separat offen.

# Installation 10.88 – DEV zuerst

Build 20261218-173725. Basis DEV 10.87. Reguläres Delta-Paket `wt-update-10.88-20261218-173725.zip` mit separat angegebenem SHA256 über `scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256` installieren. DEV-Webserver auf Port 3000 regulär beenden, unbekannte Prozesse nicht anfassen.

Vor Installation read-only prüfen: keine bereits abgelehnten Cave-Belege (evidence.claimProof1085.reason=unsupported_native_value, calledContract=0x8ab468a067983e617c37f2ee15419395caba73fb). Bei Treffern keine Freigabe ohne gezielten Wiederverarbeitungsplan. DEV-Cron bleibt AUS. Beide Edge Functions JWT OFF; die gemeinsame Modulabhängigkeit muss beim Edge-Build enthalten sein. Keine neue SQL-Migration. Nach Installation gezielte Claim-Tests und realen Kursnachweis mit installiertem Modul durchführen. PROD unverändert. Bei Fehler Paket/Logs behalten.

10.88 (18.12.2026): DEV 10.87 installiert; beide DeFi-Projekte und sichtbarer Claims-Tab in Safari bestätigt. Leere DEV-Historie (0 Rohcaches, Receipts, Claim-Zeilen und historische Kurspunkte) korrekt als nicht vollständig verifiziert angezeigt. Zehn BSC-Token-Metadaten gezielt aus verifiziertem PROD-Stand nach DEV übernommen (18 Decimals, ursprüngliche Nachweisfelder); Ursache des fehlenden DEV-Metadatenbestands in der Bereitstellung bleibt offen. Zwei echte Cave-TLNGOLD-Claims mit Selector 0xdb3367ed bestätigen jeweils 0,001 BNB tx.value zusätzlich zu 0,0000112965 BNB Netzwerkgas. Die alte Claim-Erkennung lehnte beide wegen unsupported_native_value ab. Der gemeinsame Classifier und die native Kostenprüfung akzeptieren für genau diesen belegten Cave-Payout jetzt 0 oder exakt 0,001 BNB; sonst unverified. Alle bisherigen Receipt-, Mint-, Fee- und Event-Prüfungen bleiben erhalten. Der zusätzliche beobachtete Transaktionswert wird gemäss bestehender Benutzerregel unter Gas gruppiert, separat zum Netzwerkgas nachweisbar und einmal pro TX bewertet; keine Aussage über etwaige Rückerstattungen. VOW-Zahlung bleibt tatsächliche Gebühr, keine Collateral-Annahme oder theoretische 20%-Gebühr. Realtest auf BSC-Block 139503553 (15.12.2026 14:14:09 UTC) mit dem exakt getesteten Kandidaten: Claim 22,891263106715706990 TLNGOLD, Brutto 1,6600542350663452 USD, VOW-Gebühr 0,3360787090904208 USD, Gas inkl. Call-Wert 0,4385789944872745 USD, Netto 0,88539653148865 USD vor etwaigen Rückerstattungen, 17 Preis-RPC + 5 Nachweis-RPC, 0 Fehler und Blockhash-Gegenprüfung OK. Preise aus historischen DEX-Reserven zum Blockende, USDT-/Stablecoin-Referenz als USD-Näherung. 103 gezielte Tests bestanden; im erweiterten Testlauf 455/464 erfolgreich, neun bereits in 10.87 reproduzierte Altfehler der Hilfe-/Dokumentationstests im verfügbaren Quellstand, keine neuen fachlichen Fehler. PROD bleibt 10.84, DEV-Cron AUS. Keine Migration: DEV vor Installation auf bereits abgelehnte Cave-Belege prüfen; falls vorhanden, gezielte Neuverarbeitung mit Erhalt der Nachweise zuerst planen. Alte rohe Transfers ohne bisherigen 10.85-Claim-Nachweis und künftige Transfers werden vom bestehenden Replay/Receipt-Worker nach der korrigierten Regel verarbeitet. Vollständige Wallet-Historie, Wiederholungs-/Cache-Abnahme, weitere reale Claim-Typen, vUSD-Tagescheck und Cron-/PROD-Freigabe bleiben offen.

Betroffene Edge Functions (JWT unverändert OFF): tln-vow-reward-refresh und wallet-private (gemeinsame Claim-Ledger-Imports). Geänderte Edge-Dateien: supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs sowie je ein Release-Hinweis in den beiden index.ts. Keine neuen Secrets, Provider, Preisregeln, SQL-Migrationen oder Cron-Änderungen. Nach DEV-Installation Claims-Tab prüfen, dann echten Nachweis am installierten Modul erneut ausführen; kein vollständiger Produktionsnachweis.

# Installation 10.87 – DEV zuerst

Build 20261218-163522. Basis DEV 10.86. Reguläres Paket `wt-update-10.87-20261218-163522.zip` mit separat angegebenem SHA256 über `scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256` installieren. DEV-Webserver auf Port 3000 vorher regulär beenden; bei unbekanntem Prozess nicht eingreifen. Keine SQL-/Edge-/Cron-Änderungen. Bei Fehler ZIP und Logs behalten. Nach Installation DEV-Webserver starten; Safari neu laden, Claims-Tab und gespeicherte Nachweise prüfen. Keine PROD-Freigabe. Ältere Anleitungen unten sind historisch.

# Installation 10.86 – DEV zuerst

Build 20261218-161719. Basis DEV 10.85. Reguläres Paket `wt-update-10.86-20261218-161719.zip`; SHA256 separat. Verwende den bestehenden `scripts/_wt-dev-install-live.py --install DATEINAME.zip SHA256` aus `~/work/wallet-tracking`. Keine SQL-Migration, kein Edge-Deployment, kein Cron-Start. Nach erfolgreicher Installation: `node --test tests/defi-project-navigation-1086.test.mjs` aus `dev/wallet-tracking`, dann Safari-Version/Build, Dashboard → DeFi-Projekte, beide Projektbuttons, Wechsel in beide Richtungen auch ohne Bestände, Rückkehr nach neuer Datenaktualisierung kontrollieren. Bei Fehler ZIP/Logs behalten. Keine PROD-Freigabe. Vorherige Anleitungen unten sind historische Referenz.

# Installation 10.85 – DEV zuerst

Build 20261218-104507. Ausschliesslich von DEV 10.84 mit dem vorhandenen versionsunabhängigen Installer installieren. Regulärer Dateiname: wt-update-10.85-20261218-104507.zip. SHA256 wird separat bei Auslieferung angegeben; vorhandener Installer prüft Download, Staging, Backup, Migrationen, Edge, API und Nachbackup. Keine manuelle Umgehung der SQL-Policy. Bei Fehler ZIP/Logs behalten und stoppen. DEV-Cron bleibt AUS. Vorherige Installationsanleitungen unten sind historische Referenz, keine aktuelle Arbeitsanweisung.

Paketrevision R3 (18.12.2026): R2 bestand alle zwölf Migrationen im isolierten DEV-Snapshot (SQL-Exit 0), ebenso Raw-Präfix- und Claim-Daily-Rollback-Test. Der dritte Test (vUSD-Scope-Replanung) scheiterte mit SQLSTATE 42702: scan_day ist zugleich OUT-Parameter und Tabellenspalte der Lease-Funktion. In Migration 20261217223000 wird die Plan-Tabelle nun eindeutig als p referenziert (p.id, p.scan_day, p.scope_revision). Die Fachlogik und Schnittstelle bleiben unverändert. R1/R2 nicht installieren. Alle zwölf Migrationen und drei SQL-Rollback-Tests vor Live-Installation von R3 erneut isoliert prüfen. DEV 10.84 und Cron AUS blieben unverändert; Snapshot erhalten.

Paketrevision R2 (18.12.2026): Die erste 10.85-Installation scheiterte in PostgreSQL mit SQLSTATE 42601. Die isolierte Kopie reproduzierte den Fehler; zwei CASE-Ausdrücke in der IF-Bedingung der Raw-Präfix-Migration 20261217225000 wurden eingeklammert. Keine Änderung an der fachlichen Regel. DEV 10.84 blieb nach Rückfall und erneuter Kontrolle aktiv, 10.85-Registereinträge: 0, DEV-Cron AUS. R1 nicht erneut installieren; Original-Snapshot bis zur erfolgreichen Abnahme erhalten.

DEV-Steuerprogramme wurden separat korrigiert: SQL-Transport über stdin/psql-gexec als einzelnes SQL-Paket (16 MiB Speichergrenze), vollständiges relatives Edge-Modullayout mit Rückfall; 25 bzw. 26 Selbsttests, isolierte Transaktionsprobe und Offline-Starttests 12/12 erfolgreich. Live-Installer muss PostgreSQL-Fehlerausgabe noch zuverlässig protokollieren. Vor erneutem Live-Install alle zwölf korrigierten Migrationen im isolierten Snapshot prüfen. Produktive SQL-/Provider-/Browser-Abnahme bleibt offen.

## Inhalt und Reihenfolge

Die zwölf migrationspflichtigen Dateien in dieser Reihenfolge (Manifest):

- `supabase/migrations/20261216130000_tln_claim_price_points_1085.sql`
- `supabase/migrations/20261216150000_tln_claim_history_replay_1085.sql`
- `supabase/migrations/20261217100000_tln_claim_raw_backfill_1085.sql`
- `supabase/migrations/20261217103000_tln_claim_historical_facts_1085.sql`
- `supabase/migrations/20261217110000_tln_claim_ledger_projection_1085.sql`
- `supabase/migrations/20261217120000_tln_partner_vusd_1085.sql`
- `supabase/migrations/20261217220000_tln_team_evidence_stage_1085.sql`
- `supabase/migrations/20261217221000_tln_team_evidence_promote_1085.sql`
- `supabase/migrations/20261217222000_tln_team_graph_delta_1085.sql`
- `supabase/migrations/20261217223000_tln_partner_vusd_scope_replan_1085.sql`
- `supabase/migrations/20261217224000_tln_claim_daily_1085.sql`
- `supabase/migrations/20261217225000_tln_claim_raw_prefix_1085.sql`

Geänderte Edge-Quellen (nur nach DEV-Abnahme und separater PROD-Freigabe deployen, vollständigen Source-Tree gemeinsam bündeln; JWT-Einstellung wie bisher OFF, interne Auth/Secret-Prüfung bleibt):

- `supabase/functions/tln-vow-reward-refresh/claim-accounting.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-daily-1085.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-historical-facts.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-history-raw.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-history-replay.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-ledger.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-legacy-lpt-price.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-legacy-pclp-price.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-prefix-1085.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-price-adapter.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-price-retry.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-price-store.mjs`
- `supabase/functions/tln-vow-reward-refresh/claim-valuation.mjs`
- `supabase/functions/tln-vow-reward-refresh/index.ts`
- `supabase/functions/tln-vow-reward-refresh/partner-vusd-1085.mjs`
- `supabase/functions/tln-vow-reward-refresh/price-engine.mjs`
- `supabase/functions/tln-vow-reward-refresh/team-graph-delta-1085.mjs`
- `supabase/functions/wallet-private/index.ts`
- `supabase/functions/wallet-private/tln-claim-read-1085.mjs`

Keine Cron-Schedule-Migration. Die drei Entwürfe unter docs/diagnostics sind nicht automatisch auszuführen: tln-team-graph-delta-cron-disabled-1085.sql, tln-partner-vusd-cron-disabled-1085.sql, tln-claim-daily-cron-disabled-1085.sql. Neue Cron-Namen im Manifest sind Angaben, keine Aktivierungsanweisung. Bestehende Jobs unverändert.

## DEV-Abnahme, jeweils einzeln

0. Vor Live-Installation dieselbe Migrations-Transaktion mit korrigiertem Paket in der isolierten DEV-Snapshot-Kopie erfolgreich ausführen, einschliesslich aller drei SQL-Funktionstests.
1. Installer-Protokoll prüfen: SQL, Backup, Edge-Runtime und API-Regression; DEV-Version/Build, Cron aus. Keine Aktivierung bei Fehlern.
2. Im DEV-Programmverzeichnis Node 24.12.0: `node --test tests/*1085.test.mjs`. Alle neuen Tests müssen erfolgreich sein. Danach gezielte bisherige TLN-/DAO-Regression.
3. SQL-ACL, Migrationen und neue Tabellen/RPCs im DEV prüfen. Die vorbereiteten Rollback-Tests in docs/diagnostics (tln-partner-vusd-scope-replan-dev-test-1085.sql, tln-claim-daily-dev-test-1085.sql ab 04:20 CH, tln-claim-raw-prefix-dev-test-1085.sql mit passender eigener Testwallet) separat prüfen und ausführen; niemals in PROD.
4. Browser: 10.85 und Build, Dashboard, Claims-Tab, eigener Benutzer und fremde/ungültige Wallet-Anfrage, historische Teilwerte und offene Belege, vUSD-To-do-Schwelle und Rollentrennung prüfen.
5. Echte Provider-Abnahme mit streng begrenzten Read-only-Abfragen, insbesondere Archive- und duale Initialpräfix-Verifikation. Neue optionale Edge-Variable TLN_LPT_ETH_ARCHIVE_RPC_URL (ETH-Archiv-URL); bestehende Provider-/Cron-/Supabase-Secrets nur serverseitig. Fehlender Archivzugriff lässt Ziel offen. Keine Secrets in ZIP oder Konsole ausgeben. Keine neuen lokalen Laufzeitabhängigkeiten (Python 3 stdlib, Node 24, vorhandener Installer/Docker/CLI/SQL).
6. Lokale Team-Evidenz und Staging/Promotion gezielt kontrollieren; keine automatischen privaten Datenimporte. Datei logs/diagnostics/tln-team-evidence-1085-139928931.json auf dem Mac, SHA256 67b5a44486ce5dfdf38fef51e8e88b1cdb1979c2141e51da2a9cdd4327d7b08e. docs/diagnostics/tln-team-evidence-stage-1085.py erzeugt lokal Staging-SQL; vor Ausführung Inhalt und Scope prüfen. Promotion erst nach verifiziertem Staging mit service-only wallettracking_tln_graph_promote_evidence_1085, Anker 139928931. Keine künstliche Graph-Vollständigkeit setzen.
7. Erst nach abgeschlossener DEV-Abnahme: separates PROD-Backup, Freigabe, regulärer Migrations-/Datei-/Edge-Plan; eigene Cron-Freigabe erst nach produktiven Read-only-Kontrollen. Keine Freigabe in diesem Release.

## Historische Installationsdokumentation (bis 10.84)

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

## DEV – gezieltes Delta 10.83 → 10.84

Im Projekt `~/work/wallet-tracking`: `.venv/bin/python scripts/_wt-dev-install-live.py --install wt-update-10.84-20261215-142500.zip SHA256` (SHA256 aus Auslieferung). Vorhandene Infrastruktur/Abhängigkeiten beibehalten; DEV-Webserver gestoppt, Testsperre frei. Eine neue SQL-Migration `supabase/migrations/20261215134000_dao_wallet_price_targets_1084.sql`, Edge `dao-reward-refresh` (JWT OFF), beide geänderten TypeScript-Dateien und Dokumentation. Cron in DEV bleibt aus. SQL-Migration fügt nur service_role-Auswahl-RPC hinzu, verändert keine Fachdaten. Nach Installation gezielte Node-Tests mit vorhandener Node-Version, SQL-/Grant- und Edge-Integration prüfen. 26 Node-Tests im Teilquellbaum bestanden; vollständige Deno-Typprüfung und SQL-Ausführung noch nicht erfolgt. Kein neues Demopaket erforderlich.

## PROD – erst nach separater Freigabe

Das gleiche Delta ab 10.83 verwenden, DEV-Installer nicht gegen PROD starten. Bestehendes Backup/Rückfallverfahren, nur Job 17 pausieren, aktive DAO-Leases abwarten. Neue Migration einmal anwenden, nicht historische Migrationen erneut ausführen. Vollständigen bisherigen Edge-Quellbaum verwenden, beide TS-Dateien aus Paket übernehmen, nur `dao-reward-refresh` mit `--no-verify-jwt` deployen. GitHub-Dateien manuell übernehmen, Commit/Push. Ursprünglichen Cron-Zustand wiederherstellen; TLN/VOW bleibt aus. Danach realen Preisrückstand, Providerfehler und regulären DAO-Lauf kontrollieren; keine pauschale Datenänderung und keine Löschung der Kurshistorie. Aktuelles und vorheriges PROD-Paket behalten.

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

## DEV – reguläres kleines Delta

Im Projekt `~/work/wallet-tracking` mit `.venv/bin/python scripts/_wt-dev-install-live.py --install wt-update-10.83-20261215-075636.zip SHA256` (SHA256 aus der Auslieferung). DEV vollständig gestartet, Webserver aus, Testsperre frei. Keine parallelen Zugriffe. Keine neuen Abhängigkeiten; bisherige Neuinstallationsanleitung R2 gilt. Python 3.13.18, pglast 7.25, Docker/OrbStack, PostgreSQL 17.11, vorhandene Deno-Container, Node v24.12.0 im bisherigen DEV-Teststand. Keine neuen SQL-/Edge-/Cron-Schritte, vorhandene Migrationen bleiben registriert. Bestehende Installer-Prüfungen bleiben aktiv. Bei Fehler Journal/Backup/ZIP behalten, nicht blind wiederholen. Erfolgreiches ZIP nur nach geprüfter Sicherung/Staging und Protokollierung automatisch entfernen. Download ausschliesslich konkret benötigte Datei aus Projekt-Download oder ~/Downloads nach SHA-Prüfung übernehmen, niemals überschreiben.

## PROD – nur Vorbereitung, keine Ausführungsfreigabe

1. Aktiven PROD-Stand 10.78, Frontend/Git-Revision und Edge-Revisionen live bestätigen. Nur das PROD-Paket `wt-update-prod-10.83-20261215-075636.zip` verwenden. Originalpakete/Hashes und Zielmanifest prüfen. DEV-Installer niemals gegen PROD ausführen.
2. Aktuelle DB-/Cron-/Rollen-Sicherung, Wiederherstellbarkeit, separate Secrets-/Schlüsselsicherung und Git-/Edge-Rückfallstand verifizieren. Keine produktiven Secrets in dieses Paket oder in den Chat. Aktive Jobs, offene Leases, Schema/Funktionsdefinitionen, ACL und fachliche Fingerprints lesend prüfen. Migrationshistorie vor Ausführung abgleichen: 10.79 nicht erneut anwenden; bei Abweichung abbrechen und prüfen. Die Originalmigration besitzt einen Guard für die alten Funktionsdefinitionen.
3. JWT-Einstellungen laut PROD-Dashboard am 15.12.2026 bestätigt: DAO=false, TLN=false, wallet-private=false. Paketrevision R2 korrigiert ausschliesslich diese Deployment-Vorgabe und Installationsanleitung; App-Version, Build, Fachcode und SQL unverändert. Bestehende Secrets unverändert lassen. Serverinterne Autorisierung und Cron-Secret nach Deployment gezielt prüfen. Abhängigkeiten der Edge-Einstiegsdateien müssen aus dem tatsächlichen PROD-Quellbaum vollständig vorliegen. Das Delta enthält nicht die vollständigen Funktionsverzeichnisse.
4. Erst nach ausdrücklicher PROD-Freigabe betroffene aktive Jobs bedarfsgerecht pausieren, ursprünglichen Zustand sichern und laufende Arbeit beenden lassen. Die Cron-Liste ist eine Prüfliste, keine Aktivierungsanweisung. TLN/VOW-Reward-/Catchup-Jobs bis zur gesonderten Abnahme nicht aktivieren. Weitere abhängige Jobs anhand Live-Inventar prüfen.
5. Erst nach Freigabe die noch nicht angewendeten Originalmigrationen in Reihenfolge 20261210115500, 20261214200200 jeweils als eigene Transaktion ausführen (BEGIN/COMMIT enthalten); nach jeder Migration Ergebnis und Register/Nachweis prüfen. Keine historischen Migrationen wiederholen. Guard-/ACL-/Präzisionsfehler = Stopp. Keine Datenkorrektur oder Massen-Neuberechnung vorgesehen.
6. Nach SQL-Postcheck die drei vollständigen, geprüften Edge-Quellverzeichnisse mit bestätigter JWT-Konfiguration bereitstellen und Frontend/Git aktualisieren. API-/Auth-/Build- und fachliche Stichproben durchführen. Nur ursprünglich aktive, freigegebene Jobs wiederherstellen; bei Fehler stoppen, Rückfall anhand gesicherter Revision und Datenbankstand abstimmen. Keine unkontrollierte Wiederholung.
7. PROD aktuelles und unmittelbar vorheriges Release behalten. Produktive Freigabe/Installation erst nach separater Abnahme dokumentieren.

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

## Installationssperre und Prüfablauf

Dieses Paket ist zur DEV-Paketprüfung bestimmt. Die bestehende `_wt-dev-install.command` unterstützt nur `--check ZIP-DATEINAME SHA256`. Keine Dateien manuell in DEV oder PROD kopieren. Insbesondere enthält `js/app.js` die unveränderte Original-Browser-Konfiguration 10.78; DEV muss die lokale Konfiguration (URL, anon-Key, Redirect, Provider-Platzhalter) behalten. Kein Produktivzugriff aus DEV.

Für DEV 10.79-r2 ist die Migration `20261210115500_dao_exact_amount_precision_1079.sql` nachgewiesen und die beiden Edge-Patches sind vorhanden. Nicht erneut ausführen/deployen. Vor Übernahme der neuen Version muss der Installer die bestehende Referenz prüfen, Snapshot-Backup und Restore nachweisen, die lokale Konfiguration erhalten, Paketdateien gesichert übernehmen, danach den Gesamttest starten und erst nach Erfolg die neue Referenz erfassen. Bei Fehler keine Freigabe. Für spätere neue Migrationen ist eine transaktionssichere Migrationsverwaltung noch zu integrieren; diese SQL-Datei besitzt bereits BEGIN/COMMIT, nicht blind in eine zweite Transaktion einbetten.

PROD 10.78: keine Ausführung ohne frische Prechecks, nachgewiesene Backup-/Rollback-Möglichkeit, bestätigte JWT-/Cron-Konfiguration und ausdrückliche Freigabe. Die beiden Edge-Verzeichnisse sind vollständige Zielverzeichnisse des bestehenden Quellbaums, das ZIP enthält nur geänderte Einstiegsdateien; bestehende Abhängigkeiten bleiben erhalten. Die SQL-Migration enthält Guard und ACL-Prüfung. Niemals DEV-Daten oder Konfiguration nach PROD übertragen.

Download-Regel: nur die exakt benannten benötigten WalletTracking-Dateien nach erfolgreicher SHA-256-Prüfung aus `~/Downloads/` nach `~/work/wallet-tracking/download/` verschieben, nichts überschreiben, klare Fehler melden. Historische Installationsschritte unten nicht erneut ausführen.

---

**Historische Dokumentation – frühere Arbeitsanweisungen nicht erneut ausführen.**

# Installation – 10.78 lokal geprüfter Installationskandidat · 20261209-170852

RC2 (Build 20261209-165003): Deno 2.9.6 meldete beim Vergleich von 10.77 und RC1 jeweils dieselben zwölf Typfehler, keine neuen. Worker korrigiert: optionale Token-Metadaten, vollständige native Mint-Evidenz (fail closed), Preis-Preview-/Batch-Rückgabe, Paginierungsgrenze und optionale DAO-Backlog-Felder. Kein @ts-ignore, keine Änderungen an den drei SQL-Migrationen. 18 gezielte Node-Tests bestanden (davon fünf neue); Deno-Neuprüfung 2.9.6 / TypeScript 6.0.3 mit STATUS_RC2=0 und isolierter DAO-Worker-Funktionstest 8/8 beim Nutzer am 09.12. bestanden (echte AES-GCM-Testdaten, simulierte PostgREST-Antworten, kein Netzwerk, Cron-Authentifizierung). Live-Edge-/Provider-/Browser-Abnahme bleibt offen.

09.12.2026: Nutzerprotokolle bestätigen Backup inkl. interner Daten/Cron mit Prüfsummen; isolierter PostgreSQL 17.6 mit cron.launch_active_jobs=off; 94/94 Anwendungstabellen aus Schema-Dump wiederhergestellt (auth.jwt() aus Originaldefinition ergänzt); alle drei Originalmigrationen mit geprüften Hashes installiert; DAO 3/4 Kandidaten, beide Reservierungsphasen, RPC-Grants, Balance-Revision und RLS, 3/3 historische Cache-Zeilen unverändert, 7/7 SQL-Bestandsschutzprüfungen sowie zwei konkurrierende Verbindungen mit genau einer Lease bestanden. Kein vollständiger Daten-/Secrets-Restore, kein Live-Edge-/Provider-/Browser-Nachweis. Produktiver Precheck: 17 Wallets, 6 Benutzer, 1 leeres EVM-Feld, 121 Bestände, 55 Historienzeilen, 366 MiB, keine aktiven Leases. Vor Produktionsänderungen Precheck erneut ausführen und Fingerprints frisch sichern.

Nächster Schritt: Produktiven Precheck und Fingerprints unmittelbar vor der Umstellung erneut sichern, GitHub-/Edge-Rückfallstand und separate Schlüssel-/Secrets-Sicherung bestätigen, Wartungsfenster abstimmen. Erst nach ausdrücklicher Freigabe DAO-Job pausieren; danach Migrationen einzeln, Postcheck, Edge-Deploy und GitHub-Update gemäss INSTALL.md. Kein erneuter lokaler SQL-Import nötig. Dieses Paket enthält denselben geprüften Worker und dieselben drei Migrationen wie RC2, mit nachgeführter Dokumentation. Backup-Helper um interne und Cron-Daten erweitern bleibt offen.

**Gesperrt für ungeprüfte Produktivinstallation.** Delta auf 10.77 Build 20261208-112803; lokale SQL- und Node-Tests bestanden, keine produktiven PostgreSQL-Migrationen oder Deno-Deployments. Erst Testumgebung/Schema und Edge-Typprüfung abnehmen; danach produktive Schritte einzeln freigeben. Kein automatisches Zurücksetzen der DAO-Fehler vom 09.12., keine APTM-Kursdaten löschen.

## Reihenfolge (jeweils separat)

1. DB-/Auth-/Schema-Backup, GitHub- und Edge-Stand sichern; Restore separat prüfen. Ausserhalb 01:00–04:00 CH, keine laufenden Benutzeraktualisierungen oder Wallet-Änderungen. `tests/sql/1078_precheck.sql` rein lesend ausführen. Bei unverändertem Stand: 17 Wallets, 6 Benutzer, 1 leeres verschlüsseltes EVM-Feld, 121 Chain-Zeilen, keine aktiven Leases, DAO-Job aktiv und erwartetes altes Prädikat vorhanden. Ergebnisse/Fingerprints sichern. Bei Abweichungen stoppen.
2. Testumgebung: alle drei Migrationen, Rollen/RLS und Cache-/Lease-Tests bereits bestanden. Nicht erneut lokal anwenden. Deno-Typecheck RC2 und isolierter Edge-Worker-Funktionstest bestanden. Vollständiger Live-Lauf bleibt offen. Produktive Schritte nur nach erneuter ausdrücklicher Freigabe.
3. Nach ausdrücklicher Freigabe: `tests/sql/1078_pause_dao.sql` einmal ausführen, Drain/Leases nochmals prüfen. Nur produktiver DAO-Job wird pausiert, keine anderen Cronjobs. Maintenance nicht während Nachtfenster. Bei Störung pausiert lassen und Rückfall abstimmen.
4. `supabase/migrations/20261209090000_dao_evm_eligibility_1078.sql` einzeln anwenden. Danach separat `20261209090001_balance_revision_1078.sql`, danach separat `20261209090002_apertum_pair_evidence_1078.sql` (jeweils im selben Migrationsordner). Nicht mehrfach ausführen; bei Fehler stoppen.
5. `tests/sql/1078_postcheck.sql` einzeln ausführen: 16 DAO-Kandidaten bei unverändertem Bestand, DAO-Job noch aus, Prädikat neu, 0 Leases, 121 Chain-Zeilen, 0 neue Pair-Nachweise vor Nutzung, user_revision_read=true, anon_revision_read/user_dao_claim=false. Historie-/Cache-/Abschluss-Fingerprints identisch zum Precheck. Andere Werte klären.
6. Edge: ausschliesslich `supabase/functions/dao-reward-refresh/index.ts` aus dem Delta im bestehenden vollständigen Funktionsordner ersetzen. Bestehende Deploy-Einstellungen und Secrets behalten, keine andere Edge-Funktion ändern. Deno-Prüfung in vollständiger Umgebung vor Deploy. CLI-Deploy nur mit bisherigen verify_jwt-Einstellungen. Worker und Schema gemeinsam kompatibel halten.
7. Delta mit Stamm `wallet-tracking/` in bestehendes Repository übernehmen (kein doppelter Ordner, keine Seed-Datei auf Produktion ausführen). GitHub veröffentlichen erst nach Schema-/Edge-Prüfung. Browser vollständig neu laden; Version und Hilfe prüfen.
8. In Testumgebung gemischte Wallets, leere EVM-Adresse, falsches AAD/ungültige Adresse, 2’048-Blockgrenze und Fehler, Cache-Revisionswechsel, keine weiteren Chain-Aufrufe durch Balance-Polling, Benutzerwechsel, Parallelität, Providerfehler, historische Preise und Discovery prüfen. Im produktiven UI zunächst nur gezielte Tests ohne Störung; allgemeiner Refresh erst nach Freigabe. `tests/sql/1078_aptm_dependency_inventory.sql` rein lesend für spätere Preisarchivierung.
9. Nach bestätigtem Postcheck/Edge-Deploy und ausdrücklicher Freigabe `tests/sql/1078_resume_dao.sql` einzeln ausführen. Keine manuelle Nachholung/Änderung der heutigen Versuche. Nächster Nachtlauf: bei unverändertem Walletbestand Wallet 17/17, DAO 16/16, 6 Benutzerabschlüsse, 0 Fehler. Testwallet bis dahin behalten. Nachholung 09.12. gesondert ohne Duplikate planen. Heartbeat separat prüfen.

Rückfall: DAO-Job pausiert lassen, Fehler und aktuelle Nachweise sichern, alte Edge-/Frontend-Version nur mit geprüft kompatibler Schema-/Cron-Definition zurücksetzen; keine DROP-/DELETE-Automatik. Wiederanlauf erst nach expliziter Freigabe. Keine produktive Freigabe allein anhand der Node-Tests.


---

**Historischer Stand unten – keine aktuellen Arbeitsanweisungen.**

# Dokumentationsupdate zu 10.77 · 20261208-220857

**Nur Dokumentation, Hilfe, Admin-Anzeige und deren Cache-Versionen.** Keine neue Programmversion, keine SQL-Migration, kein Edge-Deploy. App-Build bleibt 20261208-112803.

1. ZIP entpacken und alle enthaltenen Dateien mit Stamm `wallet-tracking/` in das bestehende Repository übernehmen; keine doppelte Ordnerstruktur.
2. Browser neu laden. Hilfe, Admin-Dokumentation, Systemübersicht und Offene Punkte prüfen. Kein Datenrefresh erforderlich.
3. Weiterarbeit gemäss `docs/NEW_CHAT_HANDOVER.md` und `docs/audits/10.77-live-acceptance-20261208.md`.

10.77 (Build 20261208-112803) ist am 08.12.2026 installiert und teilweise live abgenommen. SQL-Migration, Nachprüfung, beide Rollback-Tests, beide Edge-Deployments, GitHub und Heartbeat-Konfiguration bestätigt. 120 Chain-Bestände / 16 Wallets initialisiert; Historie, Cache und Abschluss-Fingerprints bei Migration und Solana-Einzeltest unverändert. Solana- und Apertum-Einzelrefresh erfolgreich; neue Solana-Testwallet mit automatischer SOL-Ermittlung und 6/6 Discovery-Treffern. Noch keine Gesamtabnahme: Dashboard-Refresh, WSOL-Zeitgleichheit, Token-Metadaten/Standard-Token, Providerfehler/Parallelität live, Nachtjob und Heartbeat 09.12. offen. Testwallet noch vorhanden; erwartete Anzahl neu prüfen.

Live nachgetragen: neun Solana-Standard-Token, Wormhole ETH chain solana → sol (Stammdaten und technische Metadaten), Job 15 aus, Job 19 täglicher Log-Cleanup aktiv (06:25 UTC, Erfolg 7 Tage/Fehler 30 Tage), 34’841 gesicherte Cron-Protokolle gelöscht. DB 469 MiB/Cron 131 MiB weiterhin belegt, APTM-Historie 210 MiB unverändert. Physische Reserve prüfen; kein VACUUM FULL oder Löschen von Kursdaten ohne gesonderte Prüfung. Alchemy Usage HTTP 429 offen. Details und Nachweise: `docs/audits/10.77-live-acceptance-20261208.md`.

10.78 noch nicht programmiert. Priorität: Apertum-RPC-Limit 2’048 statt 50’000, keine übersprungenen Bereiche, historische Kursprüfung und gezielte Preisanker statt Vollhistorie; danach Solana-Metadaten, Discovery, Chain-/Mint-Integrität, Cron-/Speicheroptimierung. Alle alten Pendenzen bleiben bestehen. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

**Historische Installationsanleitung unten nur zur Referenz; 10.77 ist bereits installiert.** Keine Migrationen, Cron-Änderungen oder Edge-Deployments wiederholen.

---

# Update 10.77 · 20261208-112803

10.77 ist ein neu erstelltes Delta auf den am 08.12.2026 abgenommenen Produktivstand 10.76 (16/16 Wallets, 6/6 Benutzer-Snapshots, DAO 16/16, keine Fehler; Nutzerangabe). Das bisherige gesperrte 10.77-Paket darf nicht installiert werden.

Manuelle und nächtliche normale Bestandsabrufe verwenden denselben serverseitigen Worker. Pro Wallet und Chain werden ausschliesslich vollständige bestätigte Bestände atomar gespeichert; Fehler behalten Betrag und letzten erfolgreichen Zeitstempel bei, kennzeichnen aber den fehlgeschlagenen Versuch. Eine belegte Null ist gültig; fehlende Daten sind keine Null. Einzelaktualisierung über Datenstand pro Wallet bzw. Chain-Detail ohne globale Bestandsabfrage. Wallet-Lease (vier Minuten) mit Token-Fencing gegen verspätete Antworten; unterschiedliche Wallets unabhängig, Chains derselben Wallet konservativ serialisiert. Manuell 01:00–04:00 CH gesperrt. Historischer Tagescache, Historie und Abschlussnachweise bleiben getrennt; nur der Nachtjob finalisiert automatisch. Manuelle Bestandsaufnahme bleibt getrennt. Solana-Discovery erhält auch unbekannte Mints, ohne diese automatisch als sicher zu übernehmen. Heartbeat täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer). Kein Wechsel der Alchemy-Guard-Regeln.

Lokale Abnahme: 36 bestehende und 23 neue gezielte Node-Tests/Testsuiten bestanden. SQL-Ausführung, echte Parallelität, vollständige Deno-Typprüfung und reale Provider-/Browser-Abnahme ausstehend. Kein Produktionszugriff, keine Produktionsänderung. Details siehe docs/audits/10.77-wallet-chain-current.md.

## Installation – einzeln, erst nach Freigabe des jeweiligen Schritts

Ausserhalb 01:00–04:00 CH; Benutzer während der Umstellung nicht aktualisieren oder Wallets bearbeiten lassen. Produktivstand muss 10.76 sein. GitHub-Delta erst nach erfolgreichem DB-/Edge-Schritt einspielen. Kein `run_now`, keine eigenmächtige Cronänderung.

1. Vollständiges DB-Backup, GitHub-Stand und Edge-Dateien/Deployment sichern. `tests/sql/1077_precheck.sql` einmal ausführen und Ergebnis sichern. Erwartung bei unverändertem Bestand: 16 Wallets, 16 abgeschlossene Wallets, 6 Benutzerabschlüsse am 08.12., 0 aktive Leases. Bei Abweichungen stoppen und klären.
2. `wallet-private`: `supabase/functions/wallet-private/index.ts` ersetzen und deployen. Unveränderte Adressen behalten ihren Ciphertext; keine Secret-Änderung. Während des Übergangs keine Wallet-Änderungen.
3. `supabase/migrations/20261208111800_wallet_chain_current_1077.sql` einzeln ausführen. Transaktion; bestehende historische Daten werden nicht umgeschrieben. Initialisierung nur aus bestätigtem Tagescache mit originalem `updated_at`, keine Übernahme alter Browserbestände. Abweichende/fehlende Cachebestände nicht als Null ergänzen.
4. `tests/sql/1077_postcheck.sql` einzeln ausführen. Historie-, Tagescache- und Abschluss-Fingerprints müssen gegenüber Schritt 1 identisch sein, unvollständig/zeitfehler_seed/aktive_leases 0; user_read=true, anon_read/user_write/alter_browser_write/alter_cron_claim=false. Anzahl Chain-Zeilen abhängig von Wallet-Adressen.
5. `tests/sql/1077_balance_rollback.sql` einzeln ausführen. Test im Rollback; Fehler, verspätete Tokens, bestätigte Null und andere Chain/Wallet prüfen. Bei Fehler abbrechen. Danach separat `tests/sql/1077_rls_rollback.sql` ausführen (Rollen-/Zugriffstest, Rollback). Keine Testdaten behalten.
6. `wallet-daily-refresh`: gemeinsam `index.ts`, `solana-provider-1076.mjs`, `solana-diagnostic-1076.mjs` aus `supabase/functions/wallet-daily-refresh/` ersetzen und deployen. `supabase/config.toml`: `verify_jwt = false` für diese Function; Authentifizierung erfolgt im Worker (Cron-Secret bzw. geprüftes Benutzer-JWT). CLI aus dem Repo-Stamm: `supabase functions deploy wallet-daily-refresh --no-verify-jwt`; für wallet-private bestehende Deployment-Einstellungen beibehalten. Keine Secrets ändern. Jobs 6/15/16/17 unverändert.
7. Alle Dateien des Delta-ZIP mit Stamm `wallet-tracking/` in das vorhandene Repo übernehmen, inklusive `.github/workflows/supabase-heartbeat.yml` im Repository-Stamm. Keine doppelten Verzeichnisse. Browser vollständig neu laden; Version 10.77, Hilfe, Admin und Wallet-Datenstand prüfen. Bestehende GitHub-Secrets beibehalten.
8. Manuelle Abnahme: eine Solana-Chain aktualisieren (positive und bestätigte leere Wallet), Apertum und andere repräsentative Chains prüfen, Datenstand nach Reload vergleichen. Nur gezielte Wallet/Chain darf einen neuen Bestandszeitstempel erhalten. Solana-Discovery mit unbekannten Mints und sicher/spam prüfen. Bei Fehler bisheriger Betrag und Erfolgszeitstempel unverändert, Versuch und Fehler sichtbar. Fehlende Chain darf Gesamtsumme nicht als vollständig erscheinen lassen. Echte Provider-Fehler/Parallelität bevorzugt in Testumgebung simulieren; keine künstliche Produktionsstörung. Zwei Sitzungen: gleiche Wallet blockiert, unabhängige Wallets zulässig, verspätete Antwort nicht publizierbar. Wallet-Adresse ändern und löschen nur mit Testwallet; Historie-/Abschlussnachweis erneut mit Schritt 4 lesend vergleichen.
9. Am 09.12. nach 04:00 CH Tagesjob, Wallet-Cache und Benutzerabschlüsse, DAO-Job separat prüfen (bei gleichem Bestand 16/16, 6/6, DAO 16/16, keine Fehler). Automatischen GitHub-Heartbeat nach 04:17 CH prüfen (geplanter UTC-Takt, Ausführung kann verspätet sein), HTTP 200. Alchemy-Usage weiterhin HTTP 429 offen; Dashboard-Verbrauch manuell überwachen. Keine Freigabe ohne Live-Abnahme.

## Stopp/Rückfall

Bei Fehler Installation stoppen, keine alte Browser-Snapshot-Schreibfunktion blind reaktivieren. Falls Worker-/Schema-Inkompatibilität entsteht, weitere Aufrufe unterbinden (Job 6 nur nach ausdrücklicher Freigabe vorübergehend deaktivieren), Browserzugriffe pausieren; gesicherten 10.76-Stand koordiniert wiederherstellen. Vor Rückfall neue bestätigte Bestände und historische Nachweise sichern; keine DROP-/Datenlöschoperation automatisch. SQL-Skripte einzeln, nicht gesammelt ausführen. Wiederanlauf erst nach Prüfung des kompatiblen Schemas und der alten RPC-Rechte.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# Update 10.76 · 20261207-213726

Delta auf 10.75. 10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. Produktionsvorschau und Nachtlauf noch offen. Browser-Solana-Aktualisierung bleibt Alchemy-abhängig und kann Token-Programmfehler als leere Liste behandeln; separat nachhaltig korrigieren. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln.

Heartbeat: anonymer, tabellenfreier RPC wallettracking_heartbeat, SECURITY INVOKER, EXECUTE nur anon; GitHub Actions täglich 03:00 UTC (04:00 CH Winter/05:00 Sommer), manuell HTTP 200 bestätigt. Automatischer Lauf und Einfluss auf Supabase-Inaktivität noch offen.

1. Backup und bisheriges Edge-Deployment sichern. Keine laufende Job-6-Verarbeitung; ausserhalb 01:00–04:00 CH installieren. Keine Cronänderung.
2. Migration `supabase/migrations/20261207213726_solana_daily_provider_1076.sql` einzeln ausführen und Chain-Konfiguration prüfen. Sie ändert nur sol.rpc_url von NULL auf den getesteten öffentlichen Endpunkt (bereits gleicher Wert erlaubt); abweichende Konfiguration bricht ab.
3. Edge Function `wallet-daily-refresh`: `index.ts`, `solana-diagnostic-1076.mjs`, `solana-provider-1076.mjs` gemeinsam ersetzen/deployen. Keine Secrets ändern. Vorschau `mode=solana-production-preview-1076` mit user_id und wallet_id über vorhandenes Server-Secret; keine Queue-/Snapshot-Schreiboperation, bestehende Token-Metadatenauflösung kann ihren technischen Cache pflegen. Erwartet provider=independent und 0.049902684 SOL für die erste Referenzwallet, sofern Bestand unverändert. Zweite leere Wallet ebenfalls prüfen. Bei Fehler nicht blind freigeben; vorherigen Worker zurückdeployen, sol.rpc_url nur nach Prüfung auf vorheriges NULL zurücksetzen. Kein produktiver Test mit run_now ohne gesonderten Auftrag.
4. Migration `supabase/migrations/20261207213727_wallettracking_heartbeat_1076.sql` separat ausführen (bereits live erprobte Funktion, keine Änderung der Tabellenrechte). Prüfen: anon EXECUTE, authenticated/service_role kein EXECUTE, SECURITY INVOKER.
5. GitHub-Delta übernehmen, inklusive `.github/workflows/supabase-heartbeat.yml` im Repository-Stamm (GitHub-Secrets unverändert). Browser laden und Version/Hilfe/Admin prüfen. Job 6/15/16/17 bleiben aktiv; übrige unverändert.
6. Nach 08.12. 04:00 CH Tagesqueue, 16 Wallets/6 Benutzer sofern unverändert, beide früher fehlgeschlagenen Solana-Wallets, Cache, Finalisierung, Fehler, Alchemy-Verbrauch und DAO-Job getrennt prüfen. Kein Nachtragen falscher historischer Stichtage. Automatischen Heartbeat prüfen. Öffentlicher RPC ohne Verfügbarkeitsgarantie; Wallet-Adressen werden zur Bestandsabfrage an diesen Anbieter übermittelt. Keine Deno-/PostgreSQL-Live-Prüfung im lokalen Build; End-to-End-Abnahme offen.

Lokale Abnahme: 36 gezielte Node-Tests/Testsuiten erfolgreich (30 Solana-Diagnose-, Provider-, Produktionspfad- und Autorisierungstests, sechs bestehende Tagesjob-/Metadatenprüfungen). Der historische Metadaten-Test 808 hatte bereits im Basisstand eine VM-Fetch-Rekursion; Test-Harness auf Modul-Scope korrigiert, fachliche Assertions unverändert. JS-/TS-Syntax und generierte Markdown-Dokumente geprüft. Keine vollständige Deno-Typprüfung, keine lokale PostgreSQL-Ausführung. Live-Produktionsvorschau und Tageslauf ausstehend.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# Update 10.75 · 20261207-201952

10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert.

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Installation: Backup; einmal `supabase/migrations/20261207201952_alchemy_manual_monitoring_1075.sql` ausführen (identische Guard-Logik bereits live, keine Daten-/Cronänderung), danach GitHub-Delta übernehmen, Browser neu laden. Guard-Status und beide Admin-Anzeigen prüfen. Kein Edge-Deploy. Jobs unverändert. Ein SQL pro Schritt.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# Update 10.74 · 20261207-104718

Delta auf 10.73. Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen.

1. Job 13/17/18 aus lassen, keine aktiven DAO-Leases/HTTP-Aufträge, keine laufenden Browser-Ownership-Refreshs; andere Jobs nicht ändern. Backup vor Migration.
2. Genau eine Migration ausführen: `supabase/migrations/20261207104718_nft_wallet_integrity_1074.sql`. PostgreSQL 15+ und btree_gist (Schema extensions bzw. public) erforderlich. Bei abweichenden Duplikaten, FK-/Range-/Lock-Fehlern: gesamte Transaktion abgebrochen, nicht blind wiederholen.
3. Datenbankabnahme, zuerst `tests/sql/1074_postcheck.sql`: 130 Ownership-Zeilen und 3’134 Claims bei unverändertem Bestand, 25 validierte Wallet-FKs, ein Snapshot-FK, vier Schutz-Constraints und zwei gültige Unique-Indizes. 117 Referenzclaims, 0 ausserhalb Besitzzeitraum, 12449.383856160335229 APTM und 8395.9044049790230231 USD bei unverändertem Bestand. Danach getrennt `tests/sql/1074_rls_fk_rollback.sql`, `tests/sql/1074_ownership_rpc_rollback.sql` und `tests/sql/1074_completed_claim_rollback.sql` (jeweils ein Skript). Positive RPC-Tests können Sequenzlücken verursachen. `1074_rpc_midwrite_rollback_STAGING_ONLY.sql` ausschliesslich in einer Testdatenbank, da absichtlicher Constraint-Fehler nach DELETE und Tabellensperre. Alle SQL-Tests bisher nur vorbereitet.
4. Dateien auf GitHub übernehmen, Browser neu laden. Kein Edge-Deploy nötig; Worker/RPC-Vertrag bleibt 10.73. Keine Secrets ändern.
5. Browser CAS, konkurrierende/fehlerhafte Perioden, Benutzerisolierung, Wallet-/Account-Löschung mit Testkonto, wiederholte Verarbeitung, neue Wallet/Claim und abschliessenden DAO-Abnahmelauf prüfen. Job 17 erst danach freigeben, Job 18 nur für begrenzten Test.

Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme.

10.75 geplant: Tagesjob 07.12. 14/16 Wallets, 4/6 Benutzerbestände; beide Solana-Wallets dreimal durch Alchemy Guard blockiert, alle 14 erfolgreichen Cache-Einträge erhalten. Sechs betroffene Tage mit 12 fehlenden Benutzerbeständen; 02./03.12. keine nächtlichen Job-6-Protokolle, Deaktivierung nicht bewiesen. Retention 7 Tage täglich, bis 365 wöchentlich, danach monatlich bestätigt. Solana-Fallback, Sperr-/Retry-Logik, Nachholung ohne verfälschte Stichtage, Überwachung und Vollständigkeitsanzeige offen. Alchemy 10.72: sechs Fehler, Provider 429, 120 Min. Backoff, Guard usage-stale; 60 Min., Retry-After, Erholung und UI offen. Job 16 unverändert.

Verbindlich: Ein SQL-Skript pro Schritt. Jede Datenkorrektur mit Programmursachenprüfung, nachhaltiger Korrektur, Bestands-/Regressionstest und Live-Abnahme. Hilfe, Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe synchron halten.

Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert.


---

# Update 10.73 · 20261207-080932

Delta auf 10.72. Stand 06.12.2026 22:48 CH: 15/16 Wallets abgeschlossen, 0 registrierte Ausführungsfehler, keine Leases; Reto 21 offen (6 Bots, kein Besitzzeitraum trotz übereinstimmendem letztem Transfer-Empfänger). Systemweite Abfrage 07.12. ergab nur dieses Wallet für das konkrete Fehlerbild. Job 17 bleibt aus, Job 18 zeitlich abgelaufen, active-Flag vor Migration prüfen. Alchemy 10.72 installiert, Request 20489: Provider 429, Fehler 1, 30 Min. Backoff und erneute Abfrage verhindert; Job 16 wieder aktiv. Weitere Backoff-Stufen, Retry-After, Wiederherstellung, Admin-Anzeige, Guard-Callsite-Audit und nächtlicher Tagesjob offen.

1. Job 17 deaktiviert lassen; Job 18 deaktivieren (ggf. Job 13/alter DAO-Testjob prüfen). Keine aktiven DAO-Leases/HTTP-Aufrufe bestätigen; übrige Jobs unverändert.
2. Migration `supabase/migrations/20261207080932_dao_ownership_recovery_1073.sql` installieren, SQL-Funktionen/Rollen und Kandidaten-Spalte prüfen. Migration führt keine Besitz-/Claim-Reparatur aus.
3. Edge Function `dao-reward-refresh` deployen, beide Dateien ersetzen: `supabase/functions/dao-reward-refresh/index.ts` und `supabase/functions/dao-reward-refresh/ownership-history-1073.js`. Keine Secrets ändern.
4. GitHub-Dateien aus Delta übernehmen. Browser neu laden.
5. Kontrolliert aktuelle Tagesqueue aufbauen und einen guarded Worker-Schritt ausführen (ein SQL pro Test). Vor-/Nachwerte der Besitzperioden, Claim-Zahl, Original-Wei, Preis, Duplikate und historischen Bezug prüfen. Danach begrenzte Abnahme der aktuellen Tagesqueue; historischen 06.12.-Eintrag nicht blind umschreiben.
6. Browser-Ownership-Neuaufbau (inkl. Konflikt/Rollback), neue Wallet, neuer Bot, negative Historienfälle und Wiederholung prüfen; Job 17 erst nach Abschlussaudit aktivieren, Testjob deaktivieren.

Lokale Abnahme: 80 gezielte Node-Tests bestanden (44 DAO-/Worker-Tests inkl. 12 neue Tests für Historienlogik und statische SQL/Worker/Browser-Verträge, 10 Hilfe-/Dokumentationstests und 26 Systemübersichtstests); JS- und TS-Syntaxprüfung. Keine lokale PostgreSQL-Ausführung und keine vollständige Deno-Typprüfung. SQL, Rollen, Browser-CAS/Rollback und echte Explorer-Antworten müssen vor produktiver Freigabe in Supabase bzw. Browser geprüft werden.

Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen.

---

# Update 10.72 · 20261206-224134

Delta auf 10.71. Job 16 zunächst deaktivieren und laufende Verbrauchsabfrage auslaufen lassen. Migration `supabase/migrations/20261206224134_alchemy_usage_backoff_1072.sql` installieren und prüfen; nur `supabase/functions/alchemy-usage-refresh/index.ts` ersetzen/deployen. GitHub-Dateien aktualisieren. Autorisierten Verbrauchstest auslösen, gespeicherten separaten Fehlerstatus und Backoff prüfen; Job 16 erst nach Prüfung aktivieren. Keine Secrets ändern, Guard nicht lockern. Job 17 aus, DAO-Abnahme separat. Verbindliche Release-Regel: Bei jedem Release Hilfe inklusive Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Chat-Übergabe prüfen und betroffene Inhalte synchron aktualisieren.

---

# Update 10.71 · 20261206-222526

Delta auf 10.70. Zuerst `supabase/migrations/20261206222526_admin_system_overview_schedule_1071.sql` ausführen, danach GitHub-Dateien veröffentlichen. Admin → Systemübersicht: aktive/inaktive Jobs, CH-Zeitfenster, Testgrenzen, mögliche nächste SQL-Takte, Aufgaben und Datenbereiche prüfen; Status gegen SQL vergleichen. Admin-Negativtest offen. Keine Edge-, Secret- oder Cronänderung. Job 18 unverändert, Job 17 aus bis Abnahme.

---

# Update 10.70 · 20261206-221126

Delta auf 10.69. Zuerst nur `supabase/migrations/20261206221126_admin_system_overview_1070.sql` ausführen, danach Admin-/Nicht-Admin-Berechtigungen prüfen und GitHub-Dateien veröffentlichen. Admin → Systemübersicht: heutigen/historischen Tag, Status aktualisieren, DAO-Queue gegen SQL vergleichen, Cron-/Alchemy-/Cache-Status und technischen Funktionsbaum/Request-Audit prüfen. Keine Edge-, Secret- oder Cronänderung. Job 18 läuft unverändert; Job 17 aus. Keine Provider-Abfrage.

---

# Update 10.69 · 20261206-215058

Delta auf 10.68. Zuerst Job 18 deaktivieren und keine aktiven DAO-Leases oder laufenden HTTP-Aufrufe bestätigen; Job 17 bleibt aus. Dann `supabase/migrations/20261206215058_dao_daily_capacity_1069.sql` ausführen, Edge `supabase/functions/dao-reward-refresh/index.ts` ersetzen/deployen, ZIP-Dateien veröffentlichen. Secrets unverändert. Kontrollierter manueller Aufruf des bestehenden Modus `cron-daily-step-1063`, Batch-Telemetrie und Queue prüfen, danach separater befristeter Abnahmetest mit neuer Schrittgrenze 256. Kein alter Testjob mit 32er Filter reaktivieren. Job 17 erst nach Abschlussaudit freigeben.

---

# Update 10.68 · 20261206-213941

Delta auf 10.67. Alle Dateien veröffentlichen. Keine SQL-/Edge-/Cron-Änderung. Job 18 unverändert, Job 17 bis zur Abnahme aus. Im Browser gespeicherte Stichtage mit eigenen, allen und fremden Wallets prüfen; Auswahlwechsel, leere Ergebnisse, Excel/PDF, Kursrefresh und erst danach gezielte Neuberechnung prüfen. Alte Coverage ohne passenden Scope wird nicht übernommen.

---

# Update 10.67 · 20261206-212640

Delta auf 10.66. Alle mitgelieferten Dateien veröffentlichen. Support & Hilfe, acht Kapitel, Artikelsuche, Entdecken & prüfen und Fragezeichen per Hover, Fokus und Antippen prüfen; dynamisch geladene DAO1/TLN-Titel und mobile Darstellung prüfen. Keine SQL-/Edge-/Secret-/Cron-Änderungen. Job 18 unverändert; Job 17 bis zur Abnahme deaktiviert.

---

# Update 10.66 · 20261206-211752

Delta auf 10.65. Alle mitgelieferten Dateien veröffentlichen; Admin → Dokumentation, Suche, Themenfilter, aufklappbare Artikel, Exportwerkzeuge, Version und Nicht-Admin-Ansicht prüfen. Keine SQL-, Edge-, Secret- oder Cron-Änderung. Job 18 und Job 17 unverändert. `node tools/sync-admin-documentation.mjs --check` und `node tools/sync-open-items.mjs --check` prüfen die synchronen Markdown-Quellen.

---

# Update 10.65 · 20261206-211333

Nur Dateien des Delta-ZIP auf GitHub veröffentlichen. Browser neu laden; Version 10.65, zentrale Hilfe, DAO1-Hilfe, TLN/VOW-Hilfe, Suchfilter, Themenfilter und Mobilansicht prüfen. Keine SQL-Migration, Edge-Deployments, Secrets oder Cronjob-Änderungen. Job 18 läuft unverändert, Job 17 bleibt bis Live-Abnahme aus.

---

# Update 10.64

**Build 20261206-205943 · 06.12.2026 20:59:43 CET**

Nur Web-/Dokumentationsdateien aus dem Delta veröffentlichen, keine SQL-Migration, kein Edge-Deployment. Job 18 unverändert lassen, Job 17 bis zur Abnahme deaktiviert. Admin → Offene Punkte, Filter und Versionsanzeige prüfen. Synchronisation: `node tools/sync-open-items.mjs --check`.

---

# WalletTracking – Installation und Betriebsfreigabe

## Update 10.63 · Build 20261206-203526

Delta ab 10.62 Build 20261206-195917. Neuer produktiver DAO-Tagesworker, vorerst deaktiviert.

1. Ausschliesslich `supabase/migrations/20261206203526_dao_daily_worker_1063.sql` in Supabase SQL Editor ausführen. Die Migration ersetzt zwei DAO-Reservierungs-RPCs und installiert `dao-reward-daily-1m` **inaktiv** in einer Transaktion. Kein Netzwerkaufruf bei Installation. Job 6/13, Alchemy und historische Queue-Zeilen bleiben unverändert.
2. Separat `sql/maintenance/dao-daily-worker-preview-1063.sql` ausführen; neuer Job muss inaktiv sein, Job 6 aktiv, Job 13 inaktiv. Vault-Namen und Wallet-Anzahl prüfen; keine Secrets ausgeben.
3. Edge Function `dao-reward-refresh` deployen: nur `supabase/functions/dao-reward-refresh/index.ts` ersetzen, alle Begleitdateien beibehalten. `verify_jwt=false` unverändert; eigener DAO-Cron-Secret-Check bleibt zwingend. GitHub: `index.html`, SQL, Tests und Dokumentation veröffentlichen.
4. Edge-Secret-Schalter `DAO_REWARD_ENABLE_DAILY_WORKER_1063` zunächst nicht setzen (oder `false`). Bestehende `DAO_REWARD_ENABLE_LIVE_WORKER=false` und `DAO_REWARD_ENABLE_MULTI_WALLET_TEST=false` für Produktion sicherstellen. Auth-Check über vorhandenen Vault-Secret, ohne Queue-Writes. Danach neuen Schalter explizit auf `true` setzen und einzeln einen authentifizierten `cron-daily-step-1063`-Aufruf via pg_net absetzen; HTTP-Antwort separat auslesen. Ein manueller Aufruf ausserhalb 01–04 Uhr ist für kontrollierte Abnahme zulässig; die geplanten Aufrufe bleiben auf dieses Fenster begrenzt. Keine alten Rehearsals parallel.
5. Erst nach kontrollierter Einzelstep-/Mehrwallet-Abnahme den neuen Job separat aktivieren (über ermittelte Job-ID, nicht fest kodiert). 01:00–04:00 Europe/Zurich, minütliche Prüfung, maximal ein gültiger DAO-Lease. Keine HTTP-Aufrufe bei kompletter Queue oder aktivem Lease. Bei Störung neuen Cronjob deaktivieren und Produktionsschalter `false`; keine anderen Jobs ändern.
6. Queue je Wallet, Reto (581 Kandidaten; Readiness 0/0 am 06.12.), aktuelle Referral-Abdeckung, neue Claims, Wallet-Erstimport und Finanz-/Duplikataudit abnehmen. Historisches `blocked` vom 25.11. bleibt erhalten.

**Betriebsdetails:** Wiederverwendung von zwei Phasen und Readiness aus 10.62. Service-role und Swiss-day-Prüfungen bleiben bestehen. Gemeinsamer transaktionaler Advisory-Lock plus projektweite Prüfung aktiver Leases in beiden Reservierungs-RPCs. Lease jetzt 10 statt 4 Minuten, damit langsame Aufrufe weniger leicht überlappen; nur gültige Queue-Leases sind damit exklusiv, keine allgemeine Sperre gegen Browser-Refresh oder einen nach Lease-Ablauf noch laufenden externen Prozess. Abgelaufener heutiger Lease wird einmal als technischer Fehler gezählt, danach gegebenenfalls erneutes Staging; höchstens 3 Fehler und 32 Schritte pro Tag. Nicht abgeschlossene Fälle mit ausgeschöpftem Schrittbudget werden als `blocked` sichtbar. Nächster Tag erstellt eigene Zeilen; dauerhafte Raw-Checkpoints bleiben erhalten. Keine automatische Rücksetzung eines blockierten Tages; gezielter Wiederanlauf am selben Tag bleibt offen. Maximal ein neuer nativer Claim pro Reward-Aufruf. Keine eigenständige Referral-Buchung oder Partnerkaufprüfung. Preis-/Bot-/Evidence-Gates unverändert. Lokale Tests, keine produktive SQL-/Edge-Ausführung, keine Deno-Volltypprüfung.


**Lokale Abnahme:** 28 gezielte Node-Tests (8 neue, 20 bestehende), TypeScript-Strip-/Syntaxprüfung bestanden. SQL-Checks statisch, keine PostgreSQL-Live-Ausführung, keine vollständige Deno-Typprüfung.

---


## Update 10.62 · Build 20261206-195917

Delta ab 10.61 Build 20261206-185948. Funktionskorrektur für dauerhaft auf `pending` verbleibende Kandidaten trotz vorhandener kanonischer nativer Miner-Claims. Installation und Live-Abnahme noch offen.

1. **Nur zuerst SQL:** In Supabase SQL Editor `supabase/migrations/20261206195917_dao_existing_claim_sync_1062.sql` einmal ausführen. Die Migration ersetzt/erstellt Funktionen, ändert noch keine Datenzeilen, Cronjobs oder Alchemy-Sperren.
2. Danach separat `sql/maintenance/dao-existing-claim-sync-preview-1062.sql` ausführen. Vor weiteren Deployments erwarten wir für die geprüfte Wallet 37 synchronisierbare offene Kandidaten und 0 nicht synchronisierbare offene `pending`-Kandidaten, sofern der Bestand unverändert ist. Bei Abweichung zuerst die zusätzlichen Identitäts-, Block- und Preisprüfungen untersuchen. Das Preview verändert keine Datenzeilen, nimmt nur kurzzeilige Datenbanksperren.
3. **Edge Function `dao-reward-refresh`:** ausschliesslich `supabase/functions/dao-reward-refresh/index.ts` ersetzen; alle vorhandenen Begleitdateien im Funktionsordner für den Deploy erhalten. Funktion neu deployen. Kein neues Secret/keine Änderung der Cron-Konfiguration.
4. **GitHub:** `index.html`, `projects/dao1/dao1.js` und die mitgelieferten Dokumentations-/Test-/SQL-Dateien unter `wallet-tracking/` veröffentlichen. Version/Build kontrollieren; Browser neu laden.
5. Einmal «Daten aktualisieren» für die geprüfte Wallet, danach Kandidaten- und Finanz-Audit separat. Dieselbe Wallet erneut aktualisieren: keine zusätzlichen Claims, keine geänderten Reward-/Preis-/Wei-Werte, neuer Markierungszähler 0. Anschliessend serverseitigen Einzelwallet-Lauf, neue Claims und Erstimport einer Wallet abnehmen. Automatische Mehrwallet-Tagesqueue bleibt eigener offener Abnahmepunkt.

Die normale und die abgesicherte bisherige Markierungsfunktion nutzen dasselbe SQL-Prädikat; der Browser ruft eine auf den angemeldeten Eigentümer und dessen Wallet begrenzte RPC auf. Kein direkter Kandidatentabellen-Zugriff für Browser. Der Edge Worker synchronisiert vorhandene Claims vor der Kandidatenauswahl und in seinem nicht rein-stagenden Importpfad. Die reine Raw-Staging-Phase bleibt unverändert. Es werden maximal 500 eindeutige Kandidaten je RPC markiert, ohne neue Claim-Zeilen. Ein voller Batch in der Staged-Queue zählt als Fortschritt innerhalb des bestehenden 32-Schritt-Budgets. Nur `canonical_existing_verified` und `canonical_existing_checked_at` werden geschrieben. Dies bestätigt den bereits gespeicherten kanonischen Bestand, keine neue unabhängige Blockchain-Besitzprüfung. Unklare, klassifizierte, nicht-native, unbewertete und manuell bewertete Fälle bleiben unberührt. Für die Legacy- und APTM-Miner-Selektoren werden vorhandene kanonische Claims, Wallet-/Block-/Bot-Zuordnung, Flow-Key, exakter Wei-Rohbetrag und konsistente USD-/Preismetadaten verlangt; APTM-Miner zusätzlich Call-Argument und Contract. Der Vergleich gerundeter Anzeige-/Claimwerte nutzt die geprüfte absolute Toleranz von 1e-12 APTM/USD; Wei selbst bleiben exakt. Keine zusätzlichen Blockchain-/Alchemy-Abfragen für die Synchronisierung.

Lokale JS/TS-Syntaxprüfung und gezielte Regressionstests bestanden. PostgreSQL-Migration, Berechtigungen und Deno-Volltypprüfung nicht lokal ausgeführt; Live-Preview und Abnahme sind zwingend. Die 37 Kandidaten wurden in der produktiven Datenbank noch nicht verändert.

## Update 10.61 · Build 20261206-185948

Delta ab 10.60 Build 20261206-184239. `index.html` und `projects/dao1/dao1.js` veröffentlichen. Keine SQL-Migration und kein Edge-Deployment.

Der DAO-Tageslauf und das Laden der Dashboard-Projektübersicht prüfen fällige Partnerkäufe für beide DAO-Systeme. Basis sind die gespeicherten Team-Bäume der verbleibenden Root-DIDs. Fehlende oder fehlgeschlagene Prüfstände werden erneut bearbeitet. Erfolgreich geprüfte Wallets werden frühestens nach 24 Stunden erneut geprüft. Nach Wallet-Löschung baut die Übersicht den betroffenen Kaufcache beim nächsten Laden im Hintergrund neu auf. Der Browser muss dafür geöffnet sein.

Live-Abnahme mit einem vorhandenen Partnerkauf und einem Reload nach geleertem Cache. Der serverseitige Supabase-Cron enthält diesen Browser-Lauf nicht.

## Update 10.60 · Build 20261206-184239

Delta ab 10.59. `index.html`, `projects/dao1/dao1.js` und `projects/tln-vow/tln-vow-discovery.js` veröffentlichen. Keine SQL-Migration und kein Edge-Deployment.

Die historische Partner-DID-Zuordnung akzeptiert einen belegten Kauf in derselben Transaktion (`purchase_same_tx`). Nach dem Laden der Partnerdetails wird die Dashboard-Liste aus dem aktualisierten Erwerbscache nachgeladen. Für die Live-Abnahme die Details eines Downline-Partners mit einem bekannten Bot-Kauf laden und den Kauf in «Letzte Partneraktivitäten» prüfen.

In «Letzte Partneraktivitäten» erscheinen beim Dashboard-Start die im Team-Baum gespeicherten Partnernamen. DAO1/APTMDAO verwendet die jeweilige DID, TLN/VOW die TLN-ID oder Wallet-Adresse. Live mit einem benannten Partner prüfen.

Die DAO-Aktivitätenliste schliesst eigene Wallets aus. Im Login nur verwaltete fremde Wallets bleiben für belegte Partnerkäufe sichtbar. Live-Abnahme mit MineBot #37170 und Legacy-DID #25903.

Im Team-Baum von DAO1 und APTMDAO ergänzt «Partnerkäufe aktualisieren» den Dashboard-Bestand für die ausgewählte Root-DID bzw. alle eigenen Root-DIDs. Der Lauf prüft die aufgelösten fremden Partner-Wallets in Dreiergruppen und lädt danach die Dashboard-Liste neu.

DAO1 (alt) übernimmt bei `eth_getLogs` das vom RPC gemeldete Blocklimit und wiederholt das abgelehnte Fenster ab demselben Startblock.

Fortschritt und Abschluss von «Partnerkäufe aktualisieren» bleiben beim Neuzeichnen des Team-Baums sichtbar. Während des Laufs bleibt der Button gesperrt.

## Update 10.59 · Build 20261206-165748

Delta ab 10.58. `index.html`, `js/app.js` und `projects/tln-vow/tln-vow-discovery.js` veröffentlichen. Keine SQL-Migration, kein Edge-Deployment.

«Letzte Partneraktivitäten» startet zugeklappt und zeigt aufgeklappt bis zu 30 bestätigte Aktivitäten aus den Projekten, neueste zuerst. Beim Neuzeichnen des Dashboards bleibt der aktuelle Klappzustand erhalten.

## Update 10.58 · Build 20261206-163537

Delta ab 10.57. `index.html` und `projects/tln-vow/tln-vow-discovery.js` veröffentlichen. Dashboard neu laden. Keine SQL-Migration, kein Edge-Deployment.

«Letzte Partneraktivitäten» lädt bestätigte TLN/VOW-Stakings aus dem gespeicherten Team-Lifecycle bereits beim Dashboard-Start. Live prüfen, ob ein bekannter Partner-Stake direkt nach dem Laden auf der Startseite erscheint. DAO-Bot-Erwerbe werden separat geprüft.

## Update 10.57 · Build 20261206-161721

Delta ab 10.56. `index.html` und `projects/dao1/dao1.js` veröffentlichen. Die SQL-Migration aus 10.56 muss installiert sein. Keine neue SQL-Migration und kein Edge-Deployment.

DAO1 → Transaktionen → «Alle Apertum-Wallets» wählen, dann «Fehlende historische Preise ergänzen» einmal anklicken. Der Lauf verarbeitet die gespeicherten Transaktionen der gewählten Wallets unabhängig vom Datums- und Typfilter. Browser-Tab bis zur Abschlussmeldung offen lassen. Vorhandene Kurs- und USD-Werte werden erhalten. Lücken ohne exakten Nachweis bleiben offen. Bei Abbruch dieselbe Aktion erneut starten. Das Statusfeld meldet ergänzte und noch offene Transaktionszeilen, die Kacheln zeigen die getrennten Kurs- und Gaszähler im aktuellen Ansichtsfilter.

Der Lauf ergänzt Transaktionsfelder einschliesslich Gas-USD. Er ändert keine Claim-Auszahlungsflows. Anschliessend den normalen Refresh mit einer neuen Transfer-Transaktion prüfen.

## Update 10.56 · Build 20261206-160519

1. In Supabase `supabase/migrations/20261206160519_dao_transaction_prices_1056.sql` einmal ausführen.
2. `index.html` und `projects/dao1/dao1.js` veröffentlichen. Kein Edge-Deployment.
3. Für den Altbestand `sql/maintenance/dao-apertum-price-backfill-1056.sql` separat einmal im SQL Editor ausführen. Das Skript ist auf den Eigentümer der geprüften Wallet begrenzt und korrigiert mit vorhandenen Kursen und Ankern.
4. In DAO1 → Transaktionen jeweils eine Apertum-Wallet auswählen und «Daten aktualisieren» ausführen. Die neue Bewertung ergänzt fehlende Felder zuerst aus bestehenden Kursen und Ankern, danach prüft sie bis zu 32 weitere Zielblöcke pro Wallet und Lauf. Offene Blöcke erneut schrittweise prüfen. Die Installation der SQL-Funktion führt selbst noch keinen Backfill aus.

Erstimport und Refresh führen die Bewertung für alle Transaktionstypen aus. Bestehende USD-Werte, manuelle Preise, Pre-Launch und Claim-Buchungen werden geschützt. Live-Abnahme mit einer regulären Transaktion und einem Wiederholungslauf steht aus.

## Update 10.55 · Build 20261206-143640

Delta ab 10.54. Für die Edge Function `dao-reward-refresh` nur `supabase/functions/dao-reward-refresh/index.ts` ersetzen und die Funktion neu deployen. Die vorhandenen Begleitdateien im Funktionsordner werden für das Deployment benötigt. Danach `index.html` veröffentlichen. Keine neue SQL-Migration. Voraussetzung ist die installierte Migration `20261125123433_dao_automatic_exact_price_1003.sql`.

Bei Request 20341 war die exakte Preisermittlung an das Überspringen des Imports gekoppelt. `cron-test-wallet-one` importiert zuerst und übersprang dadurch die Preisermittlung. Der Testmodus aktiviert jetzt die vorhandene Preisermittlung für den ausgewählten Claim. Import und Checkpoints laufen zuerst. Die Reservierung prüft Wallet, Hash, Auszahlung und Versuchssperre. Bei erfolgreicher Bewertung wird derselbe Finalizer einmal erneut aufgerufen.

Live-Abnahme mit einem weiteren verifizierten Claim ohne Preisanker. Einzelwallet-Test einmal ausführen und `candidateTxHash`, `priceProof.pricedFlows`, `status`, `claimsCreated` und `queueTouched` prüfen. Der bereits abgeschlossene Claim aus Request 20341 eignet sich nicht für diesen Nachweis.

## Update 10.54 · Build 20261206-130704

Delta ab 10.53. `index.html` und `projects/dao1/dao1.js` veröffentlichen, Seite neu laden und die betroffene Wallet aktualisieren. Voraussetzung ist die bereits installierte SQL-Migration aus 10.52. Kein Edge-Deployment.

Erstimport und Refresh übernehmen gespeicherte Miner-Transaktionskurse in 500er-Serien, bevor für verbleibende Zielblöcke Preisanker gesucht werden. Die Live-Abnahme prüft die Wallet mit 850 gespeicherten Preisankern und fünf bisher offenen Blöcken.

## Update 10.53 · Build 20261206-115015

Delta ab 10.52. `index.html` und `projects/dao1/dao1.js` übernehmen und die Website neu laden. Keine SQL-Migration und kein Edge-Deployment.

Im DAO-Team unter «DAO1 (alt)» die direkte Upline oberhalb der höchsten eigenen DID prüfen. Unter «APTMDAO (neu)» den Refresh für DID #7315 ausführen und prüfen, ob der Baum nach dem Scan geladen wird.

## Update 10.52 · Build 20261203-221311

Delta ab 10.51. Der Benutzer hat die SQL-Migration von 10.51 ausgeführt und die weiteren Installationsschritte mit «ok» beantwortet. Die Live-Abnahme für neue Wallets und Claims steht aus.

1. In Supabase `supabase/migrations/20261203221311_dao_miner_transaction_prices_1052.sql` ausführen.
2. Für die Edge Function `dao-reward-refresh` diese Dateien ersetzen: `supabase/functions/dao-reward-refresh/index.ts` und `supabase/functions/dao-reward-refresh/price-target-worker.ts`. Anschliessend `dao-reward-refresh` deployen.
3. Frontend-Dateien `index.html` und `projects/dao1/dao1.js` übernehmen und publizieren. Die App soll 10.52 mit Build 20261203-221311 anzeigen.
4. Live prüfen: erfolgreicher nativer Miner-Claim einer neu hinzugefügten Wallet und ein neuer Claim einer bestehenden Wallet. Nach dem jeweiligen normalen Refresh müssen Bot-ID, Transaktionskurs und Gas-USD vorhanden sein. Ein zweiter Refresh darf bestehende Werte weder ändern noch doppelte Claims erzeugen.

## Update 10.51 · Build 20261203-213544

Vorbereitet am 03.12.2026. Letzter bestätigter Live-Stand ist 10.49. Dieses Paket enthält die Bot-Zuordnung aus 10.50 und die Prelaunch-Kennzeichnung. Es kann direkt ab 10.49 installiert werden.

1. `supabase/migrations/20261203211433_dao_miner_claim_assignment_1050.sql` einmal in Supabase ausführen. Das Skript prüft den Fingerabdruck der live gelesenen Buchungsfunktion und ersetzt deren Besitzprüfung für den letzten Transferblock.
2. Für die Edge Function `dao-reward-refresh` die Datei `supabase/functions/dao-reward-refresh/index.ts` ersetzen und `supabase/functions/dao-reward-refresh/miner-claim-evidence.js` ergänzen. Die Funktion `dao-reward-refresh` deployen.
3. Die Dateien aus dem ZIP in die bestehenden gleichnamigen Repository-Pfade übernehmen. Nach dem Publizieren muss die App 10.51 mit Build 20261203-213544 anzeigen.
4. Live-Abnahme gemäss `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

## Aktueller Stand vom 03.12.2026

Version 10.49, App-Build 20261203-082717. Installation bestätigt. Der Screenshot zeigt diesen Build.

- Update `wt-update-10.49-20261203-082717.zip`: `index.html`, `js/app.js` und `supabase/migrations/20261203082717_tln_vow_trade_sync_toggle_1049.sql`. Für dieses Update war kein Edge-Deployment nötig.
- Die Migration setzt den automatischen Handelsjob zunächst aus. Job 4 aus und Job 6 an wurden per SQL bestätigt. Der Handelstab ist für Admins jederzeit sichtbar. Der Schalter ist Admins vorbehalten und steuert Job 4 sowie die Sichtbarkeit für andere Nutzer.
- Dieses Dokumentationspaket enthält nur Markdown-Dateien. Beim Übernehmen sind die gleichen Repository-Pfade zu verwenden. App-Build, Datenbank und Edge Functions bleiben unverändert.
- Aktuelle Prüfungen stehen in [Betriebsstand und offene Punkte](docs/PROJECT_STATUS_OPEN_ITEMS.md).

---

## Historischer Installationsstand 10.40


Dokumentationsbuild: 20261130-203935 (30.11.2026 20:39:35 CET), Release 10.40. GitHub-Installation dieses Pakets noch offen. Letzter bestätigter Funktionsbuild: 20261130-172502. Keine funktionale Änderung; index.html nur Build-/Versionsanzeige und Cache-Parameter. Kein SQL, kein Edge-Deployment.


Aktuell: Release 10.40 / App-Build 20261130-172502. Installiert gemäss Benutzerbestätigung. Repository `home`, Pfad `wallet-tracking/`, https://www.letsgofree.me/wallet-tracking/.

## Dokumentationsupdate
Dieses Paket enthält Dokumentation und die Build-Metadaten in index.html. Dateien im gleichnamigen Repository-Pfad ersetzen bzw. neu hinzufügen und committen. Kein SQL ausführen, keine Edge Function deployen, keine Cronjobs oder Sperren ändern. Die funktionale App-Version bleibt 10.40; der neue Build entspricht dem ZIP-Namen.

## Letztes reguläres Update 10.40
- GitHub: ZIP `wt-update-10.40-20261130-172502.zip` installiert laut Benutzer.
- Supabase: keine neue SQL-Migration.
- Edge: `supabase/functions/tln-vow-trade-sync/index.ts` ersetzt/deployed laut Benutzer.
- Reward-Edge zuletzt 10.39: `supabase/functions/tln-vow-reward-refresh/index.ts`.
- Frühere Schutz-Edges: `alchemy-usage-refresh/index.ts` (10.30), `wallet-daily-refresh/index.ts` und `token-metadata/index.ts` (10.28), jeweils unter `supabase/functions/`.
- Letzte Migration 10.33: `supabase/migrations/20261130064809_tln_relevance_least_privilege_1033.sql`. Gemäss Installationsbestätigung ausgeführt. Nicht erneut auf Verdacht ausführen.

## Installationsablauf für spätere reguläre Releases
1. Tatsächlichen aktuellen Quellcode sichern und Änderungsumfang prüfen.
2. Nur enthaltene neue/geänderte Dateien mit gleicher Verzeichnisstruktur ins Repository übernehmen. App-Version und Build in index.html und veröffentlichter Seite prüfen.
3. Nur ausdrücklich benötigte neue SQL-Migrationen ausführen, Ergebnis prüfen; keine bereits ausgeführten Migrationen blind wiederholen.
4. Nur ausdrücklich genannte Edge-Dateien ersetzen und die zugehörigen Functions deployen. Auth-Konfiguration und Secrets unverändert lassen, sofern nicht ausdrücklich erforderlich. Keine Secret-Werte dokumentieren.
5. Installation und Live-Abnahme getrennt dokumentieren. Aktuellen Status, Cronjobs und Schutzmechanismen vor Live-Tests prüfen.

## Betriebsfreigabe
Beide Alchemy-Sperren zuletzt aktiv; keine automatische manuelle Freigabe. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md` für Testreihenfolge und SQL. 10.40 ist installiert, nicht vollständig live abgenommen. Die aktuell veröffentlichte Website und Deployment-Zustände wurden für dieses reine Dokumentationsupdate nicht unabhängig erneut überprüft.

R3: Die isolierte Migration des R2-Builds brach mit SQLSTATE 42601 ab; die IF-Bedingung verwendet jetzt explizite Selector-/Claim-Typ-/Token-Kombinationen statt eines ungekapselten CASE-Ausdrucks. Die vollständige isolierte PostgreSQL-Abnahme bleibt erforderlich.

Download-Regel: Der verifizierte R3-Prüfscript-Launcher prüft vor Staging bzw. im Modus --install vor der regulären Installation die bekannten exakten gelieferten Dateinamen und SHA-256-Werte in ~/Downloads. Nur übereinstimmende Dateien werden ohne Überschreiben nach ~/work/wallet-tracking/download verschoben; dort vorhandene identische Kopien erlauben das Entfernen der allgemeinen Download-Dublette. Fehlerpakete und einzige Kopien bleiben im Projektordner erhalten; unbekannte Dateien, abweichende Prüfsummen und Namenskonflikte bleiben unverändert. Künftige Installations-/Diagnose-Wrapper führen dieses Verfahren mit ergänzter Lieferdateiliste aus; der zentrale Baseline-Installer bleibt unverändert und löscht verwendete ZIPs erst nach erfolgreicher Installation und geprüftem Nachbackup.
