# Offene Punkte – WalletTracking

Build 20261229-105048. Automatisch aus `admin/ideas.js` erzeugt. Nicht separat bearbeiten. Änderungen: Quelle bearbeiten, danach `node tools/sync-open-items.mjs` ausführen; Prüfung: `node tools/sync-open-items.mjs --check`.

Admin → Offene Punkte zeigt dieselben Einträge. Historische Beschreibungen sind keine aktuellen Arbeitsanweisungen. [Historischer Betriebsstand bis 10.63](releases/PROJECT_STATUS_OPEN_ITEMS-10.63-ARCHIVE.md).

## Aktuell offen (105)

### DAO1 · Frühere DID-Wallets und historische MineBot-Erwerbe

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.120: DAO1 (alt) zeigt in DID-Details einen getrennten historischen Bereich für MineBot-Mints auf früheren DID-Wallets. Der aktuelle Bestand, die Zuordnung zu heutigen DIDs, die Lifecycle-Speicherung, Summen und Referral Rewards bleiben unverändert. Öffentliche Apertum-Transferketten für DID und NFT, exakte DID im Model-Mint-Event, Besitzer zum Mint-Block und erfolgreiches Receipt werden verifiziert. Modell beim Mint, Erwerbs-Wallet, Datum, Erwerbs-TX und letzter belegter NFT-Besitzer mit Transfer-TX werden angezeigt. Nur bei eindeutigem Einzelmint und wUSDT-Abfluss der Käufer-Wallet wird der TX-Abfluss separat angezeigt, keine Ableitung aus Provisionen. Kein Eigentumswechsel oder Verkauf wird erfunden. Grenzen: alte MineBot-Collection, frühere Wallets, strikt zwischen DID-Transferblöcken, max. fünf Besitzintervalle, 20 Kandidaten und je 100 Einträge, keine vollständige historische Trading-/Upgrade-/Membership-Prüfung. Bei fehlender oder widersprüchlicher Quelle Warnung und Wiederholung; keine persistente Speicherung. Zwei authentifizierte lesende wallet-private-Actions, keine DB-/Cron-/Berechtigungsänderung. DEV und PROD 10.119 installiert; PROD-Baseline 10.119 publiziert, 4/18 Cron aktiv, Register 160. Referral-Herkunft im PROD-Browser bestätigt. Referenz DID #32934: drei belegte frühere MineBot-Mints #54618 Lunar, #54621 Galactic, #61610 Nova. DID wurde am 19.07.2026 separat auf eine neue Wallet übertragen; #54618 blieb auf Erwerbs-Wallet, #54621 und #61610 wechselten zur dritten Wallet. Aktueller leerer DID-Bestand ist fachlich richtig. Historische Darstellung in 10.120 technisch vorbereitet; echte Provider-/Browser-Abnahme ausstehend. Tests verwenden Transfer-/Modelldaten aus Diagnose und synthetische Receipt-/Zahlungsvarianten. Generischer SQL-Delta-Pfad, vollständige historische Bot-Discovery und serverseitige Partnerkaufprüfung weiter offen.

### DAO1 · Referral Herkunft und fachliche Abnahme

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.119: DAO1 Referral Rewards: Empfänger-DID und auslösende Partner-DID/Alias, Käufer-Wallet, Betrag je Gutschrift und Kauf-TX getrennt. Historische wUSDT-Gutschriften des belegten DAO1-Reward-Contracts über vier Kauf-Contract-Versionen; chronologische, exakte Ganzzahl-Abstimmung vollständiger Auszahlungen. Bei Sammelauszahlungen mehrere Kaufbelege, keine zusätzlichen Erträge. Unbekannte Contracts, unvollständiger Ledger, Teilzahlungen, nicht unterstützte Assets (z.B. wSOL), fehlende oder widersprüchliche Receipts bleiben offen; keine Zuordnung geraten. Keine Änderung der vorhandenen Reward-Buchungen, historischen Bewertungen, SQL, Cron, Berechtigungen oder Kauf-/NFT-Evidenz. Automatisch beim Öffnen/Walletwechsel, begrenzt auf 24 Auszahlungen/40 Edge-Aufrufe je Durchlauf, Wiederholung über Herkunft prüfen / weitere laden. Erfolgreiche öffentliche Belege nur in der laufenden Sitzung, benutzerbezogen; keine persistente Herkunftsspeicherung in 10.119. Routescan-Timeout/Limit bleibt möglich. Zwei Read-only-Actions in wallet-private mit bestehender JWT-Identitätsprüfung. Referenzdiagnose: 11/11 Gutschrift-Receipts, neun Auszahlungen, sechs DIDs mit Mint-Wallet und Upline #21043 identisch, 10’197.25 wUSDT exakt (Membership 10’195, Affiliate-Abo 2.25). Lokale Replay-Prüfung: 20 Ledger-Events, erster vollständiger Kauf-Receipt; weitere Kauf-Receipt-Ausschnitte belegen beide Eventformate, vollständige UI-/Edge-Abnahme in DEV offen. Keine Installationsfreigabe für PROD. DEV 10.118 installiert und Browser geprüft; PROD 10.118 Edge-/Dateiinstallation und Browser bestätigt, abschliessendes --finish-Protokoll hier nicht belegt. PROD R7.1 erfolgreiches Delta-Deployment inkl. 55 Dateien/13 wallet-private-Importen; generischer SQL-Pfad weiterhin offen.

### TLN/VOW · Original Loans und historische Lifecycle-Nachweise

**In Umsetzung** · TLN/VOW / Erträge · Priorität: high

DEV und PROD 10.117 abgenommen (DEV Cron AUS; PROD 4/18 Cron aktiv, 160 Migrationen, 15 Edge Functions). PROD-Baseline 10.117 vorhanden. 10.118 vorbereitet, nicht installiert. Generischer PROD-Installer R7.1 dauerhaft installiert: Backup/Restore und 12 Edge-Importgraphen erfolgreich geprobt; erste echte R7.1-Delta-Ausführung 10.118 noch offen. Generischer SQL-Delta-Pfad noch offen. DEV-Start/Stop-Schutz für gefüllte Caches separat korrigieren; keine Datenlöschung. DEV 10.116 Original-Eröffnungen 22/22, Extended 23/23 Links (22 Original/1 Options), keine Rückzahlung allein daraus ableiten. Historischer Verlauf: 10.116: Alle sieben noch ungeklärten Original-Loan-Receipts haben genau 0.001 BNB nativen Transaktionswert und dieselben vier Token-/Contract-Logs. IDs 5722, 4919, 5002, 5239, 4813, 4741, 4373; 3’570 TLN+, 2’927.4 vUSD ausgezahlt, 642.6 vUSD einbehalten. Eingabeparameter-Adresse null oder TLN+-Contract, Event-Adresse null: beide separat nachweisen; nur diese beiden beobachteten Kombinationen bei exakt 0.001 BNB akzeptieren. Die 0.001 BNB separat anzeigen, nicht als Gas, Zins, Gebühr oder Rückzahlung behaupten. Technische Belege in Wei, Scope, Chronologie und Transfer-/Collateral-Beträge unverändert streng. Vorbeleg 10115 einmalig neu prüfen und separat auditieren; bereits verifizierte Original Loans bleiben unverändert. DEV 10.115 installiert: isolierte SQL-Abnahme 11/11, Edge 12/12, API-Regression und Nachbackup bestanden. Original-Replay 22/22 beantwortet: 15 verified, 7 unresolved. Die sieben zusätzlichen historischen Receipts separat lesend abgeholt, 10.116-Parser lokal geprüft. SQL-Abnahme 10.116 und reale Nachverarbeitung noch offen. DEV Cron AUS, PROD 10.114 unverändert, vier ursprüngliche Jobs aktiv, neue TLN-Jobs aus.

### TLN/VOW · Live-Getter statt unnötiger Cache-Historie

**Offen** · TLN/VOW / Daten · Priorität: high

Direkte gebündelte read-only Blockchain-Getter für aktuelle Positionen, Status und verfügbare Werte prüfen; aktuelle Ansichten bei Bedarf mit kurzem Cache und klarer Frische. Historische Receipts, Jahresendbewertung, Belege und Replay getrennt erhalten. Keine Sicherheit oder Historie durch geratenen Live-Wert ersetzen; zuerst vorhandene TLN-App-Getter und tatsächliche Providerkosten nachvollziehen.

### DEV → PROD · Standardinstaller mit einer Freigabe

**In Umsetzung** · System / Installation · Priorität: high

DEV und PROD 10.117 abgenommen (DEV Cron AUS; PROD 4/18 Cron aktiv, 160 Migrationen, 15 Edge Functions). PROD-Baseline 10.117 vorhanden. 10.118 vorbereitet, nicht installiert. Generischer PROD-Installer R7.1 dauerhaft installiert: Backup/Restore und 12 Edge-Importgraphen erfolgreich geprobt; erste echte R7.1-Delta-Ausführung 10.118 noch offen. Generischer SQL-Delta-Pfad noch offen. DEV-Start/Stop-Schutz für gefüllte Caches separat korrigieren; keine Datenlöschung. DEV 10.116 Original-Eröffnungen 22/22, Extended 23/23 Links (22 Original/1 Options), keine Rückzahlung allein daraus ableiten. 10.117 PROD abgeschlossen; nach Importfehler Abhängigkeiten verifiziert und Deployment fortgesetzt. Neues Testdelta 10.118: 0 SQL, 1 Edge. Generischer SQL-Delta-Pfad für einen späteren fachlich notwendigen SQL-Release offen; keine künstliche Migration. Historischer Verlauf: Vor dem nächsten regulären PROD-Update umsetzen: kumulatives Paket aus geprüftem DEV-Stand, SHA/Delta/PROD-Konfiguration, frisches Backup und Restore-Probe, isolierte Migration/Edge/API-Prüfungen, Wartungsfenster mit Cron-Sicherung, SQL-Register, gezielte Edge-Deployments mit unveränderter JWT-Konfiguration, GitHub-Publikation, Smoke-Tests, ursprüngliche Cron-Zustände wiederherstellen, Protokoll und definierter Rückfall. Ein expliziter Start statt manueller Einzelschritte; bei Abweichung stoppen, kein automatischer PROD-Start; echten Rollback und Crash-Recovery vor Produktivfreigabe testen.

### Bestand per 31.12. · Rebound (vertraglicher Anspruch)

**Offen** · Steuern / Jahresendbestand · Priorität: high

Separate Position ausserhalb des Wallet-Tokenbestands: Rebound – vertraglicher Anspruch aus hinterlegtem PCLP / späterem Rückfluss, sofern nachgewiesen. Eingesetzte PCLP-Menge und historischer USD-/CHF-Wert als Anschaffungshistorie getrennt vom belegten Anspruch bzw. Jahresendwert; Nominalwert, tatsächliche Rückzahlung und Marktwert nicht gleichsetzen. Fehlende Bewertung offen lassen, keine Doppelzählung. Steuerliche Behandlung und Bewertungsmethode mit zuständiger Steuerstelle/Treuhand klären.

### TLN/VOW · Historische Claim-Bewertung TLNx / TLN+ / TLNGOLD

**In Umsetzung** · TLN/VOW / Preise · Priorität: high

DEV 10.113 R2 installiert und Safari-Tabellenabnahme bestätigt. TLN/VOW: 72 Options-IDs (52 Loans, 20 Rebounds), 23 Extended-Verknüpfungen, eine Ablösung #1433 → #28586; 0 Rückzahlungsbelege. Bei den 51 weiteren Loans Getter-Stichstand w5=0, w6=0, w7=1 (Block 141598156); keine fachliche Status-/Fälligkeits- oder Rückzahlungsklassifikation allein aus Getter-Werten. Lifecycle-Kandidaten im vorhandenen Cache: 0, Scope 2 Wallets; weitere Lifecycle-Belege nach DAO-Abnahme offen. DEV-Cron AUS; PROD unverändert. DAO: DID #52802 als Browser-Referenz, Name ohne Preis sowie Name mit Preis prüfen. Fehlende Kaufpreisbelege bleiben separate Pendenz; keine Datenkorrektur in diesem Paket. DEV 10.112 installiert; isolierte SQL-Abnahme 10/10, Edge 12/12, API-Regression und Nachbackup bestanden. Der begrenzte Replay bestätigte 23/23 Extended-Vorgänger (22 Legacy, 1 Options); 84 Cache-Kandidaten, 62 verified, 22 not_option, 72 Options-IDs unverändert (52 Loans, 20 Rebounds). Browser: 52 Loans, davon 51 ohne Rückzahlungsbeleg, 0 zurückbezahlt, 1 durch Extended abgelöst, 23 Extended. #1433 → #28586 beidseitig belegt; Principal ohne abgelöste Position 77’897.09 vUSD; Rückzahlung (Modell/Beleg) 54’424.08 vUSD, nicht als tatsächliche Rückzahlung verifiziert. 26’371.94 vUSD bereits erfasster neuer Contract-Mint und 346’233.651037503560911702 VOW weitergeleitetes Alt-Collateral. Rohdaten, Claims, Darlehen, Kurse und Tagesstand unverändert. Browserbefund: rechte Spalten der Detailtabelle überlagerten sich. 10.113 behebt nur diese Darstellung und hält die Kopfzeile beim Scrollen in der Tabelle sichtbar; erneute Safari-Abnahme offen. Marktstart/Laufzeit, tatsächliche Rückzahlungen und GOLD-Bezugsgebühren, Referral-TLN-IDs, fehlende Detail-Snapshots und Apertum-Metadatenfehler weiterhin offen. Cron AUS, PROD unverändert. 10.113 (26.12.2026) · Loans/Rebounds: 27 Detailspalten mit ihrer Funktion angepassten festen Breiten, intern horizontal und vertikal scrollbar, per Tastatur fokussierbar. Bei vertikalem Scrollen innerhalb der Tabelle bleibt die Kopfzeile fixiert und läuft horizontal synchron mit den Spalten. Überschriften, lange Collateral- und Contract-Adressen, Raw-Event-Parameter und exakte Mengen können innerhalb der Zelle umbrechen; keine abgeschnittenen oder überlagernden Werte. Summary, Options-/Extended-Belege, Berechnung, Daten, RPC, SQL, Edge und Cron bleiben unverändert.

Historie 10.112: DEV 10.111 installiert; 84 Cache-Kandidaten: 62 verified, 22 not_option, 72 Options-IDs (52 Loans, 20 Rebounds). 23 Extended-Receipts kanonisch gelesen: #1433 → #28586 im Options-Contract, 15 Legacy-Route mit Null-Recipient, 7 mit explizitem VOW-Recipient im Legacy-Event; letzte Variante im neuen Parser abgedeckt. #1433 wurde beim Swap am 25.05.2025 nicht durch die Wallet zurückbezahlt; Ablösung am 25.07.2026 durch #28586 belegt. Erwartet 23 Vorgängerbelege nach 10.112-Replay (noch nicht persistiert). Vorprüfung, Installation, begrenzter Replay und Browser-Test offen. Marktstart-/Laufzeit-, tatsächliche Rückzahlungs- und GOLD-Bezugsgebührenbelege, Referral-TLN-IDs, unvollständige Detail-Snapshots und Apertum-Metadatenfehler weiterhin offen. Cron AUS, PROD unverändert. 10.112 (26.12.2026) · Extended-Vorgänger aus exakt verknüpften Receipt-Logs: ein Options-Vorgänger und zwei Legacy-Empfänger-Varianten (Legacy-Event mit Null-Adresse oder ausdrücklich ausgewiesenem Transferziel). Identität immer Wallet + Contract + ID; alte VOW-Abgänge und neue GOLD-Burn-/vUSD-Mint-Events getrennt. Kein Rückzahlungsbeleg allein aus Ablösung; kein Wallet-Zufluss, keine Übernahme alter Schuld/Zinsen. Bestehende Options- und Claim-Belege bleiben unverändert; zusätzlicher Beleg im bestehenden Receipt-Stage über dieselbe Queue, keine neuen Tabellen/Jobs. Browser lädt nur persistierte Belege.

Historie 10.111: DEV 10.110 installiert, Options-Receipt-Lauf: 84 Cache-Kandidaten, davon 59 verified, 22 not_option, 3 unresolved; 69 Options-IDs. Die drei kanonisch erneut geprüften Belege sind IDs 1433 und 5855 (Typ 1) sowie 10991 (Typ 2): 7’440 TLN+ Burn, 7’880 vUSD Contract-Transfer, 0 Mint, 0 Wallet-Zufluss, 1’238.40 vUSD separate Vorauszahlung. Erwartung nach 10.111-Replay: 62 verified, 22 not_option, 72 IDs (bei unverändertem Cache). Kein Vollständigkeitsnachweis, keine Rückzahlungen nachgewiesen. DEV-Vorprüfung, Installation, begrenzte Wiederprüfung, Browser-Abnahme offen. Lifecycle, Rückzahlung, Marktstart, Extended, GOLD-Bezugsgebühr, Referral-TLN-IDs und fehlende Detail-Snapshots weiterhin offen; Apertum-Metadatenfehler separat. Cron AUS, PROD unverändert. 10.111 (24.12.2026) · TLN+-Options: kanonisch belegter vUSD-Contract-Transfer statt Mint (Funding-Contract 0x28f21…ca031). Typ 1: 2x Option und separater exakt belegter 18-%-Wallet-Abgang; Typ 2: 0.25x Option ohne Wallet-Abgang bei Eröffnung. Options-Event, Funding-Event, Log-Reihenfolge, Burn, Beträge, Wallet und Call-Argumente müssen übereinstimmen. Mint und Contract-Transfer, Wallet-Zufluss und separate Vorauszahlung werden getrennt angezeigt. Keine automatische Rückzahlungs- oder Steuerklassifikation. Einmalige erneute Prüfung historischer unresolved-Belege mit passendem Contract/Selector über dieselbe Receipt-Lease; alter Beleg im Audit, bestätigte Belege und Claims geschützt. Keine neuen Tabellen/Jobs.

10.110 (24.12.2026) · Loans/Rebounds lesen persistente Options-Belege aus der bestehenden Receipt-Stage; keine direkten Provider-Aufrufe im normalen Tab. Fehlende Belege werden als Prüfstand ausgewiesen, nicht als nachgewiesene Nullbestände. DEV 10.109 installiert und Nachkontrolle bestanden. Safari zeigte Load failed, weil der normale Loans-Tab externe RPCs trotz DEV-Isolation versuchte. Inventar: 33 TLNGOLD-Burn-Txs mit Receipt-Stage und 43 Options-IDs, 51 TLN+-Burn-Txs (davon 29 ohne Receipt); die Mengen können sich überschneiden, keine Loan-Anzahl daraus ableiten. 374’371.147764246161271587 vUSD Contract-Mint, 0 Wallet-Zufluss in den 33 Gold-Txs. Keine dokumentierten vUSD-Abgänge an Options im Cache; Rückzahlungsstand unbekannt. 10.110 isoliert prüfen, installieren, vorhandene Options-Belege kontrolliert nachprüfen, Browser mit Einzelwallet und Aggregat testen. Rückzahlung/Marktstart/Extended und vollständige Historie weiter offen. Fehlende Detail-Snapshots, Referral-TLN-IDs, 3540.7 TLN ungeklärte Transfers, Apertum-Metadatenfehler weiterhin offen. Cron AUS, PROD unverändert.

Historie 10.109 (23.12.2026) · Loans: eine Position je Wallet, Options-Contract und Options-ID. Mehrere Eröffnungs-Events derselben Transaktion werden einzeln mit TLN+/TLNGOLD-Burn, vUSD-Mint und Wallet-Zufluss dargestellt. DEV 10.108 installiert und Reward-Summaries im Browser sichtbar. 33 TLNGOLD-Verarbeitungs-Txs im DEV-Belegstand mit 43 Options-Events (374371.147764246161271587 vUSD an Options-Contract, nicht an Wallet); 3741.247737234813799871 TLNGOLD verbrannt, sechs Wei Rest. 10.109 Vorprüfung/Installation und anschliessender Loans-Browser-Test offen. Historische Options-Varianten, tatsächliche Rückzahlungen, Laufzeit/Marktstart und Collateral nur bei eindeutigem Nachweis. Fehlende Detail-Snapshots, Referral-TLN-IDs, 3540.7 TLN ungeklärte Transfers und Apertum-Metadatenfehler offen. Cron AUS, PROD unverändert.

Historie 10.108 (23.12.2026) · Staking/Rewards und Referral Rewards zeigen bestätigte TLN-Eingänge auch ohne Staking-Detail-Snapshot. Ein fehlender Positionsnachweis bleibt separat ausgewiesen. DEV 10.107 installiert. Browserbefund bei fehlenden Positionen in 10.108 korrigiert, lokale Abnahme ausstehend. Für …10346e die 22 TLN-Referrals, Level 10/11/1 und die Staking-Summe prüfen. Anschliessend TLNGOLD mit 20 % Bezugsgebühr in VOW untersuchen. Herkunft der zwei Auszahlungen über 3’540.7 TLN offen. Cron AUS, PROD unverändert.

Historie 10.107 (23.12.2026) · Referral-Rewards und Claims verwenden gemeinsame Regeln für Mint-Betrag, Elternkette und Zuordnung. Bei überlappenden Quellen hat der gespeicherte Nachweis je Wallet, Transaktion und Token Vorrang. Übersicht und Detailtabelle verwenden dieselben Referral-Zeilen. DEV 10.106 installiert. 22 eindeutige TLN-Referrals mit 99’578.107167064376137416 TLN gespeichert, davon 10 auf Level 1, 11 auf Level 2 und einer auf Level 3. 10.107 vor Browserkontrolle prüfen und installieren. 238 TLN Transfer ausgeschlossen. 236.7 und 3’304 TLN aus Contract-Aufrufen weiterhin ungeklärt, ohne Ertragsansatz. Danach TLNGOLD und die in VOW bezahlte Bezugsgebühr von 20 % prüfen. Cron AUS, PROD unverändert.

Historie 10.106 (23.12.2026) · Historische TLN-Referrals aus zwei weiteren Staking-Verträgen. Bei direktem Staking und beim Staking über einen Wrapper werden Einsatz, Ereignisse, TLN-Mint und historische Elternkette geprüft. Der Aufrufer muss eine andere Wallet sein. Die Bewertung bleibt bis zur Einlösung aufgeschoben. Überweisungen anderer Wallets und eigene Käufe oder Swaps wie VOW → TLN+ bleiben ausserhalb der Claims und Ertragssummen. Sie bleiben für die Mengenbilanz erhalten. Ein Mint allein belegt keinen Reward. DEV 10.105 installiert, 15 Referrals gespeichert. Sieben weitere Pfade per Diagnose bestätigt, 21’698.491623346319982416 TLN. 10.106 isoliert prüfen, installieren, Nachlauf und Browser kontrollieren. 238 TLN Wallet-Transfer ausgeschlossen. Contract-Auszahlungen von 236.7 und 3’304 TLN vorerst ungeklärt und ohne Ertrag. TLNGOLD mit 20 % in VOW bezahlter Bezugsgebühr offen. Cron AUS, PROD unverändert.

Historie 10.105 (23.12.2026) · Historische TLN-Eingänge aus fremden Legacy-LPT-Stakings. Der bisherige Nachlauf liess die Prüfung der Referral-Kette offen. Die Anzeige berücksichtigt jetzt bereits den belegten Mint und zeigt nach der historischen Prüfung das bestätigte Level. Der Eingang bleibt bis zur Einlösung ohne USD-Ertrag. Bei der LPT-Einlösung zeigt die Zeile auch die eingesetzten TLN. DEV 10.104 installiert. 14 Darlehen zurückbezahlt, 34’155 vUSD, VOW vollständig zurück, Jahresende 2024 und 2025 null. 10.105 in DEV isoliert prüfen, installieren, historische Referral-Belege nachladen und Anzeige kontrollieren. Weitere Vertragsvarianten und fehlende Receipt-Abdeckung offen. Danach TLNGOLD mit 20 % Bezugsgebühr in VOW anhand der tatsächlichen Transfer-Logs prüfen.

Historie 10.104 (23.12.2026) · Darlehen & Collateral. Die gemeinsame Auswertung trennt belegte besicherte TLN-Bezüge und zugeordnete Rückzahlungen vor der Berechnung sämtlicher Claim-Summen ab. Ursprüngliche Staking-Rewards bleiben mit ihren eigenen Transaktionen erhalten. Der separate Tab zeigt Positionen, Belege, BNB-Kosten, historische USD-Werte und Bestände zum 31.12. in Schweizer Zeit. Keine abschliessende steuerliche Qualifikation. DEV-Abnahme ausstehend. Zuerst isolierte SQL-Prüfung und Standardinstallation, dann Rückzahlungsbelege mit dem geschützten DEV-Worker nachladen und im Browser prüfen. Cron AUS, PROD unverändert. Anschliessend TLNGOLD prüfen, insbesondere die 20 % in VOW bezahlte Bezugsgebühr mit historischem VOW-Kurs und Schutz vor Doppelabzug. Keine pauschale Gebühr ohne Transfernachweis.

Historie 10.103 (23.12.2026): Reine Anzeigeänderung: Gas- und Servicekosten in Summen und Detailspalte, darunter Netzwerkgas und Servicebetrag einzeln; historische BNB-Bewertung, Netto, Filter, Gebühren- und Collateral-Rollen unverändert. DEV 10.102 R3 installiert (4/4 isolierte SQL-Tests, 12/12 Offline-Edge-Tests, API-Regression und Nachbackup bestanden). Einlösungs-Reproof: 69 zusätzliche bestätigte Vorgänge (53 vUSD, 14 vUSD mit Collateral, 2 TLN+); zwei Nachprüfungen nicht eindeutig, keine fälligen Reproof-Kandidaten mehr im bisherigen Scope. Browser: 53 vUSD-Einlösungen vollständig bewertet, Brutto 4759.53 USD, Gas und Service 40.12 USD, Netto 4719.41 USD. Offen: Browser-Abnahme der 14 Collateral-Fälle und der neuen Beschriftung, unabhängige Historienabdeckung, verbleibende Receipt-/Kosten-Retrys, nicht eindeutig klassifizierte TLN-/TLNx-Eingänge, TLNGOLD-Verarbeitung und MR-Token-Nachweis. DEV-Cron AUS, kein PROD.

10.102 (23.12.2026): DEV 10.101 installiert; die 11 unabhängigen Referenz-Receipts wurden geprüft. Neue enge Einlösungsnachweise: tln_vusd_redemption (53 Kandidaten; tatsächlicher vUSD-Wallet-Zugang nach Transferreduktion, keine zusätzliche Claim-Gebühr), tln_vusd_collateral_redemption (14 Kandidaten; VOW-Collateral-Einlage separat zum historischen Kurs, nicht als Gebühr oder Abzug vom Netto; tatsächlicher vUSD-Zugang), und direkter Wrapper tln_plus_redemption (4 Kandidaten; gleicher Claim-Typ wie bisher). Exakte Transfer-/Event-/Call- und Blockidentität erforderlich; keine generelle Klassifizierung nach Selector. Reproof einmalig für passende, bisher nicht nachgewiesene Receipts; alte Nachweise und Zahlungsrollen werden beim erfolgreichen Reproof auditiert, bei nicht eindeutigem Resultat bleiben sie erhalten. Keine pauschale 1,6%-Annahme für v$; keine USD-Parität unterstellt. TLN und TLNx bleiben bis Einlösung aufgeschoben; individuelle Reward-Herkunft/Los-Zuordnung nicht bewiesen. TLNGOLD: VOW-Claim-Gebühr laut User 20%, ausschließlich tatsächliche belegte VOW-Zahlung bewerten, keine Rückrechnung. R3: SQLSTATE 42601 der isolierten R2-Migration durch explizite Selector-/Claim-Typ-/Token-Prüfung korrigiert. Lieferdatei-Inventar im R3-Prüf-/Installationswrapper: exakte SHA-256-Referenzen, verifizierte Verschiebung in den Projektordner, nur identische Dubletten entfernen; Fehlpakete erhalten. Offen: isolierte SQL-Abnahme, DEV-Installation, kontrollierter Replay und historische Kurs-/Kostenbewertung; Referral-Mints, sonstige TLN-Eingänge, TLNGOLD-Verarbeitungsfälle, offene Retry-Einträge, historische Abdeckung und PROD-Freigabe. DEV-Cron AUS. 10.101 (22.12.2026): DEV 10.100 erfolgreich installiert, Browser-Filter und separate Einlösungszeilen bestätigt. Diagnose der Wallet fa6d7ac6: 170 nachgewiesene TLN-Mints 171624.92535547 TLN, 66 nachgewiesene TLN-Einlösungen 97484.47563500 TLN; 22 weitere unklassifizierte TLN-Mints 99578.10716706 TLN, drei sonstige Eingänge; 71 unklassifizierte TLN-Ausgänge, davon 67 ohne Receipt und Retry-Eintrag aufgrund des bisherigen reinen TLNx-Ausgangsfilters. 10.101 erweitert SQL-Lease und Worker-Scope auf TLN-Ausgänge (bestehende TLNx-Ausgänge und Reward-Eingänge unverändert), prüft sie aus den vorhandenen RAW-Caches über NodeReal mit kanonischem Transaktions-/Receipt-/Blockbeleg und speichert auch reine TLN-Ausgänge als beobachtete, nicht klassifizierte Zahlungsflüsse. Kein neuer Claim-Typ; keine automatische Einlösung, Gebühren-, Collateral- oder Reward-Zuordnung, keine Änderung bestätigter Nachweise, kein RAW-Neustart, keine neue historische Abdeckung, keine Cron-/PROD-Änderung. Offen: isolierte SQL-Abnahme und DEV-Installation 10.101, kontrollierte Nachprüfung der 67 Ausgänge, fachliche Prüfung der 22 Mints und vier unbestätigten TLN+-Umwandlungen, TLNx-Mint (2612.5 TLNx) und individuelle Reward-Herkunft/Einlösungszuordnung; keine FIFO-Annahme. Ein bisheriger Receipt-Retry mit drei Fehlversuchen ist frühestens 23:38:53 CH erneut fällig. Historische Preisroute-Ausnahmen, unabhängige Historienabdeckung, vUSD-Tagescheck und PROD-Freigabe weiterhin offen.

10.100 (22.12.2026): DEV 10.99 erfolgreich installiert; Edge 12/12, API-Regression, Vor-/Nachbackup bestanden. Historische Claims erhalten zwei kombinierbare lokale Filter: technischer Claim-Typ (nur DEV-Origin http://127.0.0.1:3000; aus aktuell geladenen Typen, inklusive Claim-Typ nicht verfügbar) und Bewertung bei Einlösung (alle, aufgeschobene TLN/TLNx-Einträge, nicht aufgeschobene Einträge). Wallet- und Zeitraumfilter gelten zusätzlich. Beide Zusatzkriterien müssen beim selben Eintrag erfüllt sein; bei mehreren Einträgen bleibt die ganze passende Transaktion sichtbar. Summen, Anzahl und Pagination beziehen sich auf alle vollständigen ausgewählten Transaktionen, Kosten werden nie pro Token aufgeteilt. Filterwechsel setzt Seite auf 1, Login-/Logout-Reset verwirft Filter, erneutes Laden beachtet die Auswahl. Leerresultate werden als Filterergebnis, nicht als fehlende Historie angezeigt. Keine neue Provider-Abfrage, kein Schreibvorgang, keine SQL-/Edge-/Cron-Änderung. Separat: laut letztem Receipt-Status ein offener Retry ab 22:31:26.518896 CH; ab 22:31:27 mit bestehendem DEV-Provider-Runner --run replay --steps 1 prüfen, Ergebnis noch offen; nicht mit unabhängig vollständiger Historie gleichsetzen. Offen: Installation/Browser-Abnahme 10.100, Ergebnis der Receipt-Wiederholung, fachliche Zuordnung 250 TLN+ und weitere Claim-Klassifikationen, unabhängige Historienabdeckung, vUSD-Tagescheck, PROD-Freigabe. Historischer Stand: 10.99 (22.12.2026): DEV 10.98 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Live-Check: no_due_claim, 89 valued und ein historischer TLN+-Claim mit belegten Kosten ohne Reward-Kurs; DEV-Cron AUS. Browser zeigt 3/3 eigene EVM-Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, zwei historische No-Route-Fälle; bekannte Brutto-USD 80'303.39, Kosten inkl. Servicebetrag 39.64 USD, Netto vollständig bewerteter TX 80'264.62 USD. Diese Beträge sind keine vollständige verifizierte Historie. Auf Wunsch wird in der Spalte Erhalten unter der fachlichen Bezeichnung der exakte gespeicherte interne claimProof1085.kind angezeigt (z. B. tln_plus_stake_bonus_mint für 250 TLN+ in TLN 2). Das ist eine WalletTracking-Klassifizierung aus dem Receipt-Nachweis, kein wörtlicher Smartcontract-Text. Anzeige ausschliesslich am lokalen DEV-Web-Origin http://127.0.0.1:3000, Legacy/fehlender Typ wird nicht erfunden; kein zusätzlicher Provider-Aufruf. Authentifizierter Own-Wallet-Read gibt nur den kompakten Typ bestätigter, konfliktfreier Ledger-Einträge mit; abweichende Diagnosefelder identischer Doppelwallets beeinflussen die Summen nicht. Klassifizierungsregeln, Preise, Kosten, Datenspeicherung und Cron unverändert. Offen: DEV-Installation und Browser-Abnahme 10.99, fachliche Prüfung des 250-TLN+-Stake-Rewards (Bonus vs. Staking), verbliebener Receipt-Retry laut letztem Status, Klassifikation weiterer Flows, unabhängige Historienabdeckung, vUSD-Tagescheck und spätere PROD-Freigabe. Historischer Stand: 10.98 (22.12.2026): DEV 10.97 erfolgreich installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Live-Abnahme: alle vier eigenen EVM-Wallets bis Alchemy-Zielblock 140'807'230 durchsucht, 771 Reward-Transferkandidaten, 415 TX-Kandidaten, 414 reviewed, ein Receipt-Retry offen (2 Versuche, frühestens 22:31 CH); unabhängige Historienabdeckung bleibt ausdrücklich false. 261 historische Facts done; Browser für eigenes Konto 3/3 Wallets, 91 kanonische Claims, 170 aufgeschobene Einträge, 89 vollständig bewertete TX, bekannte Brutto-USD 80'303.39, Gas inkl. Servicebetrag 38.78, Netto 80'264.62; zwei TLN+-Rewards ohne nachgewiesene historische V2-Preisroute. Block 44'175'024: TLN+-Yield, Preis nicht verfügbar, Kostenbeleg 0.863503326024234 USD Gas inkl. Servicebetrag, Retry trotz nachgewiesener Preisabsenz. Neue SQL-Auswahl: unter unverändertem 1093-Preisroutenbeweis, exakt belegtem TX-Block, ohne widersprechenden Reward-Kurs und mit allen benötigten Kosten-Preispunkten kein erneuter Kostenlease (bestehendes physisches Retry-State pending bleibt erhalten; logischer Abschluss kosten_belegt_ohne_rewardkurs). Bei fehlenden Kostenpunkten bleibt der Kostenjob fällig gemäss Backoff und liest nur bekannte Preis-Punkte bzw. sucht fehlende Kostenpreise; keine erneute Archivsuche für den nachweislich fehlenden Reward-Kurs. Bei Registry-Wechsel, Konflikt oder neuem Preis greift diese Sperre nicht mehr. Kein Setzen des Reward-Kurses auf null/0 USD als Preis, keine Brutto-/Nettofiktion. Cache-only Ledger berechnet belegte Gebühren/Gas/Collateral beim no-route-Fall aus den SQL-seitig sachlich begrenzten exakt blockgleichen Preis-Punkten und dem verifizierten Receipt; keine Übernahme beliebiger pending-Valuation-JSON, keine Doppelzählung, Datumsnachweis zwingend. Mixed Stake/Claim (250 TLN+ bei Block 43'914'121) bleibt ohne Kostenzuordnung; kein fiktiver Nettoertrag. TLN/TLNx-Originaleinträge heissen Bewertung bei Einlösung statt Einlösung ausstehend; keine Aussage über offene/eingelöste Lots. Gas-Spalte benennt Servicebetrag ausdrücklich, offene Nachweise/Kurse beziehen sich auf die Anzeige und nicht auf die gesamte Receipt-Inventur. Bestehende Claim-Beweise, historischen Preis-Punkte und Caches unverändert; keine neuen Tabellen, kein Cron, kein PROD. Offen: SQL-Abnahme auf isolierter DEV-Kopie, echter Kostenjob und Browser (erwartet zusätzlicher bekannter Gas-Teilbetrag, Netto unverändert bei unverändertem Datenstand), letzter Receipt-Retry, separate unabhängig vollständige Historienabdeckung, weitere unverified Claim-Varianten und Lot-Zuordnung, MR-Kette/Contract, vUSD-Tagescheck; keine PROD-/Cron-Freigabe. Lokale Node-Regression: 520/529 bestanden; dieselben neun Altfehler aufgrund fehlender Dokumentations-/Hilfeartefakte und Generatoren in der Arbeitskopie wie bei 10.97 (516/525). Alle vier neuen Regressionen bestanden; PostgreSQL-Ausführung erst auf der isolierten DEV-Kopie.

10.97 (22.12.2026): DEV 10.96 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression, Nachbackup). Die Live-Diagnose belegt: Alchemy filtert die acht BSC-Tokenverträge über die ganze Historie; beim dichten SIS-Wallet null Reward-Transfers gemeldet, NodeReal liefert bei grossen expliziten Blockbereichen RPC -32000 bzw. beim unbeschränkten Index wiederholt Timeouts. Bis zu 6'000 unbeschränkte NodeReal-Eingangszeilen lagen ausserhalb des Reward-Scopes; weitere Seiten blieben offen. Beim bekannten Reward-Wallet stimmen fünf Ein- und fünf Ausgänge nach lokaler Filterung überein. Kein neuer Scope-Cursor und kein Claim durch diese Diagnose gespeichert. 10.97 trennt deshalb Kandidatensuche und Einzelbeweis: Alchemy-Discovery ab Genesis im neuen separaten Cache und Audit (alchemy-index-only-v1, coverage_verified zwingend false), separater Retry je Wallet, kein NodeReal-Transferindex im Tages-RAW. Konstanter Token-Scope wie 10.96, keine Sender-/Staking-Contract-Allowlist für Discovery; MR bleibt bis belegter Kette/Adresse offen. Alchemy: je zwei Abfragen pro Richtung (Discovery und exakte Präfix-Abfrage), zweimal stabiler Head-Hash, maximal sechs RPCs, 125 Zeilen je Richtung, 250 pro Commit, 24-Block-Überlappung, Lease-/Wallet-/Cursor-CAS und 14,5 s Budget. Bei unvollständigem Fenster, fehlenden alten Überlappungszeilen oder Konflikt kein Commit. Provider-Index-Fortschritt ist ausdrücklich kein unabhängiger Vollständigkeitsnachweis, auch bei null Treffern und Erreichen des Head. Replay aus altem allgemeinem, altem Dual-Index- oder neuem Discovery-Cache: NodeReal liest Transaktion, erfolgreiches Receipt und kanonischen Block (maximal drei Kern-RPCs, gemeinsames 12-s-Budget), prüft Block-/Transaktionshash, Aufnahme im Block und Logzuordnung; exakte Wallet-Transfers und vorhandene fachliche Claim-Regeln bleiben zwingend, kein Alchemy-Receipt-Fallback. Neue historische Receipts tragen die NodeReal-Quelle und den Blockhash; fehlender Nachweis bleibt im Retry. Unbekannter auszahlender Smartcontract allein erzeugt keinen Claim. Bereits bestätigte Claims, Preise, alter allgemeiner RAW-Cache, Dual-Index-Cache/Audit und dessen Retry-Zustand bleiben erhalten. Historische TLN-/TLNx-Einlösung, Kosten und Preisregeln unverändert; MR, weitere Claim-Varianten und vUSD-Tagescheck offen. Tageslimit, Guard, DEV-Cron AUS und PROD unverändert. Offen: isolierte SQL-Abnahme dieser Migration auf DEV-Kopie, echte Discovery-Audits pro Wallet, echte unabhängige Receipt-Prüfung und Browser-Abnahme. Unabhängige vollständige Historienabdeckung bleibt separate Pendenz; keine Freigabe des schreibenden Cron und keine automatische Vollständigkeitsmeldung.

10.96 (22.12.2026): DEV 10.95 installiert (Edge 12/12, API-Regression, Nachbackup); vier eigene EVM-Wallets, drei am Tages-Head 140'807'230, eines bei Block 7'877'671 mit 2'916 Transfers, davon 2'876 SIS; keine RAW-Fehler. 46 proven Receipt-Einträge, davon aufgeschobene ursprüngliche TLN-Rewards eingeschlossen; 45 historische Facts done. SIS ist kein registrierter TLN/VOW-Reward-Token und bremst den generischen ERC20-Scan. Die Claim-Tagesphase RAW verwendet deshalb einen separaten, unveränderlich versionierten BSC-Token-Scope (reward-bsc-1096-v1): TLN, TLN+, TLNGold, LPT, PCLP, TLNx, bestehender Legacy-LP-Nachweiskandidat und v$ (Einlösung). Keine Einschränkung auf bekannte auszahlende Smartcontracts; Adressen gelten für Token-Verträge, nicht für Sender oder aufgerufene Verträge. MR aus VOW.ID bleibt ausdrücklich offen, bis Kette und Token-Vertrag belegt sind. Keine Erkennung nach Symbol. Bei neuen Token-Adressen neuer Scope mit Genesis-Rückscan, niemals alten Cursor blind übernehmen. Zwei neue service-only RLS-Tabellen tln_vow_claim_scoped_raw_1096 und tln_vow_claim_scoped_raw_audit_1096; kein Löschen/Reset oder Umschreiben des bisherigen erc20-history-v1-Caches. Der scoped Erstimport beginnt für jede eigene EVM-Wallet bei Block 0; bestehende Receipt-/Claim-/Facts-Daten bleiben erhalten. Replay liest beide Quellen, bestehender TX-/Wallet-Retry verhindert Doppelverarbeitung; der vollständige Receipt-/Claim-Nachweis bleibt Voraussetzung (unbekannte auszahlende Contracts können unverified bleiben). v$-Eingänge nur Kandidaten, keine automatischen Claims. Beide Anbieter erhalten identische contractAddresses-Filter; jedes Ergebnis wird erneut auf den Scope geprüft. Vollständiger Multimengenvergleich, 24-Block-Überlappung, stabiler doppelter Head-Hash, globaler Tageslease, Wallet-Verschlüsselungs-CAS, max. 125 Transfers je Richtung, 250 je Commit, sechs NodeReal-Seiten je Richtung à 1'000, maximal 20 RPCs, 14,5 s Proof-Zeitbudget. Bei fehlendem Nachweis kein Commit; beim fälligen Retry desselben Tags begrenztes Fenster von höchstens 100'000 Blöcken, weiterhin Doppelbeweis. Dichte Einzelblöcke, 50'000-Zeilen-Grenze und Provider-Timeouts bleiben mögliche Grenzen. Der bisherige manuelle allgemeine RAW-Modus bleibt getrennt; keine automatische Vollständigkeitsmeldung. Der bestehende Tagesplan/Backoff und Guard bleiben unverändert, DEV-Cron AUS, kein PROD. Offen: isolierte SQL-Abnahme auf DEV-Kopie, Live-Provider-Abnahme der gefilterten Abfragen und tatsächlicher Scope-Audit/Cursor-Fortschritt, vollständige RAW-/Replay-/Facts-/Cost-Historie, weitere Claim-Klassifikationen (einschl. MR), Browser und vUSD-Tagescheck.

10.95 (21.12.2026): DEV 10.94 installiert und abgenommen (isolierte SQL-Tests 3/3, Edge 12/12, API-Regression, Nachbackup). Der erstmals gespeicherte kleine Indexed-Bereich mit nur 301 neuen Blöcken und 125 übereinstimmenden Transferzeilen bestätigt die 10.94-Korrektur. Vier eigene EVM-Wallets; letzter Probe-Stand: Cursor 7'843'916, 72'149'008, 137'867'387 und 140'655'478, eines am Tages-Head 140'655'478. Dichte ältere ERC20-Transfers (u.a. SIS, ohne Projekt-/Staking-Registry-Treffer) müssen bei der unabhängigen aufsteigenden NodeReal-Pagination gelesen werden; sie werden nicht pauschal ausgefiltert. Die rein lesende Realprobe mit 256 vs. 1'000 Zeilen pro NodeReal-Seite bestätigte bei 1'000 alle drei noch offenen Kandidatenfenster: 2'268, 29'008'436 und 2'788'091 neue Blöcke, insgesamt 31'798'795 Wallet-Blöcke; 147, 225 und 10 identische Transferzeilen, jeweils drei NodeReal-Seiten und elf RPC-Aufrufe, ohne Konflikte oder fehlende Überlappung. Mit 256 Zeilen waren zwei Fenster unvollständig, das dritte benötigte 18 RPC-Aufrufe und zehn NodeReal-Seiten statt elf und drei. Die Probe änderte weder RAW-Cursor noch Claim-Daten. 10.95 übernimmt exakt die getestete Seitengrösse in der Anfrage, der Antwort-Längenprüfung und der Erkennung voller Seiten ohne Fortsetzung. Pro Richtung weiterhin höchstens sechs NodeReal-Seiten, maximal 20 Blockchain-RPC-Aufrufe, 14,5 s belegbares Indexed-Zeitbudget (ggf. kürzer durch Gesamtlaufbudget), unveränderte Alchemy-Grenze 125 je Richtung und 250 zu speichernde Zeilen insgesamt. Vollständiger unabhängiger Multimengenvergleich, 24-Block-Überlappung, Head-Hash, Lease/CAS, Rückfallpfad, Cachegrenze, Scope und Guard bleiben unverändert. Kein Skip, keine Änderung der SQL-Speicherfunktion oder der kanonischen Claim-Regeln. Offen: Installation und echte auditierte Speicherung auf DEV 10.95, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen, Browser-Abnahme und vUSD-Tagescheck. Nicht nur erfolgreiche Worker-HTTP-Antworten, sondern Cursor und Audit kontrollieren. DEV-Cron AUS, Alchemy-Guard mit manueller CU-Überwachung, PROD unverändert.

10.94 (20.12.2026): DEV 10.93 installiert und Provider-Check bestanden. TLN+-Bonus von 250 Token bleibt kanonisch; am historischen Claim-Block wurde die fehlende konfigurierte V2-Preisroute nachgewiesen (historical_no_route_verified; danach no_due_historical_fact), Browser zeigt korrekt Historischer Kurs nicht verfügbar. Letzter Browser-Stand: zehn Transaktionen, bekannte Bruttosumme 748.43 USD, Gas 1.02 USD, Netto nur vollständig bewertet 747.42 USD. Ein von vier eigenen EVM-Wallets erreichte den Tages-Head; drei haben noch Rückstand. Read-only-Diagnose 10.93: bei zwei dichten Wallets wurden 301 neue Blöcke (125 Transferzeilen, 12 RPCs) und 4’191 neue Blöcke (124 Zeilen, 12 RPCs) im begrenzten Zwei-Index-Versuch vollständig bestätigt; derselbe Kandidaten-Endblock wurde im installierten Verfahren wegen gain_too_small verworfen. Das dritte Wallet bestätigte im installierten Verfahren 531’580 Blöcke (140 Zeilen, 11 RPCs). Keine Speicherung durch die Probe. 10.94 trennt die Voraussetzung eines historischen Rückstands über 100’000 Blöcke von der Mindestgrösse eines einzelnen verifizierten Fensters. Ab einem neuen, vollständig bestätigten Block darf der vorhandene Indexed-Save mit Audit genutzt werden. Alchemy-Discovery über den bisherigen Bereich, unabhängige NodeReal-Folgeseiten, 24-Block-Überlappung, vollständiger Multimengenvergleich, Head-Hash-Gegenprüfung, 125 Zeilen je Richtung, 250 gesamt, RPC-/Zeitbudgets, Lease, CAS, Duplikat-/Identitätskontrolle und Rechte unverändert. Grosse Fenster bleiben möglich. Eine SQL-Migration ersetzt ausschliesslich die Mindestgewinn-Constraint im Audit und die entsprechende Prüfbedingung des Service-only-Save; alte Nachweise und Wallet-Daten bleiben erhalten. Regulärer adaptiver Scan bleibt Rückfallpfad. Keine Garantie über vollständige Historie oder gleichmässige Laufzeit: dichte Einzelblöcke, Provider-Timeouts, Pagination-Grenzen und 50’000-Zeilen-Cachegrenze bleiben zu überwachen. Offen: isolierte SQL-Abnahme, Installation, realer Audit-Nachweis kleiner und weiterer Fenster, vollständiger RAW-/Replay-/Facts-/Cost-Verlauf aller eigenen EVM-Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

10.93 (20.12.2026): DEV 10.92 installiert (isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden). Der dichte RAW-Scan ist wieder vorangekommen (73 neue Blöcke, 72 Transfers, keine RAW-Fehler); vier eigene EVM-Wallets global, eines am Tages-Head, drei noch unvollständig. Browser-Abnahme mit drei eigenen EVM-Wallets für das angemeldete Konto: drei kanonische Claims (zwei LPT vollständig bewertet, 250 TLN+ Stake-Bonus am 11.11.2024 12:04:46 CH) und drei aufgeschobene TLN-Einträge. Bekannte Brutto-/Nettosummen 347.302712 / 346.773919 USD; Netto nur aus vollständig bewerteten Transaktionen. Am historischen BSC-Block 43914121 lieferte die Archiv-Preisroute für TLN+ keinen Preis; die aktiv konfigurierte V2-Factory meldete keine TLN+/VOW- oder TLN+/USDT-Pools, auch die zusätzlich geprüften fünf Quotetoken ohne Pool. Ein späterer Wert ist kein historischer Wert; fehlende Preisroute ist weder ein Nullwert noch ein Nachweis über sämtliche Märkte. 10.93 unterscheidet in der Facts-Queue eine unabhängig erneut bestätigte Abwesenheit sämtlicher TLN+/VOW- und TLN+/USDT-Pools der aktuellen V2-Konfiguration von temporären RPC-, Registry- oder Preisfehlern. Nur vollständige Nulladress-Antworten am exakten Block, gültiger Zeitnachweis, Registry-/Lease-CAS und unveränderte Fabrikliste erlauben die Speicherung des Nachweises je TX/Token/Block; kein Preisdatensatz, keine Schätzung, keine Wiederholung desselben Facts-Preisproblems. Konfigurationsänderungen können die Prüfung wieder öffnen; wenn später ein gültiger historischer Preis vorliegt, hat dieser Vorrang. Andere Token und vorhandene Kosten-/RAW-/Replay-Regeln bleiben unverändert. Anzeige: Historischer Kurs nicht verfügbar statt Preis/Zeit offen bei bestätigtem fehlendem Kursweg, offene Zeit und offene Kurse getrennt, bestätigte fehlende Kursroute separat gezählt. USD-Beträge auf zwei Nachkommastellen nur bei Darstellung gerundet, Tokenkurse weiterhin bis sechs, interne Werte unverändert. 250 TLN+ bleiben ein kanonischer Claim; gemischte Stake-/Claim-Kosten weiterhin nicht zugeordnet. Kurzzeitiger Alchemy-Timeout vom 20.12. behoben beim erneuten Test, keine Provider-Fallback-Änderung. Offen: isolierte SQL-Abnahme 10.93, Installation, realer Facts-Nachweis und Browser-Abnahme, verifizierter vollständiger RAW-/Replay-/Facts-/Cost-Verlauf für alle Wallets, weitere Claim-Typen und vUSD-Tagescheck. DEV-Cron AUS, PROD unverändert.

10.92 (19.12.2026): DEV 10.91 installiert, SQL-Tageswechsel mit safeupdate und echte Tagesläufe bestätigt; 6 beschleunigte RAW-Fenster, 152'441'492 übereinstimmend geprüfte Wallet-Blöcke, 60 RPC-Aufrufe im Audit; ein Wallet am Tages-Head, drei noch offen. Ein dichtes Wallet scheiterte bei 100'000 bis 6'250 Blöcken an der 250-Zeilen-Grenze, ein temporärer 25-Block-Scan mit 250 Transfers pro Seite lieferte 16 vollständige Zeilen (ohne Speicherung). 10.92 behält 24 Blöcke Überlappung, verkleinert reguläre RAW-Fenster bei Überlast/Timeout um Faktor vier bis auf mindestens Überlappung plus einen neuen Block (typisch 25), maximal acht Versuche und unverändertes 25-Sekunden-Budget; begrenzte Scan-Aufrufe und 250er Provider-Seiten, keine Fortschreibung unvollständiger Fenster, unveränderte Guard-/ACL-/CAS-/Backoff-Regeln. Der reale BSC-Beleg im Block 43914121 zeigt 500 USDT Anlagebetrag, gleich grosse eingehende und sofort gestakte LP-Menge, 250 TLN+ direkt ins Wallet aus dem belegten Stake-Vorgang. Der enge neue Klassifikator prüft Wrapper-Aufruf, beide Stake-Ereignisse, Wallet-Flows und die beobachtete 2:1-Betragsrelation; andere Empfänger, Kapitalbewegungen und unbekannte Varianten zählen nicht als persönlicher Claim. Historische Brutto-Bewertung über vorhandene Facts-Route am Claim-Block; Transaktionsgas und 0,001 BNB sind in der Belegstruktur beobachtet, aber bei dieser gemischten Stake-/Reward-Transaktion nicht dem Claim zugerechnet, Netto bleibt bis zur Kostenregel offen. Die gezielte einmalige Replay-Wiederprüfung erfasst ausschliesslich vorher unverified/unsupported_native_value markierte Belege des exakt passenden Wrappers/Selectors; frühere Belege bleiben im Audit, bestätigte Claims werden nicht überschrieben. Kein Datenreset, keine Cron- oder PROD-Änderung. Offen: isolierte SQL-Abnahme 10.92, DEV-Installation, erneuter realer Scan und Reproof inkl. historischem Kurs/Zeit-Nachweis, weitere Claim-Typen, vollständige Historie und Browser-Abnahme. Ein nicht lösbares RAW-Fenster bleibt blockiert/backoff; keine manuelle Cursor-Fortschreibung.

10.91 (19.12.2026): DEV 10.90 installiert; isolierte SQL-Abnahme 3/3, Edge 12/12, API-Regression und Nachbackup bestanden. Provider-Check komplett bestanden (Alchemy BSC, NodeReal BSC, Ethereum LPT Archiv, Ledger 4/4). Erster regulärer Claims-Job über HTTP scheiterte vor Lease-Commit mit SQLSTATE 21000 (keine neuen RAW-Fenster). Direkter SQL-Call ohne REST-Schutz war erfolgreich; mit derselben PostgreSQL-Sitzungsbibliothek safeupdate nachweislich UPDATE requires a WHERE clause in wallettracking_tln_claim_daily_lease_1085 beim Tageswechsel. Die vorhandene Funktion aus 10.85 wird per CREATE OR REPLACE korrigiert: das Tagesreset-UPDATE enthält WHERE p.phase IN ('raw','replay','facts','cost'); dieselben vier zulässigen Phasen, unveränderte Signatur, Rechte, Sperre, Head, Backoff, Budget und Daten. Safeupdate bleibt aktiv; keine Datenreparatur, keine Edge- oder Cron-Änderung. Neu: isolierter SQL-Rollback-Regressionstest lädt safeupdate ausdrücklich, weist den Schutz mittels erwarteter Ablehnung nach und prüft anschliessend Tageswechsel, alle vier Phasen, ACL, Head, Backoff, Lease und Tageslimit. RAW-Präfix und beschleunigte Speicherung erneut mit aktivem safeupdate testen. Kandidat 10.91 noch nicht installiert; tatsächlicher beschleunigter RAW-Fortschritt, Replay/Facts/Cost und Claims-Browserabnahme weiter offen. DEV-Cron AUS, PROD unverändert. Historischer Stand: 10.90 (18.12.2026): DEV 10.89 erfolgreich installiert, API-Regression für tatsächliche Wallets, Backup mit bestehenden Caches und temporärer Provider-Worker korrigiert. Alchemy BSC, NodeReal BSC, Ethereum-Archiv und Ledger-Leseprobe 4/4 bestanden; Alchemy-Guard automatisch mit manueller Sperre initialisiert, in DEV bewusst bei manueller CU-Überwachung freigegeben, Cron AUS. Vier eigene EVM-Wallets (keine Partner, keine Solana-only), vier unabhängig belegte leere Anfangsbereiche mit 84’704’637 übersprungenen Blöcken. Read-only-Zwei-Index-Probe: 694 ERC20-Transfers, 4/4 Fenster identisch, 130’900’263 zusätzlich nachweisbare Blöcke, 28 RPC-Aufrufe; noch keine Speicherung dieser Fenster. Kandidat 10.90 beschleunigt bestehende historische RAW-Cursor mit begrenzten Alchemy-/NodeReal-Fenstern: höchstens 125 Transfers je Richtung, Abgrenzung vor dem letzten unvollständigen Block, erneute vollständige Alchemy-Abfrage und unabhängiger Multimengenvergleich (bis sechs NodeReal-Seiten je Richtung, 256 Zeilen je Seite, max. 20 Blockchain-RPCs je Versuch, Zeitbudget 19 s); beide Provider bestätigen denselben Head-Hash vor und nach dem Vergleich. Fehlende/unvollständige Pagination oder Abweichung erlaubt keinen grossen Sprung; regulärer 100’000-Block-Scan bleibt Rückfallpfad. Vorhandene Überlappungsereignisse und Cursor werden per Lease und CAS geschützt; service-only RPC und Audit speichern Rohdaten/Cursor/Nachweis atomar, kein Claim-/Preis-Write aus dem RAW-Schritt. Kein vollständiger historischer Nachweis, kein Cron-Start, keine PROD-Änderung. Neue Modul-/Worker-Tests 7/7; isolierter SQL-Rollback-Test und Live-Abnahme auf DEV noch offen. Anschliessend begrenzt Claims verarbeiten, Roh-/Replay-/Facts-/Cost-Fortschritt und CU-Verbrauch kontrollieren, danach Browser-Abnahme und Partner-vUSD/Team prüfen. NodeReal-Folgeseiten sind bisher nur mit synthetischem Test geprüft; bei Problemen bleibt der reguläre Scan. Historischer Stand: 10.89 (18.12.2026): DEV 10.88 installiert; zwei reale Cave-Claims historisch nachgewiesen. Provider-Profil dauerhaft lokal eingerichtet (separater temporärer Provider-Worker, kein Cron); Alchemy BSC und historisches NodeReal BSC OK. Ethereum-Archiv am Mac erfolgreich, Wiederholung im Worker noch offen. API-Regression versionsunabhängig auf tatsächliche lokale DEV-Wallet-IDs, Benutzerzuordnung, Eigentümerflag und verschlüsselte Feldlängen umgestellt; alle acht Selbsttests und lokale API-Abnahme bestanden. DEV enthält vier eigene EVM-Wallets, ein eigenes Wallet ohne EVM-Adresse und ein Partner-EVM-Wallet. Die frühere Ledger-Vorschau meldete 5/6, weil sie Partner und verschlüsselte Leerwerte fälschlich mitzählte; auch die Raw- und weiteren SQL-Selektoren verwendeten teils einen zu weiten Scope. 10.89 filtert eigene EVM-Wallets bereits vor der Ledger-Inventargrenze, einschliesslich Legacy-NULL-Eigentümerflag, und schliesst NULL, leere Strings und das dokumentierte AES-GCM-v1-Leerformat aus (wie DAO). Andere fehlerhafte Nichtleerwerte bleiben prüfpflichtig; die tatsächliche Entschlüsselung bleibt erforderlich. Zehn bestehende SQL-Funktionen werden per CREATE OR REPLACE auf denselben Scope begrenzt (Raw-Auswahl/Save, Präfix, Replay, Zeit-/Preisfakten, Kosten und Ledger-Quelle), Signaturen und Service-only-ACL unverändert. Neue Migration schreibt keine Anwendungsdaten. Partnereinträge werden nicht gelöscht und der separate vUSD-/Team-Scope bleibt unverändert. Vor Installation isolierte SQL-Abnahme mit den aktuellen Wallets, danach Provider-Check (erwartet 4/4 eigene EVM-Wallets; keine Aussage über vollständige Historie). Erst anschliessend begrenzte manuelle historische Claims-Verarbeitung, Browser-Abnahme und vUSD-Tagescheck. DEV-Cron bleibt AUS, PROD 10.84 unverändert. Aktualisierung der alten Demo-/Leerbestands-Guards für echte aktuelle Wallet-Bestände separat offen. Historischer Verlauf: 10.88 (18.12.2026): DEV 10.87 installiert; beide DeFi-Projekte und sichtbarer Claims-Tab in Safari bestätigt. Leere DEV-Historie (0 Rohcaches, Receipts, Claim-Zeilen und historische Kurspunkte) korrekt als nicht vollständig verifiziert angezeigt. Zehn BSC-Token-Metadaten gezielt aus verifiziertem PROD-Stand nach DEV übernommen (18 Decimals, ursprüngliche Nachweisfelder); Ursache des fehlenden DEV-Metadatenbestands in der Bereitstellung bleibt offen. Zwei echte Cave-TLNGOLD-Claims mit Selector 0xdb3367ed bestätigen jeweils 0,001 BNB tx.value zusätzlich zu 0,0000112965 BNB Netzwerkgas. Die alte Claim-Erkennung lehnte beide wegen unsupported_native_value ab. Der gemeinsame Classifier und die native Kostenprüfung akzeptieren für genau diesen belegten Cave-Payout jetzt 0 oder exakt 0,001 BNB; sonst unverified. Alle bisherigen Receipt-, Mint-, Fee- und Event-Prüfungen bleiben erhalten. Der zusätzliche beobachtete Transaktionswert wird gemäss bestehender Benutzerregel unter Gas gruppiert, separat zum Netzwerkgas nachweisbar und einmal pro TX bewertet; keine Aussage über etwaige Rückerstattungen. VOW-Zahlung bleibt tatsächliche Gebühr, keine Collateral-Annahme oder theoretische 20%-Gebühr. Realtest auf BSC-Block 139503553 (15.12.2026 14:14:09 UTC) mit dem exakt getesteten Kandidaten: Claim 22,891263106715706990 TLNGOLD, Brutto 1,6600542350663452 USD, VOW-Gebühr 0,3360787090904208 USD, Gas inkl. Call-Wert 0,4385789944872745 USD, Netto 0,88539653148865 USD vor etwaigen Rückerstattungen, 17 Preis-RPC + 5 Nachweis-RPC, 0 Fehler und Blockhash-Gegenprüfung OK. Preise aus historischen DEX-Reserven zum Blockende, USDT-/Stablecoin-Referenz als USD-Näherung. 103 gezielte Tests bestanden; im erweiterten Testlauf 455/464 erfolgreich, neun bereits in 10.87 reproduzierte Altfehler der Hilfe-/Dokumentationstests im verfügbaren Quellstand, keine neuen fachlichen Fehler. PROD bleibt 10.84, DEV-Cron AUS. Keine Migration: DEV vor Installation auf bereits abgelehnte Cave-Belege prüfen; falls vorhanden, gezielte Neuverarbeitung mit Erhalt der Nachweise zuerst planen. Alte rohe Transfers ohne bisherigen 10.85-Claim-Nachweis und künftige Transfers werden vom bestehenden Replay/Receipt-Worker nach der korrigierten Regel verarbeitet. Vollständige Wallet-Historie, Wiederholungs-/Cache-Abnahme, weitere reale Claim-Typen, vUSD-Tagescheck und Cron-/PROD-Freigabe bleiben offen. Historischer Verlauf: 10.87 (18.12.2026): DEV 10.86 installiert, API-Regression und Nachbackup erfolgreich, Safari: beide Projektzugänge und Wechsel in beide Richtungen bestätigt. Bei der anschliessenden fachlichen Abnahme fehlte der TLN/VOW-Claims-Tab: Das vorhandene Panel und der interne Button aus 10.85 waren nicht an die sichtbare Haupt-Unternavigation (.tln-vow-main-subtabs) angebunden. Ergänzt wird ausschliesslich der sichtbare Claims-Button mit openTlnDiscoveryTab('claims',this). Dieser benutzt den bestehenden Discovery-Wrapper, setzt den aktiven Tab, aktiviert das vorhandene Claims-Panel und dessen bestehenden Read-only-Loader. Keine Änderung an Wallet-Scoping, Claim-Erkennung, historischer Bewertung, SQL, Edge, Cron oder Provider-Abfragen. Regressionstest gleicht sichtbare und interne Tab-Routen ab und prüft die tatsächlichen JS-Navigationsfunktionen mit nachgebildeten DOM-Elementen. Safari-Abnahme des Claims-Tabs und der realen Daten weiterhin offen. Historischer Verlauf: TLN/VOW: analog DAO historisch bewertete Claims integrieren. Original-TLN (alle direkten, indirekten, Referral- und Bonus-Rewards) zunächst nur Menge und Datum; USD erst bei nachgewiesener Einlösung in TLN+, LPT oder PCLP zum historischen Kurs des erhaltenen Assets. TLNx erst bei tatsächlicher Einlösung in v$ bewerten, nicht beim ursprünglichen Erhalt. Direkte TLN+- und TLNGOLD-Auszahlungen zum jeweiligen Claim-Block bewerten; Gebühren/Gas historisch, keine Doppelbewertung, keine zusätzliche Claim-Buchung bei Bridge/Verkauf. LPT-Bewertung anhand des ETH-UNI-V2-VOW/vUSD-Mirrors; nicht aus dem illiquiden LPT/USDT-Paar. Fehlende Kurse oder Belege offen belassen, nie aktuelle Kurse einsetzen. 10.85-Arbeitsstand: Ledger und historische Preis-Leases nach dieser Regel angepasst. 20.64: transaktionsweite, walletbezogene Abrechnung aus kanonischen Entries implementiert. Nur historisch block-/zeitverifizierte USD-Beträge, Gas inkl. belegter 0,001 BNB Call-Gebühr einmal pro TX, VOW-Gebühr separat, belegte Collateral-Deposits separat (kein Gebührenabzug). Bei Legacy- oder Multi-Token-TX ohne vollständigen Kostennachweis Netto offen; bekannte Teilbeträge ausdrücklich getrennt. Keine historischen Gesamtbeträge als vollständig ausgeben. 20.65: Authentifizierter wallet-private-Read und separater Claims-Tab implementiert, alle eigenen EVM-Wallets (auch ohne aktuellen Projektbestand), Zeitraum CH, Deduplikation identischer Mehrfacheinträge und Konfliktstatus für abweichende Inventare. Kein Provider-Aufruf beim Anzeigen. 20.66: Tagessteuerung für eigene EVM-Wallets unabhängig vom aktuellen Projektbestand vorbereitet. Ein service-only, global geleaster Schritt je Aufruf (Raw, Receipt-Replay, historische Zeit-/Preisfakten, Kosten-Retry); ab 04:20 CH, bestätigtes Tagesblockziel (BSC-Spitze minus 12), maximal 240 Schritte/Tag einschliesslich Leerlaufversuchen. Raw bevorzugt Wallets innerhalb 500000 Blöcken vom Ziel, danach älteste Rückstände; Fehler 15 Minuten zurückstellen, höchstens drei Fehlversuche je Wallet/Phase und Tag. Neue und alte Nachweise werden nach denselben Preisregeln verarbeitet. 20.67: Initialpräfix für fehlende oder leere Genesis-Rohcaches umgesetzt. Alchemy und NodeReal müssen pro Eingang/Ausgang denselben ersten Block bis zum Tagesanker bestätigen, Alchemy muss den gesamten davorliegenden Bereich ohne Datensatz/Fortsetzungsseite zurückgeben, beide Anbieter müssen denselben BSC-Ankerhash liefern und die beobachteten Boundary-Transfers müssen im vollständig gescannten ersten Aktivitätsblock enthalten sein. Nur dann atomarer CAS mit separatem Audit bis erster Block minus eins; der Boundary-Block wird danach normal mit Überlappung gescannt. Ohne positiven Boundary-Nachweis, bei Providerfehler oder bei Abweichung normaler 100000-Block-Scan; früherer Transfer vor bereits gespeichertem leerem Cursor sperrt neue Raw-Auswahl bis Prüfung. Doppelprovider-Versuch im Normalfall einmal pro Wallet/Tag, unvollendeter Versuch bleibt pending und unterliegt dem bestehenden Fehlerbudget. Kein lückenloser unabhängiger Blockchain-Beweis; reale NodeReal-Vollhistorien-/Alchemy-Abnahme noch erforderlich. Historische Referral-/Einlösungsherkunft und Kostenlücken, isolierte SQL-Abnahme des korrigierten 10.85-Builds, DEV-/Browser-/Provider-Abnahme sowie Cron-Freigabe offen; kein Cron aktiviert. R1 SQLSTATE 42601, CASE-Ausdrücke in der Raw-Präfix-IF-Bedingung korrigiert. R2: alle zwölf Migrationen sowie Raw-Präfix und Claim-Daily isoliert bestanden; vUSD-Scope-Test SQLSTATE 42702 offen. R3 qualifiziert Plan-Tabellenspalten in der vUSD-Lease; isolierte R3-Abnahme erneut erforderlich. DEV 10.84 unverändert; ursprünglichen Snapshot erhalten.

### PROD · Verschlüsselung personenbezogener Daten

**Offen** · Caching & Daten · Priorität: high

Personenbezogene Felder, Verschlüsselung, Schlüsselverwaltung und Backup-Schutz in PROD prüfen und dokumentieren. Festgestellte Lücken nachhaltig beheben und testen. Keine zusätzlichen Signaturprozesse für DEV.

### 10.83 · PROD-Abnahme und risikobasierte Entwicklung

**In Umsetzung** · Caching & Daten · Priorität: high

10.83 am 15.12.2026 in DEV und PROD installiert, Build 20261215-075636. DEV-Installer erfolgreich inkl. 36/36 API-Tests und Nachbackup; PROD-Datenbackup (127 Tabellen) und separater Cron-Dump mit Prüfsummen, zwei SQL-Migrationen, sechs RPC-Fingerprints/ACL korrekt, Edge-Revisionen DAO 178 / TLN 214 / wallet-private 96, JWT jeweils OFF beibehalten, GitHub manuell veröffentlicht. Browser: Version, Dashboard, DeFi-Projekte, DAO1, Bot-Claims, Referral, Team und Partneraktivitäten mit realen Daten angezeigt. Cron-Konfiguration wiederhergestellt (6/16/17/19 aktiv, übrige 11 aus); 5/5 DAO-Cron-Aufrufe erfolgreich, 0 offene Leases; 0 rows beweist keine fachliche Verarbeitung. Nächster regulärer DAO-Lauf, Konsolen-/Edge-HTTP-Abnahme, vollständige Secret-Sicherung und Restore weiterhin offen. Risikobasierte Entwicklung: echte Daten für fachliche Diagnose, vorhandenen Admin-/Debug-Modus und schreibgeschützte Preview gezielt nutzen; DEV für SQL, Worker, Rechte und kritische Änderungen. Keine zusätzlichen künstlichen Datenwelten oder Installer-Erweiterungen ohne Bedarf. GitHub manuell aktualisieren. Backup/Restore, DEV/PROD-Trennung und dokumentierte Pendenzen beibehalten. Historische DEV-Team-Browser-Abnahme zurückgestellt. Offen: vollständige Secrets-/Storage-/Login-Wiederherstellung, Trading-RLS, PROD-Verschlüsselung, direkter Edge-Build-HTTP-Nachweis und absichtlich ausgelöster Live-DEV-Rückfall. Keine zusätzliche Infrastruktur.

### DAO · Projektnavigation und NFT-Abfragen im Browser

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.118: Nur bisher ungeklärte MineBots des alten Contracts 0xa1b761890c36e356f49f9df8d495fcffa76857ad. Bestehende Namen, Alt/Neu-Baum, Legacy-/Upgrade- und Trading-Namen, Erwerbs-/Kaufpreis-/Reward-Belege unverändert. Bei unvollständigen Metadaten fragt der vorhandene Browser-Namensresolver die authentifizierte wallet-private-Aktion dao_minebot_name_10117 ab. Zwei gebundene öffentliche GETs bei Routescan (Apertum 2786: NFT-Transfers und Receipt); kein Partnerlogin, keine Walletdaten, keine fremde URL, keine DB-Schreiboperation. Exakter NFT-Mint, Empfänger, Chain, Contract, Token-ID, Receipt-Erfolg, Block und TX-Hash sowie genau ein passendes Model-Event; Codes 1 Lunar, 2 Solar, 3 Nebula, 4 Nova, 5 Galactic aus realen Referenzen; unbekannte weitere Codes bleiben offen; keine Ableitung aus Kaufpreis/Nachbar-NFT. Nur erfolgreiche öffentliche Namen im vorhandenen RAM-/IndexedDB-Namenscache inkl. Belegreferenz. Providerfehler fünf Minuten separat zurückstellen. Max. 24/50 IDs, drei parallele Browserauflösungen unverändert; keine neue Tabelle, Migration oder Cron. 10.117 in DEV und PROD abgenommen: DID 52802 zeigt alle zehn Solar. 10.118 ergänzt Lunar (Live-Mint #37174, Code 1, Name im Lifecycle-Cache, identische Erwerbs-TX 0xc3b16e16dd74c3a3961e657c17c06287bd87b305c9eee6f46720cabd0c9c4c56) und Nebula (Live-Mints #88285, #88298, #88299, #88300, Code 3; bekannte Nebula-Referenzen #88285/#88300). Browser-Abnahme 10.118 ausstehend: DID 52219 muss alle vier Nebula zeigen; DID 52802 bleibt korrekt. Vollständigkeit aller Partner-/künftigen Modelle ist nicht bewiesen. Routescan-Timeouts bleiben ein offener Punkt; alternativer Receipt-Pfad bisher nur Diagnose, nicht Teil des Releases. Regressionen für alle fünf Modellcodes, falsche Zuordnungen, unbekannte Codes und Cache-Scope ergänzt. Echte NFT-Event-Logs für Solar mit synthetischem Receipt-Umschlag; Modellcodes 4/5 anhand der gelesenen Referenz-Events, synthetisch getestete Varianten. Kein echter Providerabruf aus DEV in diesem Test. Historischer Verlauf: DAO Bot-Namen: Partnerdetails und Bot-Übersicht verwenden den bestehenden Apertum-Metadatenresolver und bekannte Namen aus exakt passender Chain, Contract und NFT-ID. Generische NFT-ID-Platzhalter werden nicht als Modellname bewertet. Cache zuerst, max. 24 offene IDs pro Detail-/Übersichtsaufruf beziehungsweise 50 bei historischer Namensnachladung, max. drei parallele Name-only-Abrufe, fünf Minuten Pause bei 403/429/503 oder Netzwerkfehler. Erfolgreiche öffentliche Namen werden im vorhandenen IndexedDB-Cache gespeichert; keine Wallet- oder Kaufdaten in diesem Namenscache. Keine neuen RPC-Aufrufe für Name-only. Fehlender Preis ist unabhängig vom Namen; keine Schätzung oder Umklassifizierung. Nicht ermittelbare Namen werden ausdrücklich gekennzeichnet. Direkte Explorer- und RPC-Stichproben mit HTTP 403: tatsächliche Modellnamen im Browser noch nicht belegt. Keine Migration, Edge- oder Cron-Änderung. DEV 10.113 R2 installiert und Safari-Tabellenabnahme bestätigt. TLN/VOW: 72 Options-IDs (52 Loans, 20 Rebounds), 23 Extended-Verknüpfungen, eine Ablösung #1433 → #28586; 0 Rückzahlungsbelege. Bei den 51 weiteren Loans Getter-Stichstand w5=0, w6=0, w7=1 (Block 141598156); keine fachliche Status-/Fälligkeits- oder Rückzahlungsklassifikation allein aus Getter-Werten. Lifecycle-Kandidaten im vorhandenen Cache: 0, Scope 2 Wallets; weitere Lifecycle-Belege nach DAO-Abnahme offen. DEV-Cron AUS; PROD unverändert. DAO: DID #52802 als Browser-Referenz, Name ohne Preis sowie Name mit Preis prüfen. Fehlende Kaufpreisbelege bleiben separate Pendenz; keine Datenkorrektur in diesem Paket. DEV 10.86: Installation und Safari-Projektnavigation (beide Projekte sichtbar, Wechsel in beide Richtungen) bestätigt. Die Apertum-Metadaten-/NFT- und Konsolenprüfung bleibt offen. 10.86 (18.12.2026): DEV 10.85 erfolgreich installiert (12/12 isolierte Migrationen, 3/3 SQL-Rollback-Tests, 12/12 Offline-Edge- und API-Regressionstests, Nachbackup). Safari zeigte beide Projektzugänge nicht: vier Wallets, keine aktuellen Bestände, kein Preissnapshot und kein Daily-Cache. TLN/VOW war zusätzlich direkt in showTab bestandsabhängig gesperrt; DAO1 versteckte die Buttons und konnte beim Neuladen zurückspringen. Lösung: eigene gespeicherte EVM-Wallets berechtigen zur Navigation beider Projekte, unabhängig von Beständen/Preisen/Caches. Der bestätigte Wallet-Status wird beim Laden und erfolgreichen Speichern verwendet; bestehende Asset-basierte Zugänge und der bisherige TLN-Admin-Zugang bleiben erhalten. Projektbeteiligung, Summen, Dashboardkarten, Wallet-Scoping, Datenjobs und Provideraufrufe werden nicht verändert. Reine Frontend-Korrektur (keine Migration, Edge, Cron). Browser-Abnahme in DEV noch offen. Separat offen: fehlende/widersprüchliche Apertum-Metadaten für 0x1487db421f6b58e77bfefc905fdc1ede5fb85c7f (symbol/decimals fehlen, unverified); diese Korrektur enthält keine geratenen Token-Metadaten. Historischer Verlauf: DEV 10.82: DeFi-Projektübersicht trotz Demo-Bestand zunächst leer; direkter showTab("dao1")-Aufruf zeigt DAO1 und Bot-Claim. Ursachenhypothese: Konfigurationsladefolge; nicht verifiziert. Offline-CSP blockiert externe NFT-Explorer-Aufrufe, lokale Edge-Funktion apertum-nft-history meldet HTTP 404. PROD mit realen Daten lesend reproduzieren; unnötige Abfragen und fehlende Schnittstelle getrennt untersuchen, keine CSP-Aufweichung. Team-/Referral-/Partner-Browser-Abnahme zurückgestellt, nicht bestanden. Keine Programmkorrektur in 10.83. PROD 10.83: DeFi-Projekte mit TLN/VOW und DAO1 sichtbar, sämtliche DAO-Bereiche mit realen Daten angezeigt. Leere Projektübersicht in PROD nicht reproduziert; keine Navigationsänderung erforderlich. DEV-Offline-Fehler und Konsolenprüfung bleiben offen.

### 10.79 · Trading-Zugriffsrechte und vollständige Wiederherstellung

**In Umsetzung** · Caching & Daten · Priorität: high

Logischer Restore 131/131 Tabellen korrekt; Secrets, physische Storage-Dateien, Login, LAN-Isolierung und anon-Lesezugriff auf tm-Tabellen separat prüfen.

### 10.78 · DAO-Worker Deno-Typprüfung und Edge-Abnahme

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

RC2 (Build 20261209-165003): Deno 2.9.6 meldete beim Vergleich von 10.77 und RC1 jeweils dieselben zwölf Typfehler, keine neuen. Worker korrigiert: optionale Token-Metadaten, vollständige native Mint-Evidenz (fail closed), Preis-Preview-/Batch-Rückgabe, Paginierungsgrenze und optionale DAO-Backlog-Felder. Kein @ts-ignore, keine Änderungen an den drei SQL-Migrationen. 18 gezielte Node-Tests bestanden (davon fünf neue); Deno-Neuprüfung 2.9.6 / TypeScript 6.0.3 mit STATUS_RC2=0 und isolierter DAO-Worker-Funktionstest 8/8 beim Nutzer am 09.12. bestanden (echte AES-GCM-Testdaten, simulierte PostgREST-Antworten, kein Netzwerk, Cron-Authentifizierung). Live-Edge-/Provider-/Browser-Abnahme bleibt offen. Produktiver DAO-Nachweis und älterer Counterparty-Test weiterhin offen.

### Backup-Helper · interne Daten und Cron vollständig sichern

**Offen** · Caching & Daten · Priorität: high

09.12. Hauptbackup und Ergänzung erfolgreich, Cron separat via pg_dump, SHA-256 geprüft. _wt-db-backup.command um wallettracking_internal und cron sowie Vollständigkeitsprüfung erweitern. Schema-Restore 94/94 lokal bestätigt, vollständiger Daten-/Rollen-/Storage-/Secrets-Restore offen. Keine Secrets ins Repository.

### 10.78 · P0 DAO-Queue bei Wallets ohne EVM-Adresse

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

09.12. 7/17 erfolgreich, 10 Fehler im selben Konto wegen Solana-Testwallet mit verschlüsselt leerem EVM-Feld. RC: Queue-Vorfilter und Worker überspringt erfolgreich entschlüsselte leere Adressen; echte Fehler bleiben sichtbar. Keine Datenreparatur, keine Änderung alter Versuche. SQL-Reservierungs- und Grant-Tests, Deno-Typprüfung und isolierter Worker-Funktionstest 8/8 bestanden; produktiver Nachweis 16/16 EVM-Wallets offen. Testwallet behalten.

### 10.78 · Automatische Dashboard-Übernahme gespeicherter Bestände

**In Umsetzung** · Caching & Daten · Priorität: high

Offener Tab zeigt Stand 08.12. 20:45 trotz Nachtcache 09.12. 02:02; Reload korrekt. RC: nutzergebundener Revisions-RPC, Poll alle 5 Minuten bei sichtbarem Tab und bei Rückkehr; Cache-only ohne zusätzliche Blockchain-Abfrage, hinter manuellen Jobs serialisiert. SQL-Revision und Benutzerdatentrennung lokal bestanden; Browser-/Egress-Abnahme offen.

### 10.77 · Atomarer Wallet-/Chain-Bestand und Abnahme

**In Umsetzung** · Caching & Daten · Priorität: high

09.12.: Wallet 17/17, 6/6, 121/121 identisch; manuell 1/121 geändert, 0 unerwartet; Reload korrekt. DAO 7/17 fehlgeschlagenes Testkonto, Heartbeat und Live-Provider-Abnahme offen; SQL-Bestandsschutz 7/7 und Parallelität mit zwei Verbindungen lokal bestanden. Siehe neue Live-Abnahme.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): 10.77 installiert und teilweise abgenommen am 08.12.2026. SQL-Migration, Postcheck/RLS/Bestandsschutz-Rollback, beide Edge-Deployments, GitHub, Heartbeat-Schedule, gezielte Solana/Apertum-Refreshs und persistierte Zeitstempel PASS. 120 Chain-Zeilen/16 Wallets, Fingerprints bis Solana-Test unverändert; neue Testwallet mit 6/6 Discovery-Treffern. Offen: allgemeiner Refresh (Apertum-Fehler), WSOL zeitgleich, standardisierte Metadaten/Decimals/Token-Erkennung, echte Providerfehler/Parallelität, bestätigte leere Wallet und weitere Chains, Adressänderung/Löschung, Nachtlauf/DAO 09.12. nach 04:00 CH, Heartbeat nach 04:17 CH, Testwallet entfernen. Alchemy Usage HTTP 429. Details docs/audits/10.77-live-acceptance-20261208.md.

### 10.78 · Apertum-RPC-Limit und historische Kursintegrität

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.78 RC: 2’048-Intervalle und Fehlerabbruch in App/DAO lokal korrigiert; neue Pair-Evidenz versioniert, Altwerte erhalten. Historische Integrität, Altcache-Audit und Live-Regression offen.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): js/app.js taxApertumLogsRange und taxApertumLastSync verwenden 50’000 statt vom RPC erlaubter 2’048 Blöcke; rückwärtiger Scan catch/continue überspringt Fehler. Providerlimit adaptiv, lückenlose vollständige Intervalle, kein Cache/Preis bei ungeprüfter Lücke; alle Apertum eth_getLogs Pfade prüfen. Historische Kurswerte und persistierte Pair-State-/Vergleichscaches auf Folgen prüfen, belegte Werte erhalten. Regression: Grenzen inklusiv, Retry, Reihenfolge, Fehler, kein unvollständiger Preis.

PROD-Diagnose 15.12.: 3’135 Claim-Einträge, davon 3’107 mit USD-Wert; 9 positive Auszahlungen vor erstem belegten Poolmarktblock 88’356 und 19 Einträge mit Betrag 0 ohne Auszahlungsnachweis. Keine positive unbewertete Claim-Auszahlung nach Marktstart in dieser Abfrage. 75 wAPTM-Flüsse ohne Bewertung: 56 mit vorhandenem Preisanker (32 Eingänge/24 Ausgänge), 19 ohne Anker. Die bisherige allgemeine Auswahl verlangt native APTM-Claim-Eingänge; der Tagesjob arbeitet Claim-bezogen. Preis-Worker erhöhte eth_getLogs-Intervalle bis 250’000. Alte Kurshistorie: 553’604 Zeilen/210 MB, Zielanker: 7’929/3016 kB. Kein Löschen oder pauschales Neuberechnen. 10.84: nach vollständig belegtem Rohdatenimport im bestehenden DAO-Tagesworker unter dessen Wallet-Lease eine getrennte, optionale Preisphase. Zuerst bis 500 offene APTM/wAPTM-Flüsse je Wallet mit vorhandenen exakten Preisankern mittels bestehendem service_role-RPC bewerten (ohne Blockchain-Abfragen). Danach maximal ein Zielblock ohne Anker je erfolgreicher Wallet-Rohdatenphase, wechselnde deterministische Tagesreihenfolge, höchstens 16 RPC-Anfragen und 12 Sekunden RPC-Zeitbudget, Start nur innerhalb der ersten 65 Sekunden des Aufrufs. Bereits bewertete Flüsse und ungültige bestehende Anker nicht überschreiben; keine zusätzliche Claim-/Reward-Erstellung, kein zusätzlicher Cron, kein neues Datenregister. Alle eth_getLogs-Intervalle max. 2’048 Blöcke; kleinere Intervalle bei Providerfehlern, keine übergangenen Lücken. Bei fehlendem Beleg Fehler/Status protokollieren, nächsten regulären Lauf nutzen. Die Zeitgrenzen steuern RPC und den Start weiterer Arbeit; sie sind kein harter SQL-Gesamttimeout. Alte Claim-Auswahl und bestehende Claim-Finalisierung bleiben unverändert. Preis basiert wie bisher auf belegtem wAPTM/wUSDT-Poolverhältnis; keine neuen Annahmen zum Peg. Offen: tatsächliche SQL-/Edge-Abnahme in DEV und Freigabe PROD; Preisrückstand und Fehlerprotokolle mit realen Daten kontrollieren; Wiederholungen bei langem Provider-Ausfall oder grosser Sync-Distanz beobachten (kein persistenter Scan-Fortschritt in dieser Version). Ungültige/teilbewertete Flüsse separat auditieren. Historische Preisrichtigkeit bereits bewerteter Zeilen, Darstellung der 9 Prelaunch- und 19 No-payout-Einträge sowie sämtliche Leser/Schreiber und Archivierung der grossen APTM-Historie offen. Keine weitere Testinfrastruktur. Kein produktiver Eingriff in diesem Paket vor Freigabe.

### 10.78 · APTM-Kurshistorie auf Preisanker umstellen

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.78 RC: native Claim-Nachbewertung nutzt direkte Zielanker ohne Vollhistorien-Vorlauf; weitere Leser/Schreiber, vollständige Archivierung und Restore-/Paritätsnachweis offen. Read-only Inventarscript vorhanden. Keine Löschung.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): 210 MiB / ca. 553’604 Zeilen aptm_price_history vs. ca. 3 MiB / 7’928 aptm_price_anchors. syncAptmPriceHistoryThroughBlock in projects/dao1/dao1.js baut Admin-Vollhistorie weiter auf. Alle Leser/Schreiber inkl. Fallbacks, Preiscoverage, historische Stichtage, Gas, Claims, Transfers, Vergleichspreise und Prelaunch prüfen. Vollhistorie archivieren und Restore prüfen; erst nach nachgewiesener Parität und Erstimport alter Claims/Wallets gezielt reduzieren. Keine pauschale Löschung oder falsche Coverage. Preisanker/Evidenz dauerhaft erhalten; Ziel 3–15 MiB nur Szenario.

10.84: gezielte serverseitige Nachbewertung vorbereitet, keine Löschung. Weitere Leser/Schreiber, Preisparität und Archivierung bleiben offen.

### 10.78 · Allgemeine Dashboard-Aktualisierung und Bestandsabnahme

**In Umsetzung** · Caching & Daten · Priorität: high

10.78 RC: Bestandsphase vor Preis-/Projektphase; Preisfehler getrennt. Allgemeiner Live-Refresh und Provider-/Parallelitätsnachweis offen.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Allgemeiner Refresh 08.12. erzeugte Apertum-Sync-Logfehler, 120 Bestände danach weiterhin legacy-daily. Kausalität offen. Reihenfolge/Isolation der Preis- und Bestandsphasen korrigieren, Fehler je Chain transparent, keine falschen Null-/Vollständigkeitswerte. Gezielte Refreshs erfolgreich. Regression für alle Chains, Fehler, Parallelität, Erstaufbau und Nachtjob; historische Nachweise schützen.

### 10.78 · Solana-Token-Metadaten und verifizierte Standard-Token

**In Umsetzung** · Caching & Daten · Priorität: high

09.12. unbekannte Mints ohne Namen/Logos; nicht implementiert im RC. Identität und Klassifikation separat verifizieren.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Namen/Symbole/Logos via validierte Metadaten, persistenter chain+case-sensitive mint Cache, negative Cache-/TTL-Strategie und Providerbudget. Offizielle Mint-Identität getrennt von Sicherheit; USDC/WSOL automatisch erkennen, keine Namensfreigabe. Neun live eingefügte Token (USDC USDT WSOL JUP RAY JTO JitoSOL mSOL PYTH) mit tatsächlicher DB-Konfiguration abgleichen und alle offiziellen Mints/Decimals/Kurs-IDs vor versionierter konfliktgeprüfter Migration verifizieren. USDC/USDT/JUP/WSOL DB-Status unverified. Keine privaten Klassifikationen überschreiben. Test Standard-Token aus Discovery in Bestand, beide SPL-Programme.

### 10.78 · Chain-Schlüssel und Solana-Mint-Integrität

**In Umsetzung** · Caching & Daten · Priorität: high

10.78 RC: chain-aware Promotion, Solana case-sensitive und Seed sol statt solana. Bestandsaudit und Live-Abnahme offen.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Nur sol existiert; Wormhole ETH live in predefined_tokens und token_metadata von solana nach sol verschoben, Nachprüfung offen. Baseline sql/baseline/seeds/001-global-master-data.sql und alle Schreib-/Lesepfade prüfen. adminPromoteToken (js/app.js) address.toLowerCase() beschädigt Solana. Chain-aware Normalisierung, gültige Chain-Schlüssel, Bestandsaudit und konfliktgeprüfte Migration. Keine Rekonstruktion einer case-sensitiven Adresse aus lowercased Wert ohne Evidenz. Regression für EVM und Solana.

### 10.78 · Discovery-Frische, Zeitstempel und Kleinbestände

**In Umsetzung** · Caching & Daten · Priorität: high

10.78 RC: expliziter Solana-Discovery-Refresh umgeht Tagescache, kleine positive Beträge angepasst sichtbar. RUMORS/Spamfilter, Metadaten, Slot-Parität und systemweite Anzeige noch offen.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Explizite Discovery-Aktualisierung darf nicht lediglich Same-day-Cache verwenden. Bestands- und Scan-Zeitpunkt unterscheiden. WSOL zunächst 0.017749092 vs RPC 0.055233445, nach Einzelrefresh+Discovery 0.055755; Zeitdifferenz bei aktiver Fremdwallet, Ursache nicht abschliessend bewiesen. Zeitgleichen Vergleich, Cachepfad und Slot/Provider prüfen. Positiver Bestand 0.000000075 wurde als 0.000000 dargestellt: systemweit exakte/angepasste Anzeige (keine falsche Null). Tests stale/fresh, tiny balances, Vollständigkeit, Klassifikation.

### 10.78 · Cron-Steuerung und TLN/VOW-Rohdatenlücken

**In Umsetzung** · Caching & Daten · Priorität: high

09.12. Wallet-Lauf bestanden, DAO-P0 offen. Job 14/15 aus belassen; Kopplung noch nicht umgesetzt.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Job 14/15 beide aus; 15 nach 0 pending deaktiviert, 1’440 Runs/Tag gespart. Kopplung automatisch: Audit während Catchup oder offenen Antworten, sicherer Drain, gemeinsam reaktivieren. 1’667 saved/562 http_error bis 28.11.; Fehler und Blockabdeckung prüfen ohne Nachweise zu löschen. Job 6/17 ausserhalb Verarbeitungsfenster auf unnötige Runs prüfen, Wiederanlauf/Backlog/DST/Überlappungen schützen. Keine Änderung vor Nachtabnahme.

### 10.78 · Cron-Log-Retention und Speicherfreigabe

**In Umsetzung** · Caching & Daten · Priorität: high

09.12. Diskreserve 1,24 GB, VACUUM FULL erfolgreich: DB 364 MiB, Cron 26 MiB, 105,33 MiB DB-Ersparnis. Job 19 erste automatische Ausführung 07:25 CH, DELETE 605. Versionierte Retention-Konfiguration und Wachstumskontrolle bleiben offen; kein automatisches VACUUM FULL.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Live Job 19 aktiv, 25 6 * * * UTC; end_time vorhanden, succeeded >7 Tage / failed >30 Tage. Konfliktgeprüfte idempotente Migration, keine Job-ID hardcodieren. Backup 50’285 CSV-Zeilen geprüft; 34’841 gesicherte Logs gelöscht. DB 469 MiB, Cron 131 MiB unverändert. Diskreserve/Berechtigung prüfen und kontrollierte physische Freigabe; kein blindes VACUUM FULL/TRUNCATE. Automatischen ersten Lauf und Retention/RLS/keine historischen Nutzerdaten prüfen.

### 10.78 · Datenbankwachstum und Speicherwarnungen

**In Umsetzung** · Caching & Daten · Priorität: high

09.12. DB nach VACUUM FULL 364 MiB; Warnsystem nicht implementiert.

Historischer Auftrag (weiterhin offene Teilpunkte beachten): Free-Dashboard 101 % (0.507/0.5 GB), Egress 75 %. Regelmässige serverseitige Speicheranalyse mit günstiger Abfrage, Warnungen 70/85/95 % (Vorschlag), tatsächliche DB-Grösse vs physischer Disk und Abrechnungseinheiten unterscheiden. Indexnutzung, Cache-Retention, Bloat und Wachstum auditieren; keine historischen Wallet-/Claim-/Transaktionsnachweise löschen. Dokumentation/Backup-/Restore-Verfahren, Regression.

### 10.74 · NFT- und Benutzer-Wallet-Integrität

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Historischer Stand: Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert. 10.74: Atomare, streng geprüfte Bereinigung der drei am 01.11.2026 entstandenen identischen Legacy-NFT-Perioden (IDs 1837, 1839, 1842; zuerst gespeicherte IDs bleiben). 25 geprüfte UUID-Wallet-Tabellen und snapshot_items → snapshots erhalten zusammengesetzte Fremdschlüssel; bisherige CASCADE-Pfade bleiben, andere direkte Wallet-Löschungen werden bei Referenzen blockiert, vollständige Lösch-RPC bleibt unverändert. NFT-Constraints verhindern gleiche und überlappende belegte Perioden sowie mehrere aktuelle Perioden; benachbarte Blockgrenzen, unbekannter Erwerb und getrennte gleichblockige Eintritts-TXs bleiben möglich. Browser dedupliziert nur identische nicht gleichblockige Rekonstruktionen, weist Konflikte vor RPC ab; RPC validiert vor atomarem Ersatz. Worker 10.73 schreibt über dieselben DB-Constraints; kein Edge-Deploy. Bestehende Claims, Rewards und Kurse werden nicht verändert. Keine Cron-/Secret-/Provider-Änderung. Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme.

### Wallet-Ansicht bei Bestand per 31.12. durchgängig berücksichtigen

**In Umsetzung** · Dashboard · Priorität: high

10.68: Wallet-Auswahl, Snapshot-Laden, Neuberechnung, Kursaktualisierung, Summen und Exporte verwenden die globale Ansicht und persistierte Wallet-IDs. Alte Ergebnisse beim Filterwechsel löschen; verspätete Antworten ignorieren. Coverage nach exakter Wallet-Menge und Zeitzone; überlappende veraltete Coverage beim Recompute verwerfen, fremde Positionen nicht verändern. Kursrefresh aktualisiert nur Preisfelder. Acht lokale Scope-Tests bestanden; produktive Browser-/DB-Abnahme inklusive eigener Wallets, fremder Person, leerem Stichtag, Export und Neuberechnung ausstehend. Bestehender nicht-atomarer Delete/Upsert und zeitzonenunabhängiger Unique-Key bleiben separate technische Grenzen.

### Technische Einheiten auf allen Chains und eigene Anzeige-Dezimalstellen

**In Umsetzung** · Token / Metadaten · Priorität: high

Historischer Stand dieses Teilthemas; heutige DAO-Betriebsfreigabe ausschliesslich gemäss «DAO-Tagesworker 10.63». Noch offene Teilabnahmen separat prüfen.

8.08 implementiert: gemeinsamer token-metadata-Dienst für Browser, DAO und Bestandsjob; interner Cache ohne private Listen/Labels. EVM/Explorer, Solana-Mint, Tron-Constant-Call und native/Cosmos-Einheiten. Fehlende Werte bleiben offen, Konflikte erhalten Originale; V3-Pool-Adressen separat ohne erfundene Dezimalstellen. Eigene Anzeige-/Summary-Werte benutzerbezogen in safe_tokens, bestehende globale Einstellungen unverändert. Manuelle 12er-Batches, kein Cron. 241 relevante Tests bestanden; zwei ältere breite Testfehler dokumentiert. Migration/Deployment und Live-Abnahme offen.

### Zentrale technische Apertum-Dezimalstellen

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Historischer Stand dieses Teilthemas; heutige DAO-Betriebsfreigabe ausschliesslich gemäss «DAO-Tagesworker 10.63». Noch offene Teilabnahmen separat prüfen.

8.07: Explorer-Metadaten in predefined_tokens ergänzen, vorhandene Werte wiederverwenden statt RPC je Claim. Anzeige-/Summary-Dezimale getrennt. Abweichungen überschreiben nichts, conflict blockiert; Quellen/Prüfzeit dauerhaft. User-JWT-Einzelauflösung und begrenzter Admin-Katalogabruf, service-only Speicherung. 208 lokale Tests plus vier Preis-/Dashboard-Skripte bestanden. 8.07-Live-Abruf und separate SQL-Speicherung bestätigt: zwölf ERC20-/LP-Contracts technisch 18, zehn vorherige NULL ergänzt, Anzeige-Werte unverändert. 8.08 erweitert auf andere Chains/eigene Token. 8.06-Leerlauf bestätigt, neue ERC20-Neuanlage weiter offen; Cron aus.

### ERC20 im Einzel-Claim-Pfad · gemeinsame Asset-Regel

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Historischer Stand dieses Teilthemas; heutige DAO-Betriebsfreigabe ausschliesslich gemäss «DAO-Tagesworker 10.63». Noch offene Teilabnahmen separat prüfen.

8.06: bekannte wAPTM/wUSDT/wUSDC-Verträge, technische Decimale per eth_call am Claim-Block mit Chain-ID-Prüfung, mehrere Flows exakt summieren. Gemeinsame asset-policy.js für Browser/Worker, Contract statt Symbol, gleiche zentrale Stablecoin-Parität/Anker/Preisreuse. Native/Token-Mengen getrennt, vorhandene Preise/Rewards geschützt, DID-Identitäten keine Bot-Claims. 198 lokale DAO-/Reward-Tests inkl. PostgreSQL und vier bestehende Preis-/Dashboard-Skripte bestanden; kein neuer Live-Lauf. Referral, zugeordnete neue Miner, Tagesqueue/Block-Coverage weiter offen, Cron aus.

### DAO · neuer Claim und Erstimport serverseitig abnehmen

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Browser-Refresh mit neuem Miner-Claim und korrekter Bot-ID im bisherigen Test bestätigt; serverseitige neue Claim-Neuanlage mit Preisanker und Auszahlungsnachweis am 06.12.2026 (Reto, Request 20435) bestätigt. Erstimport, vollständige historische Ownership-Abdeckung, Pipeline-Abschluss und Wiederholungsprüfung offen. 10.62 markierte 37 vorhandene Kandidaten automatisch; Systemaudit 0 tatsächlich offene Kandidaten im geprüften Bestand.

Historischer Kontext (keine aktuelle Arbeitsanweisung):
8.05: geschützter manueller Durchlauf mit höchstens einer Rohimport-Seite je Strom und einem neuen Kandidaten. Historische 388/4/3-Referenzen ausgeschlossen; Owner/Payout getrennt, vorhandener zentraler exact-v13-Zielanker nur für diese TX, atomare kanonische Neuanlage. Neue Miner ohne ID bleiben Nicht zugeordnet; fehlende Preise/Zuordnung dauerhaft blocked mit Grund, neue Kandidaten zuerst, Retry nach 24h oder explizit manuell. 173 lokale Tests inkl. PostgreSQL bestanden; Leerlauf live no_eligible_claim, Referenzbestand 395/388/4/3/0/0 per SQL unverändert. Tatsächliche neue Claim-Neuanlage noch nicht live geprüft. Nächste Analyse: ERC20-Auszahlungen im selben Einzelpfad. Tagesqueue/Token/Referral/Gesamtpipeline weiterhin offen, Cron aus.

### Positive Payout-Prüfung ohne USD-Voraussetzung

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Historischer Stand dieses Teilthemas; heutige DAO-Betriebsfreigabe ausschliesslich gemäss «DAO-Tagesworker 10.63». Noch offene Teilabnahmen separat prüfen.

8.04: geschützter Admin-Prüfpfad für höchstens vier offene native Payouts, feste Testwallet und service-only SQL-RPC. Eindeutige erfolgreiche TX, Original-Rawbetrag/Block/Decimals/Asset und exakt 1000 Wei maximale Abweichung; USD NULL erlaubt. Nur Payout-Metadaten/History, keine Preis-/Reward-/NFT-/canonical_existing-Änderungen. 151 lokale Tests inkl. PostgreSQL, Rollback und Wiederholung bestanden; vier tatsächliche frühe Auszahlungen jetzt live verifiziert; SQL-Persistenz und Wiederholung checked=0 bestätigt, Preis-Ausnahme/USD NULL/kanonische Kennzeichnung unverändert. Drei no_payout_evidence-Fälle bleiben bestätigt. DAO-Cron aus, Gesamtpipeline/TLN-Job weiter offen.

### DAO-Tagesworker 10.63 · laufende Live-Abnahme

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Historischer Stand: Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen. Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme. Historischer Stand: 10.73: Stand 06.12.2026 22:48 CH: 15/16 Wallets abgeschlossen, 0 registrierte Ausführungsfehler, keine Leases; Reto 21 offen (6 Bots, kein Besitzzeitraum trotz übereinstimmendem letztem Transfer-Empfänger). Systemweite Abfrage 07.12. ergab nur dieses Wallet für das konkrete Fehlerbild. Job 17 bleibt aus, Job 18 zeitlich abgelaufen, active-Flag vor Migration prüfen. Alchemy 10.72 installiert, Request 20489: Provider 429, Fehler 1, 30 Min. Backoff und erneute Abfrage verhindert; Job 16 wieder aktiv. Weitere Backoff-Stufen, Retry-After, Wiederherstellung, Admin-Anzeige, Guard-Callsite-Audit und nächtlicher Tagesjob offen. 10.73 ergänzt den DAO-Worker um einen abgesicherten Besitznachweis für native zugeordnete Mining-Bot-Claims: vollständige Explorer-Instanzhistorie ab Mint, eindeutige Logpositionen, konsistente Transferkette, kein Transfer im Claim-Block, Absender und Reward-Events stimmen. Fehlende Zeiträume werden serverseitig im Benutzer-/Wallet-Scope ergänzt; bestehende Besitzperioden, Rewards und Preise nicht überschrieben. Unvollständige/konfliktbehaftete Nachweise bleiben offen. Browser-Neuaufbau atomar mit Snapshot-Vergleich; bei Konflikt erneut laden. Kandidatenauswahl berücksichtigt bisher blockierte Claims mit fehlendem historischem Nachweis; erfolglose Versuche unterliegen danach der bestehenden 24h-Neuprüfung. Die unveränderte Finalisierung prüft sämtliche Nachweise und bewertet/verbucht den Claim. Grenzen: maximal 20 Historienseiten/1’000 Transfers, 30 Sekunden Startbudget je Historienabruf; kein Beweis vollständiger Explorer-Indexierung allein. Keine Änderung an Cron, Secrets oder Alchemy. Lokale Abnahme: 80 gezielte Node-Tests bestanden (44 DAO-/Worker-Tests inkl. 12 neue Tests für Historienlogik und statische SQL/Worker/Browser-Verträge, 10 Hilfe-/Dokumentationstests und 26 Systemübersichtstests); JS- und TS-Syntaxprüfung. Keine lokale PostgreSQL-Ausführung und keine vollständige Deno-Typprüfung. SQL, Rollen, Browser-CAS/Rollback und echte Explorer-Antworten müssen vor produktiver Freigabe in Supabase bzw. Browser geprüft werden. Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen.

Historischer Verlauf: 06.12.2026: 10.63 live: Auth, automatische Queue, Staging, Reward und neuer Claim bestätigt. 10.69 installiert und Live-Batch 20443: neun neue Claims in 40,94 s, beide Wallets, Zeitbudget korrekt. Job 18 mit 256er Limit reaktiviert; Stand 22:08 CH: 14/16 completed, Reto 77 und ecbc2543… 149 offene Kandidaten, null registrierte Fehler, eine aktive Lease. Job 17 aus. Abschluss, Tageswechsel und Duplikataudit offen. 10.70 ändert keine Worker oder Jobs. Ungeprüfte WUSDT separat (Reto zuletzt 197); keine eigenständige Referral-Buchung.

Historischer Kontext (keine aktuelle Arbeitsanweisung):
8.03: Explorer-Format success=true ohne status bei internen Aufrufen korrigiert; Widersprüche/fehlende Erfolgsbelege bleiben offen. 137 lokale Tests inkl. echter 17-Aufrufe-Fixture bestanden. Drei Null-Reward-TXs live als no_payout_evidence klassifiziert; SQL-Persistenz und erneute manuelle Prüfung bestätigt. Vier frühe positive Payouts seit 8.04 verified; Preis-Ausnahme und USD NULL erhalten. Neuer Claim im serverseitigen inkrementellen Gesamtprozess als Nächstes. Phase 8.02: DAO1/APTMDAO-Auszahlungsprüfung unterstützt no_payout_evidence nach vollständiger transaktionsbezogener Explorer-Prüfung. Das bedeutet kein endgültiges On-Chain-Negativurteil. Unvollständige oder widersprüchliche Belege bleiben needs_review. Auszahlungsstatus, kanonische Buchung und historische USD-Bewertbarkeit bleiben getrennt. Keine Änderung bestehender Rewards, Preise, NFTs oder Snapshots. DAO-Cron und Live-Worker bleiben deaktiviert; TLN/VOW-Reward-Job offen. Persistente Prüfprotokolle, 24h-Neuprüfung, maximal 20 neue/erneute Prüfungen je Aufruf; Queue-Fortsetzung für pending-Payout-Rest. Kontrollierter Drei-TX-Test samt dauerhafter Speicherung und erneuter Prüfung live bestätigt. Siehe docs/PROJECT_STATUS_OPEN_ITEMS.md.

### Belegte Claims ohne NFT-ID speichern

**In Umsetzung** · DAO1 / Claims · Priorität: medium

Historischer Stand dieses Teilthemas; heutige DAO-Betriebsfreigabe ausschliesslich gemäss «DAO-Tagesworker 10.63». Noch offene Teilabnahmen separat prüfen.

7.54: SQL 092 entfernt NOT NULL für nft_id; Anzeige Nicht zugeordnet und Privacy-Serializer erhält NULL. Lokaler Regressionstest; produktiver Roundtrip nach Migration und Daten aktualisieren offen.

### Michaela · Trading-Bot separat zuordnen

**Offen** · DAO1 / Kontrolle · Priorität: low

Referenzwallet 0x5682810a3f03593bc94480df70fe036a8cfe4940 wird im aktuellen Test vom User Monica genannt. APTMDAO #7803 zeigt 9 Mining-Bots; Trading-Bot nach aktuellem Besitz und DAO1-/APTMDAO-Zweig separat prüfen. Keine fehlende Bot-Zuordnung allein aus diesem Tree-Screenshot ableiten.

### apertum-nft-history HTTP 500

**Offen** · DAO1 / NFT-Historie · Priorität: medium

Screenshot vom 05.10.2026 zeigt HTTP 500 beim Abruf alter Bot-Historien aus dao1HistoricalPurchaseForNft → dao1InheritedMinerPurchase. Das kann Datums-/Preisergänzung blockieren. Aktueller User-Test 05.10.2026: kein Netzwerkfehler vorhanden; derzeit nicht reproduziert. Bei erneutem Auftreten Response-Body der fehlgeschlagenen Anfrage und Edge-Logs prüfen. Edge-Quellcode nicht im gelieferten Stand enthalten; keine Ursachenbehauptung und kein ungeprüftes Edge-Deployment. 7.40 kennzeichnet nicht verfügbare Erwerbshistorie und bewahrt vorhandene Nachweise.

### Datenbank-Backup mit Auth und privaten Daten

**In Umsetzung** · Admin / Wiederherstellung · Priorität: high

Phase 7.39: Admin verlinkt read-only lokalen Helper für Struktur/Rollen und Daten aus public,auth,storage,supabase_migrations; privates Ziel außerhalb der Website, COPY-Coverage/SHA256 und Erfolgsmarker nur nach vollständigem Export. Verschlüsselungs-Masterkey, Provider-/Edge-Konfiguration und Storage-Dateien bleiben separat zu sichern. Lokale Fehlerfalltests bestanden; Mac-Backup und separate Schlüsselsicherung vom User als erledigt gemeldet; tatsächliche Wiederherstellbarkeit noch nicht getestet. Restore-Test vom User zurückgestellt.

### Legacy-Claim-Aufruf ohne nachgewiesene Auszahlung

**Offen** · DAO1 / Claims · Priorität: low

Bot #10294, TX 0x3a5051e469cc325d67bbab63eaa95884a3fe109228d4b79bf8f75f014807f1e4 (28.06.2026): Explorer zeigt erfolgreiche Methode 0x86bb8f37, Static Calls und keine Logs/Auszahlung. Contract-ABI und vollständige Transfer-/Trace-Evidenz prüfen: Claim-Aufruf ohne Auszahlung oder andere Bot-Aktion? Keine Klassifikationsänderung ohne Beleg. Niedrige Priorität.

### DB-Reproduzierbarkeit · verifizierte Supabase-Baseline

**In Umsetzung** · Security & Privacy · Priorität: high

Phase 7.17 uebernimmt den am 04.10.2026 read-only exportierten und geprueften produktiven Live-Stand als verifizierte Baseline ins Repo (sql/baseline/verified). Verifiziert: 69 public-Tabellen, RLS auf allen 69 Tabellen, 218 Policies, 17 public-Functions und 4 Trigger; historical_dex_pair_state_cache aus Migration 080 ist produktiv vorhanden. Die Supabase-CLI-Migrationshistorie ist leer; fruehere Migrationen werden weder erfunden noch blind als applied markiert. Phase 7.18 ergaenzt den kontrollierten read-only Exporthelper. Phase 7.19 schliesst den Seed-Schritt ab: Der gepruefte Export wurde in sql/baseline/seeds/001-global-master-data.sql als deterministischer, idempotenter Upsert-Seed fuer genau neun globale Stammdatentabellen uebernommen. User-/Wallet-/Snapshot-/Cache-Daten sind ausgeschlossen; Sequenzen werden nie rueckwaerts gesetzt. Phase 7.20 dokumentiert den Haertungsaudit unter sql/hardening/: 60 public-Tabellen und 15 Sequenzen besitzen im verifizierten Live-Snapshot noch GRANT ALL fuer anon; neun public-Functions sind ebenfalls fuer anon ausfuehrbar. RLS bleibt auf allen 69 public-Tabellen aktiv, ersetzt aber keine Least-Privilege-GRANTs. Browserzugriffe wurden gegen den aktuellen Code inventarisiert; nicht direkt referenzierte Cache-/Job-/Altmodule sind nur Kandidaten fuer ein spaeteres internes Schema und werden nicht blind verschoben. Phase 7.21 legt mit SQL 084 die erste Härtungsmigration für RPC-EXECUTE-Rechte an. Phase 7.23 ergänzt SQL 085 für die neun globalen Stammdatentabellen: anon verliert direkte Tabellen-/Sequenzrechte; authenticated behält SELECT und nur die für RLS-geschützte Adminmasken benötigten DML-Rechte, während defi_staking_contracts browserseitig read-only bleibt. Die weiteren User-/Wallet- und Cache-/Job-Blöcke bleiben getrennte Folgemigrationen. Phase 7.24 ergänzt SQL 086 für die privaten User-/Wallettabellen: anon verliert direkte Tabellen-/Sequenzrechte; authenticated erhält nur die bereits durch RLS vorgesehenen DML-Operationen. chat_notification_state bleibt service_role-only; Trading-Cockpit- und globale Cache-/Jobtabellen bleiben bewusst ausserhalb dieses Blocks. Phase 7.25 klassifiziert den Cache-/Jobblock gegen den gesamten Browser-/Projektcode und die Edge Functions. Phase 7.26 ergänzt den Retirement-/Altbestand-Audit. Der anschließende Live-Audit bestätigt apertum_nft_history_coverage als aktiven Coverage-Cache, user_settings als noch zu prüfenden Scam-/Auto-Load-Zustand und tln_wallet_identity_cache als beizubehaltenden Test-/Nachweispfad. Phase 7.27 retired mit SQL 088 ausschließlich project_miner_ownership (leer) und wallet_current_price_snapshots (alter userbezogener Preis-Tagescache, ersetzt durch wallet_global_current_price_snapshot + 15-Minuten-Refresh). Sicherheitsguards brechen bei neuer Aktivität ab; die Delete-RPCs werden bereinigt. SQL 087 entzieht nur security_crypto_tests und user_team_aliases_private den direkten Browserzugriff; beide laufen produktiv über wallet-private mit Service-Role. Mehrere TLN-/Historien-Caches bleiben wegen nachgewiesenem Browserzugriff in public und werden nicht blind verschoben. Ab jetzt ausgefuehrte Migrationen bleiben dauerhaft im Repo.

### XRPL · issued currencies / Trustlines

**Offen** · Chains & Tokens · Priorität: medium

Bewusst zurückgestellt bis ein echter Testfall/Testwallet mit XRPL-Token vorhanden ist. Produktiver Ausbau soll account_lines für aktuelle und historische Trustlines nutzen. XRPL-Tokens werden fachlich über Currency Code + Issuer identifiziert; keine ERC-20-Decimals-Logik übernehmen. Discovery/Spam-Erkennung muss gleiche Currency/Symbol-Namen mit abweichendem Issuer erkennen. Sobald produktiv umgesetzt, mindestens offizielles Circle-USDC und Ripple USD (RLUSD) als sichere vordefinierte XRPL-Tokens aufnehmen. Native XRP-Unterstützung bleibt unverändert.

Zusammengeführter früherer Eintrag «XRPL Issued Currencies / USDC»: 
XRPL unterstützt neben nativem XRP auch issued currencies über Currency Code + Issuer/Trustlines. Circle-USDC soll erst als vordefinierter Token ergänzt werden, wenn WalletTracking diese XRPL-Trustlines fachlich korrekt laden, identifizieren und historisch auswerten kann; ein bloßer predefined_tokens-Eintrag ohne Balance-Support wäre irreführend.

### Zu testen · Wallet- und Datenlöschungs-Flows

**Offen** · Zu testen · Priorität: high

OFFENE TESTS nach Phase 6.09:
- Fresh-Import 5.99: DAO1-Wallet mit 200+ Claims erneut testen; prüfen, ob aktuelle NFTs/Bots sofort sichtbar sind, native APTM-Auszahlungen ermittelt werden und historische USD-Werte ohne großen Sync-Log-Massenscan erscheinen.
- Laufzeit/Requests vergleichen mit 5.98 (8 Min. 59 Sek., 1.722 Requests); Ziel: deutlich weniger RPC-Volumen und kürzerer Erstimport.
- TLN Dashboard-Summary beim Fresh-Import: keine Supabase-400/22P02 mehr; transiente IDs wie local1 dürfen nie als wallet_id-UUID gefiltert werden.
- Audit P1 Regression: DAO1-Teilfehler müssen als partial/failed/deferred bis zum zentralen Wallet-Abschlussstatus sichtbar bleiben; kein partial-Lauf darf als „vollständig aufgebaut“ angezeigt werden.
- Audit P2 Regression: Bei Fresh-Build mit Lifecycle partial/deferred/failed darf kein automatischer finaler Snapshot geschrieben werden; bei complete muss genau der normale Snapshot-Pfad weiter funktionieren. Im Konsolenobjekt „Wallet Fresh-Build Snapshot-Gate“ muss der Blockierungsgrund sichtbar sein.
- Audit P3 Regression: Realtest 6.11 abgeschlossen. Fresh-Build ist beim NFT-Bestand/Ownership/Ersterwerb und den bekannten historischen Kaufpreisen deckungsgleich zum Entwicklungs-Testuser. #38483 löst wieder 10’000 wUSDT über Tx 0x31cd…1de2 auf; weitere bekannte Referenzen (#31722, #90227, #90289, #37174) stimmen ebenfalls. Bewusst nicht deterministisch verknüpfbare Kauf-/Mint-Batches bleiben offen. Phase 6.12 persistiert auch diese bewusst offenen Resolver-v3-Ergebnisse samt Erwerbs-Evidenz, damit der erste NFT-Tab-Einstieg keinen identischen Kaufpreis-Lauf erneut startet. P3 = erledigt. P4 bleibt aktiv: 6.13 senkte den Erstimport im Realtest auf 37’233 ms und DAO1 auf 25’103 ms; Claims liegen bei 3’681 ms, assetFlows bei 1’471 ms, NFT-Ownership bei 13’299 ms. Der 6.14-Prewarm-First-Versuch regressierte auf 43’377 ms Gesamt und 16’868 ms Ownership und wird verworfen. Phase 6.15 kehrt deshalb zur 6.13-Ownership-Logik zurück und protokolliert prewarm/rebuild/readback direkt als sichtbare Zahlen. Zwei 6.15-Realtests schwankten stark (94,0 s / 59,3 s Gesamt); im zweiten Lauf standen 22,5 s Lifecycle-Ownership nur 10,6 s gemessener Core-Zeit gegenüber. Phase 6.16 misst deshalb zusätzlich Inventory/Prepare sowie lifecycleMs/unaccountedMs, ohne die Fachlogik zu verändern. Der 6.16-Realtest erklärte lifecycleMs=15’060 ms vollständig (inventory 9’052 / prewarm 3’172 / rebuild 2’767 / readback 68; unaccounted=0). Phase 6.17 zerlegt deshalb nur noch den 9-Sekunden-Inventarblock in Owner-/Collections-Endpoint, Merge/Namensauflösung, Flag-Merge und nft_cache-Write; keine Optimierung in diesem Release. Der 6.17-Realtest ergab fetchMs=10’360 ms, davon Owner 5’528 ms und Collections 4’737 ms; beide liefen praktisch seriell. Phase 6.18 parallelisiert ausschließlich diese beiden unabhängigen Requests; der Realtest bestätigt 25’783 ms Gesamt / 16’788 ms DAO1 und damit P4 = erledigt. P5: Phase 6.19 stellt Detailtab, Bot-Summen, Bot-Übersicht und Dashboard auf eine gemeinsame asset-flow-first Claim-Auswertung um. Phase 6.20 persistiert bestätigte native APTM-Claims als project_transaction_asset_flows; der Realtest bestätigte 263 eindeutige native Flows / 263 TX / 1’829.869891 APTM. Phase 6.21 entfernt die Legacy-Reads aus sichtbaren Claim-, Transaktions- und Exportpfaden. Phase 6.22 bewertet die nativen APTM-Claim-Flows kanonisch historisch in USD; bestehende TX-Preise werden wiederverwendet und nur offene Blöcke über exact-v13 Price-Anchors bewertet. Neue native Claims nutzen denselben zentralen Bewertungsweg. Der erste 6.22-Realtest scheiterte korrekt als offene Migration mit PGRST204: loadAssetFlowRows ergänzt wallet_address nur zur Runtime/UI, die Tabelle project_transaction_asset_flows besitzt dieses Feld bewusst nicht. Phase 6.23 entfernt wallet_address zentral vor Asset-Flow-Upserts; die Preis-Migration lief danach erfolgreich (267 Flows, 257 bewertet, 10 missing; historischer Gesamtwert $1’452.40). Phase 6.24 korrigiert den letzten sichtbaren Read-Rest: „APTM-Preis USD historisch“ kommt nun aus dem kanonischen Asset-Flow price_usd statt aus r.aptm_usd. Der Realtest zeigte danach 10 echte Missing-Preise, darunter mehrere Claims deutlich nach dem APTM-Marktstart. Phase 6.25 protokolliert dafür Exact-Anchor, gültigen Nachbaranker davor/danach und Legacy-Predecessor. Der Realtest zeigte, dass tabgebundene Diagnose/Preisjobs architektonisch falsch platziert sind. Phase 6.26 verlagert Repricing und Diagnose in App-Start/DAO1-Aktualisierung, prüft nur offene Nicht-Prelaunch-Flows und markiert echte Vor-Marktstart-Fälle dauerhaft; der Claim-Tab liest nur noch persistierte Daten. Im selben Release wird der DAO1-Dark-Mode-Zebrafehler behoben (helle Grundzeilen trotz aktivem Dark Mode). Der 6.26-Realtest zeigt 4 echte Prelaunch- und 6 Post-Launch-Missing-Flows; die Diagnose blieb wegen zu frühem Admin-Gate bei diagnostics=0. Phase 6.27 verwendet für diese reine Eigendaten-Diagnose deshalb die aktive User-Session statt des noch nicht hydrierten Adminstatus und korrigiert zusätzlich den hellen Projekt-Subnav-Container im Dark Mode. Der 6.27-Realtest zeigte, dass alle 6 Post-Launch-Lücken hinter dem letzten vorhandenen globalen Preisanker liegen. Phase 6.28 synchronisiert deshalb bei Admin-Läufen die globale APTM-Preishistorie bis zum höchsten offenen Claim-Block; normale User lösen fehlende Exact-Zielblöcke lokal/read-only aus Pool-State/Sync-Logs auf, ohne globale Cache-Schreibrechte. Prelaunch ist wallet-unabhängig als Block < 88356 bzw. vor 18.02.2025 12:39:52 UTC definiert. Der Realtest bewertete alle 6 Post-Launch-Lücken (missing=0); P5 = erledigt. Legacy reward_aptm/USD bleiben nur Alt-/Kompatibilitätsdaten. P6 startet mit einem Read-Model-Konsistenzcheck zwischen zentralem nft_cache/project_nft_ownership und DAO1-Session-Sichten, bevor irgendein weiterer Refactor erfolgt. Der 6.30-Realtest bestätigt vollständige Deckungsgleichheit (19/19 aktuelle NFTs, 36/36 Ownership-Zeilen, keine onlyLocal/onlyCentral-Abweichung); P6 = erledigt. P7 Wallet-ID Lifecycle: 6.31 sichert persistente DB-Felder wallet_id strikt auf dbId/UUID ab. Der Fresh-Wallet-Realtest bestätigte ausschließlich UUID-basierte Requests, keine 400/422/22P02-Fehler sowie lifecycleStatus complete und failures=[]. P7 = erledigt. P8 startet in 6.32 mit zentraler Fehlerklassifikation optional/retryable/partial/fatal für bisher stille Async-Pfade; Fachstatus werden erst nach Realtest/Rest-Catch-Audit verschärft. Phase 6.36: Session-Verlust-Realtest erfolgreich; fehlende Session wird zentral erkannt, private Requests werden blockiert und Cache-only/Re-Login sichtbar. Rest-Catch-Audit bestätigt, dass die verbleibenden leeren Catches überwiegend defensive optionale Parser-/Storage-/Metadata-Fallbacks sind; keine pauschale Eskalation. P8 = erledigt. P9 Cache-Ownership startet mit vier Scope-Klassen: session/tab-RAM (flüchtig), Browser/UI (gerätebezogen rekonstruierbar), user/wallet/project (private persistente Ableitung, löschpflichtig) und global/shared (öffentliche/chain-abgeleitete Fakten, nicht user-löschpflichtig). Nächster Schritt ist die vollständige Domänen-/Key-/Tabellen-Inventur mit SoT, Invalidierung und Delete-Verhalten. Phase 6.36 schließt diese Inventur ab: RAM-/Promise-Caches sind nie SoT; localStorage/sessionStorage und wallet_tracking_cache/IndexedDB sind rekonstruierbare Gerätebeschleuniger; nft_cache, project_nft_ownership, discovery_cache, wallet_fee_cache, lp_position_cache, project_scan_state, wallet_refresh_state und userbezogene Projekt-/Lifecycle-Caches sind private persistente Ableitungen und purge-pflichtig; apertum_nft_transfer_cache, DAO1/APTMDAO-Tree-/Registry-Graphen, globale TLN-Identity/Technical-Caches, cache_data_versions und wallet_global_current_price_snapshot sind öffentliche/chain-abgeleitete Shared-Fakten. Keine konkrete Cross-User- oder Delete-Ownership-Lücke gefunden. Phase 6.37 schließt den Invalidierungs-/Versionierungs-Audit ab. DATA_VERSIONS-/Schema-/Root-Gates und der Schutz verifizierter Lifecycles sind konsistent. Eine konkrete Lücke wurde behoben: block-versionierte TLN/VOW-Staking-/Technical-Caches dürfen einen neueren persistenten last_scanned_block nicht mehr durch einen älteren Browser-Stand zurücksetzen. P9 = erledigt.

• Wallet hinzufügen
  - neue Wallet erfassen
  - prüfen, ob nur diese Wallet gezielt initialisiert wird
  - Ladebalken „Daten werden geladen …“ bleibt bis zum tatsächlichen Job-Ende sichtbar
  - DAO1/APTMDAO: Legacy-Claim-Token-Flows sowie native APTM-Internal-Auszahlungen neuer Miner müssen beim Fresh-Build reproduzierbar aufgebaut werden
  - projektbezogene Daten korrekt erkannt werden
  - Snapshot erst nach fehlerfreiem gezieltem Aufbau speichern
  - Dashboard und Summen danach stimmen

• Wallet löschen
  - einzelne Wallet vollständig löschen
  - prüfen, ob alle walletbezogenen Daten, Snapshots, 31.12.-Bestände, NFTs, Stakings, Claims und technische Caches entfernt bzw. invalidiert sind
  - Summen danach korrekt aus den verbleibenden Wallets neu aufgebaut werden

• Sämtliche Daten löschen
  - Funktion Support & Info → Daten & Konto testen
  - zweistufige Bestätigung prüfen
  - vollständige serverseitige Löschung prüfen
  - lokale Browserdaten/IndexedDB prüfen
  - normaler User: Logout danach prüfen; erneuter Login muss einen leeren WalletTracking-Stand zeigen
  - Admin-Testuser: Supabase-Auth-Session bleibt erhalten, kein neuer Magic Link nötig; leerer Neustart muss trotzdem bestätigt sein

Die Punkte bleiben hier offen, bis sie praktisch getestet und bestätigt wurden.

### NFT/Bot manuell als Bonus/Geschenk kennzeichnen

**Offen** · DAO1 · Priorität: medium

Erworbene DAO1/APTM-NFTs bzw. Bots optional userbezogen als Bonus/Geschenk markieren. Die On-Chain-Erwerbsdaten bleiben unverändert; die manuelle Klassifizierung erklärt einen Kaufpreis von 0 bzw. einen bewusst fehlenden Kaufpreis. Kein NFT darf allein wegen fehlender Zahlungs-Evidenz automatisch als Bonus eingestuft werden. Optional später Filter/Statistik Gekauft / Bonus-Geschenk / Ungeklärt.

### Phase 5.35 · Dashboard Rewards/DAO-Partner

**In Abklärung** · Projekt DAO1 · Priorität: high

Historischer Eintrag ohne expliziten Status; Restumfang prüfen.

UMGESETZT: Reward- und Referral-Reward-Summaries zeigen Originalmenge je Chain+Asset/Contract statt USD. DAO-Partner: DAO1 und APTMDAO getrennt; projektweite Hauptzahl dedupliziert nach DID, sobald beide fachlich verifizierten DID-Sets vorliegen. Solange APTMDAO-Parent-Kanten noch nicht bewiesen sind, zeigt das Dashboard transparent nur den DAO1-Mindeststand statt APTMDAO=0 zu erfinden. Fehlende aktuelle Kurse nennen die betroffenen Assets.

### Phase 5.36 · Dashboard-Präzision, TLN-Rewards & APTMDAO-Tree

**In Abklärung** · Projekt DAO1 · Priorität: high

Historischer Eintrag ohne expliziten Status; Restumfang prüfen.

UMGESETZT: Summary-Kommastellen sind eindeutig: leer = Anzeige übernehmen, 0 = null Nachkommastellen. Dashboard-Token erscheinen nur bei Bestand > 0. TLN/VOW normale Rewards und Referral Rewards werden aus den persistenten Discovery-Snapshots periodisiert in Originaltoken ins Dashboard gespiegelt. Reward-KPIs sind kompakter. Neuer APTMDAO-Tree ist über den verifizierten NFT-Mint-Event child/parent/wallet on-chain dekodiert, besitzt eigenen globalen Supabase-/IndexedDB-Cache (Migration 063), 24-Block-Overlap und dieselbe hierarchische UI wie DAO1. DAO-interne Partnernamen sind walletbezogen, bestehende DID-Aliase bleiben lesbar.

### Browser-Cache + DATA_VERSIONS + Delta-Synchronisation

**In Umsetzung** · Performance / Skalierung · Priorität: high

STATUS: Basis produktiv im Einsatz; weitere Cache-Domänen werden bei konkretem Mess-/Fachbedarf ergänzt. Zentrale Browser-Cache-/DATA_VERSIONS-Infrastruktur wird bereichsweise weitergeführt. DAO1 alter Tree ist der Referenzcache; Phase 4.91: DAO1 alter Tree als Referenzpfad weiter validiert. Echtes DATA_VERSIONS-Gate eingebaut. Bei identischer lokaler/zentraler Version endet normales Team-Öffnen nach IndexedDB + Registry ohne State-Read, Schema-Probe, Delta-DB oder RPC. Manueller Discovery-Button erzwingt weiterhin den Chain-Freshness-Check. Migration 057 macht den DB-Trigger zum autoritativen Registry-Writer. Praxistest normaler Tab-Pfad bestanden: IDB + DATA_VERSIONS HIT, DB 0, Delta 0, RPC 0. Manueller inkrementeller On-chain-Update-Pfad wurde ebenfalls praktisch bestätigt (Blockbereich/Logs/Kanten sichtbar). DAO1 alter Tree ist damit als Referenzpfad abgeschlossen. Phase 4.95: TLN SmartNode Globalgraph als nächster grosser Bereich migriert: Browser-IndexedDB tln-vow/smartnode-global-graph + kleines DATA_VERSIONS-Gate. Bei HIT werden die Graph-Kanten lokal gelesen und es werden 0 Graph-Kanten aus Supabase geladen; bei Erstaufbau/Fallback wird die schemaoffene DB-Zeile vollständig (select(*)) lokal gespeichert. Migration 058 macht den TLN Graph-State zum autoritativen DATA_VERSIONS-Writer. Manueller inkrementeller On-chain-Scan bleibt unverändert fachlich maßgeblich und zieht IndexedDB nach. Praxistest nach Migration 058 noch offen. Phase 4.95 EGRESS-FIRST: Normaler TLN-Team-Restore lädt nicht mehr den vollständigen SmartNode-Globalgraph und nicht mehr den vollständigen globalen Wallet→TLN-ID-Cache. Migration 059 stellt eine schemaoffene rekursive Team-Slice-RPC bereit (Downline max. 20 je eigenem Leader + notwendige Upline). Eigene IDs werden zuerst gezielt geladen, danach nur IDs der tatsächlich relevanten Slice-Wallets. Browser-Key smartnode-team-slice-v2; bei identischer globaler DATA_VERSION kommen 0 Graph-Nutzdaten aus Supabase. Vollgraph bleibt ausschließlich Discovery/Step 7 bzw. expliziten Updatepfaden vorbehalten. Phase 4.96: Cache-Restore korrigiert: Globalgraph und Team-Slice besitzen wieder getrennte IndexedDB-Keys. Ein vorhandener Phase-4.94-Globalgraph wird lokal ohne Supabase-Nutzdaten in den relevanten Team-Slice migriert; bei fehlgeschlagener Versions-/DB-Prüfung wird ein vorhandener Slice als sichtbarer Fallback verwendet statt den Baum leer zu lassen. Phase 4.95 ergänzt für TLN-Team den Lifecycle-Nachlauf: verifizierte Lifecycles (einschließlich belastbarer Nullfunde) bleiben persistent; nach cache-first Render werden höchstens 3 offene Wallets pro Tab-Sitzung im Idle-Hintergrund nachverifiziert. Versuch/Status/Retry-Zeitpunkt werden im technischen Supabase-Cache als eigene team-lifecycle-queue persistiert; unverifizierte/Fehler-Fälle werden frühestens nach 24h erneut versucht. Step 7 bleibt der vollständige Discovery-/Nachverifikationslauf. Phase 4.97: Das 3er-Limit gilt nun pro Idle-Batch statt pro gesamter Tab-Sitzung. Noch nie geprüfte offene Partner werden in weiteren kleinen Batches bis zum abgearbeiteten Backlog nachgezogen und persistent gespeichert; bereits verifizierte Partner werden nicht erneut gescannt, Fehlerfälle behalten das 24h-Retryfenster. Damit bleiben Partner wie TLN-ID 11674 nicht dauerhaft unverifiziert, nur weil sie hinter dem ersten Batch lagen. Zusätzlich wurde der veraltete TLN_TEAM_GRAPH_TABLE-Verweis der historischen Wallet-Auswahl auf TEAM_GRAPH_CACHE_TABLE korrigiert. Phase 4.98: Die Lifecycle-Queue sperrt weiterhin unverifizierte Partner nach einem normalen retry_wait nicht mehr 24h. Das 24h-Fenster gilt nur noch fuer echte error_retry-Faelle; ein haengengebliebener running-Status wird nach 15 Minuten wieder freigegeben. DEV-Log nennt bei Freigabe/Sperre die betroffenen TLN-IDs, damit offene Partner wie 11674 direkt nachvollziehbar sind. Phase 5.01: Lifecycle-Background-Verifikation arbeitet ein begonnenes Wallet nun in bis zu vier Konvergenz-Prüfschritten weiter, solange sich der belastbare Lifecycle-Stand noch verändert. Sobald kein weiterer Fortschritt mehr entsteht, wird der aktuelle Lauf als fachlich offen/stabil beendet statt bei jedem Reload nur einen einzelnen Schritt weiterzugehen. Der TLN-Team-Status zeigt die laufende Hintergrund-Aktualisierung samt Wallet-/Prüfschritt-Fortschritt sichtbar an; vorhandene Cache-Daten bleiben währenddessen benutzbar. Phase 5.04: Egress-First-Team-Slice repariert: 'teamLoadRelevantGraphSlice()' definiert den SmartNode-Contract jetzt lokal und übergibt ihn korrekt an 'wt_tln_smartnode_graph_slice'. Zuvor konnte ein Cache-Miss vor dem RPC-Aufruf mit 'contract is not defined' in den Fallback laufen. Der Erstaufbau lädt damit wieder nur den relevanten Team-Slice statt den Globalgraph. Systemübersicht geprüft: Datenquelle/Ladezeitpunkt bleiben unverändert, daher dort keine Strukturänderung nötig. Phase 5.05: Der Background-Worker beendet sich nicht mehr nach dem ersten 3er-Batch bzw. verlaesst sich fuer die Fortsetzung nicht mehr auf einen neuen Idle-Callback. Der komplette freigegebene Backlog wird in derselben Worker-Kette abgearbeitet; 3 bleibt nur die Batch-Groesse. Einzelne technische Wallet-Fehler werden isoliert als error_retry gespeichert und die restliche Queue laeuft weiter. Fortschritt/Abschluss nennen die Gesamtzahl der geprueften Partner. Phase 6.41: Fresh-Wallet-Slice-MISS repariert. Der Team-Tab merkt die aktuelle Own-Wallet-Root-Signatur; ein leerer relevanter Slice startet genau einmal den bestehenden Step-7-Discovery-/Neuaufbaupfad. Bei Cache-HIT bleibt der egress-first Restore unverändert billig; wiederholtes Tab-Öffnen derselben Sitzung startet keinen zweiten Cold-Lauf. Ein Wallet-Import mit geänderter Root-Signatur invalidiert die Restore-Promise und darf einen neuen Slice aufbauen. Phase 6.42: Realtest von 6.41 zeigte keinen Start, weil index.html tln-vow-discovery.js noch mit dem alten Cache-Buster v=20260927-112214 referenzierte. Der Cache-Buster wurde build-synchron. Phase 6.43: weiterer Realtest blieb leer; Ursache war eine Race Condition: der Team-Tab konnte Roots/Slice prüfen, bevor init() tlnWallets aufgebaut hatte. Team wartet nun auf ensureInitialized(), erst danach folgt Restore bzw. einmaliger Step-7-MISS-Start. Console-Diagnose ergänzt; Realtest 6.43 offen. Phase 6.44: Realtest 6.43 bestätigte den Start, zeigte aber einen unvertretbaren Cold-Fallback: bei fehlendem verifiziertem Globalgraph scannt Step 7 die SmartNode-Historie ab Block 0 und erzeugte >3500 Requests ohne Abschluss. Normaler Team-Tab darf diesen Fullscan nicht mehr automatisch starten. Vor dem Slice werden Own-Wallets gezielt auf verifizierte TLN-IDs reduziert; Slice-MISS bleibt sichtbar und der vollständige Globalgraph-Neuaufbau ist nur noch explizit manuell/DEV erlaubt. Phase 6.45: Realtest 6.44 zeigte danach weiterhin >1400 einzelne eth_getTransactionByHash-Requests. Der verbliebene Sturm kam nicht mehr aus dem Globalgraph, sondern aus der automatischen Lifecycle-Nachverifikation offener Partner nach Cache-Restore (Supplemental-Registry/Cache-Nachlauf). Normaler Team-Tab ist jetzt strikt cache-only: persistente Graph-, Identity- und Lifecycle-Daten werden angezeigt, offene Lifecycles bleiben offen; teamVerifyMissingLifecycles wird beim Restore nicht automatisch gestartet. Historische Lifecycle-Rekonstruktion nur explizit via Step 7 bzw. gezieltem Partner-Detail-Refresh. Phase 6.46: Realtest 6.45 zeigte trotzdem >1000 eth_getTransactionByHash-Aufrufe; Ursache war der automatische History-Aufbau in teamRestoreAdditionalRegistryGraph() bei fehlendem Zusatzregistry-Cache. Normaler Restore liest Zusatzregistries nun ausschliesslich persistent/cache-only; weder on-chain Join-Historie noch Evidence-Tx-Parent-Hydrierung laufen automatisch, beides nur explizit Step 7. Phase 5.06: Die fachliche Abschlussbedingung für verifizierte Nullfunde wurde verschärft: Contract-Coverage muss mindestens einen tatsächlich geprüften relevanten Contract enthalten und vollständig fehlerfrei sein. Der Team-Lifecycle-Cache wurde auf v8 erhöht, damit ältere Nullfunde aus v7 nicht ungeprüft weiter als verifiziert erscheinen.

ZIEL
Grosse, überwiegend unveränderliche Blockchain-Cache-Daten, die bereits aus Supabase geladen wurden, sollen nicht bei jedem Seitenaufruf erneut vollständig aus der Datenbank übertragen werden. Dadurch Supabase-Egress deutlich reduzieren, Datenbank/API entlasten und WalletTracking spürbar schneller starten.

ARCHITEKTUR
• Für grosse öffentliche Blockchain-Caches IndexedDB als persistenten Browser-Cache verwenden; nicht nur den normalen HTTP-/Session-Cache.
• Beim ersten Aufruf auf einem Gerät benötigte Daten aus Supabase laden und lokal in IndexedDB speichern.
• Bei späteren Aufrufen vorhandene lokale Daten sofort anzeigen.
• Danach im Hintergrund nur einen kleinen Versions-/Freshness-Check gegen Supabase durchführen.
• Nur wenn sich Daten geändert haben, ausschliesslich neue/geänderte Datensätze (Delta) laden und IndexedDB aktualisieren.
• Bestehende inkrementelle Blockchain-Scans und Overlap-Logik weiterverwenden; keine zusätzlichen Vollscans pro User.

DATA_VERSIONS
Die bereits geplante zentrale DATA_VERSIONS Registry dafür verbindlich umsetzen. Jeder grosse Cache-Bereich erhält eine eigene Version bzw. einen geeigneten Änderungsstand. Beispiel: Browser DAO1_TREE_VERSION=17, Supabase=17 → kein Tree-Download. Supabase=18 → nur Delta seit lokalem Stand laden. Versions-/Freshness-Abfragen müssen sehr klein sein.

GEEIGNETE DATEN
• DAO1 alter globaler Tree: sehr hohe Priorität; historischer Graph ändert sich kaum, daher einmal laden + Delta.
• TLN Team-/Graph-Cache: einmal laden + Delta/Freshness.
• APTM historische Preise: nur benötigte Preisanker/-bereiche lokal halten; niemals blind die gesamte Historie zum Browser übertragen.
• Öffentliche NFT-/Bot-Blockchain-Daten: vorhandene Datensätze lokal behalten und nur neue/geänderte ergänzen.
• Staking-/Transaktionshistorien: historische abgeschlossene Daten lokal wiederverwenden und nur neue Events ergänzen, sofern fachlich passend.

PROJEKTTRENNUNG
TLN/VOW und DAO1/APTM bleiben strikt unabhängige Projekte. Gemeinsame IndexedDB-/Versions-Infrastruktur ist zentral erlaubt, aber Stores, Cache-Keys, Versionen, Delta-Endpunkte und Daten müssen eindeutige Projekt-Namespaces besitzen. Keine DAO-Daten in TLN-Caches und umgekehrt.

PRIVACY / SICHERHEIT
• Öffentliche On-Chain-Daten dürfen persistent lokal gecacht werden.
• Private/userbezogene Daten wie Wallet-Aliase, Partnernamen oder andere geschützte Informationen nicht unverschlüsselt in einen neuen dauerhaften Browser-Cache kopieren. Bestehende Verschlüsselungs-/Privacy-Architektur bleibt maßgeblich.
• Logout/Userwechsel darf keine privaten Daten eines anderen Users sichtbar machen.

STARTVERHALTEN
Seite öffnen → lokalen Cache sofort lesen/anzeigen → im Hintergrund DATA_VERSIONS/Freshness prüfen → nur Delta laden → lokalen Cache aktualisieren → UI bei Bedarf aktualisieren. Fehlender/defekter/veralteter lokaler Cache muss automatisch sicher aus Supabase rekonstruierbar sein.

EGRESS-MESSUNG
Vor und nach Umsetzung die übertragenen Daten für typische Abläufe messen: Login/Start, DAO1 Team alt, TLN Team, DAO1 Übersicht/NFTs und historische Preisabfragen. Ziel ist nicht nur subjektiv schnelleres Laden, sondern nachweisbar deutlich weniger Supabase-Egress pro wiederkehrendem User. Grosse Volltabellen-Downloads im normalen Seitenbetrieb gezielt identifizieren und eliminieren.

UMSETZUNGSREIHENFOLGE
1. Bestehende Supabase-Ladepfade und Egress-Hotspots inventarisieren. STATUS: gestartet; App-Start und Haupttabs im Systembaum präzisiert.
2. Zentrale IndexedDB-Cache-Schicht mit Schema-/Cache-Version und sauberer Fehler-/Reset-Strategie bauen.
3. DATA_VERSIONS Registry zentral umsetzen.
4. DAO1 alten Tree als ersten grossen Referenzcache migrieren und Delta-Sync testen.
5. TLN Team-/Graph-Cache migrieren.
6. APTM-Preisanker sowie geeignete NFT/Bot-/Staking-Caches schrittweise anbinden.
7. DEV-Diagnose für Local hit / Supabase delta / Full rebuild / übertragene Datensätze bzw. Bytes ergänzen.
8. Egress erneut messen und daraus realistische User-Kapazität für den aktuellen Supabase-Plan ableiten.

ERFOLGSKRITERIEN
• Wiederholter Seitenaufruf lädt grosse unveränderte globale Caches nicht erneut vollständig aus Supabase.
• Anzeige kann aus lokalem Cache schnell starten.
• Änderungen werden zuverlässig inkrementell nachgezogen.
• Cache kann jederzeit kontrolliert neu aufgebaut/gelöscht werden.
• Keine Vermischung von TLN und DAO.
• Keine Schwächung der bestehenden Privacy-/Verschlüsselungsregeln.
• Supabase-Egress pro wiederkehrendem User sinkt messbar deutlich. Phase 4.99: Linke Navigation korrigiert: Der Ein-/Ausklapp-Pfeil sitzt im aufgeklappten Zustand rechts neben WalletTracking und ist vertikal zur Titelzeile zentriert. Im eingeklappten Zustand bleiben die Menü-Icons sichtbar; nur die Textlabels werden ausgeblendet. Phase 5.00: TLN/VOW Team-Lifecycle-Darstellung korrigiert: Bei teilweise verifizierten Wallets werden pro Position bereits eindeutig on-chain geschlossene/unstakete Stakings als solche angezeigt; ein offener Duration-Proof einer anderen Position darf einen bestätigten Unstake nicht mehr als „Lifecycle offen“ darstellen.

### Benachrichtigungen / Alerts / Telegram

**Offen** · Benachrichtigungen / Alerts · Priorität: high

STATUS: Idee / Konzept – noch nicht umgesetzt.

ZIEL
WalletTracking soll wichtige Ereignisse automatisch im Hintergrund erkennen und den jeweiligen User benachrichtigen. Die Event-Erkennung wird unabhängig vom Benachrichtigungskanal aufgebaut. Als erster Kanal ist Telegram über einen eigenen WalletTracking-Bot vorgesehen; später können Web-Push oder E-Mail ergänzt werden.

MÖGLICHE EVENTS
TLN / VOW:
• Neuer Partner wurde im eigenen Team registriert.
• Ein Partner eröffnet ein neues Staking.
• Eigenes Staking läuft in X Tagen aus.
• Später weitere relevante Loan-/Staking-/Team-Events.

DAO1 / APTM:
• Neuer Partner wurde im eigenen Team registriert.
• Partner kauft einen neuen Bot/Miner.
• Partner eröffnet ein neues Staking.
• Später weitere relevante NFT-/Team-Events.

KURSE
• User kann pro unterstütztem Token eigene Kursalarme definieren: Kurs steigt über X / fällt unter X.
• Später optional prozentuale Kursbewegungen innerhalb eines Zeitraums.
• Voraussetzung: zentrale aktuelle und historische Kursfunktion für die unterstützten Tokens.

TELEGRAM-VERKNÜPFUNG
1. User klickt „Telegram verbinden“.
2. Backend erzeugt einen kurzlebigen einmaligen Verbindungstoken.
3. Telegram-Bot wird über einen Deep-Link mit diesem Token geöffnet.
4. User startet den Bot.
5. Telegram-Chat-ID wird serverseitig dem WalletTracking-User zugeordnet.
6. Verbindungstoken wird anschließend ungültig.
7. Verbindung kann jederzeit getrennt werden.
Keine manuelle Eingabe eines Telegram-Usernamens.

ARCHITEKTUR
Projektübergreifendes zentrales System, nicht separat in TLN/VOW und DAO1/APTM:
Blockchain-/Kursdaten → Background Jobs → Event Detection → User Notification Rules → Notification Queue/Log → Telegram bzw. weitere Kanäle.
Bestehende Discovery-Logik und globale Caches wiederverwenden; keine vollständigen Blockchain-Scans separat pro User. Beispiele: TLN Team Discovery → NEW_PARTNER; Staking Discovery → NEW_STAKING; DAO NFT Discovery → NEW_BOT; gespeichertes Staking-Enddatum → STAKING_EXPIRING; zentrale Kursfunktion → PRICE_ABOVE / PRICE_BELOW.

TECHNISCHE REGELN
• Event-Erkennung und Benachrichtigungsversand strikt trennen.
• Blockchain-Events möglichst einmal global erkennen und danach betroffenen Usern zuordnen.
• Bestehende Discovery-/Cache-Daten wiederverwenden.
• Events eindeutig identifizieren, damit Overlap-Scans keine Doppelmeldungen erzeugen.
• Notification-Log führen: erkannt, versendet, fehlgeschlagen etc.
• User kann Events projektweise bzw. einzeln aktivieren/deaktivieren.
• Private User-/Telegram-Zuordnungen gemäß bestehendem Privacy-/Verschlüsselungskonzept behandeln.
• Staking-Ablaufwarnungen verwenden bereits ermittelte/on-chain bestätigte Laufzeit-/Enddaten und lösen keine unnötigen neuen Blockchain-Scans aus.

UI
Neuer zentraler Bereich „Benachrichtigungen“ mit Telegram verbunden/nicht verbunden/trennen, TLN/VOW- und DAO1/APTM-Regeln, Vorlauf fürs Staking-Ende (z. B. 30/14/7/1 Tage), Kursalarme pro Token und Benachrichtigungshistorie.

UMSETZUNG
Vor Implementierung zuerst grafisches Mockup gemäß WalletTracking-UI-Regel. Danach schrittweise: (1) Datenmodell Events/Rules/Log, (2) Telegram-Bot + sichere Account-Verknüpfung, (3) UI-Einstellungen, (4) TLN-/DAO-Team-Events, (5) Staking-Events/Ablaufwarnungen, (6) Bot-/Miner-Käufe, (7) zentrale Kursfunktion/Kursalarme, (8) interne Benachrichtigungshistorie.

Zusammengeführter früherer Eintrag «Alerts · Regel-Editor und Zusammenfassungen»: 
Die bestehende Idee „Benachrichtigungen / Alerts / Telegram“ um frei definierbare Regeln und Digests erweitern. Regeln u. a. für Kursgrenzen/-bewegungen, Portfolioänderungen, grosse Ein-/Ausgänge, neues Staking/Loan/Bot/NFT, Fälligkeiten, neue Claims/Rewards, Partner-/Statusänderungen, LP/QLP, Gasbestand sowie unbekannte Contracts/ungewöhnliche Transaktionen. Pro Regel Projekt/Wallet, Schwellenwert, Häufigkeit und Versandart. Versand als Sofortmeldung, Tages- oder Wochenzusammenfassung; gleichartige Events bündeln und bestätigte/erledigte Meldungen nicht unnötig wiederholen. Event-Erkennung und Versand bleiben getrennt.

### Persönliches Gesamt-Dashboard

**In Umsetzung** · Übersicht / Analyse · Priorität: high

Gesamtvermögen über alle eigenen Wallets und Projekte mit Aufteilung nach Token, Stakings, Loans, NFTs, Rewards und frei verfügbarem Guthaben. Entwicklung über 24 Stunden, 7 Tage, 30 Tage, Jahr und seit Einstieg; Kennzahlen investiert, zurückerhalten, aktueller Wert sowie realisierter/unrealisierter Gewinn oder Verlust. PROJEKTREGEL: TLN/VOW und DAO1/APTM bleiben strikt getrennt; projektübergreifend werden ausschließlich aggregierte Werte gezeigt, Details öffnen immer den jeweiligen Projektbereich.

PHASE 5.25 · ERSTE AUSBAUSTUFE:
• Dashboard ist Startseite nach dem Login.
• Kennzahlen werden aus bereits geladenem Bestands-/Preiscache gebildet; fehlende Werte bleiben sichtbar „–“ und starten keine Discovery.
• Kursliste verwendet das zentrale Token-Flag predefined_tokens.dashboard_visible.
• Projekt-Kacheln erscheinen nur, wenn im gewählten Wallet-/Personenbereich ein klassifizierter Projektbestand vorhanden ist.
• Start lädt nur den vorhandenen Preis-Snapshot; fehlender/veralteter Preis-Cache löst keine API-/RPC-/TLN-Infrastruktur-Abfrage aus.
• Aktuelles Staking wird in V1 nur berücksichtigt, wenn ein vorhandener Positionscache bereits im Bestand steckt. Monats-Rewards/Referral-Rewards, Partner-Staking-Aktionen, Verlauf sowie investiert/realisiert/unrealisiert bleiben nächste Dashboard-Cache-Stufen.
• Manuelle Snapshots, allgemeiner Discovery-Cache, Gebühren-Summary, NFT-Cache und die vollständige TLN/VOW-Initialisierung sind aus dem Login-Start entfernt und werden erst beim Öffnen ihres Bereichs geladen.
• Nächster Architekturpunkt: einen kompakten userbezogenen Dashboard-Snapshot definieren, damit weitere Basisabfragen beim Start entfallen können.

PHASE 5.31/5.32 · START-/DASHBOARD-ARCHITEKTUR:
• Aktuelle Preise sind ein globaler, nicht historisierter 15-Minuten-Snapshot. Ein globaler Slot-Lock verhindert parallele Preisjobs mehrerer User. Datenquelle und Cache-Status sind getrennte Begriffe.
• Dashboard bleibt immer Startseite – auch bei einem komplett neuen User ohne Wallet. Ohne Wallet erscheint eine verständliche Erststart-Hilfe mit Ein-Klick-Aktion „Erste Wallet erfassen“.
• Nach dem Speichern einer neuen Wallet startet automatisch der vorhandene zentrale Grunddatenlauf. Der User muss keinen Projekt-Tab öffnen, damit der erste Bestands-/Projektpositions-/NFT-Cache aufgebaut wird.
• Historischer Stand bis Phase 5.74: Bei bestehenden Wallets konnte nach dem Cache-Dashboard eine tägliche Hintergrundprüfung starten. Seit Phase 5.75 ist dieser allgemeine Login-Auto-Refresh entfernt; bestehende Wallets bleiben beim normalen Start cache-first und werden gezielt manuell bzw. über zuständige Projekt-/Freshness-Pfade aktualisiert.
• Projekt-Detail-Discovery bleibt getrennt. Dashboard-Grunddaten dürfen aus persistenten Projektcaches/Summaries übernommen werden; das Dashboard selbst startet keinen Globalgraph-/Historien-Vollscan.
• Phase 6.51: TLN/VOW Staking-/Referral-/Bonus-Tabs verwenden bei Fresh Usern dieselbe globale sanitized Reward-Summary v2 cache-only; fehlende Detaildaten werden nicht als echte 0-Werte ausgegeben.
• Phase 6.52: Globaler userfreier On-Chain-Detailcache ergänzt. wallet-private darf für eigene Wallets bereits verifizierte Staking-/Reward-/Referral-/Bonus-Details derselben Adresse serverseitig sanitisiert aus einem privaten Discovery-Snapshot übernehmen und global persistieren. Fresh User erhalten Positionen und einzelne Claims dadurch cache-only ohne Browser-History-Scan. Offen bleibt nur die kontrollierte serverseitige Erst-Discovery einer Wallet, für die systemweit noch kein verifizierter Snapshot existiert. Dark-Mode-Tabellen im TLN-Projekt sind zentral/scoped abgesichert.
• Phase 6.53: Der separate TLN-Tab „Rewards Summary“ ist entfernt; die Staking-Reward-Summary steht direkt oben in „Staking/Rewards“. Detailstatus-Hinweise werden nicht mehr doppelt dargestellt. Globaler On-Chain-Detailcache v2 übernimmt zusätzlich vorhandene Step-6-USD-Bewertungen (Stake/Vertragsende/Unstake) aus dem privaten technischen Snapshot derselben Wallet. Reward-/Claim-Tabellen kürzen lange Chain-Referenzen, damit keine Spalten überlappen.
• Phase 6.54: Regression-Fix zu 6.53. Der UI-Umbau hatte Summary/Detaildaten bei Fresh Usern zeitweise leer gerendert. Staking/Rewards, Referral und Bonus warten nun wieder auf den cache-only Summary-/Detail-Ladepfad; parallele Summary-Loads werden awaited. Vorhandener globaler Detailcache v1 bleibt nutzbar, während v2 Step-6-Werte ergänzt. Ein fehlender/inkompatibler Step-6-Valuation-Cache darf den serverseitigen Detailbackfill nicht mehr komplett abbrechen.
• Phase 6.55: Legacy-Untertab „Liquidity Pools_old“ vollständig entfernt. „Kurse und Pools“ ist die einzige produktive TLN/VOW-Poolansicht; alte Navigation, Panel-Hülle, Systemübersichts-Eintrag und showTlnLpChain-Helfer wurden entfernt.
• Phase 6.56: Für systemweit unbekannte eigene TLN/VOW-Wallets ist die Fresh-Wallet-Lücke jetzt kontrolliert bedienbar. Wenn weder privater Snapshot noch globaler Detailcache existiert, kann der Nutzer die Erst-Discovery ausdrücklich starten. Der Lauf verarbeitet ausschließlich die fehlenden eigenen Wallets nacheinander über Steps 1–6; Step 7/Team ist ausgeschlossen. Nach Abschluss werden privater Discovery-Snapshot, globale Reward-Summary und sanitiserter globaler On-Chain-Detailcache nachgezogen. Beim normalen Tab-Öffnen bleibt alles cache-only; kein automatischer History-Vollscan.
• Phase 6.57: Regression-Fix für TLN/VOW Reward-/Claim-Rendering. Der zentrale Helper projectChainRefHtml ist jetzt definiert und rendert gekürzte BSC-Adresse/Tx-Links mit Copy-Funktion. Damit brechen Staking-, Referral- und Bonus-Ansichten nicht mehr mit dem ReferenceError projectChainRefHtml is not defined ab.
• Phase 6.58: Staking-, Referral- und Bonus-Reward-Summaries verwenden wieder verständliche UI-Texte ohne interne Cache-/Human-Units-Begriffe. Reward-Tx-Anzahlen werden aus vorhandenen Detaildaten ergänzt, aber nur bei vollständig abgedecktem Scope; bei partiellen Fresh-User-Details bleibt die Zahl bewusst offen.
• Phase 6.59: Dashboard-Rewardzustand für TLN/VOW ist explizit. Fehlt für mindestens eine relevante eigene Wallet die verifizierte Reward-/Detailabdeckung, zeigt die UI „noch nicht ermittelt“ bzw. „noch nicht vollständig ermittelt“ statt eines scheinbaren Nullwerts. Während der Erst-Discovery steht „wird ermittelt …“; erst vollständige Abdeckung darf echte 0 bzw. Rewardwerte anzeigen. „Detaildaten jetzt ermitteln“ verwendet denselben kontrollierten Steps-1–6-Pfad wie im Projektbereich; Step 7/Team bleibt ausgeschlossen. Danach werden globale persistente On-Chain-Summaries/Details wieder cache-only genutzt.
• Phase 6.60: Bei einer neu gespeicherten eigenen TLN/VOW-Wallet wird derselbe kontrollierte Steps-1–6-Pfad nun automatisch innerhalb des bereits sichtbaren/gezielten Wallet-Erstaufbaus gestartet, sobald die Wallet als TLN/VOW-Projektwallet erkannt ist und noch kein wiederverwendbarer Detail-Snapshot existiert. Kein automatischer Step-7-/Team-Fullscan. Der manuelle Detaildaten-Button bleibt nur als Retry/Fallback für Altfälle oder abgebrochene Läufe. Button-Inventur: zentrale Bestands-/Preisaktualisierung bleibt Hauptweg; Discovery, Gebühren, Approvals, 31.12.-Neuberechnung, NFT-Besitzhistorie sowie DAO1 On-Chain-Diagnose sind bewusste On-Demand-Funktionen; Admin-/DEV-Neuladen und TLN-Step-Buttons bleiben klar getrennte Werkzeuge.
• Phase 6.61: Normale User dürfen bei leeren Teamdaten nicht mit internen Begriffen wie persistentem Slice, Step 7 oder deaktiviertem Fullscan konfrontiert werden. Sie sehen einen fachlichen Leerzustand; technische Diagnose bleibt Admin-only. Dashboard-Kurse verwenden bei bekannten TLN/VOW-v-Währungen Preisrouten-Namen (v€/v£/v$), falls Stammdatenname/Symbol fehlen, statt eine Contract-Adresse als primären Tokennamen zu zeigen. Button-Audit: keine Sammelaktion darf Spezialscans (Approvals, Gebühren, Historie, Team-On-Chain, DEV) unbemerkt mitstarten; doppelte zentrale Current-State-/Preisbuttons sind UI-Kandidaten für Konsolidierung, werden aber erst nach separatem UX-Entscheid geändert.
• Phase 7.30: DAO1 (alt) und APTMDAO (neu) werden im Team-Tab wieder fachlich getrennt dargestellt; Dashboard-/Gesamtkennzahlen bleiben wallet-dedupliziert (1 Wallet = 1 Partner). Referral Rewards zeigen DID und vorhandenen verschlüsselten DID-Namen; OFFEN bleibt ausschließlich die Zuordnung zum verursachenden Partner, bis dafür eindeutige On-Chain-Evidenz verfügbar ist – keine heuristische Zuordnung.
• Phase 6.64: Native Coins in „Vordefinierte Token“ können DeFi-Projekt und Projekt-Kategorie nun direkt in der Admin-UI ändern; damit ist z. B. APTM→DAO1 sichtbar und nicht mehr nur per SQL gesetzt. Dark-Mode-Grund-/Zebra-/Hover-Flächen der project-data-table sind zentral dunkel.
• Phase 6.65: Kleine Token-Verwaltungsaktionen starten keinen globalen loadAll mehr. Neue sichere/vordefinierte Token aktualisieren nur die betroffene Chain, Entfernen rendert aus dem vorhandenen Cache neu. Der Token-Subfilter folgt der Chain. „Datenstand pro Wallet“ liegt standardmäßig zugeklappt innerhalb „Datenaktualisierung“.
• Phase 6.63: Dashboard-Projektwerte berücksichtigen nun auch native Assets mit explizitem DeFi-Projekt-Stammdatensatz. Migration 075-aptm-native-dao1-project.sql ordnet den bestehenden nativen Apertum-APTM-Stammdatensatz DAO1 zu, damit APTM und wAPTM gemeinsam im DAO1-Projektwert erscheinen. „Alle Spam-Verdächtigen als Spam markieren“ schließt bereits manuell sichere Token aus; alte Discovery-Treffer solcher Safe-Token werden nicht mehr als unbekannt angeboten. Bestandesaufnahme per 31.12. blendet ausdrücklich als Spam markierte Token aus gespeicherten und neu berechneten Ständen aus; eine spätere Safe-Freigabe hat Vorrang, reiner Spam-Verdacht reicht nicht zum Ausschluss.
• Phase 6.68: Refresh-/Button-Audit abgeschlossen. Der normale User hat mit Dashboard → Daten aktualisieren eine zentrale manuelle Vollaktualisierung inklusive DAO1/APTMDAO Delta-Sync (Transaktionen/Flows/Claims/Referral, NFT-Ownership bei Änderungen, Team). Täglicher Auto-Lauf bleibt inkrementell und verwendet einen gerade zentral erneuerten Apertum-NFT-Current-State weiter, statt ihn im DAO-Lauf nochmals live zu laden. DAO1 NFT-Besitzerhistorie-Rebuild und historische Preis-Neuberechnung sind Reparatur-/Adminaktionen. Gebühren, Freigaben, Token-Discovery und 31.12.-Historie bleiben bewusst separate fachliche Aktionen.
• Phase 6.69: Navigation neu geordnet: Dashboard enthält Übersicht / Wallet-Bestände / Bestand per 31.12.; Wallet-Verwaltung und Token-Verwaltung sind getrennt; Gebühren/NFTs/Freigaben liegen unter Analyse / Berichte. Neue Wallets erhalten einmalig automatisch eine kontrollierte Token-Discovery. Offene Token-Klassifizierungen erscheinen als konkrete Aufgabe im Dashboard und führen zu „Entdecken & prüfen“.
• Phase 6.74: Staking-Principal gilt projektübergreifend als Vermögen bis zum tatsächlichen Unstake. TLN/VOW PCLP/LPT nutzt zusätzlich den verifizierten Discovery-Lifecycle; DAO1/Apertum LP-Staking wird über den verifizierten defi_staking_contracts-Katalog als Stake/Unstake klassifiziert und im täglichen zentralen Refresh nachgeführt. Current-Wealth/Dashboard, Projekt-LP-Ansichten und 31.12.-Stichtagsbestand zählen Stake ≤ Stichtag minus echte Unstakes ≤ Stichtag und bewerten mit dem historischen LP-Stichtagspreis. Doppelzählung mit Wallet-LP und Positionscache wird vermieden. Innerhalb der Projektseiten bleibt TLN/VOW | DAO1 als direkte Projekt-Navigation sichtbar.
• Phase 6.79: 31.12.-Performance-Audit nach Realtest mit >2’300 Requests: Steuerlauf fragt nur noch verifizierte/vordefinierte/eigene sichere Token sowie persistente LP-Paare ab; unbekannte historische Spam-/Airdrop-Contracts lösen keine balanceOf-Schleife mehr aus. LP-Historie wird pro Wallet/Projekt einmal geladen und für Pair-Erkennung + Staking-Stichtagsbestand wiederverwendet. DAO1-Liquidity-Pools: Cache sofort, fehlend/veraltet → automatischer inkrementeller Tageslauf beim Öffnen; manueller Force-Refresh nur Admin.

• Phase 6.81: 31.12.-Performance-Diagnose nach Realtest 6.80: Die bereits pro EVM-Chain gespeicherte Kennzahl „Token-Balancechecks X→Y vorgefiltert“ wurde zwar in den Coverage-Details erzeugt, aber der abschließende sichtbare Status überschrieb diese Information mit dem generischen Coverage-Text. Der Abschlussstatus aggregiert die Werte nun über alle relevanten EVM-Chains und zeigt die Vorher/Nachher-Zahl direkt unter „Bereit – …“ an. Keine Änderung an Bestands-/Preislogik.
• Phase 6.82: 31.12.-Performance nach Realtest 6.81: Neue Tabellen historical_token_balance_cache und historical_token_candidate_cache speichern exakte historische Wallet/Chain/Asset/Block-Ergebnisse userbezogen. taxEvmChain lädt je Chain/Block die Cachezeilen gesammelt, schreibt neue Ergebnisse gebündelt und zeigt Treffer/Neu im Coverage-Status. Wallet-/Gesamtdatenlöschung bereinigt diese technischen Caches mit. Migration 078 erforderlich.
• Phase 6.83: 31.12.-Performance nach PASS des normalen Snapshot-Loaders: Der bewusste „Exakten Stichtagsbestand ermitteln“-Lauf bündelt nun lp_history_events pro Projekt/Chain für alle Wallets (loadHistoryBatch) statt je Wallet einzeln. Historische Stichtagsblöcke, V2-Pair-Auflösung, Direct-V2-Preise, LP-Bewertungen, Pair-State und Apertum-LP-Eventstate werden pro exaktem Block memoisiert und walletübergreifend wiederverwendet. Keine fachliche Änderung an Beständen oder Preisen.
• Phase 6.84: 31.12.-Darstellung: Wallet-Adressen werden in der Browserliste kompakt dargestellt und bleiben kopierbar. Einzelpreise in USD/CHF verwenden dynamische Nachkommastellen nach Größenordnung (max. 8), damit sehr kleine Tokenpreise nicht als 0.00 erscheinen; Positionswerte, Subtotale und Gesamtwerte bleiben auf 2 Dezimalstellen. PDF verwendet dieselbe dynamische Preisformatierung.
• Phase 6.86: 31.12.-Performance: Bei einem neuen spaeteren Stichtag wird pro Wallet/Chain der naechste aeltere historische Kandidaten-Cache verwendet. Es werden nur ERC-20-Transfers zwischen altem und neuem Stichtagsblock gelesen; Token ohne Aktivitaet uebernehmen ihren bereits exakt gespeicherten historischen Balancewert. Dadurch sinken neue, benachbarte Stichtagsberechnungen ohne Schaetzung; Fallback bleibt der vollstaendige verifizierte Pfad. Keine neue Migration.
• Phase 6.85: 31.12.-Korrektur/Performance: CHF (ESTV) ist nur fuer echte 31.12.-Stichtage waehlbar. Fehlt der offizielle USD/CHF-ESTV-Jahreskurs, wird die Berechnung mit klarer Meldung blockiert statt leere/0-Preise zu erzeugen. Exakte EVM-Stichtagsbloecke werden neu in historical_tax_chain_context_cache pro User+Chain+Epoch persistent gespeichert und beim Recompute gebuendelt vorgeladen; nach Hard-Reload entfaellt damit die teure Archive-RPC-Binaersuche je Chain. Migration 079 erforderlich.
• Phase 6.80: Zweiter 31.12.-Performance-Schritt nach Realtest mit noch 807 Requests: Die globale verifizierte Tokenliste wird nicht mehr gegen jede Wallet vollständig abgefragt. Pro Wallet/Chain wird einmal die historische ERC-20-Transfer-Evidenz bis zum exakten Stichtagsblock geladen und mit der Safe-/Predefined-Liste geschnitten; nur tatsächlich berührte Token erhalten tokenbalancehistory/balanceOf. Verifizierte LP-/Staking-Paare werden unabhängig davon ergänzt. Kandidaten und exakte historische Tokenbalances werden für denselben Stichtagsblock sessionweit memoisiert. Bei Ausfall der Kandidatenquelle gilt Korrektheit vor Performance und die vollständige verifizierte Liste wird als Fallback geprüft.
• Phase 6.78: Generische LP-/Staking-Discovery ist nicht mehr an TLN/VOW oder DAO1 gebunden. On-chain erkannte V2-LPs werden global als pending registriert; Admins verifizieren/ignorieren Pair und mögliche Staking-Ziele und können optional ein DeFi-Projekt zuordnen. Nur verifizierte Staking-Ziele dürfen gebundenen LP-Principal als Vermögen liefern. Projektlose LPs bleiben vollständig zulässig. DAO1-Staking: code-seitig verifiziert, reale Regression weiterhin offen.
• Phase 6.73: Doppelte Datenstatus-/Preisstand-Zeilen im Wallet-Bestand entfernt. „Datenaktualisierung“ wurde in den globalen Statusrahmen bei Wallet-Ansicht/Datenstatus/Preisstand verschoben; „Datenstand pro Wallet“ bleibt darin standardmäßig eingeklappt und wird als sekundäre graue Statusinformation dargestellt.
• Phase 6.72: DeFi-Projekte ist kein eigener linker Hauptmenüpunkt mehr. Der Dashboard-Tab verwendet wieder die bestehende Projekt-Navigation: TLN/VOW und DAO1 werden dort nach derselben Sichtbarkeitslogik wie zuvor angeboten; die Detailbereiche bleiben unverändert. Kein separater/zweiter Projekt-Renderer.
• Phase 6.71: DeFi-Projekte wurde aus dem linken Hauptmenü ins Dashboard verschoben; der zunächst verwendete neutrale Platzhalter wurde in 6.72 wieder durch die bestehende Projekt-Navigation ersetzt. Preisquellen-Audit: der aktuelle 15-Minuten-Preisjob ist bereits global per Slot-Lock dedupliziert; CoinGecko wird nur an einer Current-Price-Stelle und separat in der manuellen 31.12.-Historie aufgerufen. Der gemessene /simple/price-Request liegt mit deutlich weniger als dem dokumentierten 515-ID-Limit nicht an einer zu grossen ID-Liste. 401/403/429 pausieren CoinGecko nun im Browser statt Folge-Requests zu erzeugen; der letzte gueltige Snapshot bleibt aktiv und GeckoTerminal/Apertum/TLN-VOW koennen weiter aktualisieren. ERLEDIGT 6.75: Current- und History-CoinGecko-Zugriffe laufen über die authentifizierte Supabase Edge Function coingecko-proxy; x-cg-demo-api-key kommt ausschließlich aus COINGECKO_DEMO_API_KEY. Kein CoinGecko-Key im Browser oder in public-Tabellen.
• Phase 6.70: PDF der Bestandesaufnahme per 31.12. zeigt standardmäßig nur steuerrelevante Summary-Inhalte. Interne Prüfdetails (Wallet-Anzahl, verifizierte Positionen, historisch bewertet) sind über „Prüfdetails im PDF anzeigen“ optional; Gesamtwert und Chain-Summary bleiben immer sichtbar.
• Phase 6.67: Bestandesaufnahme per 31.12. verwendet in Browser, Excel und PDF dieselbe zentrale Token-Metadatenauflösung. Auch alte Snapshots mit adressartigem Symbol werden zur Anzeige gegen aktuelle Stammdaten aufgelöst; VOW erscheint dadurch als VOW. Browser/PDF zeigen Contract-Adressen nur sekundär und gekürzt, Excel behält die volle Contract-Adresse in der strukturierten Contract-Spalte. PDF-Summary nutzt feste Spalten und kontrollierten Umbruch statt überlappender Langtexte.
• Dashboard-Project-Summary wird userbezogen lokal als schneller Anzeige-Cache persistiert. Phase 5.84 lädt die TLN/VOW-Reward-Summary bereits beim App-Start cache-only aus den persistenten Discovery-Snapshots; ein Öffnen des Referral-Tabs ist dafür nicht mehr nötig. Projekt-Summaries verwenden summary_decimals aus predefined_tokens. DAO1 besitzt in der Projekt-Übersicht eigene Summary-Kacheln für Wallets, Bots, DIDs/Membership, Bot-Claims, Referral-Rewards und Team-Partner. Bot-Summen verwenden den eindeutigen aktuellen NFT-Bestand; historische/Transfer-Zuordnungen werden nicht doppelt als Bestand gezählt. Fachliche Projektcaches bleiben die Wahrheit. TLN-Teamansicht schreibt Teampartner + aktiv aus demselben verifizierten Forest/Lifecycle in die Dashboard-Summary; unverifizierte Lifecycles werden nicht als inaktiv gezählt.
• Nächste fachliche Ausbaustufe: Reward-Summaries und DAO1 aktiv/Team aus ihren bestehenden persistenten Projektcaches an dieselbe Summary-Bridge anschließen – ohne zweite Discovery-Logik.
• Projektkarten breiter; Token in allen Projektkarten einheitlich zweispaltig, responsiv einspaltig.

### Wallet-Besitzer und zentraler Personenfilter

**In Umsetzung** · Wallets / Filter · Priorität: high

Jede Wallet wird entweder als „Eigenes Wallet“ markiert oder einer benannten Person zugeordnet. Besitzername wird wie die Walletdaten serverseitig userbezogen verschlüsselt gespeichert. Der zentrale Filter bietet „Wallets aller Personen“, „Eigene Wallets“ und jede erfasste Person.

PHASE 5.25:
• Datenmodell, verschlüsselte Edge-Function-Felder, Wallet-Eingabe und zentraler Filter umgesetzt.
• Dashboard sowie allgemeine Token-Übersicht/Wallet-Auswahl verwenden den Filter ohne zusätzliche DB-Abfrage.
• Bestehende Discovery-/Refresh-Fachlogik arbeitet weiterhin mit allen gespeicherten Wallets und wird durch einen reinen Anzeigefilter nicht verändert.
• OFFEN: Filter schrittweise in Tax, Gebühren, NFTs, Approvals sowie die projektspezifischen Ergebnisansichten übernehmen; technische Scans dürfen dabei nicht unbeabsichtigt eingeschränkt werden.

### Aktionszentrale · Was muss ich tun?

**Offen** · Übersicht / Aktionen · Priorität: high

Zentrale priorisierte Aufgabenliste mit Dringlichkeit, Fälligkeit, Projekt und Wallet: bald endendes Staking, fälliger Loan, verfügbarer Reward/Claim, Waiting-to-Swap, erkannte erforderliche Aktion, zu niedriger Gas-Token-Bestand sowie unvollständige/veraltete Positionsdaten. Handlungshinweise verständlich formulieren, aber nur auf fachlich/on-chain bestätigten Regeln aufbauen. 10.85-Arbeitsstand: vUSD-Aufgabe pro erfasstem eigenen oder Partner-Wallet bei bewertbarem Bestand strikt über 1 USD, BSC und Ethereum zusammen (exakte Contracts, kein v$), vorhandener aktueller Projektkurs und gespeicherte Einzelbestände, ohne zusätzliche Provider-Aufrufe und unabhängig vom Personenfilter. Fehlende/veraltete Kurs- oder Bestandsdaten nicht als Null oder Dollar-Parität behandeln; Auch alle TLN-Team-Baum-Partner ohne erfasstes Wallet einbeziehen. Arbeitsstand 20.37: service-only globaler vUSD-Bestandscache (keine User-Partner-Zuordnung), verifizierte Downline bis 20 Ebenen pro eigenem TLN-Leader, täglicher Tagesplan CH, deduplizierte 40er-Multicall-Batches je Chain, tatsächliche Token-Decimals/Chain/Block geprüft, 3 Versuche täglich, letzter Erfolg bleibt bei Fehler bestehen. Authentifizierter wallet-private-Read ermittelt User-Scope aus verschlüsselten Wallets, keine frei übergebenen Adressen. Dashboard berücksichtigt beide Chains, aktuellen Projektkurs, markiert Teil-/Staledaten und dedupliziert erfasste Wallets. Separater Cron-Entwurf ab 04:10 CH inaktiv. 20.38: Hauptgraph zuletzt am 10.09.2026 bis BSC-Block 121153663 geprüft, 12'924 belegte Kanten; Zusatzregistry bisher nicht im Graph-Inventar. Beide konfigurierten Registries in Scope aufgenommen (kanonische Hauptregistry hat Vorrang; widersprüchliche bevorzugte Parent-Belege nicht willkürlich übernehmen). Dashboard unterscheidet Bestandsprüfung vom Graph-Verifikationsstand pro Registry; auch bei null Beständen keine Vollständigkeit suggerieren. 20.47: Zusatzregistry lokal bis BSC 139928931 lückenlos gescannt (1892 eindeutige Joins, 1892/1892 TLN-IDs per Forward-/Reverse-Getter bestätigt), Hauptregistry Catch-up null Events. Noch kein DB-Import. 558 externe Sponsoren mit Hauptgraph abgleichen; Konflikte und übergreifende Zyklen prüfen. Zusatzregistry-Restore auf vollständig paginierten verifizierten Cache-Read korrigiert (kein Teilgraph bei Fehler). 20.58: 109 zusätzliche eindeutige Sponsor-Kanten per direkten Gettern und Sponsor-ID bestätigt; 14'922 kombinierte Kinder ohne übergreifende Zyklen, 55 neu sichtbare Upline-Adressen offen. 20.59: Browser-Referral-Getter auf die ABI-verifizierten nodeRefererOf/nodeUserReferrerOf an einem bestätigten Block korrigiert; Hauptregistry-Vorrang, Zusatzregistry nur nach belegter Null-ID, kein Teilnachweis bei RPC-Fehler. Event-Cursor explizit nicht gleich vollständiger Migrations-/Team-Graph. 20.60: DB-Schema bestätigt; SHA-gebundene Evidence-Staging-Migration und rein lokaler SQL-Preparer erstellt. Keine Cache-Promotion, keine Cursor-/Coverage-Erhöhung. 1892 Join-Events und 141 Getter-Nachweise bleiben getrennt; 55 Upline-Adressen offen. DEV-SQL-Abnahme und kontrollierte Promotion noch offen; keine zusätzlichen globalen Historienprüfungen vorgesehen. 20.61: separate atomare, wiederholbare Promotion programmiert (erneute Prüfung unter Schreibsperren, keine bestehenden Kanten/IDs überschreiben, Getter ohne Join-TX/-Block; Zyklusprüfung, separater Event-Cursor ab 139928931 ohne Graph-Freshness-Erhöhung). Browser-Slice erkennt geänderte globale Kantenanzahl bei gleichem Block, alte lokale Daten werden nicht als aktueller Graph umetikettiert. DEV-Abnahme mit echter Evidence noch offen. 20.62: separater täglich fälliger, begrenzter inkrementeller Event-Worker programmiert (ab Seed-Cursor, bestätigt Head−12, NodeReal, Identität und Parent je neuem Join verifizieren, Migrations-/Upgrade-Signale separat review; atomic Cursor/CAS und keine Full-Coverage-Behauptung). Deaktivierter Cron-Entwurf ab 03:30 CH. Noch offen: gezielte Migration/Upline, Event-Freshness im Partner-Read, Same-day-Scope-Nachplanung und DEV-Abnahme. 20.63: Same-day-vUSD-Nachplanung per atomarer Graph-Scope-Revision implementiert; leere/Review-only-Fenster lösen keine Neuplanung aus, bereits erfolgreiche Wallets und Versuche bleiben erhalten, ausgeschiedene Downlines nicht weiter prüfen. Leases nur aus aktuellem Plan. Dashboard trennt Event-Catch-up, nicht belegte Gesamt-Coverage und nutzerspezifische Bestands-/Queue-Pendenzen. Manuelle Root-/Legacy-Graph-Änderungen ohne Delta-Revision spätestens nächster Tagesplan. DEV-Rollbacktest vorbereitet, noch nicht ausgeführt. Graph-Übernahme in DEV und zielgerichtete Team-Abdeckung noch offen. DEV-SQL/RLS/Edge-/Provider- und Browser-Abnahme, Cron-Freigabe sowie Integration in Release offen.

### Gewinn-/Verlust- und Renditeauswertung ausbauen

**Offen** · Übersicht / Analyse · Priorität: high

Bestehende Idee „Gewinn/Verlust statt nur Bestand“ erweitern: Auswertung pro Projekt, Wallet, Token und Position. Ein-/Auszahlungen, Rewards, Claims, Gebühren und Gas sowie historische Kurse zum Transaktionszeitpunkt berücksichtigen. Realisierte und unrealisierte Ergebnisse trennen; Rendite absolut, prozentual und – fachlich sinnvoll – annualisiert. Fehlende Kurse und unsichere Rekonstruktionen klar kennzeichnen.

Zusammengeführter früherer Eintrag «Gewinn/Verlust statt nur Bestand»: 
Einstandspreis-Feld bzw. Transaktions-/Kostenbasis-Konzept definieren, um Performance (Plus/Minus, %) statt nur heutigen Bestand zu zeigen.

### Datenqualität und Aktualitätsstatus

**Offen** · Datenqualität · Priorität: high

Vertrauensstatus je Auswertung/Position: vollständig on-chain bestätigt, teilweise rekonstruiert, historischer Preis fehlt, Historie noch nicht vollständig gescannt, Daten möglicherweise veraltet oder unbekannter/nicht klassifizierter Contract-/Eventtyp. Zusätzlich letzte Aktualisierung, verwendete Blockhöhe und offene Prüfschritte anzeigen.

### Wallet-Sicherheitscenter

**Offen** · Sicherheit · Priorität: high

Grosse/ungewöhnliche ausgehende Transaktionen, neue unbekannte Contract-Interaktionen und verdächtige Tokenbewegungen erkennen. Tokenfreigaben/Allowances analysieren und hohe/riskante Freigaben hervorheben. Unerwartete Bestandsänderungen beobachteter Wallets melden. Contracts userbezogen als bekannt, geprüft, unbekannt oder ignoriert klassifizieren.

### Portfolio-Zeitreise

**Offen** · Historie / Analyse · Priorität: medium

Beliebigen historischen Stichtag rekonstruieren: damalige Bestände, Portfoliowert, aktive Stakings, Loans, NFTs, Teamgrösse und kumulierte Rewards. Zwei Stichtage direkt vergleichen. Fehlende historische Kurse und unvollständige Scans sichtbar ausweisen.

### Szenario- und Ertragsrechner

**Offen** · Planung / Analyse · Priorität: medium

Auswirkungen veränderter Tokenkurse simulieren, erwarteten Wert/Ertrag bei regulärem Staking-Ende darstellen, Reinvestition vs. Auszahlung vergleichen sowie zukünftige Cashflows/Fälligkeiten zeigen. Kritische Positionen bei definierten Kurswerten hervorheben. Annahmen strikt von on-chain bestätigten Fakten trennen.

### Persönlicher Aktivitätsfeed

**Offen** · Aktivität · Priorität: medium

Relevante Ereignisse der eigenen Wallets chronologisch und verständlich anzeigen; Filter nach Projekt, Wallet, Ereignistyp und Zeitraum. Zusammengehörige technische Blockchain-Events zu einem fachlichen Vorgang bündeln.

### Team-Aktivitätsfeed und Team-Kennzahlen

**Offen** · Team / Partner · Priorität: medium

PROJEKTGETRENNT für TLN/VOW bzw. DAO1/APTM: chronologische Team-Ereignisse wie neuer Partner, Mitgliedschaft/Status, Bot-Kauf, Staking Start/Aufstockung/Ende, Claim und LP/QLP-Änderung. Kennzahlen: aktive/inaktive Partner, neue Partner nach Zeitraum/Ebene, Teamgrössenentwicklung, Mitglieder-/Bot-/Staking-Verteilung, Partner ohne erkennbare Aktivität seit X Tagen und Zeitvergleiche. Definition „aktiv“ je Projekt separat fachlich festlegen.

### Verschlüsselte Partnernotizen, Tags und Gruppen

**Offen** · Team / Partner · Priorität: medium

Projektbezogene verschlüsselte Notizen, Tags und frei definierbare Gruppen/Filter, z. B. Kunde, Interessent, Support nötig, Nachfassen. STRIKTE TRENNUNG: keine gemeinsame oder gegenseitig verwendete Partneridentität zwischen TLN/VOW und DAO1/APTM.

### Watch-only-Wallets und Rollen

**Offen** · Wallets / Rollen · Priorität: medium

Wallets beobachten, ohne sie als eigene Wallet zu behandeln, z. B. Familie, Kunden, Teammitglieder, Projekt-/Treasury-Wallets. Klare Kennzeichnung und getrennte Auswertungen. Später optional Rollen und eingeschränkte Zugriffe für Berater/Kunden.

### Steuer- und Transaktionsexport ausbauen

**Offen** · Export / Berichte · Priorität: medium

Bestehenden CSV-Export zu einem Export für CSV und Excel, später optional PDF-Bericht, ausbauen. Käufe, Verkäufe, Transfers, Rewards, Claims, historische Kurse, Gasgebühren und Jahresendbestände; Auswahl nach Jahr, Projekt, Wallet und Transaktionstyp. Datenbasis für Steuer/Buchhaltung liefern, ohne verbindliche steuerliche Beurteilung.

### Berichte und teilbare Ansichten

**Offen** · Export / Berichte · Priorität: low

Monats-, Quartals- und Jahresberichte; optionales Branding. Schreibgeschützter Link mit Ablaufdatum, sensible Werte/Bereiche gezielt ausblendbar sowie anonymisierte Ansicht für Supportfälle.

### Transaktions-Erklärer

**Offen** · Komfort / Erklärung · Priorität: medium

Technische Transaktionen automatisch in verständliche Alltagssprache übersetzen und zusammengehörige Blockchain-Events als einen fachlichen Vorgang erklären. Erklärungen bleiben projektspezifisch und dürfen ausschließlich bestätigte Regeln verwenden.

### Globale Suche

**Offen** · Komfort / Suche · Priorität: medium

Suche über Wallet-Adresse, TLN-ID, NFT-/Bot-ID, Partneralias, Contract-Adresse und Transaktionshash mit direktem Sprung zur Position/Person/Transaktion. Projektherkunft eindeutig kennzeichnen; Zugriffsrechte und Verschlüsselung vollständig berücksichtigen. TLN- und DAO-Identitäten werden dabei nicht zusammengeführt.

### Navigation während initialem Datenladen entkoppeln

**Offen** · UI / Navigation · Priorität: medium

TODO 17.09.2026: Navigation ist während/kurz nach dem initialen Datenladen zeitlich noch nicht sauber entkoppelt. Ein im laufenden Load gewählter Bereich darf nach Abschluss eines Hintergrundjobs nicht durch einen älteren Render-/Restore-Schritt überschrieben werden. Navigation soll benutzbar bleiben; Datenjobs aktualisieren nur ihren Datenbereich im Hintergrund.

### TLN/VOW Liquidity Pools nach Chain getrennt

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

BSC/PCLP ist funktional integriert und wird aktuell inklusive Historie und Staking weiter gehärtet. Ethereum (ETH/LP) ist funktional noch nicht vollständig umgesetzt und bleibt ausdrücklich OFFEN.

Ziel: ETH-Liquidity-Pools analog zu BSC vollständig integrieren – LP-Erkennung, aktuelle Positionen, historische Werte und Cache. Die sichtbare ETH-Unterseite allein gilt nicht als erledigte ETH-Integration.

### Konfiguration aus HTML nach Supabase verlagern

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

Umbau gestartet 26.08.2026. HAUPTTEIL ERLEDIGT, ABER NACH AUDIT NOCH NICHT GANZ ABSCHLIESSEN: public.chains ist Single Source of Truth für Chain-Stammdaten sowie Balance-, Gebühren-, Discovery-, Approval- und NFT-Provider/API-Konfiguration. Seit Phase 5.82 liegt auch der lokale Chain-Logo-Pfad in public.chains.icon_path; Admin kann ihn in Chains pflegen, und neue Chains benötigen für das Logo keine UI-Hardcodierung mehr. predefined_tokens enthält Token-Metadaten und Preis-Zuordnung. loadAll() ist dynamisch; die früheren Chain-Maps für Fees/RPC/Alchemy/GoPlus sind entfernt. AUDIT 26.08.2026: DeFi-/DEX-Struktur umgesetzt: TLN/VOW ist nun als erstes generisches DeFi-Projekt modelliert; VOW-Referenz-Contracts liegen in defi_project_tokens, PancakeSwap-/Uniswap-Factorys in dex_configs und RPCs werden aus public.chains wiederverwendet. Die bestehenden Werte werden durch das Migrations-SQL automatisch übernommen. Strenger Audit läuft weiter: Chain-Farben wurden aus CSS nach public.chains.display_color verschoben; Wallet-EVM-Hinweis und Custom-Token-Chain-Auswahl sind jetzt DB-dynamisch. Noch offen: Routescan-URL-Fallback entfernen, Tron-Decimallogik bereinigen und die TLN/VOW-Spezial-UI langfristig zur generischen DeFi-Projektansicht machen. SOLANA-ABDECKUNG: Entdecken ist jetzt ohne Alchemy über getTokenAccountsByOwner umgesetzt; klassisches SPL Token Program und Token-2022 werden berücksichtigt. Der normale Solana-Wallet-Load liefert dabei auch die Tokenbestände, sodass als sicher hinzugefügte Solana-Mints im Wallet-Tracking nutzbar sind. Globale App-/Service-Konfigurationen wie Supabase-Projekt, CoinGecko/GeckoTerminal/GoPlus, CDN-URLs, revoke.cash und IPFS-Gateway sind keine Chain-Stammdaten und müssen nicht zwingend in public.chains. Credentials/Keys (Alchemy, PublicNode, NodeReal) gehören ausdrücklich NICHT in eine normale öffentliche DB-Tabelle.

### Hardcoding-Audit / Restbereinigung

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

Audit gestartet 26.08.2026. PRIORITÄT A – umgesetzt: generische Tabellen defi_projects, defi_project_tokens und dex_configs; TLN/VOW/VOW-Referenzen und PancakeSwap-/Uniswap-Factorys werden per Migration übernommen, RPCs kommen aus CHAIN_CONFIG. Admin-Masken DeFi-Projekte und DEX sind vorhanden. Routescan-Funktion hat noch einen hartcodierten API-URL-Fallback; entfernen, sodass fehlendes fee_api_base als Konfigurationsfehler sichtbar wird. PRIORITÄT B – fachlich prüfen: TRON_TOKEN_DECIMALS_DEFAULT=6 wird aktuell pauschal auf TRC20 angewendet; besser decimals aus predefined_tokens/Token-Metadaten verwenden. NodeReal-BSC-URL enthält den Key direkt; PublicNode- und Alchemy-Keys stehen ebenfalls im Frontend. Das ist derzeit bewusst so, sollte bei späterer Secret-/Proxy-Lösung separat behandelt werden und NICHT in public.chains landen. PRIORITÄT C – bewusst im HTML belassen: Supabase-App-URL/Publishable-Key, CDN-Bibliotheken, globale CoinGecko-/GeckoTerminal-/GoPlus-Endpunkte, revoke.cash-Link, IPFS-Gateway, Redirect-URL sowie UI-spezifische Spenden-Auswahl. NÄCHSTE SCHRITTE: (1) DEX/TLN-VOW-Infrastruktur-Tabelle definieren; (2) TLN/VOW-Modul auf CHAIN_CONFIG + neue Tabelle umstellen; (3) Routescan-Fallback entfernen; (4) Tron-Decimallogik korrigieren; (5) danach erneut automatisierten URL/Contract-/Chain-Literal-Scan durchführen und diesen Punkt auf DONE setzen.

### Chat-Benachrichtigungen

**In Umsetzung** · Architektur & Infrastruktur · Priorität: high

Umgesetzt im Frontend/DB-Modell: read_at für Nachrichten, Ungelesen-Badge für User und Admin, ungelesene Anzahl je User in der Admin-Konversationsauswahl und serverseitige E-Mail-Sperrlogik. Regel: erste neue Nachricht löst eine E-Mail aus; weitere Nachrichten derselben Seite lösen keine weitere Mail aus, bis der Empfänger geantwortet hat. Danach ist die nächste neue Nachricht wieder mailberechtigt. E-Mail enthält keinen Nachrichtentext, aber den direkten Link https://www.letsgofree.me/wallet-tracking. Für den tatsächlichen Versand wird die Supabase Edge Function chat-notify mit einem serverseitigen Resend-Key verwendet; RESEND_API_KEY und CHAT_FROM_EMAIL müssen als Supabase Secrets gesetzt werden.

### Alchemy · Abfrageoptimierung und kontrollierte Live-Abnahme

**In Umsetzung** · Projekt DAO1 · Priorität: high

10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. 10.76 am 08.12.2026 gemäss Nutzer abgenommen: 16/16 Wallets, 6/6 Benutzerabschlüsse, DAO 16/16. 10.77 nutzt auch manuell denselben Solana-Providerpfad, schützt alle normalen Bestände je Wallet/Chain und trennt aktuelle Bestände vom historischen Nachtabschluss. Live-Abnahme 10.77 offen. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln. Alchemy-Tagesbudget ab 80 %, Key-Verlagerung, Usage-Wiederherstellung bleiben offen.

Historischer Stand: 10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert. Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Historischer Stand: 07.12.2026 08:53 CH: 6 Verbrauchsfehler, Provider 429, 120 Min. Backoff, nächste zulässige Abfrage 09:30:04 CH; effektiver Guard usage-stale. 30 und 120 Min. bestätigt; 60 Min., Retry-After, Wiederherstellung und UI noch separat prüfen. Job 16 unverändert, keine Lockerung des Guards.

Historischer Stand (keine aktuelle Arbeitsanweisung): 10.72: 12 aufeinanderfolgende HTTP 429 der Verbrauchsabfrage am 06.12. bestätigt; Guard usage-stale live bestätigt. Separate Fehlerwartezeit und Statusanzeige installiert. Request 20489 Provider 429: Fehler 1, 30 Minuten Wartezeit, Wiederholungsabfrage blockiert; Job 16 wieder aktiv. Weitere Stufen, Retry-After, Erholung, UI und Guard-Callsite-Audit offen. Separater Arbeitsstrang. Acht Paritätsproben mit 25 Events und Receipt-Paar-Reuse bestätigt; negative Relevanzcache-Probe mit sieben Treffern bestätigt. Aktuellen Schutzstatus, Guthaben, Cache-Ablauf, aktive Jobs und CU vor weiteren Tests lesend prüfen. Dauerhafte Chainfacts-/Rohdaten-Wiederverwendung und reduzierte Scan-Frequenz nicht freigegeben; Atomic Merge/CAS gesperrt. 31 zusätzliche VOW-Transfers, Audit-Retention, Handelsjob und Verbrauch messen. Keine automatische Provider-Umstellung oder Freigabe.

Historischer Kontext (keine aktuelle Arbeitsanweisung):
ZIEL: Alchemy nur noch als optionalen Fallback verwenden oder ganz entfernen, ohne Funktionen oder Datenqualität zu verlieren. Gebühren sind bereits ohne Alchemy umgesetzt. Verbleibende Alchemy-Nutzung betrifft vor allem manuelle Spezialfunktionen wie Entdecken/Token-Discovery, Approvals auf einzelnen EVM-Chains und NFTs. VORGEHEN PRO FUNKTION UND CHAIN: (1) aktuellen Alchemy-Aufruf und benötigte Daten exakt inventarisieren; (2) Blockscout API v2, Routescan, öffentliche RPCs und ggf. weitere kostenlose Explorer/API-Angebote praktisch testen; (3) bei Historien immer Pagination, alte/große Wallets, Rate-Limits, CORS und Vollständigkeit prüfen – ein grundsätzlich antwortender Endpoint reicht nicht; (4) Approvals bevorzugt aus Explorer-Transaktionen/Logs ermitteln und den heutigen allowance(owner,spender) per öffentlichem RPC verifizieren, wie bereits für Apertum umgesetzt; (5) Token-Discovery über Explorer-Tokenlisten/Transfers statt alchemy_getAssetTransfers prüfen; (6) NFTs über Blockscout/Routescan bzw. geeignete kostenlose Indexer prüfen, inklusive ERC-721/ERC-1155, Metadaten, Pagination und Spam-Erkennung; (7) Provider-Auswahl weiterhin ausschließlich über public.chains steuern, keine neuen Chain-URL-Maps im HTML; (8) Alchemy erst pro Chain/Funktion deaktivieren, wenn die Alternative mit realen Wallets validiert ist. ERFOLGSKRITERIUM: normale Wallet-Bestände und Gebühren bleiben Alchemy-frei; Discovery/Approvals/NFT möglichst ebenfalls öffentlich, Alchemy höchstens Fallback. Bereits bekannte Ausgangslage: Gebühren ETH/Avalanche Routescan, BSC NodeReal, Polygon/Arbitrum/Base Blockscout; Apertum-Approvals Blockscout + RPC allowance. Die frühere Gebühren-Recherche hat außerdem gezeigt, dass große/alte Wallets und vollständige Pagination ausdrücklich Teil der Validierung sein müssen.

### Staking-Anzeige / gestakte LP-Positionen

**In Umsetzung** · Projekt DAO1 · Priorität: high

Phase 6.78: generisches Modell umgesetzt. V2-LP-Pairs werden projektübergreifend erkannt und in einer globalen Registry administrativ verifiziert; mögliche Staking-Ziele werden aus ausgehenden LP-Transfers als Kandidaten erkannt und zählen erst nach Admin-Verifikation. Verifizierte projektlose LP-Stakings werden in Current Wealth und 31.12. berücksichtigt. Offen: reale Regression mit einem externen DAO1-/projektlosen Staking-Beispiel sowie weitere Nicht-V2-/MasterChef-Sonderfälle.

### TLN/VOW- und v-Währungs-Preislogik

**In Umsetzung** · Projekt DAO1 · Priorität: high

Phase 6.94: Livepreis-Architektur vereinheitlicht. TLN/VOW/WalletPriceEngine ist die einzige On-Chain-Preisquelle; der zuvor nachgelagerte zweite Ethereum-vCurrency-RPC-Durchlauf in app.js wird nicht mehr ausgeführt. v-Währungen verwenden eine chain-spezifische Fachregel: auf BSC strikt Voucher→VOW→USDT; auf Ethereum reale direkte USDT/USDC-V2-Pools zusätzlich zu Voucher→VOW→USDT. Messbare V2-Routen unter 100 USD Pfadliquidität werden als Dust verworfen, damit z. B. ein nahezu leerer v$/USDC-Pool keinen Fantasiepreis erzeugt. Ethereum durchsucht weiterhin alle aktiven V2-Factorys plus offizielle Uniswap-V2-Factory. OFFEN/REALTEST: v$ muss statt Dust-Preis korrekt ohne Kurs erscheinen, sofern keine ausreichend liquide Route existiert; neue Ethereum-v£/v€ bleiben ohne Kurs, solange kein ausreichend liquider realer Markt gefunden wird. Phase 6.95: bekannte Token-Metadaten direkt aus predefined_tokens und aktuelle Pair-Reads per JSON-RPC-Batch. REALTEST 6.95: 197 Browser-Requests, damit Regression gegenüber 6.94 (144) und nicht akzeptiert. Phase 6.96: alle für konfigurierte Projekt-/Voucher-Tokens vorhersehbaren V2-getPair-Kombinationen werden je Chain vor dem Preisbau gesammelt und in wenigen JSON-RPC-Batches gegen alle aktiven V2-Factorys abgefragt; auch negative Pair-Ergebnisse werden gecacht. Identische Lazy-Lookups teilen zusätzlich einen In-Flight-Cache. REALTEST 6.96: zweiter manueller Lauf 161 Browser-Requests; RPC-Diagnose 219 eth_calls, 45 getPair-Calls, 39 HTTP-Batches, 2 Pair-Discovery-Batches und 29 Pair-States. Die 219 Calls entsprechen exakt 45 getPair + 29 × 6 Standard-Pair-Reads; Pair-Discovery ist damit nicht mehr der Haupttreiber. Phase 6.97 ergänzt Methodencounter für getReserves/token0/token1/totalSupply/decimals/factory usw. REALTEST 6.97: isolierter manueller Preisrefresh = 192 Browser-Requests; 219 eth_calls = getPair 45 sowie je 29 decimals/factory/getReserves/token0/token1/totalSupply. Phase 6.98 optimiert deshalb bewusst nur den Transport: konfigurierte Pooltypen und V2-Pair-States werden chainweit vorab gebatcht und in denselben PriceEngine-Cache gelegt. Es werden weiterhin exakt dieselben sechs V2-Felder am selben Block gelesen und durch dieselbe Dekodierung/Preisformel verarbeitet; bei Batchfehler bleibt der bisherige Lazy-Reader als Fallback aktiv. Preislogik/LP-Bewertung/Dust-Grenze sind unverändert. REALTEST 6.98: 130 isolierte Browser-Requests; 236 eth_calls = getPair 45, getReserves/token0/token1/totalSupply/decimals je 29 sowie factory 46; 24 HTTP-Batches. Die 17 zusätzlichen factory()-Reads stammen aus der Pooltyp-Vorprüfung plus erneutem Full-Pair-State. Phase 6.99 trennt deshalb strikt Preis-Pair-State (token0/token1/getReserves) von LP-Zusatzdaten (totalSupply/decimals); konfigurierte V2-Pool-Factorys werden aus der bereits erfolgten Typprüfung in die PriceEngine übernommen und nicht nochmals gelesen. Alle fachlichen Preisfunktionen und LP-Formeln wurden vor Release per Paritätsvergleich gegen 6.98 geprüft; geändert wird nur, welche bereits benötigten Daten für welchen Consumer geladen werden. REALTEST 6.99: 163 isolierte Browser-Requests; PriceEngine selbst verbessert auf 181 eth_calls (getPair 45, getReserves/token0/token1 je 29, factory 17, decimals/totalSupply je 16), aber Browser-Requestzahl blieb hoch. Phase 7.00 instrumentiert deshalb den gesamten runGlobalPriceRefresh über den bestehenden zentralen Request-Audit getrennt nach generalPrices, tlnVowPriceEngine, saveGlobalSnapshot, rerenderViews und feeViews; je Phase werden Laufzeit, abgeschlossene Fetch-Requests, Request-Typen, Top-Ressourcen und Top-Aufrufer protokolliert. Zusätzlich wurde der bisher doppelte refreshFeePriceViews-Aufruf entfernt: loadNativePrices startet ihn nicht mehr fire-and-forget, der zentrale Preisjob führt ihn genau einmal kontrolliert nach Snapshot/Rerender aus. Die Preisermittlung selbst bleibt unverändert. REALTEST 7.00: 150 dem Preisjob zugeordnete Requests in 19.4 s; generalPrices 53 Requests / 12.1 s (Top-Ressource rpc.apertum.io), tlnVowPriceEngine 95 Requests / 7.1 s (Top-Ressource BSC PublicNode), saveGlobalSnapshot 1, rerenderViews 0, feeViews 1. Damit sind 148/150 Requests auf genau zwei Hotspots eingegrenzt. Phase 7.01 zerlegt deshalb generalPrices zusätzlich in CoinGecko-Hauptabfrage, GeckoTerminal, Apertum-DEX, CoinGecko-Contract-Fallback und eigene LP-Bewertung. TLN/VOW protokolliert parallel jede bestehende Refresh-Stufe (Infrastructure, Pooltypen, konfigurierte Pair-States, Referenzen, Pair-Discovery, entdeckte Pair-States, Preisbau, Snapshot) sowie RPC-Zähler getrennt nach BSC/ETH. Keine Preisroute, Reserveberechnung, Dust-Grenze oder LP-Formel wird in 7.01 verändert. REALTEST 7.01: 154 Browser-Requests; Generalpreise 53 Requests, davon Apertum-DEX 50 in 10.9 s (CoinGecko 1, GeckoTerminal 2); TLN/VOW 95 Requests, davon Referenzauflösung 65 in 6.0 s, während Pair-Discovery nur 2 Requests und konfigurierte Pair-States 4 Requests benötigen. Phase 7.02 optimiert deshalb genau diese zwei belegten Hotspots: Apertum sammelt dieselben Token/wUSDT- und Token/wAPTM-getPair-Abfragen und dieselben token0/getReserves-Reads in JSON-RPC-Batches; die bestehende direkte-vs.-wAPTM-Routenwahl samt Liquiditätsvergleich bleibt unverändert. TLN/VOW löst USDT/USDC/BUSD/WBNB/BTCB/WETH zuerst aus bereits gültigen Referenzen, predefined_tokens und den schon vorgeladenen PriceEngine-Pair-States; nur echte Lücken verwenden weiterhin den bisherigen On-Chain-LP-Scan. Bei Apertum-Batchfehler fällt der gesamte Schritt auf den unveränderten Einzel-RPC-Weg zurück. Phase 7.03 korrigiert ausdrücklich nur die seit 6.93 zu pauschale Voucher-Routingregel: BSC nutzt wieder ausschließlich Voucher→VOW→USDT; Ethereum behält seine abweichende direkte Stablecoin-/VOW-Marktlogik. Keine BSC-Referenztokens, Fallbacks, Reserveformeln, Dust-Grenzen oder LP-Formeln werden entfernt. Der globale Preis-Snapshot wird auf v4 invalidiert, damit kein alter BSC-Routenpreis aus demselben 15-Minuten-Slot übernommen wird. REALTEST 7.02/7.03 offen.

### Automatische Snapshots: ereignisbasiert + monatlicher Hintergrund-Job

**Offen** · Caching & Daten · Priorität: medium

Keine 7-Tage-Regel.

Beim normalen Seitenaufruf soll ein automatischer Snapshot nur bei einer wirklich relevanten Bestands-/Wertänderung entstehen, z. B. neuer/entfernter Token oder deutliche Veränderung des Gesamtwerts. Die konkrete Schwelle wird vor Umsetzung festgelegt.

Zusätzlich soll ein monatlicher Hintergrund-Job serverseitig einen Monats-Snapshot erstellen, auch wenn der User die Seite in diesem Monat nicht öffnet. Ziel: einmal pro Monat ein verlässlicher Stand ohne Benutzeraktion.

Hinweis an den User:
• Bei ereignisbasiertem Snapshot direkt ein Popup mit Grund anzeigen.
• Bei einem durch den Hintergrund-Job erstellten Monats-Snapshot beim nächsten Login informieren, z. B. „Am 31.07.2026 wurde automatisch ein Monats-Snapshot erstellt.“

Der bestehende spezielle Bestand per 31.12. bleibt davon unabhängig.

### Historischer USD-Wert der Netzwerkgebühren

**Offen** · Blockchain & Provider · Priorität: medium

Phase 2 der Gebührenanzeige. Native Gebühren sind vorhanden; gesucht wird noch eine praktikable historische Preisquelle über mehr als 365 Tage für ETH, BNB, POL, AVAX usw. CoinGecko Public API reicht dafür nicht.

### Token-Kursverlauf als Chart

**Offen** · Caching & Daten · Priorität: medium

Im Token-Summary pro Token ein kleines Grafik-Symbol ergänzen. Klick darauf öffnet einen Kursverlauf als Linienchart, z.B. 7 Tage / 30 Tage / 1 Jahr / Max. Für native Coins kann die historische Preisquelle über die CoinGecko-ID der Chain laufen; für ERC-20/BEP-20/etc. über die in predefined_tokens hinterlegte coingecko_id oder alternativ eine DEX-basierte Historie. Vor Umsetzung historische Datenquelle und Free-API-Limits prüfen: CoinGecko Public ist für ältere historische Daten aktuell begrenzt, daher ggf. zweite Quelle oder eigener täglicher Preis-Cache in Supabase. Ziel: Chart ohne erneute HTML-Anpassung für jeden Token, vollständig über die DB-Metadaten gesteuert.

### CSV-Export der aktuellen Bestände

**Offen** · Analyse & Export · Priorität: medium

Export für eigene Excel-/Steuer-Auswertungen.

### Mehrsprachigkeit (DE/FR/IT/EN)

**Offen** · Plattform & Allgemein · Priorität: medium

Für einen breiteren Nutzerkreis.

### Als installierbare Mobile-App (PWA)

**Offen** · Plattform & Allgemein · Priorität: medium

Homescreen-Installation und app-artige Nutzung.

### TLN/VOW Loans · Lifecycle vollständig on-chain

**Pausiert** · Projekt TLN/VOW · Priorität: medium

PAUSIERT 21.09.2026: Fachlich weiterhin offen, aber bewusst zurückgestellt, da die aktuellen Loans noch nicht kurzfristig fällig sind. Wieder aufnehmen, bevor Fälligkeiten/Swaps operativ relevant werden.

ZIEL / STAND: Die zentrale Loan-Engine wird von Discovery und Hauptseite gemeinsam verwendet; keine zweite fachliche Erkennungslogik anlegen. Die bekannten Event-Werte 0–5 und die vier echten Loan-Zinsmodelle 0–3 sind on-chain verifiziert.

VERIFIZIERTE ZINSREGELN:
• Event 0 · TLN Gold Booster ×4: 18 % bei Eröffnung vorausbezahlt; Repay = 100 % Principal. End-to-End-Beispiel #7281: 272 TLN GOLD Burn → 1'088 v$ Principal → 195.84 v$ Vorauszins → später 1'088 v$ Repay.
• Event 1 · TLN Plus 2x: 18 % bei Eröffnung vorausbezahlt; Repay = 100 % Principal. Beispiel #844: 1'000 TLN Burn → 2'000 v$ Principal → 360 v$ Vorauszins → später 2'000 v$ Repay.
• Event 2 · TLN Plus 0.25x: 18 % fällig bei Rückzahlung; Repay = 118 % Principal.
• Event 3 · TLN Gold Booster ×2: 18 % fällig bei Rückzahlung; Repay = 118 % Principal.
• Event 4 · TLN Gold Rebound: kein echter rückzahlbarer Loan; separat darstellen.
• Event 5 · TLN Gold Extended: keine normale Rückzahlung; gehört in Loans inkl. Extended, nicht in Rebound. Alt→Neu-Verknüpfung ist verifiziert und umgesetzt: Referenzfall #5722 (24.04.2025) → Extended #32646 (06.09.2026). Die Tabelle zeigt beim neuen Loan die ersetzte Position plus ursprüngliches Loan-Datum und beim alten Loan die neue Extended-Position plus Extended-Datum. FACHREGEL TLN GOLD EXTENDED / SECOND CHANCE KORRIGIERT: Der alte Loan ist verfallen; dessen Zins und Schuld werden NICHT übernommen. Typ 5 ist ein neuer eigenständiger Loan. Referenzfall #5722 → #32646: Bei #32646 sind 820 v$ als neuer Extended-Betrag erkannt; der neue Rückzahlungsbetrag und der eigene Zins bei Rückzahlung müssen für #32646 positionsbezogen on-chain ermittelt werden. Weder 820 × 18 % = 147.6 v$ berechnen noch die 180 v$ des Alt-Loans übernehmen. Die Alt→Neu-Verknüpfung bleibt ausschließlich als Historie erhalten.

OFFEN / NÄCHSTER SCHRITT: Lifecycle vollständig on-chain bestimmen:
• Status „Waiting to Swap“ / geswappt
• tatsächliches Swap-Datum v$ → VOW
• Ablauf-/Fälligkeitsdatum des Vertrags
• effektives Rückzahlungsdatum separat vom Ablaufdatum
• mögliche Karenzfrist verifizieren
• Rückzahlung/Abschluss positionsgenau zuordnen
• TLN Gold Extended: neuen Rückzahlungsbetrag und eigenen Zins der neuen Position on-chain ermitteln; keine Übernahme aus Alt-Loan und keine rechnerische Ableitung
  DEV-STAND: Contract-State-Reader ergänzt. Er liest den aktuellen Options-Proxy/Implementation-State ABI-unabhängig via eth_call und zeigt erfolgreiche Rohantworten für Position/Wallet. Nächster Kontrollfall: #32646; gesucht wird insbesondere ein positionsbezogener Rückzahlungs-/Debt-Wert. Eröffnungs-Logs enthalten 820 v$ und Typ 5, aber keinen belegten Rückzahlungsbetrag. FACHLICHE KLÄRUNG ZINS/RÜCKZAHLUNG TYP 5 bleibt ausdrücklich OFFEN; bis dahin keine Berechnung/Anzeige. NÄCHSTER TECHNISCHER PUNKT: Bedeutung des Positions-Statusfeldes verifizieren. Für #32646 liefert Getter 0xe4ba13c7 als letztes Feld den Rohwert 1. Neuer DEV-Vergleich liest denselben Getter über mehrere bekannte Positionen und stellt Rohwert vs. bekannten Lifecycle gegenüber; „Waiting to Swap“ erst nach eindeutiger Korrelation benennen. Korrektur nach Fachhinweis: aktuell sind sämtliche TLN Gold Extended UND TLN Gold Rebound Positionen Wait to Swap; der erste 40er-Test enthielt daher keine echte Gegenprobe. DEV-Vergleich erweitert: gemischte Gruppe erzwingt aktuelle Wait-to-Swap-Fälle plus ältere Nicht-Extended/Rebound-Kontrollfälle. Danach gezielte Kontrollgruppe ergänzt: ältere Loans mit positivem w5/w6-Struct-Kandidaten als Indiz für vorhandenes VOW-Collateral. SCOPE: Alte Original-Loans mit direkt eingebrachtem VOW-Collateral nicht weiter verfolgen; nur als historische Extended-Vorgänger behalten. TLN Gold: alle aktuellen Typen identifizieren. TLN+: nur 0.25 / x2 / ggf. x4. DEV-Matrix „Loan-Typen · On-Chain-Verifizierungsstand“ ergänzt. NÄCHSTER SCHRITT KORRIGIERT: Rebound/Extended haben aktuell noch keinen realen v$→VOW-Swap und werden für die Lifecycle-Verifikation vorerst zurückgestellt. Stattdessen globale öffentliche Referenz-Loans für TLN+ 0.25, TLN+ x2, TLN Gold x2 und TLN Gold x4 suchen; pro Typ möglichst einen bereits weiter fortgeschrittenen Struct-/Collateral-Fall auswählen. DEV-Werkzeug „Referenz-Loans global suchen“ ergänzt. Ergänzt um pro-Typ-Aktion „Besten Referenzfall untersuchen“ für TLN+ 0.25, TLN+ x2, TLN Gold x2 und TLN Gold x4; Auswahl priorisiert weiter fortgeschrittenen Struct-State und zeigt komplette Eröffnungs-/Struct-Rohdaten. Suchquelle verbessert: echte chainweite TLN+- und TLN-GOLD-Burn-Scans statt Repay-/eigene-Wallet-Bias. HISTORISCHE SUCHE 15.09.2026: Der Referenz-Scanner kann jetzt über einen Stichtag gezielt ältere Burns durchsuchen; Default 31.05.2026. Damit dominieren die jüngsten September-Wait-State-Loans nicht mehr die Kandidatenliste. Der Stichtag wird per Block-Timestamp auf den passenden BSC-Block aufgelöst. Fachregel: Alt→Neu bei Extended ist Eligibility/Second-Chance-Bezug; altes verfallenes VOW-Collateral wird nicht in den neuen Loan übertragen, sondern fällt bei Nicht-Rückzahlung an den Kreditgeber. Neues Extended-Collateral entsteht erst beim späteren v$→VOW-Swap.
  - DEV Repay-Verifier erweitert: Event-Wert 5 kann gezielt gesucht werden; keine 18-%-Annahme. Reale Typ-5-Repays zeigen Principal, tatsächlich bezahlte v$ und daraus die on-chain belegte Differenz/Zinsquote. Nächster Test: historische Typ-5-Repays suchen; bei keinem Treffer Scan bis 10’000 Repay-Txs erweitern.

  - PRÜFRESULTAT 15.09.2026: Die neuesten 10’000 globalen Repay-Transaktionen wurden vollständig geprüft. Gefunden wurden vier bekannte Event-Werte, aber kein Typ-5-Repay und kein unbekannter Typ. Zins/Rückzahlung für Extended bleiben deshalb offen. UMGESETZT: „Weitere 10’000 ältere Repays prüfen“ setzt blockgenau vor dem ältesten geprüften Block fort, ohne den fachlich analysierten Bereich nochmals auszuwerten; Batch, Blockbereich und kumulierte Anzahl werden angezeigt. Falls nach einem Seiten-Reload noch kein Cursor im Speicher liegt, ermittelt der Fortsetzungslauf zuerst nur den Block-Cursor der neuesten 10’000 und analysiert danach den älteren Batch. Für Branch-Prüfungen besitzt die Discovery-Testseite auf localhost zusätzlich eine eigene Supabase-Magic-Link-Anmeldung; auf produktiven Hosts bleibt sie verborgen. NÄCHSTE PRÜFUNG: Batch 2 (Repays 10’001–20’000) ausführen und Ergebnis dokumentieren. Bei einem Treffer Typ-5-Principal, tatsächliche Zahlung und Differenz positionsgenau übernehmen; bei keinem Treffer bleibt Zins/Rückzahlung offen und der nächste ältere Batch kann gestartet werden.

CASHFLOW-DARSTELLUNG:
• Brutto-v$ Mint / Option
• Netto-v$ ans Wallet
• Zinsbetrag + Zinsmodell
• Collateral-Quelle (eigene VOW / aus Mint gekauft)
• VOW Collateral + Collateral-Status
• Rückzahlung und Collateral-Rückgabe getrennt betrachten

CACHE-REGEL: Immutable Eröffnungsdaten persistent cachen. Veränderliche Lifecycle-Felder (Status, Waiting-to-Swap, Swap, Fälligkeit, Rückzahlung) bei jedem relevanten Refresh neu prüfen; Cache darf neue On-Chain-Informationen niemals verdecken.

TABELLENREGEL: Für die echten ursprünglichen Loan-Typen 0–3 den 18-%-Zins und zusätzlich „Zinsmodell“ (im Voraus bezahlt / fällig bei Rückzahlung) sowie Principal, Zinsbetrag und Rückzahlung gesamt getrennt darstellen. Bei TLN Gold Extended (Typ 5) weder Zins noch Schuld aus dem verfallenen Alt-Loan übernehmen und keinen Zins aus dem Extended-Principal berechnen. Rückzahlungsbetrag und eigener Extended-Zins ausschließlich positionsbezogen on-chain ermitteln. Nicht aus einem Repay von 100 % fälschlich „0 % Zins“ ableiten.

UI-STAND: Hauptseite → TLN/VOW → Loans ist in die Unter-Tabs „Loans“ und „Rebounds“ getrennt. Beide Unter-Tabs verwenden den zentralen TLN/VOW-Wallet-Filter oben im Projektbereich; der frühere zweite Wallet-Filter im Loan-Filterblock wurde entfernt. Die übrigen gemeinsamen Filter und ein tabellarisches Summary im Header bleiben über beide Unter-Tabs sichtbar. Wallet-Adressen in der Loan-Tabelle werden kompakt (0x1234…abcd) gezeigt, vollständige Adresse per Tooltip. Tabellenregel zentral: numerische Werte inklusive zugehörigem Spaltentitel rechtsbündig; Text und Datum linksbündig.

### Unbekannte Loan-/Booster-Typen automatisch zur Prüfung melden

**Offen** · Projekt TLN/VOW · Priorität: high

ZIEL: Neue Loan-/Booster-Varianten dürfen nie still fehlen. Die zentrale Loan-Engine muss unbekannte Event-Werte, neue Contract-/Event-Strukturen oder nicht passende Mengen-/Zinsmodelle erkennen.

VERHALTEN:
• Position trotzdem in der Übersicht anzeigen, auch wenn Angaben unvollständig sind.
• Status „zu prüfen“ setzen; niemals unbekannte Typen als bekannten Typ raten.
• relevante Rohdaten/Tx/Event-Contract/Log-Index für Diagnose speichern.
• Admin in der Anwendung informieren und E-Mail an Chris auslösen.
• identische unbekannte Varianten deduplizieren, damit keine Meldungsflut entsteht.
• nach gemeinsamer On-Chain-Verifikation den neuen Typ zentral registrieren; Discovery und Hauptseite übernehmen ihn automatisch.

ARCHITEKTUR: Keine typabhängige Parallel-Logik in Tabellen/UI. Typ/Klassifikation muss aus der zentralen Loan-Erkennung kommen.

### TLN/VOW Ethereum-Historie 2023 ergänzen

**Offen** · Projekt TLN/VOW · Priorität: medium

Historische TLN/VOW-Stakings und Rewards aus der Ethereum-Phase vor BSC vollständig in Discovery und Hauptseite integrieren.

### TLN-Team-Baum · Datenvollständigkeit und sichtbarer Ladefortschritt

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

REFERENZ 18.09.2026: Der Team-Baum ist fachlich noch nicht vollständig. Vor weiteren allgemeinen Performance-Umbauten zuerst diesen Datenpfad stabilisieren.

OFFEN / VERBINDLICH:
• Phase 5.24 umgesetzt: Fehlende eigene Stakings beim Team-Restore behoben. Eigene Wallet-Discovery-Result-Caches werden nicht global, sondern user_id/wallet_id-basiert privat gespeichert; der Team-Restore fragte sie bisher fälschlich nur im globalen scope_address-Cache ab. Jetzt lädt er eigene Projekt-Wallets über technicalCacheScope aus dem privaten Cache und externe Partner weiterhin gebündelt global. Zusätzlich bleiben positive Lifecycle-Lots bei vorgemerkter Unstake-Nachprüfung sichtbar, jedoch bis zur Nachprüfung bewusst unvollständig. Alias-Abdeckung wird als stored/matched/missing gezählt; fehlende Namen ohne gespeicherten user-spezifischen Alias werden nicht erfunden. Staking-Discovery und 5.23-Duration-Proof bleiben unverändert.
• Phase 5.23 umgesetzt: Root Cause der offenen Legacy-v$/VOW-Lifecycles behoben. 5.20-5.22 hatten fuer 0x4857…d590 vorhandene positive Strict-Duration-Caches und Shared-Proofs absichtlich blockiert, weil faelschlich ein individueller Stored-End-Timestamp im Wallet-Struct erwartet wurde. Aktueller Diagnose-Run belegt: Start-/Positions-Struct wird gefunden, aber kein solcher End-Timestamp. Historischer On-Chain-Duration-Test belegt dagegen exakt 367 Tage: Unstake-Simulation eine Sekunde davor revertiert mit „!Minimum Staking Period“, unmittelbar danach erfolgreich. 5.23 nutzt daher wieder positive Cache-/Shared-Proofs zuerst; falls beides fehlt, gilt der 367-Tage-Proof nur fuer exakt 0x4857…d590 und nur nach erneutem Contract-/Implementation-Fingerprint- sowie Wallet-Positions-State-Abgleich am konkreten Stake-/Top-up-Block. 17449 verwendet weiterhin den letzten on-chain bestaetigten Top-up als Duration-Anker. Kein Staking-Discovery-Code geaendert. Alias-Backend/-Mapping laut 5.22-Diagnose erfolgreich (5 geladen / 5 sichtbare Matches), daher kein spekulativer Alias-Fix.
• Phase 5.22 umgesetzt: Stored-End-Read bleibt für Legacy-v$/VOW vor allen generischen Duration-/Shared-Caches; als Fallback ist ausschließlich ein zuvor positionsbezogen erzeugter Stored-End-Strict-Cache mit passendem Contract + Stake-Tx zulässig. Legacy-Aliase werden vor dem serverseitigen Replace auf id:/wallet: kanonisiert; unbekannte Legacy-Referenzen werden nicht an wallet-private gesendet und nicht gelöscht. Alle Build-/Versionsangaben synchronisiert. Staking-Discovery unverändert. Systemübersicht geprüft: keine Änderung an Datenquelle, Ladeauslöser oder Struktur.
• Phase 5.21 umgesetzt: Legacy-v$/VOW 0x4857…d590 liest Start + individuellen End-/Unlock-Timestamp wieder direkt aus dem konkreten Positions-Storage am Stake-Block, unabhängig von Shared-/Duration-/Negativcache. Partner-Aliase werden exakt aus wallet-private {ok,action,aliases} geladen und id:/wallet:-Referenzen kanonisch gespiegelt. Keine feste Tageszahl; Staking-Discovery unverändert.
• Phase 5.20 umgesetzt: Legacy-v$/VOW-Contract 0x4857…d590 priorisiert den individuellen Stored-End-Read jetzt vor altem Duration-Cache UND vor contractweiter Shared-Dauer. Dadurch kann keine frühere generische Dauer den positionsbezogenen End-Timestamp mehr überholen. Keine feste Tageszahl; Staking-Discovery unverändert.
• Phase 5.17 umgesetzt: Historische verschlüsselte Alias-Referenzen werden nach Identity-/Registry-Restore an sichtbare TLN-ID-Keys gebunden; sichtbare New-Registry-Partner ohne kompatiblen Lifecycle erhalten genau einen bestehenden Discovery-Pass. Staking-Erkennung unverändert; Build-Zeitangaben synchronisiert.
• Phase 5.16 umgesetzt: Auf neuem Gerät wird auch CURRENT_WALLET aus seinem persistenten Discovery-Snapshot restauriert, sofern kein Live-Lauf vorhanden ist. Offene Lifecycles erhalten nur dann einen automatischen Einmal-Nachlauf, wenn für alle aktuellen Staking-Targets bereits vollständige serverseitige Contract-History vorliegt; sonst bleibt der Fall bewusst offen. Kein Wallet-History-/Receipt-/forceFresh-Fallback, Batch max. 3. Staking-Discovery unverändert.
• Phase 5.15 umgesetzt: New-Registry-Referenzfall TLN-ID 990000017795 wird beim cache-only Restore gezielt on-chain gegengeprüft und ohne Registry-History-/Staking-Scan an Parent-TLN-ID 12415 angebunden; Alias-Referenzen werden kanonisch nach TLN-ID/Wallet gemappt und die Trefferzahl ohne Klartextnamen geloggt. Die offenen v$/VOW-Fälle bleiben fachlich korrekt als Duration offen, weil der aktuelle Diagnose-Lauf zwar Staking + 14/14 Contract-Historien, aber keinen belastbaren Duration-Strict-Proof belegt. Staking-Discovery unverändert.
• Phase 5.14 umgesetzt: normaler Seiten-/Team-Restore ist strikt cache-only. Auf einem neuen Geraet wird nach dem Supabase-Restore keine automatische Lifecycle-/Wallet-History-/Receipt-Nachverifikation mehr gestartet; offene Lifecycles bleiben sichtbar und werden nur ueber Step 7 aktualisiert. Browser-/IndexedDB-Cache ist damit nur Beschleuniger, nicht Voraussetzung. Staking-Discovery unveraendert.
• Phase 5.13 umgesetzt: neue SmartNode-Registry-Generationen besitzen einen eigenen cache-first Join-Graph; falls fuer eine konfigurierte Zusatzregistry noch kein Graphcache existiert, wird nur diese Registry einmalig ueber join(address) + nodeIdOf/nodeUserOf verifiziert und danach persistiert. Alias-Referenzen werden unabhaengig vom historischen Prefix ueber TLN-ID/Wallet erkannt. Positive, vollstaendig verifizierte v7-Lifecycles werden wiederverwendet; alte v7-Nullfunde bleiben wegen der Coverage-Korrektur ungueltig. Staking-Discovery unveraendert.
• Phase 5.11 umgesetzt: Cache-Restore lädt Identities neuer SmartNode-Registries separat und rekonstruiert deren verifizierte join(address)-Parent-Kanten VOR dem Forest-Build (Referenz Ernie / TLN-ID 990000017795); Alias-Loader akzeptiert kompatible wallet-private Response-Shapes. Staking-Discovery unverändert.
• Phase 5.09 umgesetzt: Partial-Lifecycle kann verifizierten Cache nicht mehr überschreiben; Alias-Leerantwort erhält sicheren Re-Read
• Phase 5.07 umgesetzt: userbezogene Partnernamen/Aliase werden nach Cache-Restore rückwärtskompatibel über TLN-ID- und Wallet-Referenzen geladen und angezeigt
• Phase 5.07 umgesetzt: auch erkannte Teil-Lifecycles mit noch offener Duration werden persistent gespeichert und beim Cache-Restore gemergt; bereits erkannte Positionen dürfen dadurch nicht verschwinden
• Referenzfall TLN-ID 11674 weiterführen: TLN Legacy LPT ist geschlossen/verifiziert; vUSD/VOW ist erkannt, aber der positionsgenaue Duration-/Lifecycle-Nachweis ist noch offen und muss ohne Schätzung vollständig on-chain geklärt werden
• ein Cache-Stand darf niemals weniger fachliche Information anzeigen als der bereits verifizierte persistente Datenbestand
• Hintergrund-/Lifecycle-Aktualisierung muss einen Lade-/Fortschrittsbalken anzeigen, der beim Scrollen im Viewport sichtbar bleibt und nach Abschluss wieder verschwindet
• Diagnose/Optimierung des Request-Aufkommens für technical_global_cache / staking_scan_cache erst so durchführen, dass keine fachlichen Datenverluste durch Egress-Optimierung kaschiert werden.

### TLN-Team-Baum um LP/QLP-Status erweitern

**Offen** · Projekt TLN/VOW · Priorität: medium

Pro Partner im TLN-Team-Baum den Status LP / QLP / kein Status on-chain ermitteln und sichtbar machen, sofern die Contract-Logik belastbar identifiziert ist.

### Lending-Bereich ergänzen

**Offen** · Projekt TLN/VOW · Priorität: medium

Nach Abschluss des Loan-Bereichs Lending fachlich definieren: On-Chain-Erkennung, Positionen, Zinsen/Rewards, Status, Datenmodell, Cache und Darstellung.

### DAO Team · wallet-zentrierter Baum bis 20 Ebenen

**In Umsetzung** · Projekt DAO1 · Priorität: high

AKTUELLER ZIELZUSTAND: In der normalen User-Oberfläche gibt es genau einen DAO-Team-Baum. Fachregel: 1 Wallet = 1 Partner. Alle belegten DAO1- und APTMDAO-DIDs eines Wallets werden in einem Wallet-Knoten zusammengeführt. Die zugrunde liegenden DAO1-alt- und APTMDAO-neu-Graphen bleiben technisch und on-chain strikt getrennte Nachweisquellen und dürfen fachlich nicht vermischt werden.

USER-UI:
• keine separaten Tabs „Partner nach Wallet“, „DAO1 (alt) · Diagnose“ oder „APTMDAO (neu) · Diagnose“
• wallet-zentrierter Team-Baum direkt in der Hauptmaske „DAO Team“
• eigene Wallets bleiben sichtbar, zählen aber nicht als Partner
• Partnerzahl dedupliziert wallet-zentriert; DAO1-/APTMDAO-Bezug separat ausweisbar
• Partnerdetails verwenden die vorhandene NFT-Klassifikation (Mining-Bot, DID, Trading-Bot, Membership)
• technische Einzelgraph-Diagnose nur noch im Admin/DEV-Kontext, nicht in der normalen Navigation

DATEN-/FACHREGEL: Alter DAO1-Tree bleibt über TokenMinted(to, tokenId, fid) belegt; APTMDAO über den verifizierten Mint-Event child/parent/wallet. Beide Graphen haben weiterhin eigene persistente Supabase-/IndexedDB-Caches, DATA_VERSIONS und inkrementellen Chain-Abgleich. Die gemeinsame Darstellung ändert keine on-chain Beziehung.

OFFEN: Bot-Target/Aktivstatus belastbar on-chain beweisen; Referral-Reward→Partner-Zuordnung nur übernehmen, wenn fachlich eindeutig belegt. Phase 5.79 hat die überflüssigen sichtbaren Einzelgraph-Tabs entfernt und die wallet-zentrierte Ansicht direkt in „DAO Team“ integriert.

### DAO1 Abschluss-Plausibilitätscheck

**Offen** · Projekt DAO1 · Priorität: high

Claims, Referral Rewards, NFT-Zuordnung, Token-Anzahlen und historische USD-Summen nochmals mit bekannten Kontrollfällen plausibilisieren, bevor DAO1 als fachlich abgeschlossen gilt.

### Sticky Tabellen-Header zentral einführen

**Offen** · UI/UX · Priorität: medium

ZIEL: Bei langen Tabellen bleibt die Kopfzeile beim vertikalen Scrollen sichtbar (sticky header). Zentral im allgemeinen Tabellen-CSS lösen, nicht tabweise. Bestehende globale Tabellenregel beibehalten: Wenn Spalten horizontal nicht lesbar passen, nicht zusammendrücken/abschneiden, sondern horizontalen Scrollbereich verwenden. Sticky Header muss auch innerhalb dieses Scrollcontainers korrekt funktionieren.

### Zentrale Cache-/Schema-Versionierung pro Job

**Offen** · Caching & Daten · Priorität: high

ZIEL: Zentrale Cache-/Schema-Versionierung je Datenjob statt verstreuter Einzelregeln. Fachliche Änderung → betroffene Cache-Version erhöhen → veraltete Daten erkennen → wenn möglich migrieren/reklassifizieren, sonst gezielt neu aufbauen. Nicht blind alle Caches löschen. WICHTIG: Lifecycle-Daten, deren Zustand sich on-chain ändern kann, benötigen zusätzlich einen inkrementellen Refresh und dürfen nicht allein wegen gültiger Cache-Version als aktuell gelten. Diese Regel ist besonders für TLN/VOW Loans (Waiting-to-Swap, Fälligkeit, Repay) relevant.

### Hilfe und Dokumentation komplett umbauen

**Offen** · Plattform & Allgemein · Priorität: high

Erster Schritt 10.64: Pendenzen und Offene Punkte unter Admin → Offene Punkte zusammenführen; Markdown aus derselben Quelle erzeugen. 10.65: zentrale Benutzerhilfe mit 29 kurzen Anleitungen, Suche, Themenfilter und denselben Artikeln in den Projekthilfen umgesetzt; Browser-Abnahme offen. Alte Hilfe unter docs/releases/help-10.64-archive archiviert. 10.66: technische Admin-Dokumentation thematisch neu aufgebaut, gemeinsame Markdown-Quelle, Exportwerkzeuge erhalten; Browser-Abnahme offen. Historische Inhalte archiviert; weitere fachliche Detailprüfung erforderlich. 10.67: Support & Hilfe umbenannt, 29 Artikel und 8 Themen mit ausführlicheren Nutzen-Erklärungen, kontextbezogene Fragezeichen an zugeordneten Haupt- und Projekttiteln (Hover, Fokus, Antippen). Browser-Abnahme der vollständigen App offen. 10.70: Systemübersicht mit lesendem Admin-RPC, Tagesqueue, offenen Claim-Kandidaten, Bestandslauf, Cron-Status, gespeicherten Alchemy-Werten und Team-Cache-Ständen ergänzt. Historischer Funktionsbaum und Request-Audit bleiben als Detailansicht erhalten. 10.71: verständliche Job-Zeitpläne aus registrierter Konfiguration, Aufgaben, mögliche nächste Termine, befristete Tests, Datenaktualisierung je Bereich und Trennung von Client-Automatik und Server-Jobs. DB-Kürzel in der manuellen Spalte ersetzt. SQL 1071, Browser und Admin-Negativtest offen; bisherige Betriebsdaten bleiben erhalten.

Historischer Kontext (keine aktuelle Arbeitsanweisung):
DAUERREGEL: Funktionale Änderungen sind nicht abgeschlossen, solange die passende Hilfe veraltet ist.
• Allgemeine Funktionen gehören in „❓ Hilfe / Handbuch“.
• Projektspezifische Bedienung, Fachlogik, Statusmodelle, Cache-/Refresh-Regeln und Besonderheiten gehören in den eigenen Hilfe-Tab des jeweiligen Projekts (z. B. TLN/VOW, DAO1).
• Bei neuen/änderten Tabs, Statusregeln oder fachlichen Modellen die Hilfe im selben Änderungspaket mitpflegen.
• Keine projektspezifischen Detailregeln doppelt in der allgemeinen Hilfe dokumentieren; dort nur auf den Projekt-Hilfe-Tab verweisen.

NEUER-CHAT-/ÜBERGABEREGEL:
• Offene Punkte und die projektspezifischen Hilfen sind die dauerhafte Übergabedokumentation des Projekts.
• Nach funktionalen Änderungen müssen offene Punkte, bestätigte Fachregeln, wichtige technische Entscheidungen, zentrale Zuständigkeiten/Dateien, bekannte Einschränkungen und nächste sinnvolle Schritte so dokumentiert werden, dass ein neuer Chat ohne separates Übergabe-Summary weiterarbeiten kann.
• Der Ideen-Tab muss bei offenen Arbeiten ausreichend konkret beschreiben: Was ist bereits umgesetzt/verifiziert? Was ist noch offen? Welche Regeln dürfen nicht verloren gehen? Welche zentrale Logik/Datei ist betroffen? Welche Tests oder On-Chain-Nachweise fehlen?
• Die jeweilige Projekt-Hilfe dokumentiert den produktiven Ist-Stand und die Bedien-/Fachlogik; offene Entwicklungsfragen gehören primär in Offene Punkte.
• Bei Fortsetzung in einem neuen Chat soll das aktuelle vollständige Projekt als Grundlage dienen; zuerst admin/ideas.js und die relevanten Projekt-Hilfen lesen, danach den aktuellen Code prüfen.
• Ziel: Kein separates manuelles Chat-Summary mehr erforderlich.

### Zentrale Build-, Modul- und Datenversionierung

**Offen** · Architektur & Infrastruktur · Priorität: critical

ZIEL: Einzelne Module/Dateien unabhängig aktualisieren können, ohne index.html nur wegen Buildnummern oder Cache-Bustern anfassen zu müssen. Gleichzeitig soll WalletTracking beim Seitenstart gezielt entscheiden, welche Daten neu geladen, nur neu klassifiziert oder unverändert aus Cache verwendet werden können.

ARCHITEKTURVORSCHLAG:
1. MODULE BUILD
• jedes austauschbare Modul meldet beim Laden eigene Build-ID + Timestamp
• Beispiele: app-core, ideas, help-general, tln-vow, tln-vow-loans, tln-vow-help, dao1, dao1-help
• sichtbarer Runtime-Build im Header = neuester Build aller tatsächlich geladenen Module
• reine Änderung z. B. an ideas.js darf nur diese Datei erfordern

2. ZENTRALER MODULE-LOADER / CACHE-BUSTING
• keine fest in index.html eingetragenen versionsabhängigen ?v=... Werte pro Modul
• kleiner stabiler Loader lädt Module mit kontrolliertem Cache-Buster
• KEIN document.write; dynamische script-Elemente bzw. robuste Loader-Logik verwenden
• Ziel: geänderte Einzeldatei wird nach Reload sicher neu geladen, ohne index.html anzufassen

3. DATENVERSION PRO JOB / CACHE
• Build-Version strikt von fachlicher Datenversion trennen
• je Datenbereich eigene Version, z. B. balances, nft-discovery, dao1-transactions, tln-stakings, tln-loans-opening, tln-loans-lifecycle, team-graph, prices
• UI-/Textänderung darf niemals unnötigen Blockchain-Reload auslösen
• fachliche Änderung invalidiert nur betroffene Datenbereiche

4. DISCOVERY- VS. KLASSIFIKATIONS-VERSION
• Discovery-Version erhöhen, wenn bisher relevante On-Chain-Ereignisse gar nicht gefunden wurden → gezielter Nach-/Fullscan
• Klassifikations-Version erhöhen, wenn Rohdaten bereits vorhanden sind, aber neu interpretiert werden müssen → nur Re-Klassifikation, kein unnötiger Chain-Scan

5. LIFECYCLE-DATEN
• gültige Cache-/Schema-Version bedeutet nicht automatisch „aktueller Zustand“
• veränderliche Daten wie TLN/VOW Loan Waiting-to-Swap, Swap-Datum, Fälligkeit und Repayment müssen trotz gültigem Cache inkrementell neu geprüft werden
• bereits bestätigte immutable Daten dürfen erhalten bleiben

START-/MIGRATIONSLOGIK:
• beim Seitenstart geladene Modulversionen registrieren
• Datenversionsstand des Caches prüfen
• nur notwendige Migration/Reklassifikation/Refresh-Jobs auslösen
• alten Cache möglichst als Fallback behalten, bis Neuaufbau erfolgreich ist
• Status transparent im UI/Diagnose-Log ausweisen

PHASE 5.89 – BASIS UMGESETZT:
• zentrale DATA_MIGRATIONS-Registry im App-Core
• userbezogener persistenter Migrationsstand in Supabase; Version wird erst nach erfolgreichem Job erhöht
• erster echter Job: DAO1/APTM NFT-Metadaten-/Ownership-Normalisierung aus 5.88 automatisch einmalig nachziehen
• zentrale Release-Registry für relevante User-Mitteilungen
• Popup-Mitteilung pro Release/User genau einmal; nur expliziter Klick auf „Schliessen“ quittiert
• reine UI-/Text-Releases lösen keinen Datenjob aus
• der weiter unten beschriebene Module-Loader/eigenständige Modul-Build-IDs bleiben als separater Ausbauschritt offen

PHASE 5.92 – MIGRATIONS-/NFT-FEHLERSTATUS GEHÄRTET:
• NFT-Zahlungsnachweis ab 7.45: Same-TX-Prüfung separat vom Kaufpreisabschluss. Strikte Pagination/Antwortvalidierung; keine Negativklassifizierung nach Fehlern. Resolver-Version alt 4 / Upgrade 6 prüft alte Nachweise einmal neu.
• NFT-TX-Anzeige: Erwerbslink aus acquisition_tx_hash/entry_tx_hash; separater aktueller Wallet-Eingang aus entry_tx_hash der aktuellen Besitzperiode. Keine zusätzlichen Netzwerkabfragen.
• bekannte CORS-gesperrte APTMDAO-Metadatenquelle api.aptmdao.io wird nicht mehr direkt aus dem Browser geladen, sondern serverseitig über wallet-private mit enger Domain-/Pfad-Allowlist
• Migrationsjobs können complete / partial / failed zurückgeben; partial erhöht die Datenversion ausdrücklich nicht und wird beim nächsten Start erneut versucht
• Release-Popup meldet partial/failed ehrlich statt „abgeschlossen“
• legitime APTMDAO eth_call-Abfragen für DID-Owner/Parent sind im lokalen RPC-Gate erlaubt; der zentrale Apertum-RPC-Proxy bleibt die einzige RPC-Schnittstelle
• NFT-Migration v3 läuft automatisch; kein manueller User-Refresh nötig

WICHTIGKEIT: SEHR HOCH. Dieser Umbau sollte erfolgen, bevor deutlich mehr separat austauschbare Module hinzukommen, weil er Build-Anzeige, Browser-Cache, Einzeldatei-Updates und gezielte Datenmigration gemeinsam löst.

### TLN/VOW Loans · Wirtschaftlichkeit / Gewinn-Verlust je Position

**Offen** · Projekt TLN/VOW · Priorität: high

ZIEL: Für jeden Loan später nachvollziehbar ausweisen, ob der gesamte Vorgang wirtschaftlich Gewinn oder Verlust gebracht hat.

NOCH NICHT FACHLICH DEFINIERT – deshalb derzeit KEINE P&L-Zahl anzeigen.

ZU BERÜCKSICHTIGEN:
• tatsächliche Netto-v$-Auszahlung an das Wallet
• Brutto-v$-Mint / Principal
• 18-%-Zins und Zinsmodell (vorausbezahlt / bei Rückzahlung fällig / vom Mint abgezogen)
• tatsächlich zurückgezahlte v$
• Herkunft des VOW-Collaterals: eigene VOW oder aus Loan-Mint gekauft
• VOW Collateral zurückgegeben / weiterhin gebunden / bei Nicht-Rückzahlung verfallen
• historische und ggf. aktuelle Bewertung des VOW-Collaterals
• mögliche TLN/TLN-GOLD-Burn-Kosten, falls sie in die Gesamtrentabilität einbezogen werden sollen

BESONDERHEIT TLN GOLD EXTENDED: User erhält netto v$ aufs Wallet und stellt eigene VOW als Collateral. Bei Rückzahlung kommen die VOW zurück; bei Nicht-Rückzahlung bleiben die v$ beim User, aber das eigene VOW-Collateral geht an den Kreditgeber. Welche Zeitpunkte/Kurse für eine faire P&L-Bewertung verwendet werden, ist noch zu definieren.

VOR P&L-IMPLEMENTIERUNG:
1. alle Cashflows und Collateral-Lifecycle-Felder on-chain vollständig verifizieren,
2. Bewertungszeitpunkte festlegen,
3. realisierte vs. unrealisierte Wirtschaftlichkeit definieren,
4. erst danach Summary-/P&L-Anzeige implementieren.

### DAO · Reto und Referral-Abdeckung

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

07.12.2026: 21/21 zuvor blockierte Claims automatisch verbucht, 6/6 Besitzzeiträume rekonstruiert, 16/16 Queue completed. Finanz-/Ankerabgleich bestanden. Unabhängige Referral-Verbuchung und WUSDT-Vollprüfung bleiben offen.

Historischer Stand (keine aktuelle Arbeitsanweisung): Readiness 581 Kandidaten, 0 ungeklärt, 0 unbekannte Ausnahmen am 06.12.; alte Blockierung vom 25.11. bleibt historisch. Aktuelle Referral-Abdeckung und completed im neuen Tagesworker prüfen. Eigenständige Referral-Verbuchung weiterhin nicht implementiert.

### DAO · Wiederanlauf und Queue-Grenzen

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

07.12.2026: Tageswechsel und 16/16 abgeschlossene Tagesqueue bei 54 Schritten live bestätigt. Wiederholungs-, Parallelitäts-, Lease- und Sicherheitsnegativtests sowie Erstimport bleiben offen; Job 17 aus.

Historischer Stand (keine aktuelle Arbeitsanweisung): Gezielter Wiederanlauf am selben Tag, Tageswechsel/Checkpoints, ausgeschöpftes Schrittbudget, Lease-Ablauf und Parallelität gegen Browser-Refresh testen. 10.63 schützt gültige Queue-Leases; keine globale Browser-Sperre.

### DAO · Partnerkauf-Cache bei Reload

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Manuelle Aktualisierung bestätigt. 10.61 baut fälligen Cache im Browser auf; automatischen Wiederaufbau beim Laden der Übersicht nach Wallet-Löschung / leerem Cache live abnehmen. Richtige Partner-DID und Kaufanzeige prüfen.

### DAO · Partnerkäufe serverseitig

**Offen** · DAO1 / APTMDAO · Priorität: high

Wallet-Lösch-RPC entfernt zwei benutzerweite Partner-Bot-Caches. Zusammenhang mit verschwundener Kaufanzeige nach Wallet-Löschung separat prüfen; serverseitige tägliche Kaufprüfung bleibt offen.

Historischer Stand (keine aktuelle Arbeitsanweisung): Kaufprüfung bei geschlossenem Browser anhand aktueller Team-Zuordnung; belegte Käufe im Aktivitäten-Cache speichern, Fehler erneut versuchen. Live-Abnahme mit bekanntem Kauf.

### Apertum · historische Preise und Prelaunch

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

Im geprüften Bestand fehlende Kurs-/Gas-/Transferwerte 0; normaler Transfer und Miner-Claim im Browser bestätigt. Prelaunch Excel/PDF mit 5+1 Transaktionen geprüft. Vollbestandsabnahme und serverseitiger Preisnachlauf bei neuem Claim/Erstimport offen.

### DAO · Kandidatenabgleich und fehlgeschlagene Transaktionen

**In Umsetzung** · DAO1 / APTMDAO · Priorität: high

10.62: 37 vorhandene Claims automatisch synchronisiert, Wiederholung ohne Finanzänderung/Duplikate; Systemaudit 0 tatsächlich offen. 16 belegte Fehltransaktionen korrekt klassifiziert, interne pending-Felder absichtlich belassen. Keine neue Fehltransaktion live erzeugt. Serverpfad als Teil der 10.63-Abnahme offen.

### TLN/VOW · täglicher inkrementeller Reward-Job

**Offen** · Projekt TLN/VOW · Priorität: high

Staking-, Referral- und Bonus-Evidenz, historische Zuordnung, partieller Wiederanlauf; Rewards anhand TX-Zeit, keine Reward-Snapshots.

### TLN/VOW · letzte Stakings und kompakte Übersicht

**Offen** · Projekt TLN/VOW · Priorität: high

Walletübergreifende Liste unabhängig vom Team, Paar explizit anzeigen, ohne Laufzeit/Ablaufdatum in dieser Liste. Separate kompakte Übersicht mit Start/Ablauf/Unstake/Top-up/LP/Rewards und abgelaufen, noch nicht unstaked. Bestehende Umsetzung gegen Soll prüfen.

### TLN/VOW · VOW/v$-Handel und Aktualisierung

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

BSC/ETH, 24h/7d/30d, Job/Cache und Aktualisierungszeitpunkte end-to-end abnehmen. Aktuelles Intervall anhand Job-Konfiguration prüfen; ETH-v$ darf abweichen, kein Stablecoin-Ersatzpfad.

### VOW.ID · Member Rewards

**In Umsetzung** · Projekt TLN/VOW · Priorität: high

MR-Datum, Claim-Zeitpunkt, VOW-Sicherheit (50% des MR-USD-Werts), historischer VOW-Kurs und Netto-Reward live prüfen; persönliche Claim-Verifizierung noch ausstehend gemäss letztem Stand.

### Bitget · Read-only-Handelsimport

**In Umsetzung** · Trading · Priorität: high

Classic/UTA und vollständigen Futures-/Spot-Margin-Import prüfen; sichere Schlüsselhaltung, IP-Bindung, Hosting-Protokollierung und Freigabe klären. Browser-Vault-/Relay-Pilot vorhanden; macOS-Agent zurückgestellt, nicht automatisch vorausgesetzt. Keine Handels- oder Auszahlungsrechte.

### Wallet-Tagesjob · Historie, Fehler und Retention

**In Umsetzung** · Caching & Daten · Priorität: high

10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. 10.76 am 08.12.2026 gemäss Nutzer abgenommen: 16/16 Wallets, 6/6 Benutzerabschlüsse, DAO 16/16. 10.77 nutzt auch manuell denselben Solana-Providerpfad, schützt alle normalen Bestände je Wallet/Chain und trennt aktuelle Bestände vom historischen Nachtabschluss. Live-Abnahme 10.77 offen. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln. Weitere offene Punkte: Sperr-/Retry-Logik, Nachholung, Vollständigkeitsanzeige und Überwachung. Heartbeat: anonymer, tabellenfreier RPC wallettracking_heartbeat, SECURITY INVOKER, EXECUTE nur anon; GitHub Actions ab 10.77 täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer), manuell HTTP 200 bestätigt. Automatischer Lauf und Einfluss auf Supabase-Inaktivität noch offen.

Historischer Stand: 10.75 geplant: Tagesjob 07.12. 14/16 Wallets, 4/6 Benutzerbestände; beide Solana-Wallets dreimal durch Alchemy Guard blockiert, alle 14 erfolgreichen Cache-Einträge erhalten. Sechs betroffene Tage mit 12 fehlenden Benutzerbeständen; 02./03.12. keine nächtlichen Job-6-Protokolle, Deaktivierung nicht bewiesen. Retention 7 Tage täglich, bis 365 wöchentlich, danach monatlich bestätigt. Solana-Fallback, Sperr-/Retry-Logik, Nachholung ohne verfälschte Stichtage, Überwachung und Vollständigkeitsanzeige offen. Alchemy 10.72: sechs Fehler, Provider 429, 120 Min. Backoff, Guard usage-stale; 60 Min., Retry-After, Erholung und UI offen. Job 16 unverändert.

Historischer Stand (keine aktuelle Arbeitsanweisung): 06.12. Job 6: 36 Aufrufe, 16/16 Wallets abgeschlossen. 02./03.12. keine Queue-Einträge; historische Solana-Guard-Fehler und BTC 429/Fallback-Timeout separat prüfen. Tagesabschluss je Benutzer, Mehrbenutzer-/Cold-Start, Retention 7 Tage täglich, 8–365 wöchentlich, älter monatlich; manuelle Snapshots unverändert.

### TLN/VOW · serverseitiger Fresh-Wallet-Erstimport

**Offen** · Projekt TLN/VOW · Priorität: high

Initiale Discovery kontrolliert serverseitig statt grossem Browser-Scan; globale rein on-chain Caches wiederverwenden.

### Sicherheit · Cross-User/RLS und Admin-Negativtests

**Offen** · Security & Privacy · Priorität: high

RLS, Grants, User-Isolation, Löschung, Admin-Negativtest, Auth-/Recovery-End-to-End mit weiteren Usern und UUID-Bindung prüfen; historische Migrationen bewahren. Restore-Test bleibt zurückgestellt.

### Chrome macOS · iCloud-Passwortmanager

**Offen** · Plattform & Allgemein · Priorität: high

Login wird trotz autorisierter iCloud-Erweiterung und Tests beider Hostnamen nicht gefunden; Safari funktioniert. Browser-/Formular-/Extension-Kombination prüfen.

### Regression · offene lokale Testlücken und Deno

**Offen** · Architektur & Infrastruktur · Priorität: high

Historische Docs-Cleanup-/Snapshot-Testmocks nachprüfen; vollständige Deno-Typprüfung der letzten Worker-Releases und gezielter Gesamtretest der UI, Filter, Exporte, Admin und Preisdezimalstellen. Kein fehlerfreier Gesamttest behauptet.

## Erledigt / zurückgebaut (52)

### Projekt-Token aus Kursübersicht ausklammern

**Umgesetzt** · Dashboard · Priorität: medium

7.55: globale Admin-Option In der Dashboard-Kursübersicht anzeigen, standardmäßig an. Vorhandenes User-Projekt zwingend; Ausblenden übersteuert Bestand und Immer-Flag. Projekt-Kacheln/Projektkurse, Bestände und Vermögen bleiben. SQL 093 zuerst, lokaler Regressionstest, produktiver Retest offen.

### Release-Berichte aus Hauptverzeichnis archivieren

**Umgesetzt** · Dokumentation · Priorität: low

7.55: README-7.33 bis 7.44 unter docs/releases erhalten; README.md aktuell, CHANGELOG Kurzchronik. Wiederholbarer Cleanup-Helfer für Anwender-Repo, Inhaltsprüfung und Schutz abweichender Dateien. SQL-Dateien und Diagnose-/Testdateien bleiben.

### 24-Stunden-Änderung für DEX-Kurse

**Umgesetzt** · Preise · Priorität: medium

7.53 implementiert: vorhandene historische Block-/V2-/LP-Funktionen wiederverwendet (Apertum mit Sync-Events), historische Bewertung über dieselben aktuellen Pools/Routen, V2/V3/LP. Nur zentraler Preisjob, Block-/Pool-/Decimals-Memo und globaler Vergleichscache im bestehenden Snapshot v6. Keine langfristige Preisreihe/neue Tabelle. CoinGecko unverändert; USD-Modellreferenz erklärt, fehlende historische Daten mit Tooltip. Lokale Regressionen bestanden; Live-RPC-Proben hier HTTP-blockiert. TLN/VOW-24h vom User bestätigt. 7.54 korrigiert APTM/wAPTM durch direkte Routenübergabe; User bestätigt APTM-24h am 09.10.2026. Weitere Abdeckung/Fehler/Requests/zweiter User bleiben Regression.

### Aktuelle Kurse auf voller Breite

**Umgesetzt** · Dashboard · Priorität: low

7.52: volle Breite; ab 1400 px Innenbreite zwei Tabellen, darunter eine gemeinsame Tabelle mit einem Tabellenkopf und gleichen Spaltenbreiten. Container-Query berücksichtigt Navigation und verfügbare Bereichsbreite. Contract-/Pooladressen klein auf zweiter Zeile, gekürzt und kopierbar. Nach zentraler Chain-Reihenfolge und innerhalb der Chain nach Tokenname sortiert. Horizontaler Scroll erhält alle Spalten. Keine Preis-/Request-/Discovery-Änderung. User bestätigt Kurslayout am 08.10.2026.

### Zusätzliche Namen in allen Wallet-/Partner-To-dos

**Umgesetzt** · Dashboard · Priorität: medium

7.49: TLN-IDs und alle bisherigen Kennungen bleiben unverändert, Besitzer-/Partnernamen kommen zusätzlich hinzu. Token-/Bestandschecks, Miner-Nachzahlungen und Partner-Stakings. Userbezogener RAM-Alias-Read lazy bei Aufgaben, dedupliziert; Alias-Save erneuert. Namespaces getrennt, keine neue Chain-Discovery. Lokale Regression bestanden, User bestätigt Funktion am 08.10.2026; gezielte Fehler-/RLS-Negativtests bleiben offen.

### Legacy-LPT: aktuelle Kursermittlung eingestellt

**Umgesetzt** · TLN/VOW / Preise · Priorität: low

7.54: auf ausdrücklichen Userentscheid eingestellt, Token nicht mehr aktiv und Community benötigt keine aktuelle Bewertung. Historische Stammdaten und Bewertungen bleiben erhalten; aktuelle Projekt-/DEX-Preise werden unterdrückt. Kein weiterer aktueller Bewertungsnachweis geplant.

### Alle Wallets und Spam-Sammelaktion

**Umgesetzt** · Entdecken · Priorität: medium

7.46: Alle Wallets default, Einzelwallet auswählbar. Gespeicherte Ergebnisse aggregiert; manuelle Scans sequenziell, Sperre je Wallet. 7.47 korrigiert die Anforderung: Alle entdeckten Tokens als Spam markieren, auch ohne vorherigen Verdacht. Sichere Tokens und bereits markierte Treffer ausgeschlossen; Anzahl nach Chain+Adresse dedupliziert. Bestätigung, danach ausschließlich walletbezogene Cache-Updates, kein Token-Insert und kein Chain-Refresh. Einzelaktion Als sicher hinzufügen bleibt. Spam-Updates verbleiben im Cache der ursprünglichen Wallet. Lokale Regression; User bestätigt Entdecken am 09.10.2026.

### Aktueller DID-Besitzer statt Mint-Wallet

**Umgesetzt** · DAO1 / Team · Priorität: high

7.46: Monica #21044 unter Carmen #18438 wurde mit historischer Mint-Wallet angezeigt; eigener Bestand und Explorer zeigen 0x568281…fe4940. Beide Tree-Systeme nutzen aktuelle Partnerbesitzer über ownerOf, dedupliziert im RAM (5 Min.), gezielt nur geladener persönlicher Graph; Fehler bleiben offen. Aktuelle Bot-/Wallet-Zuordnung und Details verwenden denselben Owner. Mint-Wallet und Parent bleiben historische Evidenz. Edge apertum-rpc-proxy deployen, kein SQL/Cache-Reset nötig. User bestätigt Zuordnung am 08.10.2026.

### Separate wAPTM-Bot-Auszahlung prüfen

**Umgesetzt** · DAO1 / Claims · Priorität: medium

7.48: Nur positive wAPTM-Eingänge von 0x6d0539…13022 als Kandidaten. Je Wallet aktuell angezeigte TXs bestätigen oder ignorieren; spätere TXs bleiben offen. Dauerhaft je User+Wallet+TX (SQL 091, RLS, Lösch-Cascade), keine automatische NFT-ID. Bestätigt unter Bot-Claims / Nicht zugeordnet, Summen asset-flow-first, offene Kandidaten unter Was muss ich tun? Lokale Regression bestanden, User bestätigt Funktion am 08.10.2026; gezielte Fehler-/RLS-Negativtests bleiben offen.

### Dokumentation 7.42 bis 7.46 nachführen

**Umgesetzt** · Dokumentation · Priorität: medium

Audit, tatsächliche Systemübersicht mit Datenquellen/Ladezeitpunkten, Admin-Dokumentation samt Zu testen, Offene Punkte, Hilfen, README und Changelog aktualisiert. NFT-Anzeige vom User bestätigt. Restore-Test zurückgestellt; Kontolöschung/Admin-Negativtest und neue Funktionen produktiv weiter prüfen.

### Mint ohne Zahlung in dieser TX

**Umgesetzt** · NFT / Erwerb · Priorität: medium

Phase 7.45: „Mint ohne Zahlung in dieser TX“ bedeutet: erfolgreicher ERC-721-Mint dieses Bots an die Erwerbswallet, vollständige Token-/Internal-Transferlisten und TX-Details, kein positiver ERC-20- oder nativer Zahlungsfluss in dieser TX. Gas ist kein Kaufpreis. Frühere oder externe Zahlungen bleiben möglich; Kaufpreis bleibt nicht ermittelt, niemals automatisch 0. Bei Abruffehlern oder unvollständigen Daten bleibt die Prüfung offen. Referenzen Michaela #15541/#15542 und #120469/#120470. Keine ID-Sonderfälle. Lokale Fehler-/Zahlungs-/Paginationstests bestanden; User bestätigt NFT-Anzeige am 08.10.2026. Weitere Einzel-/Fehlerfälle offen.

### Erwerbs-TX und Wallet-Transfer sichtbar

**Umgesetzt** · NFT / Transaktionen · Priorität: medium

Phase 7.44: Erwerbs-/Mint-TX wird unter NFT beim Ersterwerb und bei Bots im DAO-Baum direkt beim Datum verlinkt, auch ohne Kaufpreis. Ein davon abweichender Wallet-Eingang erscheint unter „In diesem Wallet seit“ als Wallet-Transfer-TX. Identische TX werden dort nicht doppelt angezeigt; fehlende TX-Hashes werden nicht ergänzt oder geraten. Explorerlinks verwenden die konfigurierte Chain-URL. Lokale Regression bestanden; User bestätigt NFT-Anzeige am 08.10.2026.

### DAO1-Metadaten-404 ohne falschen 502

**Umgesetzt** · NFT / Fehlerbehandlung · Priorität: medium

Phase 7.43: NFT #120469 meldet reproduzierbar DAO1-Metadaten HTTP 404. Der alte Proxy wandelte dies in 502 um. Abruf jetzt über wallet-private mit strikter Allowlist; 404 als found:false, technische Fehler bleiben Fehler. Doppelte Abrufe zusammengeführt; bestätigte 404 fünf Minuten im RAM gemerkt. Besitz-/Kaufdaten bleiben erhalten. User bestätigt found:false/status:404 und keine Netzwerkfehler. Externe Metadatenquelle für #120469 weiterhin nicht repariert.

### Recovery erstellt keine Konten

**Umgesetzt** · Login · Priorität: medium

Phase 7.43: signInWithOtp verwendet shouldCreateUser:false. Übergang/Recovery ist damit auf bestehende Konten beschränkt. Versandmeldung bestätigt die Anforderung statt Zustellung.

### Konto endgültig löschen · Admin-Sperre

**Umgesetzt** · Security & Privacy · Priorität: high

Phase 7.42: eigene Daten und Auth-Konto in einer DB-Transaktion löschen. Explizite Bestätigung KONTO LÖSCHEN; Admin-Konten in UI, Edge und SQL geschützt, inklusive älterer Admin-E-Mail-Zuordnung. Datenreset erhält admins-Zeilen. SQL 090 und wallet-private deployen; User bestätigt Datenlöschung am 08.10.2026; gezielter Auth-Konto-/Admin-Negativtest bleibt offen. Storage-Dateien blockieren vor Datenänderung; vorhandene Backups bleiben getrennt.

### Registrierungsmeldung bei bestehender Adresse

**Umgesetzt** · Login · Priorität: medium

Phase 7.42: bestätigt nur die Verarbeitung der Registrierungsanfrage. Behauptet bei fehlender Sitzung weder ein neues Konto noch eine versandte Mail; verweist auf Anmelden/Passwort vergessen.

### Bot-Preise nach Datenaktualisierung sofort anzeigen

**Umgesetzt** · DAO1 / Anzeige · Priorität: medium

Phase 7.41: User reproduzierte zweimal: nach Daten aktualisieren keine Preise, nach Seiten-Refresh vorhanden. Zentraler Lauf ergänzt fehlende/veraltete Kaufnachweise nach dem Ownership-Abgleich und baut NFT-/Botansicht vor dem Abschluss neu auf. Persistierte Kaufpreise haben Vorrang vor älteren Erwerbsergebnissen im Sitzungscache. Abschliessender Bot-Anzeigeaufbau ohne zusätzliche API-Aufrufe. Lokale Regression bestanden; User bestätigt Preise nach Aktualisierung ohne Seiten-Refresh.

### APTMDAO (neu) als Standardtab

**Umgesetzt** · DAO1 / Team · Priorität: low

Phase 7.41: Frischer DAO1-Team-Aufruf startet mit APTMDAO (neu). DAO1 (alt) bleibt auswählbar; die explizite Auswahl bleibt während der Sitzung erhalten.

### Ursprünglicher Erwerb ohne Kaufpreis

**Umgesetzt** · DAO1 / Mining-Bots · Priorität: medium

Phase 7.40: Original-Mint/Erwerbsdatum und Erwerbs-Tx werden unabhängig von einer Zahlung aus der alten NFT-Historie vor dem Upgrade gelesen und als originalAcquisition im bestehenden privaten NFT-Nachweis gespeichert. Neue Miner übernehmen diese Evidenz; Upgrade bleibt separat. Unvollständige Historie und HTTP-Fehler werden offen bezeichnet. Resolver v5 invalidiert vorhandene Upgrade-Evidenz einmal; keine Schemaänderung. Lokale Tests bestanden; produktive Datumsanzeige noch zu prüfen.

### Kaufdatum und Upgrade-Datum getrennt sichtbar

**Umgesetzt** · DAO1 / Mining-Bots · Priorität: medium

Phase 7.39: Ursprüngliches Kaufdatum bleibt in NFT- und Botansicht ausdrücklich sichtbar; fehlende neue Datumsfelder werden aus vorhandenem Kaufnachweis des alten Bots ergänzt. Upgrade-Datum separat. Fehlt auch im ursprünglichen Kaufnachweis das Datum, steht Datum nicht ermittelt; Upgrade-Datum wird niemals als Kaufdatum verwendet. Kaufpreisübernahme vom User bestätigt; Datumsanzeige produktiv noch prüfen.

### Prelaunch-Auszahlungen: Status statt fehlender USD-Preis

**Umgesetzt** · DAO1 / Claims · Priorität: medium

Phase 7.38: native APTM/wAPTM-Auszahlungen vor Marktstart Block 88356 / 18.02.2025 12:39:52 UTC werden in Summary und Details als Prelaunch ausgewiesen. Menge bleibt erhalten; fehlende USD-Zähler berücksichtigen nur offene Nicht-Prelaunch-Fälle. Lokaler Regressionstest bestanden, produktive Anzeige noch zu prüfen.

### Admin-Stammdatenexport und Restore-Dokumentation

**Umgesetzt** · Admin / Wiederherstellung · Priorität: high

Phase 7.37: Admin → Dokumentation exportiert JSON oder idempotentes SQL über RPC 089, serverseitig UUID-Admin-geprüft. Neun globale Tabellen in einem konsistenten Snapshot; keine User-/Wallet-/Cache-Daten. DB-Struktur-Export weiterhin lokal über verlinkten CLI-Helper; keine Browser-DB-Zugangsdaten. Aktuelle Anleitung zentral in Admin-Dokumentation und Systemübersicht, Release-Berichte unter docs/releases. Historische Migrationen bleiben unvollständig, da im gelieferten Stand keine Git-Historie verfügbar ist. Baseline 04.10.2026 plus Folgemigrationen erhalten. Live-Export, frischer Struktur-Dump und Restore-Test bleiben offen.

### Überlappende Chain-Spalten

**Umgesetzt** · Admin / Darstellung · Priorität: high

Phase 7.37: Sticky-Abstände folgen den tatsächlichen Zellbreiten über ResizeObserver. Eingabefelder der fixierten Spalten bleiben innerhalb der Zellen. Orange Markierung aus 7.36 bleibt erhalten. Visueller Safari-/Brave-Test nach Veröffentlichung offen.

### DAO-Team Queue-Deadlock und kritische Chain-Spalten

**Umgesetzt** · Aktualisierung / Admin · Priorität: high

Phase 7.36: Zentrale Aktualisierung führt DAO1/APTMDAO-Team-Core-Schritte im bestehenden Hauptjob aus, statt einen Unterjob hinter sich selbst einzureihen. Eigenständige Team/Admin-Jobs bleiben seriell. Queue-Regression prüft Abschluss beider Trees, externe Serialisierung und Fehlerfreigabe. Kritische Chain-Felder sind wieder dezent orange markiert; Farben bleiben in Hell/Dunkel, Hover und fixierten Spalten erhalten. Supabase-Refresh-Token HTTP 400 separat offen: genaue Fehlerantwort fehlt; kein spekulativer Auth-Umbau. Produktiver Abschluss-/Farbtest nach Installation noch offen.

### RPC-Fehler und zentraler Abschluss

**Umgesetzt** · Cache / Fehlerbehandlung · Priorität: high

Phase 7.35: Begrenzte EVM-RPC-Wiederholungen bei vorübergehenden Transportfehlern. Bestandsfehler erhalten den letzten gültigen Stand mit Veraltet-Hinweis. Fehlgeschlagene Tagesmarker bleiben erneut fällig und behalten Erfolgsdatum/Cursor. Fehler zeigen Wallet, Chain und Abrufart; NFT-Details nennen die betroffene Chain. Gesamtabschluss und vollständiger Snapshot erst nach DAO1/APTMDAO-Delta und Summary-Laden. Lokale Fehlerfall-Regressionsprüfung bestanden; produktiver Wiederholungstest nach Installation offen.

### Mining-Bot Upgrade · Kaufpreis weiterführen

**Umgesetzt** · DAO1 / APTMDAO · Priorität: high

Phase 7.34: Beim Upgrade eines alten MineBots auf einen neuen Apertum Miner werden beide NFTs anhand derselben erfolgreichen Upgrade-Transaktion verknüpft. Der neue Bot übernimmt den ursprünglichen Kaufpreis, das Kaufdatum und die Kauf-Tx. Die Upgrade-Tx und der Besitzbeginn des neuen NFTs bleiben separat sichtbar. Der alte Bot erscheint als migriert; seine Kauf- und Reward-Historie bleibt erhalten. Kaufpreissummen zählen den übernommenen Betrag nur einmal. Fehlt der alte Kaufpreis, bleibt er offen statt 0. Zusätzliche Zahlungen der Upgrade-Tx werden getrennt gespeichert und nicht als alter Kaufpreis ausgegeben. Mehrdeutige Alt-/Neu-Zuordnungen werden nicht geraten. Kontrollfall #90270 → #46489. Datenquelle: bekannte Upgrade-Methode 0x454b0608 am Upgrade-Contract plus ERC-721-Transfers. Nutzung vorhandener globaler Transfer-Caches; verifizierte Verknüpfung und Kaufprovenienz persistent im userbezogenen nft_cache-JSON. Lokale Regression bestanden; produktiver Test nach Installation noch offen.

### Login · E-Mail/Passwort + Google OAuth

**Umgesetzt** · Security & Privacy · Priorität: high

Phase 7.33: Partnernamen für DAO1, APTMDAO und TLN/VOW werden verschlüsselt über wallet-private gespeichert. Das Backend prüft die Anmeldung und begrenzt jeden Zugriff auf die angemeldete User-ID; direkte Browserrechte auf die Alias-Tabelle bleiben gesperrt. Die TLN-Sammelspeicherung verändert ausschließlich TLN-Referenzen und bewahrt DAO1-/APTMDAO-Namen. Phase 7.13 schließt den Auth-Umbau auf E-Mail + Passwort sowie Google OAuth offiziell ab. Eingeloggte Bestandsuser starten Google über Supabase linkIdentity; vor dem Redirect wird die vorhandene auth.users.id sessionlokal gemerkt und nach Rückkehr strikt auf Gleichheit geprüft. E-Mail + Passwort bleibt parallel bestehen; Magic Link ist ausschließlich ein klar gekennzeichneter Recovery-/Übergangsweg für bestehende Konten ohne Passwort und kein Standardlogin. Google-Provider und Manual Linking müssen im Supabase-Projekt konfiguriert sein. Der Verknüpfungsstatus wird angezeigt; „Google trennen“ ist nur möglich, wenn Supabase mindestens eine weitere Identität am selben User meldet. Die WalletTracking-User-ID und Daten bleiben beim Verknüpfen/Trennen unverändert. Realtests: bestehende Google-Verknüpfung, neuer Google-User, Login und Logout funktionieren. Apple-Login wird bewusst nicht angeboten. Kein Admin-Flag im Frontend/localStorage.

### Systemübersicht · Funktionsbaum, Ladezeitpunkte & Request-Audit

**Umgesetzt** · Admin / Diagnose · Priorität: high

STATUS: In Arbeit. Admin-Übersicht mit Menü → Tab → Untertab als Baum. Pro Bereich werden normaler App-Start, erster Start des Tages, Öffnen des Tabs und manuelle Aktualisierung sichtbar. Klick auf eine Zeile zeigt die einzelnen Datenbestände sowie Browser-Cache, Supabase und On-chain/API-Quelle. Detailansicht öffnet als Popup, damit der Baum beim Prüfen an seiner Position bleibt. DeFi-Projekte besitzt einen neutralen Übersicht-Tab, der beim Öffnen keine projektspezifischen Daten lädt. VERBINDLICHE REGEL: Dieser Baum muss bei jeder Programmänderung, Erweiterung oder Korrektur mitgeprüft und im selben Release aktualisiert werden, wenn Struktur, Status, Datenquelle oder Ladezeitpunkt betroffen ist. Phase 4.95: Baumknoten einzeln sowie global auf-/zuklappbar; neue Spalte „Aktueller Datenstand“ nutzt dieselben zentralen Metadaten wie die sichtbaren Datenstatus-Zeilen in den Tabs. Linke Hauptnavigation ist ein-/ausklappbar; Phase 4.95 zeigt im eingeklappten Zustand die echten Menü-Icons und zentriert/verkleinert den Pfeil. Strukturknoten im Systembaum zeigen keine Datenstands-/Ladespalten mehr; diese Informationen stehen nur auf echten Blatt-/Tab-Zeilen. Phase 5.24: private/globale TLN-Team-Cachepfade dokumentiert. Phase 5.25: Dashboard als Startseite ergänzt und Ladezeitpunkte neu aufgenommen. TLN/VOW-Discovery sowie manuelle Snapshots, allgemeiner Discovery-Cache, Gebühren-Summary und NFT-Cache starten erst beim Öffnen ihres Bereichs; die fachliche Discovery-Logik bleibt unverändert. Phase 5.75–5.78: tatsächliche Laufdiagnose ist umgesetzt. Der Request-Audit misst Supabase-/RPC-/API-Aufrufe mit Signatur, Scope/Filter, Aufrufer, Dauer und Status; Login/Tab-Wechsel werden markiert und Exporte sind möglich. Die Messläufe bestätigten die Startoptimierung (TLN/VOW Haupttab 143 → 42 → ca. 16 Requests; DAO-Team Warm-Run ca. 130 → 16; Bot-Claims → Referral-Rewards in derselben Session 0 zusätzliche History-Requests). Der Funktionsbaum gilt damit als umgesetzt; bei jeder weiteren Programmänderung bleibt die Aktualisierung der Systemübersicht verpflichtende Wartungsaufgabe. Phase 6.04 ergänzt beim gezielten DAO1-Wallet-Erstaufbau die Datenquelle „Wallet-NFT-Transferhistorie je bekanntem Projekt-Contract“ vor dem Ownership-Aufbau; project_nft_ownership ist Ergebnis/Read-Model und keine Voraussetzung des Fresh-Builds. Phase 6.05 behandelt historische outgoing-only Evidenz als belegte abgeschlossene Besitzperiode mit unbekanntem Erwerbsbeginn; es wird kein Startdatum geschätzt. Phase 6.06 trennt im Fresh-Build zusätzlich aktuellen Besitznachweis von Erwerbs-Evidenz: ein sicherer Current-State darf als current_state_evidence_only persistiert werden, ohne Erwerbsblock/-zeitpunkt zu erfinden; der Erwerbs-/Preis-Repair bleibt davon unabhängig offen. Phase 6.07 verifiziert Ownership-Mutationen mit einem erzwungenen DB-Fresh-Read. Phase 6.08 trennt im Fresh-Build die Lifecycle-Besitzabdeckung vom strengeren Erwerbs-/Kaufpreis-Repair: persistierter aktueller bzw. historischer Besitz kann den Lifecycle abschließen, während Enrichment-Lücken separat offen bleiben. Phase 6.09 korrigiert zusätzlich die Ownership-Cache-Priorität: ein frisch aus der DB gelesener Ownership-Stand darf im selben User-/Fresh-Build-Lauf nicht von einem älteren zentralen Shared-Cache überschrieben werden; Shared bleibt Start-/Fallback-Quelle.

### DAO1 alter Team-Baum hierarchisch darstellen

**Umgesetzt** · DAO1 · Priorität: low

Phase 4.73: Der verifizierte Legacy-DID→fid-Graph wird analog zum TLN/VOW-Team als hierarchischer Baum bis 20 Ebenen dargestellt. Eigene DIDs werden als Roots erkannt; eine eigene DID, die unter einer anderen eigenen DID liegt, wird bei Alle DIDs nicht doppelt als separater Root gerendert. Pro DID gibt es ein verschlüsselt gespeichertes Name/Alias-Feld. Zweige sind einklappbar; Mint-Nachweis in Details; technische Kantentabelle nur DEV/Diagnose.

### Projekt-Caches nur noch bewusst aktualisieren

**Umgesetzt** · Projekt DAO1 · Priorität: low

Phase 2am: Die Liquidity-Pool-Tabs von DAO1 und TLN/VOW sind beim Öffnen vollständig cache-only.

• Button „Daten aktualisieren“ erscheint sofort.
• Beim Öffnen werden nur lp_position_cache und lp_history_events aus Supabase gelesen.
• Keine versteckte Blocksuche, pairInfo/getReserves/balanceOf- oder Preisabfrage.
• Erst „Daten aktualisieren“ liest Blockchain/Explorer und ersetzt danach den Positions-Cache.
• DAO1 → Transaktionen & Claims bleibt ebenfalls manuell über „Daten aktualisieren“.
• Dadurch entstehen beim Navigieren zwischen Projekt-Tabs keine unnötigen Blockchain-Scans.

### Discovery-Metadaten + Solana-Default

**Umgesetzt** · Projekt DAO1 · Priorität: low

Phase 2ag: Alle discovery_enabled Chains sind beim Öffnen standardmäßig aktiviert, inklusive Solana. Historisch gefundene EVM-/Apertum-Token laden Symbol, Name und Decimals direkt vom Contract und cachen die Metadaten lokal.

### Apertum Kurse vollständig on-chain

**Umgesetzt** · Projekt DAO1 · Priorität: low

Phase 2al: Im Tab Vordefinierte Token gilt für die komplette Apertum-Chain ausschließlich On-Chain-Bewertung; die Preisermittlung verwendet dieselbe wAPTM/wUSDT-Referenz wie DAO1 und erkennt Wrapped-Tokens auch dann korrekt, wenn in predefined_tokens nur das Label statt eines separaten symbol-Felds gepflegt ist.

• Nativer APTM wird 1:1 über wAPTM/wUSDT bewertet.
• wUSDT/wUSDC werden als 1 USD behandelt.
• Weitere Token nutzen direkt TOKEN/wUSDT oder TOKEN/wAPTM → wUSDT.
• archive_rpc_url ist optional; falls leer, wird wie im DB-Schema vorgesehen rpc_url verwendet.
• CoinGecko/GeckoTerminal werden für Apertum nicht als Fallback verwendet.

### LP/PCLP-Historie und Positionen persistent cachen

**Umgesetzt** · Caching & Daten · Priorität: low

Phase 2af speichert Add/Remove, LP-Delta, laufenden LP-Saldo, Underlyings und historische USD-Werte in lp_history_events. Seit Phase 2am speichert lp_position_cache zusätzlich den zuletzt bewusst aktualisierten aktuellen LP/PCLP-Bestand inklusive Underlyings, Pool-Anteil, USD-Wert und 31.12.-Vergleichsstand. Beim Öffnen der Projekt-Tabs werden ausschließlich diese Supabase-Caches gelesen.

### Bestandesaufnahme per 31.12

**Umgesetzt** · Caching & Daten · Priorität: low

Exakte historische Stichtagsbestände mit persistentem Supabase-Snapshot, Preis-Refresh, Excel/PDF, Chain-Coverage und PDF-Summary nach Chain. EVM/BTC/XRP/Solana sind historisch angebunden; Tron/Akash bleiben bis zu einer belastbaren exakten historischen Quelle ausdrücklich als nicht unterstützt markiert.

### Stablecoin-Stammdaten · Base / Solana / Avalanche

**Umgesetzt** · Blockchain & Provider · Priorität: low

Phase 7.11: Migration 082 ergänzt native Circle-USDC auf Base, Solana und Avalanche sowie offizielles Tether-USDT auf Solana und Avalanche. EVM-Chains werden über Chain-ID und Solana über die zentrale Chain-Konfiguration aufgelöst; interne Chain-Keys werden nicht umbenannt. Der Chain-Filter der vordefinierten Token zeigt dieselben zentralen Anzeigenamen wie die Admin-Auswahl.

### Polygon Stablecoins · Symbol + technische Decimals

**Umgesetzt** · Blockchain & Provider · Priorität: low

Phase 7.14 / Migration 083: nativer Circle-USDC 0x3c499c…3359 und Polygon-USDT 0xc2132d…58e8f werden in predefined_tokens mit echtem Symbol/Name und 6 technischen Decimals vervollständigt. Die Stammdatentabelle zeigt Symbol separat direkt nach Chain.

### Discovery · Tokenname + Identitäts-Imitation

**Umgesetzt** · Blockchain & Provider · Priorität: low

Phase 7.12: Discovery zeigt den on-chain/API-gelesenen Token-Namen separat zum Symbol. Stimmen Symbol oder Name mit einem sicheren vordefinierten Token derselben Chain überein, die Contract-/Mint-Adresse aber nicht, wird dies als Spam-Verdacht ausgewiesen. Phase 7.14: ältere sichere Stammdaten mit tickerartigem Label (z. B. USDC) dienen als Symbol-Fallback; die Chain-Auswahl filtert zusätzlich die gespeicherte Ergebnisliste und deren Zähler ohne neuen Scan. Phase 7.15: Discovery-Chain-Aliase werden gegen den internen Stammdaten-Key normalisiert (z. B. polygon/pol/polygon-pos → matic), sodass Imitationen chain-sicher erkannt werden. Die Adresse bleibt das entscheidende Echtheitsmerkmal.

### Dashboard – Was muss ich tun?

**Umgesetzt** · Projekt TLN/VOW · Priorität: low

Phase 7.22: Der Bestandsstatus unterscheidet jetzt zwischen einer frisch erfassten Wallet mit noch ausstehendem Bestandscheck und einem tatsächlich veralteten Bestandsstand. Gezählt werden nur Chains mit aktivem Balance-Provider; nach dem gezielten Wallet-Erstaufbau wird der Aktionsblock sofort neu bewertet, sodass eine erfolgreich geprüfte Wallet nicht bis zum Seitenrefresh als offen stehen bleibt. Phase 6.95: Aktionsbereich über die volle Dashboard-Breite direkt vor den aktuellen Kursen. Es werden ausschließlich echte offene Aktionen angezeigt; grüne OK-Zeilen wie ‚Bestandsstände aktuell‘ entfallen. TLN/VOW erscheint nur, wenn das Projekt im aktuellen Dashboard-Scope aktiv ist und tatsächlich eine abgelaufene Partner-Staking-Position Handlungsbedarf erzeugt. Bei 0 Aufgaben ist der Block standardmäßig zugeklappt und zeigt im Titel einen grünen Haken; bei Aufgaben aufgeklappt und zweispaltig.

### Private Walletdaten & Partner-Aliase verschlüsseln

**Umgesetzt** · Security & Privacy · Priorität: low

Umgesetzt: Konzept „Maximale Bequemlichkeit“ ohne Passwort/Recovery-Code für User. Private Walletdaten und Partner-Aliase werden userbezogen verschlüsselt gespeichert; Partnernamen liegen in user_team_aliases_private. Öffentlicher Supabase-Key allein reicht nicht zur Entschlüsselung.

### Wachhalte-Mechanismus gegen Supabase-Inaktivitäts-Pause

**Umgesetzt** · Architektur & Infrastruktur · Priorität: low

GitHub Actions Workflow pingt Supabase regelmäßig extern an.

### Netzwerkgebühren ohne Alchemy

**Umgesetzt** · Projekt DAO1 · Priorität: low

Gebührenprovider migriert: Ethereum Routescan, BSC NodeReal, Polygon/Arbitrum/Base Blockscout, Avalanche Routescan; Apertum/XRP/Solana über eigene kostenlose Quellen. Supabase-Cache + inkrementelle Aktualisierung; alle 30-Tage-Sperren gelten nur für Nicht-Admins. Historische USD-Bewertung bewusst als spätere Phase offen.

### Token-Approval-Checker

**Umgesetzt** · Plattform & Allgemein · Priorität: low

Zeigt aktive/unlimitierte Freigaben; Revoke läuft extern über revoke.cash (bewusst rein lesend).

### Portfolio-Allokation als Grafik

**Umgesetzt** · Blockchain & Provider · Priorität: low

Kreisdiagramm nach Chain/Token, Total oder je Wallet.

### NFT-Anzeige

**Umgesetzt** · Projekt DAO1 · Priorität: low

NFTs je Wallet/Chain inkl. Spam-Verdacht und Supabase-Cache. Phase 5.90: Der Apertum-Namensresolver prüft neben metadata.name auch Store-/Metadata-Attribute (z. B. Bot-Name/Model/Variant/Series) sowie vorhandene project_nfts-Bezeichnungen; der qualitativ bessere Name ersetzt generische MineBot-#-Fallbacks automatisch. Bestehende NFT-Caches werden über die Datenmigration einmalig erneut geprüft. Phase 5.88: Filter nach DID/MineBot/Hearts NFT/TradeBot; Ziel pro Bot ist Bild + echter DAO-Store-/Metadata-Name + NFT-ID, generische MineBot-#-Namen sind nur Fallback und dürfen später verbessert werden. Manueller Apertum-NFT-Refresh prüft danach gezielt offene Ownership-Lücken. APTMDAO-Identitäts-NFTs (u. a. #4533/#7315) zählen fachlich als DID. Phase 5.87: ältere Wallets werden gegen den zentralen Current-State abgeglichen und nur fehlende/invollständige project_nft_ownership-Historien nachgezogen. Phase 6.04: Beim Fresh-Build werden zusätzlich historische NFT-Kandidaten aus der Wallet-Transferhistorie bekannter DAO1/APTMDAO-Contracts ermittelt, sodass heute nicht mehr gehaltene NFTs ohne vorhandenen User-Ownership-Cache reproduzierbar aufgebaut werden können.

### Willkommen + Hilfe + Krypto-Unterstützung

**Umgesetzt** · Plattform & Allgemein · Priorität: low

Willkommensdialog für neue und bestehende User mit 'Nicht mehr anzeigen', aktualisierte Hilfe sowie Unterstützen-Dialog mit USDT/USDC auf Ethereum/BSC/Polygon und QR-Code.

### Akash Network

**Umgesetzt** · Blockchain & Provider · Priorität: low

Akash-Wallet-Adresse, native AKT-Balance und aktueller AKT-Kurs integriert. Akash-Gebühren sind noch nicht Bestandteil des Gebührenmoduls.

### Token-Onboarding · Discovery nach neuer Wallet

**Umgesetzt** · Blockchain & Provider · Priorität: low

Phase 6.69: Kein breiter Scam-Scan bei jedem Login. Stattdessen läuft genau nach dem Erfassen einer neuen Wallet einmalig eine walletbezogene Token-Discovery über die verfügbaren Discovery-Chains. Das Ergebnis wird persistent gespeichert. Das Dashboard zeigt unter „Was muss ich tun?“ offene Klassifizierungen (unbekannt / Spam-Verdacht / noch nicht geprüfte Wallet) und führt direkt zu „Meine Token → Entdecken & prüfen“. Der Hinweis verschwindet erst, wenn jeder gefundene Token als sicher oder Spam klassifiziert ist.

### Einzelne Wallet vollständig löschen

**Umgesetzt** · Security & Privacy · Priorität: high

Phase 5.81 umgesetzt: Löschen in „Meine Wallets“ bedeutet vollständiger Purge. Server-/DB-seitig werden alle eindeutig walletbezogenen Bestände, manuelle/automatische Snapshot-Items, Bestand-per-31.12.-Positionen und -Coverage, Gebühren, NFTs, Claims/Rewards, Projekttransaktionen/Asset-Flows, LP-/Staking-/Discovery-/Scan-/Refresh-Caches entfernt. Nicht mehr gültige userbezogene DAO-Partner-Lifecycle-/Scan-Caches werden vollständig invalidiert und später aus verbleibenden Wallets neu aufgebaut. Leere Snapshot-Hüllen werden entfernt; Summen werden nie durch Subtraktion fortgeschrieben, sondern nach Reload aus den verbleibenden Quelldaten neu gebildet. Globale On-Chain-/Registry-/Token-/Contract-Fakten bleiben erhalten.

### Alle Userdaten vollständig löschen

**Umgesetzt** · Security & Privacy · Priorität: high

Phase 5.94 umgesetzt: Unter „Support & Info → Daten & Konto“ kann ein User sämtliche WalletTracking-Daten vollständig und transaktional löschen. Die DB-Funktion bereinigt persönliche public-Basistabellen mit user_id (admins bleibt ab 7.42 erhalten), anonymisiert created_by/updated_by-Provenienz in globalen Caches, ohne globale öffentliche Blockchain-/Registry-/Token-/Contract-Fakten zu löschen. Anschließend werden WalletTracking-IndexedDB, localStorage/sessionStorage entfernt und der User abgemeldet. Das Supabase-Auth-Login bleibt bewusst bestehen.

### Loans · zentrale Engine für Discovery und Hauptseite

**Umgesetzt** · Projekt TLN/VOW · Priorität: low

Erkennungs-, Typ-, Zins- und Repayment-Logik zentralisiert. Discovery und Hauptseite verwenden dieselbe Loan-Engine; keine doppelte fachliche Implementierung.

### Token-Anzeige-Kommastellen zentral konfigurierbar

**Umgesetzt** · UI/UX · Priorität: low

Technische Decimals und Anzeige-/Summary-Kommastellen sind getrennt. Anzeigepräzision kann zentral über die Token-Stammdaten gesteuert werden, inklusive Native Coins.

### Vordefinierte Token · User read-only / Admin bearbeitbar

**Umgesetzt** · Security & Privacy · Priorität: low

Normale User sehen nur Chain, Token, Adresse und Kurs (USD); Bearbeitung und technische Spalten sind Admin-only. DB-seitige RLS-Härtung für predefined_tokens ist als Migration vorgesehen/geprüft.

