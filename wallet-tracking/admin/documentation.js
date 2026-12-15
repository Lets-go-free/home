// Fachlich-technisches Handbuch: gemeinsame Quelle für Admin und Markdown.
(function(global){
'use strict';
const articles = [
  {"group": "Daten & Sicherheit", "title": "10.83–10.84 · PROD-Abnahme und DAO-Preisverarbeitung", "paragraphs": ["10.83 am 15.12.2026 in DEV und PROD installiert, Build 20261215-075636. DEV-Installer erfolgreich inkl. 36/36 API-Tests und Nachbackup; PROD-Datenbackup (127 Tabellen) und separater Cron-Dump mit Prüfsummen, zwei SQL-Migrationen, sechs RPC-Fingerprints/ACL korrekt, Edge-Revisionen DAO 178 / TLN 214 / wallet-private 96, JWT jeweils OFF beibehalten, GitHub manuell veröffentlicht. Browser: Version, Dashboard, DeFi-Projekte, DAO1, Bot-Claims, Referral, Team und Partneraktivitäten mit realen Daten angezeigt. Cron-Konfiguration wiederhergestellt (6/16/17/19 aktiv, übrige 11 aus); 5/5 DAO-Cron-Aufrufe erfolgreich, 0 offene Leases; 0 rows beweist keine fachliche Verarbeitung. Nächster regulärer DAO-Lauf, Konsolen-/Edge-HTTP-Abnahme, vollständige Secret-Sicherung und Restore weiterhin offen.", "PROD-Diagnose 15.12.: 3’135 Claim-Einträge, davon 3’107 mit USD-Wert; 9 positive Auszahlungen vor erstem belegten Poolmarktblock 88’356 und 19 Einträge mit Betrag 0 ohne Auszahlungsnachweis. Keine positive unbewertete Claim-Auszahlung nach Marktstart in dieser Abfrage. 75 wAPTM-Flüsse ohne Bewertung: 56 mit vorhandenem Preisanker (32 Eingänge/24 Ausgänge), 19 ohne Anker. Die bisherige allgemeine Auswahl verlangt native APTM-Claim-Eingänge; der Tagesjob arbeitet Claim-bezogen. Preis-Worker erhöhte eth_getLogs-Intervalle bis 250’000. Alte Kurshistorie: 553’604 Zeilen/210 MB, Zielanker: 7’929/3016 kB. Kein Löschen oder pauschales Neuberechnen.", "10.84: nach vollständig belegtem Rohdatenimport im bestehenden DAO-Tagesworker unter dessen Wallet-Lease eine getrennte, optionale Preisphase. Zuerst bis 500 offene APTM/wAPTM-Flüsse je Wallet mit vorhandenen exakten Preisankern mittels bestehendem service_role-RPC bewerten (ohne Blockchain-Abfragen). Danach maximal ein Zielblock ohne Anker je erfolgreicher Wallet-Rohdatenphase, wechselnde deterministische Tagesreihenfolge, höchstens 16 RPC-Anfragen und 12 Sekunden RPC-Zeitbudget, Start nur innerhalb der ersten 65 Sekunden des Aufrufs. Bereits bewertete Flüsse und ungültige bestehende Anker nicht überschreiben; keine zusätzliche Claim-/Reward-Erstellung, kein zusätzlicher Cron, kein neues Datenregister. Alle eth_getLogs-Intervalle max. 2’048 Blöcke; kleinere Intervalle bei Providerfehlern, keine übergangenen Lücken. Bei fehlendem Beleg Fehler/Status protokollieren, nächsten regulären Lauf nutzen. Die Zeitgrenzen steuern RPC und den Start weiterer Arbeit; sie sind kein harter SQL-Gesamttimeout. Alte Claim-Auswahl und bestehende Claim-Finalisierung bleiben unverändert. Preis basiert wie bisher auf belegtem wAPTM/wUSDT-Poolverhältnis; keine neuen Annahmen zum Peg.", "Offen: tatsächliche SQL-/Edge-Abnahme in DEV und Freigabe PROD; Preisrückstand und Fehlerprotokolle mit realen Daten kontrollieren; Wiederholungen bei langem Provider-Ausfall oder grosser Sync-Distanz beobachten (kein persistenter Scan-Fortschritt in dieser Version). Ungültige/teilbewertete Flüsse separat auditieren. Historische Preisrichtigkeit bereits bewerteter Zeilen, Darstellung der 9 Prelaunch- und 19 No-payout-Einträge sowie sämtliche Leser/Schreiber und Archivierung der grossen APTM-Historie offen. Keine weitere Testinfrastruktur. Kein produktiver Eingriff in diesem Paket vor Freigabe.", "TLN/VOW: analog DAO historisch bewertete Claims für TLNx, TLN+ und TLNGOLD integrieren. TLNx erst bei tatsächlicher Einlösung in v$ bewerten, nicht beim ursprünglichen Erhalt; doppelte Erfassung verhindern. TLN+ und TLNGOLD zum jeweiligen Claim-Zeitpunkt bewerten. Historischer Kurs/ USD-Wert, belegbare Kursquelle und Transaktionsnachweis; bei fehlendem Kurs offen belassen und gezielt nachermitteln, nicht den aktuellen Kurs einsetzen. Automatische Bewertung zukünftiger Claims; fachliche und technische Integration offen, keine Aktivierung bestehender TLN/VOW-Cron-Jobs.", "Risikobasierte Entwicklung: echte Daten für fachliche Diagnose, vorhandenen Admin-/Debug-Modus und schreibgeschützte Preview gezielt nutzen; DEV für SQL, Worker, Rechte und kritische Änderungen. Keine zusätzlichen künstlichen Datenwelten oder Installer-Erweiterungen ohne Bedarf. GitHub manuell aktualisieren. Backup/Restore, DEV/PROD-Trennung und dokumentierte Pendenzen beibehalten."], "refs": ["INSTALL.md", "docs/PROJECT_STATUS_OPEN_ITEMS.md", "docs/NEW_CHAT_HANDOVER.md", "supabase/functions/dao-reward-refresh/index.ts", "supabase/functions/dao-reward-refresh/price-target-worker.ts", "supabase/migrations/20261215134000_dao_wallet_price_targets_1084.sql"]},
  {"group": "Daten & Sicherheit", "title": "10.79 · DEV-Kandidat, DAO-Präzision, TLN-Guard und Wiederherstellung", "paragraphs": ["DEV 10.79-r2: 12/12 Prüfprogramme, 190 Node-Tests am 13.12. bestanden; logischer Restore 131/131 Tabellen. Noch keine PROD-Freigabe.", "DAO: exakte Raw-Beträge, Preview-Queue-Eignung. TLN: URL-Shadowing im Alchemy-Guard behoben. Optionaler Chat darf Wallet-Initialisierung nicht blockieren.", "Installer-Bausteine im Probelauf bestanden; echte Installation, PROD-JWT, Secrets/Storage/Login-Restore und Trading-RLS-Audit offen."], "refs": ["docs/audits/10.79-release-candidate.md", "INSTALL.md", "docs/PROJECT_STATUS_OPEN_ITEMS.md"]},
  {"group": "Daten & Sicherheit", "title": "10.78 RC2 · SQL-Abnahme und DAO-Typkorrektur", "paragraphs": ["RC2 (Build 20261209-165003): Deno 2.9.6 meldete beim Vergleich von 10.77 und RC1 jeweils dieselben zwölf Typfehler, keine neuen. Worker korrigiert: optionale Token-Metadaten, vollständige native Mint-Evidenz (fail closed), Preis-Preview-/Batch-Rückgabe, Paginierungsgrenze und optionale DAO-Backlog-Felder. Kein @ts-ignore, keine Änderungen an den drei SQL-Migrationen. 18 gezielte Node-Tests bestanden (davon fünf neue); Deno-Neuprüfung 2.9.6 / TypeScript 6.0.3 mit STATUS_RC2=0 und isolierter DAO-Worker-Funktionstest 8/8 beim Nutzer am 09.12. bestanden (echte AES-GCM-Testdaten, simulierte PostgREST-Antworten, kein Netzwerk, Cron-Authentifizierung). Live-Edge-/Provider-/Browser-Abnahme bleibt offen.", "09.12.2026: Nutzerprotokolle bestätigen Backup inkl. interner Daten/Cron mit Prüfsummen; isolierter PostgreSQL 17.6 mit cron.launch_active_jobs=off; 94/94 Anwendungstabellen aus Schema-Dump wiederhergestellt (auth.jwt() aus Originaldefinition ergänzt); alle drei Originalmigrationen mit geprüften Hashes installiert; DAO 3/4 Kandidaten, beide Reservierungsphasen, RPC-Grants, Balance-Revision und RLS, 3/3 historische Cache-Zeilen unverändert, 7/7 SQL-Bestandsschutzprüfungen sowie zwei konkurrierende Verbindungen mit genau einer Lease bestanden. Kein vollständiger Daten-/Secrets-Restore, kein Live-Edge-/Provider-/Browser-Nachweis. Produktiver Precheck: 17 Wallets, 6 Benutzer, 1 leeres EVM-Feld, 121 Bestände, 55 Historienzeilen, 366 MiB, keine aktiven Leases. Vor Produktionsänderungen Precheck erneut ausführen und Fingerprints frisch sichern."], "refs": ["docs/audits/10.78-release-candidate.md", "INSTALL.md", "tests/dao-types-1078.test.mjs"]},
  {"group": "Daten & Sicherheit", "title": "10.78 · Entwicklungskandidat und Abnahme 09.12.", "paragraphs": ["10.77 produktiv: DB 364 MiB nach VACUUM FULL; Job 19 DELETE 605; 17/17 Wallets und 121/121 Chain-Bestände; DAO 7/17, zehn Fehler desselben Kontos. Testwallet behalten. Heartbeat und Usage 429 offen.", "10.78 lokal: EVM-Queue-Vorfilter, Worker-Leeradresse, Apertum max. 2’048 Blöcke, neue Pair-Evidenz, Cache-Revision und Balance-Polling, Bestandsphase vor Preisen, Solana-Mint-/Discovery- und Kleinbestandskorrekturen. Zielanker-Nachbewertung ohne Vollhistorien-Vorlauf. Keine Produktivfreigabe.", "Preisarchiv, Altpreis-Audit, Metadaten, Cron-Kopplung, Warnungen, Provider-/Parallelitätstests offen. Keine Preis-/Claim-Historie löschen. Alte Dokumentationsartikel sind frühere Stände."], "refs": ["INSTALL.md", "docs/audits/10.77-live-acceptance-20261209.md", "docs/audits/10.78-release-candidate.md", "docs/PROJECT_STATUS_OPEN_ITEMS.md"]},
  {"group": "Daten & Sicherheit", "title": "10.77 · Betriebsnachweis, Cron-Logs und Speicher", "paragraphs": ["Live-Abnahme teilweise bestanden. Details und Referenzwerte siehe docs/audits/10.77-live-acceptance-20261208.md. Job 14/15 aus; 6/16/17 und 19 aktiv. Job 19 bereinigt nur abgeschlossene Cron-Protokolle (Erfolg 7 Tage, Fehler 30 Tage), keine Fachhistorie. Erster automatischer Lauf offen.", "Lokales CLI-Backup plus separat geprüfter CSV-Cron-Export; kein Restore-Test. Physische Speicherfreigabe offen, Cron 131 MiB und DB 469 MiB nach DELETE. Vor VACUUM FULL Diskreserve, Rechte, Sperren und Wartungsfenster prüfen. APTM-Historie nicht löschen, bevor Preisanker-Umstellung, Archivierung und Parität nachgewiesen sind.", "Solana: neun globale Token ergänzt, Wormhole ETH Chain-Schlüssel korrigiert. Noch offene Standard-Token-/Metadatenprüfung, Case-Sensitivity, Discovery-Frische und Kleinbestandsanzeige. Datenkorrekturen sind erst mit Programmkorrektur und Regression abgeschlossen."], "refs": ["docs/audits/10.77-live-acceptance-20261208.md", "docs/PROJECT_STATUS_OPEN_ITEMS.md", "js/app.js", "projects/dao1/dao1.js"]},
  {"group": "Daten & Sicherheit", "title": "10.77 · Aktueller Wallet-/Chain-Bestand und Sperren", "paragraphs": ["10.77 (Build 20261208-112803) ist am 08.12.2026 installiert und teilweise live abgenommen. SQL-Migration, Nachprüfung, beide Rollback-Tests, beide Edge-Deployments, GitHub und Heartbeat-Konfiguration bestätigt. 120 Chain-Bestände / 16 Wallets initialisiert; Historie, Cache und Abschluss-Fingerprints bei Migration und Solana-Einzeltest unverändert. Solana- und Apertum-Einzelrefresh erfolgreich; neue Solana-Testwallet mit automatischer SOL-Ermittlung und 6/6 Discovery-Treffern. Noch keine Gesamtabnahme: Dashboard-Refresh, WSOL-Zeitgleichheit, Token-Metadaten/Standard-Token, Providerfehler/Parallelität live, Nachtjob und Heartbeat 09.12. offen. Testwallet noch vorhanden; erwartete Anzahl neu prüfen.\n\nLive nachgetragen: neun Solana-Standard-Token, Wormhole ETH chain solana → sol (Stammdaten und technische Metadaten), Job 15 aus, Job 19 täglicher Log-Cleanup aktiv (06:25 UTC, Erfolg 7 Tage/Fehler 30 Tage), 34’841 gesicherte Cron-Protokolle gelöscht. DB 469 MiB/Cron 131 MiB weiterhin belegt, APTM-Historie 210 MiB unverändert. Physische Reserve prüfen; kein VACUUM FULL oder Löschen von Kursdaten ohne gesonderte Prüfung. Alchemy Usage HTTP 429 offen. Details und Nachweise: `docs/audits/10.77-live-acceptance-20261208.md`.\n\n10.78 noch nicht programmiert. Priorität: Apertum-RPC-Limit 2’048 statt 50’000, keine übersprungenen Bereiche, historische Kursprüfung und gezielte Preisanker statt Vollhistorie; danach Solana-Metadaten, Discovery, Chain-/Mint-Integrität, Cron-/Speicheroptimierung. Alle alten Pendenzen bleiben bestehen. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md`.", "wallet_current_chain_1077: bestätigtes JSON-Payload, refreshed_at (letzter Erfolg), attempted_at und last_error (letzter Versuch). Service-RPC publiziert nur mit gültigem Wallet-Lease und genau einem expliziten nativen Bestand; Fehler ändern nur Versuchsdaten. Authentifizierte Nutzer lesen nur eigene Zeilen. Browser-Snapshot-Ersatz entzogen. Wallet-Adressänderung invalidiert nur betroffene Chain-Zeilen, unveränderte Ciphertexte bleiben stabil. Die historische Finalisierung bleibt an den Nachtjob gebunden.", "Initialisierung aus Tagescache; ältere Browserwerte nicht als bestätigt übernehmen. Historische Stichtagsabfragen, Projekt-Rewards und Discovery-Regeln bleiben getrennt. Providerantworten, die keine vollständige Abdeckung belegen, werden abgelehnt."], "refs": ["supabase/migrations/20261208111800_wallet_chain_current_1077.sql", "supabase/functions/wallet-daily-refresh/", "supabase/functions/wallet-private/index.ts", "js/app.js", "tests/balance-current-1077.test.mjs"]},
  {
    "group": "Architektur",
    "title": "Komponenten und Zuständigkeiten",
    "paragraphs": [
      "WalletTracking ist eine Browser-Anwendung aus index.html, js/app.js und Projektmodulen. Supabase hält Konfiguration, nutzerbezogene Daten, Cache und historische Daten; Edge Functions übernehmen geschützte Zugriffe und serverseitige Verarbeitung.",
      "Chain-, Provider-, Projekt- und Token-Konfiguration möglichst aus der Datenbank beziehen. Keine neue fachliche Hardcodierung. Die Systemübersicht beschreibt Datenflüsse und Laufzeitstatus; Offene Punkte enthält die noch ausstehenden Arbeiten."
    ],
    "refs": [
      "index.html",
      "js/app.js",
      "supabase/functions/"
    ]
  },
  {
    "group": "Architektur",
    "title": "Laden, Cache und Datenversionen",
    "paragraphs": [
      "Beim normalen Login/Reload gespeicherte Bestände und Summaries anzeigen; kein allgemeiner loadAll-Hintergrundlauf allein durch Login. Neue Wallets erhalten einen Erstaufbau. Manuelle Aktualisierung bleibt möglich.",
      "Datenversion vor Tagesstatus und Activity-Check prüfen. Veraltete Daten erst nach erfolgreichem Neuaufbau ersetzen. Ein erfolgreiches leeres Ergebnis ist ein gültiger Datenstand. Nur bestätigten Spam bei Aktivitätsprüfungen ignorieren.",
      "Eine neue Discovery-Version ist nötig, wenn relevante Rohereignisse fehlen. Bei vorhandenen Rohdaten möglichst neu klassifizieren statt erneut scannen. Reine UI-Änderungen erhöhen keine Datenversion."
    ],
    "refs": [
      "js/app.js (DATA_VERSIONS, refreshStateCurrent/Refresh-Logik)",
      "js/browser-cache.js"
    ]
  },
  {
    "group": "Daten & Sicherheit",
    "title": "Wallets, Benutzer und Berechtigungen",
    "paragraphs": [
      "Wallets werden benutzerbezogen geführt; eigene und fremde verwaltete Wallets sind getrennt zu behandeln. WalletTracking benötigt keine Seed-Phrase oder Private Keys. Wallet-Adressen und private Aliase werden über wallet-private und die zugehörige Verschlüsselungslogik verarbeitet.",
      "RLS und serverseitige Rollenprüfungen sind die Autorisierungsgrenze. Ausblenden eines Admin-Tabs oder einer Schaltfläche ist kein Zugriffsschutz für statische Dateien. Keine Secrets, privaten Dumps oder Zugangsdaten veröffentlichen."
    ],
    "refs": [
      "supabase/functions/wallet-private/",
      "admin/exports.js",
      "sql/baseline/verified/"
    ]
  },
  {
    "group": "Daten & Sicherheit",
    "title": "Datenbank und Schnittstellen",
    "paragraphs": [
      "wallet_refresh_state beschreibt Refresh-Version, Prüfzeit und Ergebnis je Wallet/Chain/Datentyp. wallet_daily_refresh_attempts, wallet_daily_refresh_cache und wallet_daily_refresh_completed organisieren den allgemeinen Tageslauf; wallet_daily_balance_history enthält historische Bestandsaufnahmen. Ein fehlgeschlagener Solana-Abruf kann den gesamten Benutzer-Tagesbestand verhindern (07.12.: 14/16 Wallets, 4/6 Benutzerbestände); erfolgreiche Cache-Daten bleiben. 10.76 am 08.12.2026 gemäss Nutzer abgenommen: 16/16 Wallets, 6/6 Benutzerabschlüsse, DAO 16/16. 10.77 nutzt auch manuell denselben Solana-Providerpfad, schützt alle normalen Bestände je Wallet/Chain und trennt aktuelle Bestände vom historischen Nachtabschluss. Live-Abnahme 10.77 offen. Retention: 7 Tage täglich, bis 365 wöchentlich, danach monatlich.",
      "wallet_reward_refresh_attempts organisiert projektbezogene Reward-Schritte. project_transactions, project_transaction_asset_flows, project_nft_claims und dao_reward_claim_candidates sind für den DAO-Nachweis relevant. Korrekturen müssen Wallet-/User-Scope und Transaktionsidentität bewahren.",
      "Die tatsächliche Struktur ergibt sich aus der verifizierten Baseline und den anschliessenden Migrationen; eine historische Baseline allein ist kein aktueller Schema-Dump.",
      "10.74: Atomare, streng geprüfte Bereinigung der drei am 01.11.2026 entstandenen identischen Legacy-NFT-Perioden (IDs 1837, 1839, 1842; zuerst gespeicherte IDs bleiben). 25 geprüfte UUID-Wallet-Tabellen und snapshot_items → snapshots erhalten zusammengesetzte Fremdschlüssel; bisherige CASCADE-Pfade bleiben, andere direkte Wallet-Löschungen werden bei Referenzen blockiert, vollständige Lösch-RPC bleibt unverändert. NFT-Constraints verhindern gleiche und überlappende belegte Perioden sowie mehrere aktuelle Perioden; benachbarte Blockgrenzen, unbekannter Erwerb und getrennte gleichblockige Eintritts-TXs bleiben möglich. Browser dedupliziert nur identische nicht gleichblockige Rekonstruktionen, weist Konflikte vor RPC ab; RPC validiert vor atomarem Ersatz. Worker 10.73 schreibt über dieselben DB-Constraints; kein Edge-Deploy. Bestehende Claims, Rewards und Kurse werden nicht verändert. Keine Cron-/Secret-/Provider-Änderung.",
      "Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert. Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme."
    ],
    "refs": [
      "sql/baseline/verified/",
      "supabase/migrations/",
      "supabase/functions/"
    ]
  },
  {
    "group": "Fachliche Regeln",
    "title": "Token, Preise und Einheiten",
    "paragraphs": [
      "Technische Dezimalstellen je Chain und Contract/Mint bestimmen; widersprüchliche Angaben nicht ungeprüft überschreiben. Persönliche Anzeige-/Summary-Dezimalstellen ändern keine tatsächliche Menge.",
      "LP-Preis = Poolwert in USD geteilt durch LP-Gesamtmenge; nicht mit dem Kurs eines Underlyings verwechseln. Fehlende historische Preise nicht als null ausgeben. Aktuelle und historische Bewertungen getrennt behandeln.",
      "Spamverdacht ist keine endgültige Klassifikation. Nur die bestätigte Nutzerentscheidung Sicher/Spam bestimmt das entsprechende Ausblenden."
    ],
    "refs": [
      "js/price-engine.js",
      "js/app.js",
      "js/lp-engine.js"
    ]
  },
  {
    "group": "Fachliche Regeln",
    "title": "Bestände und Historie",
    "paragraphs": [
      "Bestände eigener Wallets nicht mit verwalteten fremden Wallets vermischen. LP-/Staking-Positionen wirtschaftlich berücksichtigen, ohne dieselbe Position doppelt zu zählen. Historische Wallets bleiben auch bei aktuellem Bestand null relevant.",
      "Die tägliche Historie behält aktuelle Tageswerte, für 7–365 Tage alte Werte den neuesten verfügbaren Wert je ISO-Woche und darüber hinaus den neuesten je Monat. Historische Stichtagsberechnung und heutiger Bestand sind getrennte Verfahren.",
      "Seit 10.68 begrenzt die globale Wallet-Ansicht auch die Stichtagsansicht: Auswahl, Lesen, Berechnung, Speichern, Kursaktualisierung und Export verwenden dieselben persistierten Wallet-IDs. Coverage ist nach exakter Wallet-Menge und Zeitzone getrennt; alte globale Coverage wird nicht als Nachweis für Teilmengen verwendet. Beim Wechsel werden alte Resultate verworfen. Die vorhandene Snapshot-Unique-Constraint unterscheidet keine Zeitzonen; eine Neuberechnung ersetzt daher weiterhin die Positionen dieser ausgewählten Wallets am Stichtag."
    ],
    "refs": [
      "supabase/migrations/20261113095958_balance_history_retention_827.sql",
      "supabase/functions/wallet-daily-refresh/",
      "js/app.js"
    ]
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Claims, Auszahlungsnachweis und Zuordnung",
    "paragraphs": [
      "Transaktion, Asset-Flow, NFT/Bot und Preisnachweis getrennt prüfen. Kein Auszahlungsnachweis ist nicht gleich nachgewiesene Nullauszahlung. Unvollständige oder widersprüchliche Belege bleiben offen. Belegte Claims ohne eindeutige NFT-ID nicht künstlich zuordnen.",
      "Prelaunch ohne exakten Preisanker und korrekt klassifizierte fehlgeschlagene Transaktionen sind getrennte Ausnahmen. Fehlgeschlagene Transaktionen ohne Claim/Incoming-Flow können intern pending bleiben, sofern die Readiness-Funktion die Ausnahme bestätigt.",
      "Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen.",
      "10.73: 10.73 ergänzt den DAO-Worker um einen abgesicherten Besitznachweis für native zugeordnete Mining-Bot-Claims: vollständige Explorer-Instanzhistorie ab Mint, eindeutige Logpositionen, konsistente Transferkette, kein Transfer im Claim-Block, Absender und Reward-Events stimmen. Fehlende Zeiträume werden serverseitig im Benutzer-/Wallet-Scope ergänzt; bestehende Besitzperioden, Rewards und Preise nicht überschrieben. Unvollständige/konfliktbehaftete Nachweise bleiben offen. Browser-Neuaufbau atomar mit Snapshot-Vergleich; bei Konflikt erneut laden. Kandidatenauswahl berücksichtigt bisher blockierte Claims mit fehlendem historischem Nachweis; erfolglose Versuche unterliegen danach der bestehenden 24h-Neuprüfung. Die unveränderte Finalisierung prüft sämtliche Nachweise und bewertet/verbucht den Claim. Grenzen: maximal 20 Historienseiten/1’000 Transfers, 30 Sekunden Startbudget je Historienabruf; kein Beweis vollständiger Explorer-Indexierung allein. Keine Änderung an Cron, Secrets oder Alchemy.",
      "Die Synchronisierung vorhandener kanonischer Claims prüft u.a. Identität, Block, Bot, exakten Wei-Rohbetrag und konsistente Preise. Sie markiert bestehende Kandidaten, erzeugt keine neuen Claims und ersetzt keine unabhängige Besitzprüfung."
    ],
    "refs": [
      "supabase/migrations/20261206195917_dao_existing_claim_sync_1062.sql",
      "supabase/functions/dao-reward-refresh/index.ts",
      "projects/dao1/dao1.js"
    ]
  },
  {
    "group": "DAO1 / APTMDAO",
    "title": "Referral, Partnerkäufe und Team",
    "paragraphs": [
      "Referral und Miner-Claims getrennt behandeln; Team- und Bot-Zuordnungen nicht allein aus Namen oder Heuristiken ableiten. Die globale Auswahl Alle Wallets muss für walletbezogene Auswertungen berücksichtigt werden.",
      "Der aktuelle DAO-Tagesworker prüft Referral-Abdeckung, bucht aber keine unabhängigen Referrals und ermittelt keine serverseitigen Partnerkäufe. Der Browser-Pfad für Partnerkäufe ist davon getrennt. Offene Erweiterungen und Abnahmen stehen in Offene Punkte."
    ],
    "refs": [
      "projects/dao1/dao1.js",
      "supabase/functions/dao-reward-refresh/index.ts"
    ]
  },
  {
    "group": "TLN / VOW",
    "title": "LP, Staking und Handel",
    "paragraphs": [
      "Ein LP gehört zum Projekt, wenn mindestens ein Underlying ein Projekt-Token ist. Historische Discovery darf nicht nur von heute aktiven LP-Adressen oder aktuellen Reserven abhängen. Stake/Unstake nur anhand bestätigter Staking-Contracts klassifizieren.",
      "BSC Voucher: VOW als erster Swap-Anker ist die Projektvorgabe. Historische und aktuelle LP-Werte getrennt halten. Der Handelsjob und Raw-/Evidence-Verarbeitung sind getrennte Prozesse; ihre Aktivität nicht aus der Anzeige eines Tabs ableiten."
    ],
    "refs": [
      "js/lp-engine.js",
      "js/staking-engine.js",
      "projects/tln-vow/tln-vow.js",
      "supabase/functions/tln-vow-trade-sync/"
    ]
  },
  {
    "group": "TLN / VOW",
    "title": "VOW.ID Member Rewards",
    "paragraphs": [
      "Die aktuelle Member-Rewards-Ansicht speichert manuell erfasste Claims je Wallet, MR-Datum, Claim-Zeit, v$-Menge, VOW-Menge und jeweilige USD-Kurse. Netto-Reward = v$ × v$-USD-Kurs minus VOW × VOW-USD-Kurs. Fehlt einer der Kurse, bleibt der Nettowert offen.",
      "Die 50%-Sicherheitsabgabe ist eine fachliche Projektvorgabe; die aktuelle Ansicht berechnet netto aus tatsächlich erfassten Mengen und Kursen, nicht aus einer erzwungenen 50%-Formel. Automatische Ermittlung nicht als umgesetzt betrachten."
    ],
    "refs": [
      "projects/tln-vow/tln-vow-member-rewards.js",
      "supabase/migrations/20261130210628_tln_vow_member_rewards_1042.sql"
    ]
  },
  {
    "group": "Betrieb",
    "title": "Allgemeiner Tageslauf und DAO-Worker",
    "paragraphs": [
      "Der allgemeine Wallet-Tageslauf ist auf 01:00–04:00 Europe/Zurich und fünfminütliche Aufrufe ausgelegt. Er ist von DAO-Reward-Verarbeitung getrennt. SQL-Cron-Erfolg beweist nur die SQL-Ausführung, nicht den HTTP-Erfolg oder Tagesabschluss.",
      "Der DAO-Worker cron-daily-step-1063 verwendet eine Tagesqueue für geeignete verschlüsselte EVM-Wallets, getrennte Staging-/Reward-Phasen, ein projektweites Lease-Gate und zehnminütige Leases. Ab 10.69 maximal 256 Schritte und 3 registrierte Fehler pro Wallet/Tag. Pro Aufruf maximal zehn sequenzielle Reward-Schritte mit jeweils eigener Lease; 40 Sekunden Startbudget (keine harte Abbruchfrist). Staging bleibt ein Schritt pro Aufruf. Eine neue Tagesqueue kann blockierte Wallets erneut berücksichtigen; historische Einträge bleiben erhalten.",
      "Die Migration 10.63 installierte den produktiven Job deaktiviert. Freigabe erst nach Live-Abnahme. Der Abnahmestand gehört in Offene Punkte und die aktuelle Betriebsanzeige in die Systemübersicht. Keine unabhängige Referral-Buchung. Ab 10.70 liest die Systemübersicht Tagesqueue, offene Kandidaten, Bestandslauf, Cron-SQL-Status, Alchemy-Snapshot und ausgewählte Team-Caches über eine Admin-geprüfte SECURITY-DEFINER-Funktion. Keine Secrets, Cron-Befehle, Adressen oder Rohfehler; keine Provider-Abfragen. Bei historischen Queue-Tagen zeigen offene Claims und übrige Betriebsdaten den aktuellen Stand. Manuell aktualisieren; keine automatische Polling-Schleife. Ab 10.71 stehen die verständlichen Server-Zeitpläne und Aufgaben zuerst, dann die Datenaktualisierung je Applikationsbereich und der Betriebsstatus. Der Admin-RPC 1071 ergänzt sichere Zeitfenster-/Testgrenzen und Cron-Zeitzone; nächste Termine sind mögliche SQL-Takte, keine garantierten HTTP-Aufrufe. Die zentrale 15-Minuten-Preisaktualisierung ist clientabhängig, nicht ein Server-Cron. DB bedeutet gespeicherte Daten lesen oder pflegen, keine automatische Blockchain-Abfrage. Unbekannte Zeitbedingungen werden nicht geraten."
    ],
    "refs": [
      "supabase/functions/wallet-daily-refresh/index.ts",
      "supabase/functions/dao-reward-refresh/index.ts",
      "supabase/migrations/20261206203526_dao_daily_worker_1063.sql",
      "supabase/migrations/20261206215058_dao_daily_capacity_1069.sql",
      "supabase/migrations/20261206221126_admin_system_overview_1070.sql",
      "admin/system-overview.js",
      "INSTALL.md"
    ]
  },
  {
    "group": "Betrieb",
    "title": "Provider, Alchemy und Fehlerbehandlung",
    "paragraphs": [
      "10.76: Tagesjob Solana über zentral konfigurierten öffentlichen RPC, bei temporärem Fehler einmaliger Alchemy-Fallback mit bestehendem Guard. Beide Token-Programme und natives SOL aus finalized-Abfragen, exakte Integer-Summen vor Umrechnung ins bisherige Number-Portfolioformat; nur bekannte/sichere Token, unveränderte Metadatenprüfung. Keine Teilbestände bei Fehler. Diagnose 07.12.: positive und leere Wallet, 38’607 Token-Konten, 38’344 positive Mints ohne Abweichung, 4’147 Token-2022-Konten (4’021 positiv) separat, 3/3 simulierte Fallback-Fälle PASS. Öffentlicher RPC hat bei getTokenLargestAccounts HTTP 429 geliefert; diese Methode wird im Tageslauf nicht gebraucht. 10.76 am 08.12.2026 gemäss Nutzer abgenommen: 16/16 Wallets, 6/6 Benutzerabschlüsse, DAO 16/16. 10.77 nutzt auch manuell denselben Solana-Providerpfad, schützt alle normalen Bestände je Wallet/Chain und trennt aktuelle Bestände vom historischen Nachtabschluss. Live-Abnahme 10.77 offen. Keine Änderung historischer Bestände, Jobs oder Alchemy-Budgetregeln.",
      "Heartbeat: anonymer, tabellenfreier RPC wallettracking_heartbeat, SECURITY INVOKER, EXECUTE nur anon; GitHub Actions ab 10.77 täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer), manuell HTTP 200 bestätigt. Automatischer Lauf und Einfluss auf Supabase-Inaktivität noch offen.",
      "Historischer Stand: 10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert.",
      "Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.",
      "Provider-Schutz und Quota-Sperren nicht umgehen. Alchemy-Optimierung getrennt von DAO- und UI-Arbeiten prüfen. Fehlgeschlagene Abfragen nicht als leere Bestände interpretieren. Cache und Cursor nur bei belegtem Fortschritt aktualisieren.",
      "Ab 10.72: Verbrauchsabfrage getrennt von Blockchain-Guard-Fehlern protokolliert, Lease vor Providerzugriff, Fehlerwartezeit 30/60/120 Minuten (längeres Retry-After beachten). Cron 16 prüft unverändert alle 15 Minuten; manuelle Abfrage respektiert dieselbe Wartezeit. Erfolgreich validierter und gespeicherter Verbrauch setzt nur die Verbrauchsfehler zurück. Historisch sperrte der Guard bei veralteten Werten. Ab 10.75: fehlende oder veraltete Werte allein sperren nicht; manuelle Guthabenkontrolle. Andere Sperren bleiben wirksam. Wiederherstellung der Usage-API offen.",
      "Request-Audit im Systemtab misst Browser-Aufrufe; es ersetzt weder serverseitige Logs noch den Verbrauchszähler eines Providers. pg_net-Aufrufe und Antworten getrennt auswerten; SQL-Abfragen einzeln ausführen."
    ],
    "refs": [
      "supabase/functions/alchemy-usage-refresh/",
      "supabase/migrations/20261128111710_alchemy_guard_1028.sql",
      "js/app.js"
    ]
  },
  {
    "group": "Installation & Wartung",
    "title": "Release und Abnahme",
    "paragraphs": [
      "Immer auf dem zuletzt ausgelieferten Stand aufbauen. Delta-ZIP mit geänderten Dateien unter wallet-tracking/; Version, Build und Schweizer Zeit synchron halten. INSTALL.md ist die verbindliche installationsspezifische Reihenfolge. SQL-Migrationen und Edge-Dateien ausdrücklich nennen.",
      "Bei fachlichen Änderungen Datenversion, Re-Klassifikation, Nachscan oder Fullscan prüfen; keine ungeprüften Finanzwerte oder Cursor schreiben. Syntax, Regression, Live-Abnahme und bei Admin-Funktionen auch Berechtigungen prüfen.",
      "Benutzerhilfe für Bedienung, diese Dokumentation für fachlich-technische Regeln, Systemübersicht für Laufzeit und Offene Punkte für Restaufgaben. Markdown aus der Dokumentationsquelle erzeugen; Historie im Changelog. Verbindlich bei JEDEM Release: Hilfe (inkl. Kontext-Hilfe), technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Chat-Übergabe auf Aktualität prüfen und betroffene Inhalte synchron nachführen. Nicht betroffene Bereiche ausdrücklich als geprüft kennzeichnen. Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen."
    ],
    "refs": [
      "INSTALL.md",
      "docs/NEW_CHAT_HANDOVER.md",
      "docs/releases/CHANGELOG.md",
      "tools/sync-open-items.mjs",
      "tools/sync-admin-documentation.mjs"
    ]
  },
  {
    "group": "Installation & Wartung",
    "title": "Export, Backup und Wiederherstellung",
    "paragraphs": [
      "Admin-Stammdatenexport liest neun globale Tabellen je Klick in einem konsistenten Snapshot. JSON und SQL sind getrennte Abrufe; kein Export privater Wallets oder Auth-Daten. SQL ist ein Upsert, kein vollständiger Restore. Provider-URLs können Zugangsdaten enthalten.",
      "Der lokale Backup-Helper sichert Daten und Strukturreferenzen; Auth-Daten und verschlüsselte Werte nur privat ausserhalb der Website aufbewahren. Originalen WALLET_ENCRYPTION_MASTER_KEY_V1, Edge-Secrets, OAuth-/Redirect-Konfiguration und gegebenenfalls Storage-Dateien separat sicher aufbewahren. Keine Secrets in Git.",
      "Restore ausschliesslich zuerst in separater Testumgebung: kompatible Baseline und tatsächlich fehlende Migrationen prüfen, Stammdaten und private Sicherungen passend einspielen, Plattformkonfiguration und Rollen prüfen. Kein blindes Einspielen verwalteter Schemas. Erfolgreicher Restore-Test steht aus. Die Export- und Download-Werkzeuge befinden sich unten."
    ],
    "refs": [
      "admin/exports.js",
      "_wt-db-backup.command",
      "_wt-db-baseline.command",
      "_wt-db-seed-export.command",
      "sql/baseline/verified/"
    ]
  }
];
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const groups=[...new Set(articles.map(a=>a.group))];
function select(query='',group=''){
  const terms=query.toLocaleLowerCase('de-CH').trim().split(/\s+/).filter(Boolean);
  return articles.filter(a=>(!group||a.group===group)&&terms.every(term=>[a.group,a.title,...a.paragraphs,...a.refs].join(' ').toLocaleLowerCase('de-CH').includes(term)));
}
function mount(el,{versions={},renderExports=()=>''}={}){
  el.innerHTML=`<div class="wt-admin-doc"><p>Technische und fachliche Referenz. Bedienung: Hilfe · Betriebsstatus: Systemübersicht · Aufgaben: Offene Punkte.</p>
  <div class="custom-token-card"><label for="adminDocQuery">Dokumentation durchsuchen</label><input id="adminDocQuery" type="search" placeholder="z. B. Claims, Cache, Restore" style="width:100%;box-sizing:border-box"><label for="adminDocGroup">Themenbereich</label><select id="adminDocGroup" style="width:100%;box-sizing:border-box"><option value="">Alle Themen</option>${groups.map(g=>`<option value="${escape(g)}">${escape(g)}</option>`).join('')}</select><p id="adminDocCount" class="meta" aria-live="polite"></p></div>
  <p class="note">Aktuelle Datenversionen im Browser: ${Object.entries(versions).map(([k,v])=>`${escape(k)} v${escape(v)}`).join(' · ')||'Nicht verfügbar'}</p><div id="adminDocArticles"></div>
  <p><a href="./docs/ADMIN_DOCUMENTATION.md">Technisches Handbuch (Markdown)</a> · <a href="./INSTALL.md">Installation</a> · <a href="./docs/releases/CHANGELOG.md">Versionshistorie</a></p><div id="adminDocTools">${renderExports()}</div></div>`;
  const q=el.querySelector('#adminDocQuery'),g=el.querySelector('#adminDocGroup'),out=el.querySelector('#adminDocArticles'),count=el.querySelector('#adminDocCount');
  function update(){const rows=select(q.value,g.value);count.textContent=`${rows.length} von ${articles.length} Artikeln`;out.innerHTML=rows.length?groups.map(group=>{const entries=rows.filter(a=>a.group===group);return entries.length?`<h3>${escape(group)}</h3>${entries.map(a=>`<details class="custom-token-card" ${q.value.trim()?'open':''}><summary style="cursor:pointer;font-weight:600">${escape(a.title)}</summary>${a.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}<p class="note">Quellreferenzen: ${a.refs.map(escape).join(' · ')}</p></details>`).join('')}`:''}).join(''):'<p>Keine passenden Artikel gefunden.</p>';}
  q.addEventListener('input',update);g.addEventListener('change',update);update();
}
global.WTAdminDocumentation={articles,select,mount};
})(typeof window!=='undefined'?window:globalThis);
