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
