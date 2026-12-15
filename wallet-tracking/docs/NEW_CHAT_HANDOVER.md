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

# Aktueller Übergabestand – 10.77 · 08.12.2026

10.77 (Build 20261208-112803) ist am 08.12.2026 installiert und teilweise live abgenommen. SQL-Migration, Nachprüfung, beide Rollback-Tests, beide Edge-Deployments, GitHub und Heartbeat-Konfiguration bestätigt. 120 Chain-Bestände / 16 Wallets initialisiert; Historie, Cache und Abschluss-Fingerprints bei Migration und Solana-Einzeltest unverändert. Solana- und Apertum-Einzelrefresh erfolgreich; neue Solana-Testwallet mit automatischer SOL-Ermittlung und 6/6 Discovery-Treffern. Noch keine Gesamtabnahme: Dashboard-Refresh, WSOL-Zeitgleichheit, Token-Metadaten/Standard-Token, Providerfehler/Parallelität live, Nachtjob und Heartbeat 09.12. offen. Testwallet noch vorhanden; erwartete Anzahl neu prüfen.

Live nachgetragen: neun Solana-Standard-Token, Wormhole ETH chain solana → sol (Stammdaten und technische Metadaten), Job 15 aus, Job 19 täglicher Log-Cleanup aktiv (06:25 UTC, Erfolg 7 Tage/Fehler 30 Tage), 34’841 gesicherte Cron-Protokolle gelöscht. DB 469 MiB/Cron 131 MiB weiterhin belegt, APTM-Historie 210 MiB unverändert. Physische Reserve prüfen; kein VACUUM FULL oder Löschen von Kursdaten ohne gesonderte Prüfung. Alchemy Usage HTTP 429 offen. Details und Nachweise: `docs/audits/10.77-live-acceptance-20261208.md`.

10.78 noch nicht programmiert. Priorität: Apertum-RPC-Limit 2’048 statt 50’000, keine übersprungenen Bereiche, historische Kursprüfung und gezielte Preisanker statt Vollhistorie; danach Solana-Metadaten, Discovery, Chain-/Mint-Integrität, Cron-/Speicheroptimierung. Alle alten Pendenzen bleiben bestehen. Siehe `docs/PROJECT_STATUS_OPEN_ITEMS.md`.

Historischer Entwicklungs-/Installationsstand folgt; seine damaligen offenen SQL-Schritte sind nicht erneut auszuführen.

---

# Weiterentwicklung 10.77 · 20261208-112803

10.77 ist ein neu erstelltes Delta auf den am 08.12.2026 abgenommenen Produktivstand 10.76 (16/16 Wallets, 6/6 Benutzer-Snapshots, DAO 16/16, keine Fehler; Nutzerangabe). Das bisherige gesperrte 10.77-Paket darf nicht installiert werden.

Manuelle und nächtliche normale Bestandsabrufe verwenden denselben serverseitigen Worker. Pro Wallet und Chain werden ausschliesslich vollständige bestätigte Bestände atomar gespeichert; Fehler behalten Betrag und letzten erfolgreichen Zeitstempel bei, kennzeichnen aber den fehlgeschlagenen Versuch. Eine belegte Null ist gültig; fehlende Daten sind keine Null. Einzelaktualisierung über Datenstand pro Wallet bzw. Chain-Detail ohne globale Bestandsabfrage. Wallet-Lease (vier Minuten) mit Token-Fencing gegen verspätete Antworten; unterschiedliche Wallets unabhängig, Chains derselben Wallet konservativ serialisiert. Manuell 01:00–04:00 CH gesperrt. Historischer Tagescache, Historie und Abschlussnachweise bleiben getrennt; nur der Nachtjob finalisiert automatisch. Manuelle Bestandsaufnahme bleibt getrennt. Solana-Discovery erhält auch unbekannte Mints, ohne diese automatisch als sicher zu übernehmen. Heartbeat täglich 03:17 UTC (04:17 CH Winter/05:17 Sommer). Kein Wechsel der Alchemy-Guard-Regeln.

Lokale Abnahme: 36 bestehende und 23 neue gezielte Node-Tests/Testsuiten bestanden. SQL-Ausführung, echte Parallelität, vollständige Deno-Typprüfung und reale Provider-/Browser-Abnahme ausstehend. Kein Produktionszugriff, keine Produktionsänderung. Details siehe docs/audits/10.77-wallet-chain-current.md.

Nächster Schritt: INSTALL.md Schritt 1; danach Script für Script. Gesperrtes altes ZIP nicht verwenden. Keine Produktivänderung bis ausdrücklicher Installationsfreigabe. Offene Punkte: aktuelle Admin-Liste, insbesondere Live-Abnahme 10.77, Heartbeat 09.12. und Alchemy HTTP 429. Keine reine Datenreparatur; Ursachen und Regressionen immer mitführen.

Historischer Stand unten ist keine Arbeitsanweisung.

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

# Kurzübergabe 10.75 · 20261207-201952

10.75 sichert die am 07.12.2026 bereits live ausgeführte Guard-Korrektur als Migration und passt die Anzeigen an. Fehlende/veraltete CU-Daten allein sperren nicht; manuelle Kontrolle im Alchemy-Dashboard. Manuelle Sperre, bestehende Quota-Sperre und RPC-Cooldown bleiben wirksam. Job 16/Backoff unverändert. Kein neues CU-Reservierungsverfahren, keine Tagesbudgetbegrenzung in diesem Delta; diese bleiben offen (unter 80 % keine Tagesgrenze, ab 80 % Restbudget nach Resttagen, ab 95 % Sperre bei bestätigtem Stand; bei fehlender Telemetrie keine zusätzliche Budgetbegrenzung). API-Key-Verlagerung, Solana-Fallback, Nachholung und Tagesjob-Optimierung bleiben offen. Keine Edge-Datei geändert.

Live 07.12.2026: 10.74 Migration und SQL-Abnahme PASS (16 Wallets, 130 Ownerships, 3134 Claims, 25 Wallet-FKs, 1 Snapshot-FK, 0 Duplikate/Testconstraints, 3 Originale, 6 Reto-Ownerships/21 Claims, 0 DAO-Leases). RLS, FK-Negativtests, atomarer RPC-Rollback, CAS, Claim-Idempotenz und Wallet-Löschung/Rollback über 32 Tabellen bestanden. Browser, echte Parallelität, Erstimport, Account-Löschung und Nachtlauf nicht abschliessend getestet. GitHub 10.74 gemäss Nutzer aktualisiert. Jobs 6/15/16/17 aktiv, andere Jobs aus. Alchemy-Guard allowed=true/manualMonitoring=true, 11 Usage-Fehler HTTP 429, letzter gespeicherter Verbrauch 64604 CU, Dashboard 68626 CU (+4022). Nicht sämtliche Wallet-Aktualisierungen nachgewiesen; nächste Kontrolle nach 08.12. 04:00 CH.

Installation: Backup; einmal `supabase/migrations/20261207201952_alchemy_manual_monitoring_1075.sql` ausführen (identische Guard-Logik bereits live, keine Daten-/Cronänderung), danach GitHub-Delta übernehmen, Browser neu laden. Guard-Status und beide Admin-Anzeigen prüfen. Kein Edge-Deploy. Jobs unverändert. Ein SQL pro Schritt.

Historische Einträge unten sind keine aktuellen Arbeitsanweisungen.

---

# Kurzübergabe 10.74 · 20261207-104718

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Live 07.12.2026 vor 10.74: 16/16 DAO-Wallets completed, 54 Schritte, 0 Fehler/offene Claims/Leases, sechs fehlende Besitzzeiträume automatisch erstellt; 21 Reto-Claims (282.469233377468253078 APTM) über Kandidaten, Claims, Flows, Transaktionen und Preisanker vollständig abgeglichen. Keine erneute On-Chain-Poolprüfung. Jobs 13/17/18 inaktiv, 0 Leases/HTTP-Queue. Alle 25 geprüften Tabellen ohne fremde/fehlende Wallet; 180/180 Snapshot-Zuordnungen korrekt. Drei doppelte historische Ownership-Paare, 117 kanonische Claims, 0 doppelte und 0 ausserhalb des Besitzzeitraums. Ursprüngliche Ursache der Duplikate nicht abschliessend belegt; aktuelle fehlende Validierung nachgewiesen.

10.74: Atomare, streng geprüfte Bereinigung der drei am 01.11.2026 entstandenen identischen Legacy-NFT-Perioden (IDs 1837, 1839, 1842; zuerst gespeicherte IDs bleiben). 25 geprüfte UUID-Wallet-Tabellen und snapshot_items → snapshots erhalten zusammengesetzte Fremdschlüssel; bisherige CASCADE-Pfade bleiben, andere direkte Wallet-Löschungen werden bei Referenzen blockiert, vollständige Lösch-RPC bleibt unverändert. NFT-Constraints verhindern gleiche und überlappende belegte Perioden sowie mehrere aktuelle Perioden; benachbarte Blockgrenzen, unbekannter Erwerb und getrennte gleichblockige Eintritts-TXs bleiben möglich. Browser dedupliziert nur identische nicht gleichblockige Rekonstruktionen, weist Konflikte vor RPC ab; RPC validiert vor atomarem Ersatz. Worker 10.73 schreibt über dieselben DB-Constraints; kein Edge-Deploy. Bestehende Claims, Rewards und Kurse werden nicht verändert. Keine Cron-/Secret-/Provider-Änderung. Vorbereitet, nicht installiert. Abnahme offen: PostgreSQL 15+ und btree_gist in Supabase; SQL-Migration, echte RLS-/FK-Negativtests, Rollback/CAS, wiederholte Verarbeitung, parallele Schreibzugriffe, Wallet-/Account-Löschung und neue Wallet/Claim im Browser/Worker. Unbekannte Blockgrenzen werden nicht als sicher überlappende Intervalle interpretiert. Gleiche Blockgrenzen sind zulässig; Claim-Block-Mehrdeutigkeit bleibt in der Finalisierung gesondert geprüft. Fremdschlüssel garantieren Zuordnung, nicht die Wahrheit vom Benutzer gespeicherter Finanzdaten. Historische Löschsemantik der vorgesehenen RPC bleibt erhalten; direkte Stammdatenlöschung mit abhängigen Zeilen kann jetzt abgelehnt werden. Keine Produktionsfreigabe bis Live-Abnahme.

10.75 geplant: Tagesjob 07.12. 14/16 Wallets, 4/6 Benutzerbestände; beide Solana-Wallets dreimal durch Alchemy Guard blockiert, alle 14 erfolgreichen Cache-Einträge erhalten. Sechs betroffene Tage mit 12 fehlenden Benutzerbeständen; 02./03.12. keine nächtlichen Job-6-Protokolle, Deaktivierung nicht bewiesen. Retention 7 Tage täglich, bis 365 wöchentlich, danach monatlich bestätigt. Solana-Fallback, Sperr-/Retry-Logik, Nachholung ohne verfälschte Stichtage, Überwachung und Vollständigkeitsanzeige offen. Alchemy 10.72: sechs Fehler, Provider 429, 120 Min. Backoff, Guard usage-stale; 60 Min., Retry-After, Erholung und UI offen. Job 16 unverändert.

Nächster Schritt: Migration installieren und getrennte SQL-Abnahme. Partnerkäufe weiterhin serverseitig offen; Wallet-Lösch-RPC leert zwei benutzerweite Partner-Bot-Caches, Zusammenhang mit Kaufanzeige offen. Keine neue Version vor Abnahme; ein SQL pro Schritt. Hilfe, Kontext-Hilfe, Doku, Systemübersicht, Pendenzen, INSTALL, README, Changelog und Übergabe synchron halten.

Lokale Abnahme: 109 Tests bestanden (105 gezielte Release-/Regressionstests, vier weitere historische Ownership-/View-/Evidence-Tests). Drei historische 8.81-Assertions sind bereits im unveränderten 10.73-Basisstand rot: einmalige Admin-/Edge-Sonderrouten und Versionsassertion, seit 8.85 stillgelegt; identische Fehler im direkten Basisvergleich nachgewiesen. Keine lokale PostgreSQL-Laufzeit, daher SQL-Tests vorbereitet, nicht ausgeführt. Keine Edge-Datei geändert.


---

# Kurzübergabe 10.73 · 20261207-080932

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Stand 06.12.2026 22:48 CH: 15/16 Wallets abgeschlossen, 0 registrierte Ausführungsfehler, keine Leases; Reto 21 offen (6 Bots, kein Besitzzeitraum trotz übereinstimmendem letztem Transfer-Empfänger). Systemweite Abfrage 07.12. ergab nur dieses Wallet für das konkrete Fehlerbild. Job 17 bleibt aus, Job 18 zeitlich abgelaufen, active-Flag vor Migration prüfen. Alchemy 10.72 installiert, Request 20489: Provider 429, Fehler 1, 30 Min. Backoff und erneute Abfrage verhindert; Job 16 wieder aktiv. Weitere Backoff-Stufen, Retry-After, Wiederherstellung, Admin-Anzeige, Guard-Callsite-Audit und nächtlicher Tagesjob offen. 10.73 vorbereitet, noch nicht installiert. 10.73 ergänzt den DAO-Worker um einen abgesicherten Besitznachweis für native zugeordnete Mining-Bot-Claims: vollständige Explorer-Instanzhistorie ab Mint, eindeutige Logpositionen, konsistente Transferkette, kein Transfer im Claim-Block, Absender und Reward-Events stimmen. Fehlende Zeiträume werden serverseitig im Benutzer-/Wallet-Scope ergänzt; bestehende Besitzperioden, Rewards und Preise nicht überschrieben. Unvollständige/konfliktbehaftete Nachweise bleiben offen. Browser-Neuaufbau atomar mit Snapshot-Vergleich; bei Konflikt erneut laden. Kandidatenauswahl berücksichtigt bisher blockierte Claims mit fehlendem historischem Nachweis; erfolglose Versuche unterliegen danach der bestehenden 24h-Neuprüfung. Die unveränderte Finalisierung prüft sämtliche Nachweise und bewertet/verbucht den Claim. Grenzen: maximal 20 Historienseiten/1’000 Transfers, 30 Sekunden Startbudget je Historienabruf; kein Beweis vollständiger Explorer-Indexierung allein. Keine Änderung an Cron, Secrets oder Alchemy. Lokale Abnahme: 80 gezielte Node-Tests bestanden (44 DAO-/Worker-Tests inkl. 12 neue Tests für Historienlogik und statische SQL/Worker/Browser-Verträge, 10 Hilfe-/Dokumentationstests und 26 Systemübersichtstests); JS- und TS-Syntaxprüfung. Keine lokale PostgreSQL-Ausführung und keine vollständige Deno-Typprüfung. SQL, Rollen, Browser-CAS/Rollback und echte Explorer-Antworten müssen vor produktiver Freigabe in Supabase bzw. Browser geprüft werden. Ein SQL-Skript pro Schritt. Verbindliche Fehlerbehebungsregel: Jede Datenkorrektur erfordert Ursachenanalyse und Prüfung der verantwortlichen Programmlogik (SQL/RPC, Worker, Cron, Frontend). Programmfehler nachhaltig korrigieren, systemweite Bestandsdaten prüfen und über geprüfte Logik reparieren, Wiederholung/Regression und Live-Abnahme dokumentieren. Ist keine Programmänderung erforderlich, dies ausdrücklich begründen. Keine reine Datenkorrektur als abgeschlossene Fehlerbehebung. Bei jedem Release Hilfe inkl. Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Übergabe prüfen und betroffene Inhalte synchron nachführen.

---

# Kurzübergabe 10.72 · 20261206-224134

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. 10.71 SQL/GitHub gemäss Nutzer installiert, Systemübersicht zeigt veralteten Alchemy-Stand. Job 16 läuft alle 15 Min., 12 HTTP 429/503 belegt; letzter erfolgreicher Verbrauch 06.12. 05:45 CH, 64’604 CU, Guard usage-stale/allowed=false live bestätigt. 10.72 Migration/Edge/Browser/Backoff-Live-Abnahme offen. DAO 10.69 zuletzt 22:08 CH 14/16 abgeschlossen, 226 offen, Job 18 zuletzt aktiv, Job 17 aus; aktuellen Stand separat prüfen. Verbindliche Release-Regel: Bei jedem Release Hilfe inklusive Kontext-Hilfe, technische Dokumentation, Systemübersicht, offene Punkte, INSTALL, README, Changelog und Chat-Übergabe prüfen und betroffene Inhalte synchron aktualisieren.

---

# Kurzübergabe 10.71 · 20261206-222526

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. 10.71 Systemübersicht verständlich nach Jobs, Aktualisierungswegen und Betriebsstatus getrennt; SQL/Browser/Admin-Negativtest offen. 10.69 Stapelverarbeitung live bestätigt, letzter belegter Stand 22:08 CH: 14/16 completed, Reto 77 und ecbc2543… 149 offene Kandidaten, keine Fehler. Job 18 aktiv, Job 17 aus. Neuere SQL-Auswertung angekündigt, nicht im Chat enthalten. Abschlussaudit und Tageswechsel offen; Alchemy separat.

---

# Kurzübergabe 10.70 · 20261206-221126

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. 10.69 installiert, Batch 20443 neun Claims in 40,94 s; Job 18 aktiv, Job 17 aus. Stand 22:08 CH: 14/16 completed, Reto 77 und ecbc2543… 149 offene Kandidaten, 0 Fehler, 1 Lease. Abschlussaudit, Tageswechsel und Referral/WUSDT offen. 10.70 Systemübersicht lesend; Migration/Browser/Admin-Negativtest offen. Ein SQL-Skript pro Schritt. Alchemy separat.

---

# Kurzübergabe 10.69 · 20261206-215058

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. 10.63 live: 14/16 completed, Reto 89 und ecbc2543… 161 offene Kandidaten um 21:48 CH. Job 18 vor Migration deaktivieren und Leases/HTTP prüfen; Job 17 bleibt aus. 10.69 bündelt Reward-Schritte und erhöht Tageslimit. Installation, kontrollierter Wiederanlauf, Abschlussaudit, Tageswechsel, Referral/WUSDT offen; Alchemy separat. Systemübersicht offen. Ein SQL-Skript pro Schritt.

---

# Kurzübergabe 10.68 · 20261206-213941

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Stichtagsansicht nutzt globalen Wallet-Filter durchgängig; acht lokale Scope-Tests bestanden, Live-Abnahme offen. Systemübersicht weiterhin offen. DAO-Testjob 18 zuletzt 21:09 CH: 14 staged, 3 partial inkl. Reto, 22 Schritte, 0 Fehler/Leases; aktuellen Stand separat prüfen, Job 17 aus.

---

# Kurzübergabe 10.67 · 20261206-212640

Zuerst INSTALL.md, PROJECT_STATUS_OPEN_ITEMS.md und ADMIN_DOCUMENTATION.md lesen. Benutzerhilfe ergänzt: Support & Hilfe, Nutzen-Erklärungen und kontextbezogene Hilfe. Browser-Abnahme der vollständigen App und Systemübersicht offen. DAO-Testjob 18 zuletzt 21:09 CH: 14 staged, 3 partial inkl. Reto, 22 Schritte, 0 Fehler/Leases; aktuellen Stand separat prüfen. Job 17 bleibt aus.

---

# Kurzübergabe 10.66 · 20261206-211752

Zuerst INSTALL.md, PROJECT_STATUS_OPEN_ITEMS.md und ADMIN_DOCUMENTATION.md lesen. Technische Dokumentation neu; Browser-Abnahme und Detailprüfung offen. Nächster UI-Schritt Systemübersicht. DAO-Testjob 18 zuletzt 21:09 CH: 14 staged, 3 partial, 22 Schritte, keine Fehler oder Leases; aktuellen Stand separat prüfen. Job 17 aus, keine parallelen manuellen Worker-Aufrufe.

---

# Kurzübergabe 10.65 · 20261206-211333

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Benutzerhilfe neu aufgebaut; Browser-Abnahme offen. Technische Dokumentation und Systemübersicht als nächster UI-Umbau; Archiv unter docs/releases/help-10.64-archive. DAO-Testjob 18: Stand 21:09 CH 14 staged, 3 partial inkl. Reto, 22 Schritte, 0 Fehler, keine aktiven Leases. Reward-Abnahme, Reto, Finanz-/Duplikataudit offen. Job 17 aus, keine parallelen manuellen Aufrufe.

---

# WalletTracking – Kurzübergabe 10.64

**Build 20261206-205943 · 06.12.2026 20:59:43 CET**

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Nächster SQL-Schritt: Fortschritt von Job 18 / Tagesqueue 06.12.2026 (letzter Stand 3 staged, 1 partial, 13 pending); Reward-Phase, Reto, Abschlussaudit und Duplikate abnehmen. Job 17 aus. Keine manuellen Worker parallel. Offene Punkte ausschliesslich in admin/ideas.js pflegen und Markdown generieren; historische Statusblöcke unten sind keine aktuelle Anweisung.

---

# WalletTracking – Kurzübergabe 06.12.2026 · 10.63

**10.63 · Build 20261206-203526 (06.12.2026 20:35:26 CET)** — Delta auf dem laut Benutzer installierten 10.62. Installation/Live-Abnahme 10.63 offen.

Zuerst INSTALL.md und PROJECT_STATUS_OPEN_ITEMS.md lesen. Nächster Schritt: nur `supabase/migrations/20261206203526_dao_daily_worker_1063.sql`, dann separater Preview. Neuer Job bleibt aus bis Live-Abnahme. 10.62: 37 Kandidaten automatisch synchronisiert; Zielwallet 425 markiert, 0 offen, 446 eindeutige Claims stabil; systemweit 0 tatsächlich offene Kandidaten. Reto: 581 Kandidaten, Readiness 0/0, historische Blockierung bleibt. Job 6: heute 16/16 abgeschlossen, frühere Solana-Guard-Fehler separat. Neue Claims/Erstimport, Referral-Abdeckung und Tagesqueue live abnehmen. Partnerkaufprüfung serverseitig weiterhin offen, Alchemy separat. Ein SQL-Skript je Schritt.

**Lokale Abnahme:** 28 gezielte Node-Tests (8 neue, 20 bestehende), TypeScript-Strip-/Syntaxprüfung bestanden. SQL-Checks statisch, keine PostgreSQL-Live-Ausführung, keine vollständige Deno-Typprüfung.

---

# WalletTracking – Kurzübergabe 06.12.2026 · 10.62

**Paket:** `wt-update-10.62-20261206-195917.zip`, Build `20261206-195917`, Basis 10.61 `20261206-185948`. 10.62 noch nicht installiert. Zuerst [INSTALL.md](../INSTALL.md) und [PROJECT_STATUS_OPEN_ITEMS.md](PROJECT_STATUS_OPEN_ITEMS.md) lesen; aktuelle Abschnitte haben Vorrang.

- **Nächster Schritt:** zuerst nur SQL-Migration `supabase/migrations/20261206195917_dao_existing_claim_sync_1062.sql`, danach separat `sql/maintenance/dao-existing-claim-sync-preview-1062.sql`. 37 erwartete passende Kandidaten bei unverändertem Bestand; weitere Identitäts-/Preismetadatenprüfung live erforderlich. Bei Abweichung nicht blind markieren. Danach Edge `dao-reward-refresh/index.ts` und Browser `index.html`, `projects/dao1/dao1.js` deployen. Live-Installation und Wiederholung testen.
- **10.62:** 37 bereits vorhandene Claims mit 37 nativen Eingängen, exakt 139.481360663201621661 APTM; alter Vergleich 1/37, neuer 37/37. Gemeinsame serverseitige Prüf-/Markierungslogik in normalem Browser-/Edge-Pfad eingebunden; keine Datenbankzeilen verändert, keine Finanzwerte geändert, kein Cron/Alchemy-Eingriff. Keine neue unabhängige Besitzprüfung. 19 `no_payout_evidence` separat. «zuza dao» Walletname nicht bestätigt.
- **Abgenommen im bisherigen Testumfang:** systemweite Apertum-Kurskorrektur (0 fehlende Werte), normaler Transfer, neuer Miner-Claim mit Bot-ID und Duplikatschutz, manuelle Partnerkäufe/Partnernamen, Pre-Launch Excel/PDF (5+1), 16 fehlgeschlagene Transaktionen als zulässige Ausnahme mit `pending` belassen.
- **Offen:** 37 Kandidaten live synchronisieren und systemweit auditieren, neuen Claim/Erstimport und Mehrwallet-Tagesqueue abnehmen, leeren Partnerkauf-Cache bei Reload prüfen, serverseitige DAO1/APTMDAO-Partnerkäufe bei geschlossenem Browser implementieren. Alchemy separat; aktuellen Schutz-/Jobstatus prüfen. 10.61 Installationsbestätigung nicht unabhängig vorhanden.
- **Regeln:** ein SQL-Skript pro Schritt; kein Alchemy-Verbrauch für die Synchronisierung; ZIP/Version/Build mit Schweizer Zeit, Delta unter `wallet-tracking/`; bei Edge-Deploy alle ersetzten Dateien nennen. Keine neue Release-Änderung vor kontrollierter Live-Abnahme.

---

## Historische Übergabe (03.12.2026 und früher – obiger Abschnitt hat Vorrang)

# WalletTracking – Kurzübergabe vom 03.12.2026

**Live-Stand:** Version 10.49, Build 20261203-082717, Installation bestätigt. Zuerst [Pendenzen](PROJECT_STATUS_OPEN_ITEMS.md) und [Installation](../INSTALL.md) lesen.

- **Offen seit 10.61:** Tägliche Partnerkaufprüfung für DAO1/APTMDAO serverseitig in Supabase einbauen und bei geschlossenem Browser abnehmen. Der Browser-Lauf ist in 10.61 enthalten.
- **DAO1/APTMDAO:** 196 Bot-IDs nachgetragen und fünf Claims für Bot 21 gebucht. Die Datenbankprüfungen sind bestanden. 10.51 enthält die Import- und Besitzkorrektur aus 10.50 sowie die Prelaunch-Kennzeichnung in Historie und Exporten. Installation und Live-Abnahme für neue Wallets und neue Claims stehen aus. 16 fehlgeschlagene Transaktionen ohne Auszahlung sind weiter als `pending` erfasst.
- **Apertum-Kurse:** 2’946 historische Transaktionskurse nachgetragen. Abschlussabfrage für erfolgreiche Miner-Transaktionen nach Marktstart meldet keine fehlenden Kurse oder Gas-USD-Werte. Update 10.52 für die automatische Ergänzung im Erstimport, normalen Refresh und serverseitigen Claim-Abschluss vorbereitet. Installation und Live-Abnahme offen.
- **Alchemy:** Lauf 19919 über 100’000 BSC-Blöcke hatte sieben negative Cache-Treffer und null Wallet-Relevanzprüfungen per RPC. Das Messfenster verzeichnete +250 CU. Nächster Vergleich nach Ablauf der sieben negativen Einträge am 03.12. um 22:08 Uhr CH. Zuerst Cache und CU-Ausgangswert lesend abfragen, dann separat den Dry-Run starten.
- **Cron:** Job 4 (Handel) aus, Job 6 (Wallet-Tagesrefresh) an. Jobs 7/8/13/14 zuletzt aus. `manual_hold=true`. Handelsschalter ab 10.49 nur für Admins, Tab für andere nur bei aktivem Job 4.
- **Arbeitsweise:** Ein SQL-Skript pro Schritt. pg_net-Aufrufe und Antworten sind asynchron. DAO-Claims nur mit belegter Bot-Zuordnung korrigieren.

---

## Historische Übergabe vom 30.11.2026


Dokumentationsbuild: 20261130-203935 (30.11.2026 20:39:35 CET), Release 10.40. GitHub-Installation dieses Pakets noch offen. Letzter bestätigter Funktionsbuild: 20261130-172502. Keine funktionale Änderung; index.html nur Build-/Versionsanzeige und Cache-Parameter. Kein SQL, kein Edge-Deployment.


Release 10.40, App-Build 20261130-172502. GitHub und Edge Function installiert (Benutzerbestätigung). Entwicklungsstopp bis zu kontrollierten Live-Tests.

**Zuerst lesen:** `docs/PROJECT_STATUS_OPEN_ITEMS.md` (aktueller Abschnitt mit Pendenzen, Testreihenfolge, SQL und Testbereichen), `INSTALL.md` (Installationsstand) und bei Bedarf `docs/releases/CHANGELOG.md`. Die älteren Einträge sind historische Referenz, keine aktuelle Arbeitsanweisung.

Alchemy: letzte bestätigte Messung 30.11.2026 17:00 CH, 30’019’674/30’000’000 CU, beide Sperren aktiv. Periodenwechsel erwartet 01.12.2026 01:00 CH. Zuerst neues Guthaben und quota_hold=false bestätigen; manual_hold erst nach ausdrücklicher Freigabe aufheben. Jobs 4/6 vor isolierten Tests kontrollieren; 7/8/14 pausiert lassen. Jobs einzeln reaktivieren.

Nächster Schritt: rein lesendes Schutzstatus-SQL aus der Pendenzenliste. Danach kontrollierte Live-Parität 10.37 (8 Bereiche, 25 erwartete Events), Relevanz-/Receipt-Cache sowie Handelsjob abnehmen. Rohdaten-/Chainfacts-Wiederverwendung und reduzierte Scan-Frequenz sind noch nicht produktiv freigegeben. CU-Einsparungen noch nicht gemessen.

Vorgaben: bestehende Anbieter und Architektur beibehalten, zuerst Abfragen optimieren; keine ungeprüften Reward-Buchungen oder Cursor-Fortschreibung. Tatsächlichen Quellcode vor Änderungen prüfen, vollständige SQL-Scripts, möglichst eine Ausführung je Test (pg_net asynchron), Secrets nie ausgeben. Bei Releases sichtbare Version/Build und ZIP-Namen synchron halten, nur geänderte Dateien unter `wallet-tracking/`, sämtliche ersetzten Edge-Dateien nennen. DAO1/APTMDAO, Bitget und VOW.ID-Pendenzen stehen in der Dokumentation.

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

> **10.21 vorbereitet · Build 20261127-164256.** Der Abschlussaudit 10.20 war PASS. 30 von 30 Pilot-Scans wurden gespeichert. 1’290’133 Bruttoblöcke, zwei Transferseiten pro Scan, null Rohdatenzeilen. Der Rückfall auf 25’000 wurde live bestätigt. Der lesende 100’000er-Test 16583 war vollständig. Die ersten beiden Versuche lieferten HTTP 503 in der Vorprüfung. Der 30-Minuten-Pilot startet erst nach Ausführung der Migration `20261127164256_tln_vow_100000_pilot_1021.sql`. Automatischer Rückfall auf 25’000. Live-Abnahme, Null-Rohdaten und historische Vollständigkeit offen. Siehe [Release 10.21](releases/10.21-tln-100000-pilot.md).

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

> **8.82 · Aktuell (16.11.2026, vorbereitet):** 8.81 live 5/5 übernommen und per SQL unabhängig abgenommen; 16/76 Legacy-Claims kanonisch, 56 priced + 4 pre-price offen. Nächster 5er-Satz (Blöcke 2803240/2820723/2919749/2919770/3094901) live 5/5 read-only verified, 0 Writes. **8.82** stellt auf wiederverwendbare, strikt manuelle nächste 1–5 preisfähige Claims um: Edge frischt sämtliche externen Nachweise auf; service-only SQL prüft die aktuelle älteste Kandidatenreihenfolge selbst unter Wallet-Advisory-Locks, nutzt bestehenden Finalizer und rollt bei jedem Fehler vollständig zurück. Danach keine neuen ZIPs pro Stapel nötig. ZIP/SQL/Deploy/Live-Abnahme offen. Vier frühe Claims und DAO-Cron/Live-Worker bleiben ausgenommen. `docs/releases/8.82-dao-legacy-reusable-bounded-commit.md`.

> **8.81 · Aktuell (16.11.2026, vorbereitet):** 8.80 live 5/5 atomar übernommen und unabhängig per DB kontrolliert (exakte APTM, positive USD, je ein Claim/Flow, Pipeline abgeschlossen); insgesamt 11/76 kanonisch. 61 priced und 4 pre-price Legacy-Claims offen. 8.78 nächster 5er-Preview Blöcke 2337881/2396232/2743281/2743285/2803236 live 5/5 exact-v13, Native-Mint und Ownership verifiziert, **0 Writes**. 8.81 eigener fester atomarer Commit mit erneuter Live-Prüfung und zweifacher Admin-Freigabe vorbereitet. ZIP/SQL/Deploy/Commit offen. DAO-Cron/Live-Worker AUS. `docs/releases/8.81-dao-legacy-third-five-atomic-commit.md`.

> **8.80 · Aktuell (16.11.2026, vorbereitet):** 8.79 erster 5er-Commit live erfolgreich und unabhängig per DB bestätigt (5 kanonische Claims, 5 Flows, APTM/USD korrekt). Noch 70 Legacy offen: 66 preisfähig, 4 vor historischem Preisbeginn. Die nächsten fünf Blöcke 1839700/1858236/2185604/2185862/2337875 wurden unter 8.78 live 5/5 ohne Writes verifiziert. 8.80 fester zweiter 5er-Commit mit frischen Belegen, zweifacher Freigabe und atomarem Rollback vorbereitet; ZIP/SQL/Deploy/Test offen. DAO-Cron/Live-Worker AUS. `docs/releases/8.80-dao-legacy-second-five-atomic-commit.md`.

> **8.79 · Aktuell (16.11.2026):** 8.78 live 5/5 preisfähige historische Claims verifiziert, 0 Writes. 8.79 vorbereitet: genau diese fünf nach erneuter vollständiger Prüfung und doppelter Admin-Bestätigung atomar übernehmen; vier frühe unbewertete Claims bleiben unberührt. ZIP, SQL und Edge-Deploy noch offen; DAO-Cron/Live-Worker AUS. Details: `docs/releases/8.79-dao-legacy-priced-five-atomic-commit.md`.

> **Aktuell 8.78 (16.11.2026):** 8.77 installiert/deployed und Live-5er-Preview erfolgreich: 5/5 verifiziert, 0 Writes; 4 Claims Blöcke 40707/40709/62642/62644 vor Marktstart 88356 ausdrücklich `unpriced_before_exact_anchor`, fünfter Block 165133 NFT818 2.897336081630970904 APTM mit exact-v13 Pool-State-Kurs 1.5082171161676934 USD/APTM. Insgesamt 75 Legacy offen, 1 Claim Block 957942 früher erfolgreich kanonisch übernommen. **8.78 bereit:** separate reine Lese-Route/Admin-Button für die fünf ältesten offenen Claims **ab Block 88356**, exact-v13 zwingend; erste vier ausgeschlossen; bei Abweichung Stop. Keine SQL/Claims/Cron. Nächster Schritt ZIP installieren, Edge deployen, neuen 8.78-Button prüfen und JSON senden. Stapelcommit nicht aktiviert.

> **Aktuell 8.77 (16.11.2026):** 8.76 installiert, erster historischer MineBot-Claim #818 (TX `0xc27e0aa5…`, Block 957942) **kanonisch erfolgreich übernommen und durch SQL abgenommen**: `ownership_verified`, `payout_status=verified`, Pipeline `completed`, genau 1 Claim/1 Flow, 15.167495057030400213 APTM und exakt 19.85128241097073681207126347197496 USD. 75 Kandidaten `unassigned_legacy` verblieben; DAO-Cron/Live-Worker AUS. **8.77 bereit:** feste Test-Wallet, nur die fünf ältesten offenen Legacy-Kandidaten, dieselbe Live-Mint-/NFT-/Preisprüfung, sofortiger Stopp bei Abweichung, keine Writes. Nächster Schritt: ZIP installieren, Edge Function deployen, Admin → Audit → «Nächste 5 Claims lesend prüfen»; JSON senden. Batch-Commit noch nicht freigeschaltet.

> **Aktuell 8.76 (16.11.2026):** 8.75 installiert; zweiter bewusster Einzel-Commit #818/Block 957942 scheiterte bei SQL-Postcondition, vollständiger Rollback (erneut 0 Claims/Flows/Anker, Candidate unverändert). Lesende DB-Tests zeigten belegte Ursache: `wallettracking_dao_raw_decimal('15167495057030400213',18)=15.167495057030400213`, normale PostgreSQL-`numeric`-Division ergibt nur `15.1674950570304002`; bisherige Postcondition verglich sie direkt, also FALSE. **8.76 Korrektur:** im service-only Single-Commit sowohl Native-Flow-`amount` als auch exakte Nachprüfung denselben zentralen `wallettracking_dao_raw_decimal` verwenden. Keine Änderung am zentralen Parser/Finalizer. **Nächster Schritt:** 8.76 ZIP installieren, SQL-Migration ausführen, erneut read-only prüfen und danach nur bewusst einzeln freigeben. DAO-Cron/Live-Worker AUS.

> **Aktuell 8.75 (16.11.2026):** 8.74 install/deploy, Native Mint/Ownership/Pool-State-Preis live verified für #818 Block 957942 (`15.167495057030400213 APTM`, Kurs `1.3088042775902748`). Expliziter erster Commit **scheiterte vollständig** an NOT-NULL-Constraint `project_transaction_asset_flows.log_index`, denn 8.74 setzte NULL; DB-Abnahme: Kandidat `unassigned_legacy`, payout/pipeline `pending`, 0 kanonische Claims, 0 Flows, 0 Anker. 8.75 bereit: service-only SQL-Funktion verwendet wie bestehender Native-Staging-Worker `log_index=-1`; UI zeigt Edge-Fehlertext direkt. **Nächster Schritt:** 8.75 ZIP installieren, SQL-Migration, danach nur kontrolliert neu prüfen und übernehmen. DAO-Cron/Live-Worker AUS.

> **Aktuell 8.74 (16.11.2026):** 8.73 live erfolgreich: Einzel-Claim Block 957942, MineBot #818, 15.167495057030400213 APTM; `exact_v13_verified` historischer Pool-State 1.3088042775902748 USD/APTM, nur indikative 19.8512824109707 USD. Zielkandidat weiterhin `unassigned_legacy/pending`, keine Flows/Claims. **8.74 bereit:** SQL installiert ausschliesslich service-only Funktion; Edge/GUI erlauben nur nach neuem Blockchain- und Preisbeleg sowie zweifacher Bestätigung eine atomare Übernahme genau dieser TX über den bestehenden kanonischen Finalizer. Kein automatischer Write, kein Massenlauf; DAO-Cron/Worker AUS. **Nächster Schritt:** 8.74 ZIP installieren, danach SQL-Migration und Edge-Deploy, dann ausdrücklich bestätigter Einzeltest und DB-Abnahme.

> **Aktuell 8.73 (16.11.2026):** 8.72 im Browser an zwei Claims erfolgreich live getestet: Block 40707/NFT 819/2.432568024883926698 APTM als unpriced_before_exact_anchor; Block 957942/NFT 818/15.167495057030400213 APTM als exact_v13_proof_required; beide verified_preview, 0 Writes. **8.73:** ergänzt live read-only exact-v13-Pool-State- bzw. verifizierten Vorgänger-Sync-Preisbeleg (bestehender Preisalgorithmus); zeigt Preisblock, Quelle, APTM/USD und nur indikativen USD-Reward. Bei RPC-Fehler bleibt Preis offen. Keine SQL, keine Writes; DAO-Cron/Worker AUS. **Nächster Schritt:** 8.73 ZIP installieren, Edge mit index.ts und price-target-worker.ts deployen, späteren Claim 0xc27e0aa5… prüfen und JSON senden.

> **Aktuell 8.72 (16.11.2026):** 8.71-SQL erfolgreich ausgeführt und NFT #818/#819 in DB geprüft (historische Intervalle, `is_current=false`, `acquisition_verified=true`, Wallet-Adresse NULL). Die 76 Legacy-Kandidaten sind 42/34, eindeutig, `pending`, ohne kanonische Claims, Asset-Flows, Reward-Beträge oder USD-Preis. Native Mint 76/76 = 224.410053146163331226 APTM extern verifiziert; 4 TX vor MARKET_START 88356, 72 spätere. **8.72 bereit:** Admin-only Einzel-Claim-Preview für festen Wallet-/NFT-Scope, erneute Trace+Event-Verifikation, historischer Besitz, Duplikatschutz, exakter Betrag, Preisfähigkeit ohne erfundenen USD-Preis; alle DB-Operationen nur lesend. **Nächster Schritt:** ZIP installieren, Edge Function `dao-reward-refresh` deployen und unter Admin → Audit den vorausgefüllten Einzeltest ausführen; Ergebnis senden. DAO-Cron/Live-Worker AUS.

> **Aktuell 8.71 (16.11.2026):** 8.70-SQL scheiterte mit PostgreSQL `42702` (Variable `wallet_address` kollidiert mit Spalte); Lesekontrollen zeigten keine NFT-/Ownership-Zeilen für #818/#819. Neue Migration `20261116143716_dao_legacy_minebot_ownership_guard_fix_871.sql` korrigiert den Variablennamen auf `expected_wallet_address` bei unveränderten Guards. **Nächster Schritt:** 8.71 installieren, neue SQL ausführen und Ergebnis melden. Keine Claims/Rewards/Preise/Jobs verändert; DAO-Cron/Worker AUS.

> **Aktuell 8.70 (16.11.2026):** 8.69-UI-Live-Test 76/76 `unassigned_legacy` Auszahlungen vollständig read-only verifiziert, 224.410053146163331226 APTM, null Abweichungen/Writes. Unabhängige NFT-Historie des bereits als `MineBot` bekannten ERC-721-Vertrags `0xa1b761890c36e356f49f9df8d495fcffa76857ad`: Vault-ID **818** 42 Claims, Vault-ID **819** 34 Claims, jeweils NFT mit identischer ID; Mint an Test-Wallet `8a3c5dc6-0610-482d-a327-3f3ba03db158` Block 10904, Eigentum bis Wegtransfer Block 11448349 bzw. 11448526; vollständig indexiert und 76/76 Claims innerhalb Besitzzeitraum. Keine bisherigen NFT-Stammdaten oder Ownership für diese IDs in DB. **8.70-Migration (noch nicht ausgeführt)** ergänzt nur 2 MineBot-Stammdaten und 2 historische, nicht-aktuelle Ownership-Intervalle (`wallet_address` bleibt NULL), mit strengen Guards. **Nächster Schritt:** ZIP installieren, SQL `20261116132036_dao_legacy_minebot_nft_ownership_870.sql` einmal ausführen und Ergebnis schicken. Noch keine kanonische Claim-Erstellung, NFT-Miner-Registrierung, USD-Bewertung oder Job-Aktivierung; 16 failed-TX unangetastet. Details `docs/releases/8.70-dao-legacy-minebot-ownership.md`.

> **Historischer Eintrag 8.69 (16.11.2026):** Erste 30 einzeln geprüft, restliche 46 über Admin-Browser-Serie vollständig live verifiziert. Details `docs/releases/8.69-dao-legacy-mint-browser-drain.md`.

> **Historischer Eintrag 8.68 (16.11.2026):** 8.68-Diagnose installiert; erfolgreiche Native-Minter-Evidenz und `proofBuild` live bestätigt. Details `docs/releases/8.68-dao-legacy-mint-diagnostics.md`.

> **Historischer Eintrag 8.67 (16.11.2026):** Erste fünf Legacy-TX 5× `invalid-mint-event`; 8.67 ergänzte die abschliessende Null-Topic-Kompatibilität. Details `docs/releases/8.67-dao-native-mint-log-null-topic.md`.

> **Historischer Eintrag 8.66 (16.11.2026):** Nach 8.65 wurden alle verbliebenen 6 Miner-Batch-Kandidaten abgeschlossen. Global 2'527/2'527 exact-v13 konsistent (0 Abweichungen). Die Test-Wallet hat 542 Claim-Kandidaten: 450 kanonische Claims, 76 `unassigned_legacy`, 16 `failed_transaction`. Der Legacy-Native-Minter-Preview ist ausschliesslich lesend. Details `docs/releases/8.66-dao-legacy-native-mint-preview.md`.

> **Historischer Eintrag 8.57:** 8.56 Read-only-Drei-Miner-Preview live 0/3 ready, 3/3 `reward-event-missing-or-ambiguous`; Explorer zeigte mehrere RewardClaimed-Events zu gleicher NFT #37084/Staker, unterschiedlichen Collections. 8.57 korrigiert aggregierte exakte Wei-Auszahlung bei strenger Einzigkeit, nur read-only. **Nächster Schritt nur Edge-Deployment** mit `index.ts`, `miner-multi-event-857.js`, `miner-batch-preview-856.js`, `miner-event-853.js`, dann Rückmeldung. Details `docs/releases/8.57-dao-multi-reward-event-aggregation.md`. DAO-Cron/Live-Worker AUS.

### Phase 8.52 – Reto-Abnahme abgeschlossen (14.11.2026 21:39:51 CET)
- Live-Migration 8.52 installiert, ursprünglichen unvollständigen Claim #21 repariert; zweiter Claim erfolgreich atomar angelegt, `exact-v13` bestätigt.
- Historische NFT-ID-Lücken (125 Claims einer anderen Wallet) sicher behoben: erst 1, dann 124; keine Rewardwerte verändert; 2'078/2'078 konsistent.
- Reto: **377/377 verifizierte Auszahlungen kanonisch übernommen**, 16 Kandidaten ohne verifizierte Auszahlung unangetastet. Schritt-52-Audit: 393 gesamt, 377 abgeschlossen, 16 unverified, 0 verifiziert ohne Claim, 0 Abweichungen.
- **Aktualisierung nach Schritten 53–70:** Globaler Check 2'454/2'454 konsistent, alle 16 übrigen Kandidaten bereits `failed_transaction`, 0 weiter verarbeitbar. Nächster Schwerpunkt allgemeine DAO-Reward-Pipeline. DAO-Cron/Live-Worker AUS. Details in `docs/releases/8.52-dao-canonical-reward-consistency.md`.
- Dokumentationsnachtrag zur weiterhin angezeigten **Phase 8.52**, kein weiterer SQL-/Code-Deploy.


### Phase 8.51 – DAO1 historischer NFT-Eigentumsnachweis (Installation offen)
- Six ownership intervals for Reto's 377 claims are covered by a single verified sender. `wallet_address` is NULL in all 125 ownership rows; all 7 associated wallet EVM addresses are encrypted. **Do not backfill plaintext wallet addresses**.
- 8.51 SQL corrects the finalizer's redundant plaintext comparison: UUID-linked ownership period plus independently verified complete transfer history and exact last NFT owner remain required. No claim/reward/data updates run by migration.
- Install SQL, test exactly one existing 8.50 admin single-claim route, audit resulting canonical row; DAO Cron and Live Worker remain disabled.


## Phase 8.50 — Boot-Fehler bei 8.49 korrigiert (14.11.2026)

- Fehler beim Start von `dao-reward-refresh`: `price-target-worker.ts` lieferte bei Deployment nicht den erwarteten Export `processExactPriceTargets` (BOOT_ERROR 503).
- 8.50 liefert `index.ts` (Stand 8.49) **und** die unveränderte, korrekte `price-target-worker.ts` (Stand 8.48) ausdrücklich zusammen; kein neues SQL.
- Offen: beide Dateien gemeinsam deployen, Boot und `admin-miner-claim-preview-849` ohne Datenänderung testen; danach erst kontrollierte Claim-Übernahme.
- DAO-Cron und Live-Worker deaktiviert lassen.

## 8.49 – 14.11.2026 19:52:27 CET

Phase 8.49 vorbereitet: 377 verified exact-v13 APTM-Flows, fünf historisch verifizierte NFTs. Bestehende kanonische Claim-Funktion für verifizierte Mining-Bots erweitert. SQL, Edge Deploy, 1-Claim-Preview und 1-Claim-Test stehen aus; nur einen nächsten Schritt pro Antwort. DAO-Cron und Live-Worker bleiben aus. Details: `docs/releases/8.49-verified-historical-miner-claims.md`.

## 8.49 – 14.11.2026 19:52:00 CET

Phase 8.49 vorbereitet: 377 verified exact-v13 APTM-Flows, fünf historisch verifizierte NFTs. Bestehende kanonische Claim-Funktion für verifizierte Mining-Bots erweitert. SQL, Edge Deploy, 1-Claim-Preview und 1-Claim-Test stehen aus; nur einen nächsten Schritt pro Antwort. DAO-Cron und Live-Worker bleiben aus. Details: `docs/releases/8.49-verified-historical-miner-claims.md`.

## Phase 8.48 – Zentraler DAO1/APTM-Preisnachlauf (noch nicht installiert)

Stand 14.11.2026 18:22:40 CET. Der Browser-Backfill ist auf den angemeldeten Benutzer beschränkt; der serverseitige DAO-Worker konnte bisher nur vorhandene exakte Anker anwenden. Neue service-role-only Auswahl über alle Benutzer (`wallettracking_dao_next_price_targets_848`) plus serverseitiger, begrenzter `exact-v13`-Preisnachlauf (bis vier Zielblöcke). Read-only Admin-Preview, manueller Admin-Batch und separat per Secret/Flag gesperrte Cron-Route. Die 316 bereits bewerteten APTM-Auszahlungsflows bleiben unverändert; 61 fehlende Zielblock-Anker bei Retos Wallet müssen nachgezogen werden. **Keine kanonische Reward-, Claim-, Bot- oder NFT-Änderung.** Migration, Edge-Deployment und Live-Test stehen aus; DAO-Cron/Live-Worker bleiben aus. Details und Einzel-Schritt-Abnahme: `docs/releases/8.48-dao-global-exact-pricing.md`.

## 8.47 – CORS-Fix DAO-Browser-Verifikation

Stand 14.11.2026 17:09:05 CET. Phase 8.46: `Failed to send a request to the Edge Function`, obwohl direkter Supabase-Test des Modus 8.45 erfolgreich. Ursache im Quellcode: Batch-Response ohne CORS-Headers; 8.47 setzt vorhandene Header auf alle JSON-Antworten dieser Route. **Edge Function muss separat deployt werden**. Verifikation per Browser danach live testen; 149/377 unabhängig bestätigt, tatsächlichen DB-Stand nach nicht lesbarem Browser-Response prüfen. Kein SQL, keine Änderung der Prüflogik, DAO-Cron/Live-Worker bleiben aus. Dokumentation: `docs/releases/8.47-dao-payout-cors.md`.


## 8.46 – Browser-gesteuerte manuelle DAO-Payout-Verifikation

Stand 14.11.2026 16:14:05 CET. Version 8.46 ergänzt Admin → Audit um eine manuelle Start-/Stopp-Steuerung, die die geprüfte 8.45-Edge-Function sequenziell aufruft, maximal 25 Aufrufe zu je 12. Stoppt bei Fehler, `no_pending` und Benutzer-Stopp; Browser-Tab muss offen bleiben. Ausgangsstand **137/377 verifiziert, 240 offen** laut letzten 10 erfolgreichen Multi-Batch-Meldungen; Live-Test 8.46 offen. **Kein SQL/Edge-Deployment, Cron/Live-Worker aus.** Details: `docs/releases/8.46-manual-dao-payout-drain.md`.

## Phase 8.45 – Kontrollierte Mehrfachverifikation nativer DAO-Auszahlungen

Stand 14.11.2026 15:32:49 CET. Neuer Modus `verify-native-payout-multi-batch-845` bis 3×4 Auszahlungen, 50s Zeitbudget, unveraenderte 8.43-Explorer/RPC-Pruefregeln; keine SQL-Migration. Installation/Live-Abnahme offen. Letzter nachgewiesener Stand Wallet `8a3c5dc6…`: 17 von 377 verifiziert, 360 offen, ohne Fehler und ohne kanonische Writes. Weiter nur manuell mit Admin-JWT; DAO-Cron/Live-Worker deaktiviert. Details: `docs/releases/8.45-native-payout-multi-batch.md`.

---

## Phase 8.44 – Native DAO-Auszahlungen, begrenzte Verifikation

# WalletTracking 8.44 – begrenzter manueller Batch fuer native DAO1-Auszahlungen

Stand: 14.11.2026 15:21:33 CET. Installation und Live-Abnahme ausstehend.

## Kontext

Die 8.43-Einzelverifikation wurde an einer Blockchain-Transaktion erfolgreich live getestet. `payout_status=verified`, `payout_reason=explorer-native-matches-persisted-flow`, 18 Dezimalstellen, 1 Flow; keine kanonischen Reward-, Preis- oder NFT-Writes. Bei der Wallet `8a3c5dc6-0610-482d-a327-3f3ba03db158` waren initial 377 positive native APTM-Flows; einer wurde bereits bestaetigt (verbleibende Anzahl im Live-System vor Batch erneut pruefen).

## Implementierung

Neuer Admin-Modus `verify-native-payout-batch-844` in `supabase/functions/dao-reward-refresh/index.ts`. Request `{"mode":"verify-native-payout-batch-844","walletId":"<uuid>"}`. Kein Cron-Secret; Admin-Bearer-JWT. Voraussetzung `DAO_REWARD_ENABLE_TEST_IMPORT=true`, `DAO_REWARD_ENABLE_LIVE_WORKER` ungleich `true`.

Nur die vier aeltesten `pending` Kandidaten mit `status=pending`, `audit_classification IS NULL` und `canonical_existing_verified=false` fuer die angegebene Wallet. Je Transaktion: erfolgreicher Claim-Selector, Mining-Contract, Blockabgleich, live erneut ermittelte direkte positive Internal-Transaction-Auszahlung aus Apertum Explorer, dann unveraenderte `wallettracking_dao_verify_single_native_payout_843` RPC. Deren SQL-Sicherheitsregeln bleiben massgebend (Wallet, Transaction, Flow, Wei-Gleichheit, CAS, Existing-Claim-Schutz). Externe Fehler, fehlende/abweichende Nachweise und unerwartete RPC-Resultate stoppen den Batch, ohne dem betroffenen Kandidaten einen Verifikationsstatus zu geben. Vor weiteren API-Anfragen Zeitbudget 45 Sekunden, maximal vier Kandidaten.

Nur `dao_reward_claim_candidates.payout_*` und begrenzte Pruefhistorie koennen bei erfolgreichem Nachweis aktualisiert werden. Keine kanonischen Claims, keine Preise, keine NFT-Zuordnungen, keine Cron- oder Queue-Writes. **Keine SQL-Migration erforderlich**: bestehende 8.43-RPC wird wiederverwendet. Das alte `check-pending-native-payouts-test-wallet` ist wegen vorausgesetztem kanonischen Reward-Betrag weiterhin nicht fuer die 377 Kandidaten geeignet.

## Installation und Abnahme

1. Update-ZIP einspielen; nur `dao-reward-refresh/index.ts` in Supabase deployen. Kein SQL.
2. Ein Batch fuer `8a3c5dc6-0610-482d-a327-3f3ba03db158` mit Admin-JWT und dem obigen Body; JSON pruefen. Keine unkontrollierten Wiederholungen.
3. Anschliessend pro Status SQL verifizieren, insbesondere keinen kanonischen Claim/Preis/NFT-Write und nachvollziehbare Menge verifizierter Auszahlungen.
4. Erst nach erfolgreicher Batch-Abnahme weitere Kandidaten kontrolliert verifizieren. DAO-Cron und Live-Worker deaktiviert lassen.

---

## Phase 8.43 – Explorer-gestuetzte Einzelpruefung nativer DAO-Auszahlungen

# WalletTracking 8.43 – Eine native DAO1-Auszahlung gezielt verifizieren

Stand: 14.11.2026 13:02:10 CET. Installation und Live-Test **ausstehend**.

Die 377 nativen APTM-Kandidaten besitzen persistierte Flows, aber `claim_reward_aptm` ist leer. Die alte Funktion `wallettracking_dao_check_pending_native_payouts` wuerde sie als `needs_review` markieren. **Diese Bestandsfunktion bleibt unveraendert und darf fuer diese Wallet nicht verwendet werden.**

Neue service-role-only RPC `wallettracking_dao_verify_single_native_payout_843` prueft exakt einen expliziten TX-Hash, nur `pending` ohne bisherige Audit-Klassifikation / kanonischen Claim, eindeutige erfolgreiche TX, Mining-Contract, genau einen positiven nativen Eingang, korrekte 18 Dezimalstellen, einen `claim-native:` Flow und exakte Wei-Gleichheit. Die Edge Function re-traced zuvor dieselbe TX live ueber alle Explorer-Internal-Transaction-Seiten zur entschluesselten Empfaenger-Wallet; nur direkter Contract-Payout ist im 8.43-Pilot erlaubt. Fehler/Inkongruenz: **keine** Verifikation. Bei Erfolg werden ausschliesslich `payout_*` Felder und die begrenzte Pruefhistorie via bestehender CAS-RPC geschrieben.

**Erster manueller Test:** Nur die zuvor unabhaengig gepruefte Transaktion `0xe42ec5ba745314680879313587e05995bc5fee27706d819b8a7bebc249024ccb` der Wallet `8a3c5dc6-0610-482d-a327-3f3ba03db158` pruefen. Edge Function Modus `verify-one-native-payout-843`, Body {"mode":"verify-one-native-payout-843","walletId":"8a3c5dc6-0610-482d-a327-3f3ba03db158","txHash":"0xe42ec5ba745314680879313587e05995bc5fee27706d819b8a7bebc249024ccb"}, Auth: Admin Bearer JWT (nicht Cron-Secret). Flags `DAO_REWARD_ENABLE_TEST_IMPORT=true` und `DAO_REWARD_ENABLE_LIVE_WORKER` ungleich `true` erforderlich.

Keine Massenverifikation, kein USD-Preis, kein kanonischer Claim, keine NFT-/Ownership-Aenderung. DAO-Cron und DAO-Live-Worker deaktiviert lassen. Nach dem ersten Erfolg die weiteren Auszahlungen einzeln/gebuendelt nur nach gesonderter Freigabe abnehmen.

---

## Phase 8.42 – DAO fehlgeschlagene Claim-Transaktionen (14.11.2026 12:46:58 CET)

Erstellt: 14.11.2026 12:46:58 CET. Installation in Supabase **noch ausstehend**.

- Die 16 nachgewiesenen fehlgeschlagenen Miner-Claim-Transaktionen (`error`) der Wallet `8a3c5dc6…` sind das Testziel; nach Migration Anzahl und Klassifikation per SQL verifizieren. Weitere Faelle werden nur bei denselben strengen Voraussetzungen klassifiziert.
- `audit_classification='failed_transaction'` nur bei genau einer passenden Fehlertransaktion, passendem Block, ohne Eingang-Flow, ohne bestehenden kanonischen Claim, ohne bestehende Klassifikation, ohne verifizierten bisherigen Claim und ohne TX-Reward-Gutschrift. `status`, `payout_status` und NFT-Zuordnung bleiben unberuehrt.
- `wallettracking_dao_next_native_claim_candidate`: Automatische Klassifikation vor Auswahl fuer die betroffene Wallet; Kandidatenauswahl setzt Transaktionsstatus `ok`/`success` und passenden Block voraus. Service-Role- und Wallet-Berechtigungspruefung unveraendert.
- Zentrale Finalisierung **nicht** angefasst; sie prueft Status, Auszahlungsflows, Preisnachweis und Schutz bestehender Rewards bereits selbst.
- Keine Cron-/Live-Worker-Aktivierung. Kein Update bestehender Preise, Rewards, NFT- oder kanonischer Claim-Daten.
- Gezielter Live-Test nach SQL-Installation erforderlich, einschliesslich unveraenderter 377 APTM-Flow-Kandidaten und Schutz von `unpriced_before_exact_anchor` / `no_payout_evidence`.


---

## Phase 8.41 – DAO1 Tageslimit geschuetzter Verarbeitungs-Schritte ( 14.11.2026 12:29:07 CET )

- Die beiden service-role-geschuetzten RPCs `wallettracking_dao_reward_claim_v2(date)` und `wallettracking_dao_reward_claim_staged_v3(date)` reservieren nun **höchstens 32 statt 8 Schritte pro Wallet und Schweizer Kalendertag** (`step_count < 32`).
- **Keine Änderung** an der Fehlergrenze von 3, Leasing/Lease-Token, SKIP LOCKED, Queue-Auswahl, Batch-Limit (10), individuellem Explorer-Zeitbudget oder den historischen Checkpoints.
- Die Grenze gilt gemeinsam über beide Phasen, da `wallet_reward_refresh_attempts.step_count` pro Wallet/Tag geführt wird. Bereits auf 8 stehende Wallets können nach Installation der SQL-Migration am selben Tag kontrolliert weiterlaufen; Zähler werden nicht zurückgesetzt.
- **Keine** Aktivierung von Cron oder DAO-Live-Worker. Keine Änderungen an kanonischen Claims, Reward-Beträgen, Preisen oder NFT-Zuordnungen. Migration muss erst manuell in Supabase installiert und lesend verifiziert werden. Noch nicht live getestet.
- Vor der Freigabe der automatischen DAO-Verarbeitung weiterhin historische `partial`-Scans, Claim-/Reward-, Preis- und Referral-Prüfungen abschliessen.


## Phase 8.24 – Referral-DID Cache-first (12.11.2026 17:02:17 CET)

Historische DID-Transferdaten werden je DID innerhalb einer Seiteninstanz nur einmal geladen; weitere Tab-Wechsel verwenden die vorhandenen Daten. Historisch gehaltene DIDs aus `project_nft_ownership` bleiben Kandidaten, selbst wenn die DID inzwischen umgezogen ist. Die persistente NFT-Transferhistorie liegt weiterhin serverseitig; keine Klartext-Wallet-Adressen oder DID-Namen im Browser-Storage. Neue Seiteninstanzen fragen den Server-Cache erneut ab. Vollstaendiges inkrementelles On-Chain-Nachladen ist damit **nicht** neu implementiert und bleibt an die bestehende Edge-Cache-Strategie gebunden. Keine SQL-Migration, kein Eingriff in Reward-Betraege, NFT-Zuordnungen oder historische Preise. DAO-Cron und Live-Worker bleiben deaktiviert. Live-Retest der DID-Anzeige offen.

## Release 8.23 · 12.11.2026 16:55:21 CET · 20261112-165521

**Referral DID-/Namensanzeige (nur Browser-Code):** Bei Contract-Withdrawals ohne explizit transaktionsbelegte DID wird die ERC-721-Transferhistorie der im Account bekannten DAO1-DIDs über bestehende `apertum-nft-history`-Funktion geladen. Zuordnung ausschliesslich bei genau einer DID, deren letzte gültige Besitzer-Transferposition vor dem Auszahlungsblock auf die betreffende Wallet zeigt. Gespeicherter DID-Alias aus `team_alias_list`, sonst `DID #<ID>`. Bei mehrfachen DIDs, unvollständiger Transferkette oder fehlendem History-Zugriff keine geratenen Namen/IDs. Historische DID-Ownership ist **kein Nachweis für die wirtschaftliche Entstehung des Rewards**.
**Live-Kontrollfälle:** 9 Auszahlungen Wallet `4c16c7a8…` → DID 21043; 8 Auszahlungen Wallet `0f49c5a3…` → DID 18438 (2 NFT-Transfers pro DID im Explorer und Cache). Weiterhin UI-Test, Cache-Verfügbarkeit und Mehrfach-DID-Regressionsprüfung nötig. **Keine SQL-Migration / keine Edge-Function-Änderung; bestehende Rewards, Preise, NFT-Claims und Scans unverändert. DAO-Cron und Live-Worker OFF.**

## Release 8.22 · 12.11.2026 16:21:40 CET · 20261112-162140

**DAO1/APTMDAO-Referral-Auswertung (Code vorbereitet; noch keine produktive Freigabe):**
- Feste Referral-Empfänger-Wallet entfernt. Server- und Browser-Klassifikation verwenden weiter einen **erfolgreichen Contract-Aufruf** an `0xcd40…f856` und einen **tatsächlich eingehenden wUSDT-Flow vom selben Contract**; DID-markierte Transaktionen bleiben ein gesonderter, beleggebundener Pfad. Beliebige wUSDT-Eingänge oder blosses `withdraw` sind kein ausreichender Nachweis für die wirtschaftliche Referral-Herkunft; Vertragssemantik und neue Wallets sind weiterhin live zu validieren.
- Gezielter wUSDT-Transfer-Import auch für weitere registrierte Apertum-Wallets; bei fehlender eigener TX nur echte erfolgreiche Explorer-TX-Details für Contract-Kandidaten nachladen. Kein pauschales Referral-Posting, keine Aktualisierung vorhandener Claims, Preise oder NFT-Zuordnungen. Roh-Import folgt bestehenden Idempotenz-/Checkpoint-Regeln.
- Server-Referral-Audit ist walletübergreifend. Der staged-Abschluss prüft jetzt einen wirklich `complete`/`empty_verified` Referral-Scan-Checkpoint, statt allein aufgrund einer bestimmten Wallet oder bisher leerer Eingangsflows Vollständigkeit anzunehmen. DAO-Tageslimite bleiben unverändert.
- Anzeige «DID / Name»: bevorzugt ausdrücklich an der TX belegte DID und gespeicherten Alias. Ohne TX-DID wird eine einzelne **aktuell** zugeordnete Wallet-DID als solche gekennzeichnet; bei mehreren DIDs «nicht eindeutig» statt willkürlicher Zuordnung. Historische DID-Zuordnung nicht aus aktuellem Besitzer erfunden.
- **Noch offen / Live-Abnahme:** Deployment der aktualisierten Edge Function, Browser- und Server-Gegenprobe für alle Wallets (insbesondere `0f49c5a3…` mit 8 möglichen Contract-Auszahlungen); Referral-Contract-Semantik und DID-Transaktionen prüfen, Schutz gegen Doppelzählung über Wallets, USD-Preise unabhängig über zentralen Preisweg, historische Scans fertigstellen. Keine SQL-Migration. **DAO-Cron und DAO-Live-Worker OFF**, Freigabe nur ausdrücklich nach E2E-Audit.

# WalletTracking – Übergabe für neuen Chat (DAO-Reward-Job)

**Stand:** 12.11.2026 13:17:11 CET · **installierte App:** Phase 8.21, Build `20261112-100513` · **DAO-Live-Worker / automatischer DAO-Cron: deaktiviert**.

Im neuen Chat zuerst diese Datei und `docs/PROJECT_STATUS_OPEN_ITEMS.md` lesen. Die neuesten Erkenntnisse sind die Live-Nachträge zu 8.21. Die folgenden älteren Abschnitte gelten als historische Projektinformationen und dürfen nicht als aktueller DAO-Teststand missverstanden werden.

## Was zuletzt geschehen ist

## Live-Nachtrag 8.21 · 12.11.2026 13:17:11 CET · DAO-Jobtests (12.11.2026)

**Verifiziert in Supabase / Edge Function (nicht allgemeine Produktionsfreigabe):**
- Manuelle Aktualisierung kann im UI nur **für alle Wallets** gestartet werden; Test für alle Wallets durchgeführt. Danach `dao_bot_claim_reviews`: genau **25 `confirmed` auf 2 Wallets**, 25 unterschiedliche `(wallet_id,tx_hash)`; nach serverseitigem Batch per LEFT JOIN weiterhin **16 + 9**, `fehlende_transaktionsdaten=0`, `mit_nft_zuordnung=0`. Kein erkennbares Duplikat **in diesen 25 Einträgen**. Nicht getestet: komplett neue Wallet mit echten Nachzahlungen, die automatisch als neue Prüfkandidaten erscheint.
- Auszahlungsprovenienz: wAPTM `0x110ac02ba3384bc055c13a87766049a74517beda`, Absender `0x6d0539de11b95e18cb202a55098e3854b0313022`; alte MineBot-NFTs `0xa1b761890c36e356f49f9df8d495fcffa76857ad`, 16 + 9 historische individuelle NFTs. NFT-Migrationen an `0x1ad197d8f5ac4731d9fb3fe7a8ff0c6a21f84d0c`. Beispiel-Auszahlung On-Chain: ausschliesslich ERC-20-`transfer`, kein NFT-Identifier in Logs/Raw Trace; Einzelzuordnung nicht behaupten. Die Aussage „Nachzahlung für alte MineBots“ ist aus Anzahl/Zeitfolge/Nutzerkontext gut begründet, keine on-chain gesicherte 1:1-Bot-ID.
- Queue-RPC `wallettracking_dao_reward_claim_v2(p_day)` legt bei **jedem Aufruf** für alle verschlüsselten EVM-Wallets des Tages Queue-Einträge `ON CONFLICT DO NOTHING` an. Neue Benutzer/Wallets benötigen **keinen separaten Registrierungshook**; Aufnahme nur bei tatsächlichem Jobaufruf, nicht während deaktiviertem Cron. 8 Schritte und 3 Fehlversuche pro Wallet/Tag; 4-Minuten-Lease.
- `project_scan_state` am 11.11.: 12 Wallets, bei TX 4 `complete`, 5 `empty_verified`, 3 `partial`; bei Flows 6 `complete`, 5 `empty_verified`, 1 `partial`. Fünf leere Wallets je zwei Verarbeitungsschritte, am 11.11. `completed`, kein Fehler. `empty_verified` mit Block 0 wird beim nächsten Tag als `initial-history` wieder geprüft, mögliche **Effizienzoptimierung**, aber kein nachgewiesener Datenfehler.
- 12.11., erster `cron-multi-wallet-one`: `e8b5c835-0db2-4449-bbee-258e28b42bbb` → `staged`, 10 TX beobachtet, 1 Flow, 10 Kandidaten beobachtet, keine kanonischen Claims, keine Fehler; `Observed` bedeutet nicht neue Einträge.
- 12.11., drei manuelle `cron-multi-wallet-batch`-Aufrufe à 10 Schritten: **alle drei Batches ok, 0 Fehler, 0 neue kanonische Claims**. Batch 1: 7 staged / 3 partial; Batch 2: 1 staged / 9 partial; Batch 3: 1 staged / 9 partial. Drei historische Scans machten in jedem Durchlauf Fortschritte; `ecbc2543-98fe-4b67-bf24-141c7ff20b15` wurde bei Schritt 6 `staged`. `8b93754f-983d-4693-bafd-53267205a29c` und `8a3c5dc6-0610-482d-a327-3f3ba03db158` endeten jeweils bei Schritt **8 auf `partial`**, Transaktions- bzw. beide Scans noch offen; Checkpoints gespeichert. **Erst am nächsten Schweizer Kalendertag** fortsetzen; nicht zurücksetzen oder Schrittgrenze umgehen.
- `staged` bedeutet **nur Rohdatenimport abgeschlossen**, nicht alle Rewards verifiziert oder Tagesjob insgesamt `completed`. `cron-staged-one` kann einen kanonischen Claim schreiben und wurde in diesen Batch-Tests **nicht ausgeführt**. `DAO_REWARD_ENABLE_LIVE_WORKER` bleibt **aus**, DAO-Cron aus.

**Offene DAO-Prioritäten (verbindlich):**
1. Die zwei `partial`-Wallets am Folgetag mit geschütztem Staging fortsetzen und Vollständigkeit/Checkpointfortschritt auditieren; Status der übrigen Queue-Wallets nach Tageswechsel prüfen.
2. Für sämtliche Wallets **Staged-Kandidaten → kanonische Claims** prüfen: verifizierte positive Payouts, historische NFT-Ownership, richtige Legacy-/New-Miner-Klassifikation, fehlende/Null-Payouts, keine Duplikate, kein Überschreiben existierender Werte. Die früheren 231 Kandidaten / 17 Wei-Präzisionsabweichungen / 164 ergänzten Altclaims in 8.20 bleiben relevant; aktuelle Gesamtzahlen nach Import erneut **lesen**, nicht extrapolieren.
3. Exakte historische USD-Bewertung nach **applikationsweitem** Preisweg; kein nachträglicher Kurs-Fallback, keine Schätzwerte. Null-/unpriced Fälle explizit beibehalten.
4. DAO1 Referral/DID und APTMDAO (ältere und neue Miner, unterschiedliche Claim-Assets) Ende-zu-Ende durchtesten. Der aktuelle Server-Referral-Check ist spezifisch für das bereits bekannte Referral-Wallet; keine globale Fertigmeldung.
5. Neue echte DAO-Wallet mit Legacy-wAPTM-Nachzahlung: sowohl `Daten aktualisieren` (alle Wallets) als auch Server-Staging testen; `pending`-Review bis manuelle Entscheidung, `confirmed` einmal gezählt, `ignored` nicht gezählt. Bei aktuell keiner neuen DAO-Wallet Test **aufgeschoben**, nicht bestanden.
6. Erst danach `cron-staged-preview`, kontrollierte begrenzte Staged-Claim-Probe mit Backup/Audit der kanonischen Werte, Tagesabschluss und vollautomatischen E2E-Ablauf testen. Cron/Live-Worker nur nach ausdrücklicher Freigabe aktivieren.
7. Später Performance: Bei 5 `empty_verified` Wallets bleibt Block 0; wiederholte leere Explorer-Erstprüfung optimieren **ohne Aktivitäten zu übersehen**. Momentan zurückgestellt.

**Arbeitsregeln:** Pro Antwort nur die **eine nächste** ausführbare SQL-Abfrage oder ein Test; auf Nutzerresultat warten. Keine unkontrollierten Datenbank-Updates. SQL-Dateien `YYYYMMDDHHMMSS_beschreibung_version.sql` mit tatsächlichem Schweizer Zeitpunkt; ZIP-Updates nur geänderte Dateien unter `wallet-tracking/`; keine Versionsänderung für diese reine Dokumentationsnachführung.


## Empfohlener nächster einzelner Schritt

Am **nächsten Schweizer Kalendertag** zunächst **eine rein lesende SQL-Abfrage** zur Tagesqueue und zum Checkpoint-Status der zwei `partial`-Wallets ausgeben; danach einen begrenzten `cron-multi-wallet-one` oder `cron-multi-wallet-batch` nur mit bewusster Freigabe durch den Nutzer ausführen. Kein `cron-staged-one` unkontrolliert ausführen, da die kanonische Claim-Daten ändern kann. Bei einer Fortsetzung am selben Tag werden Schritt 8/8 nicht erneut ausgewählt.

## Weitere Projekt-TODOs ausserhalb DAO (nicht erledigt)

- VOW: zukünftiger Burn-Tab (vUSD/v$; 24h / 7 Tage / 30 Tage / gesamt; ETH→BSC-Bridging darf nicht als Burn gezählt werden). Erst nach DAO.
- VOW: Liste letzter Stakings aller Wallets und Tokenpaare, ohne Laufzeit/Ablaufdatum.
- Login: iCloud-Passwörter-Erweiterung in Chrome auf macOS bietet WalletTracking-Login nicht an; zurückgestellt.
- XRPL: issued currencies / Trustlines via `account_lines` später; aktuell nur native XRP.
- Weitere ältere offene Aufgaben im zentralen Statusdokument, insbesondere Preis- und Datenqualitätsprüfungen.

---

## Historische Übergabe (älterer Stand, zur Orientierung)

# Übergabe WalletTracking

Phase 8.08 · Build 20261108-224554 · 08.11.2026 22:45:54 CET

Zuerst README.md, docs/PROJECT_STATUS_OPEN_ITEMS.md und docs/releases/8.08-cross-chain-token-metadata.md vollständig lesen.

8.08 erweitert technische Metadaten auf alle zwölf aktuell unterstützten Chains und eigene sichere Token. Gemeinsame neue Edge Function token-metadata für Browser, DAO-Claim-Pfad und täglichen Bestandsjob. Globale öffentliche Contract-/Mint-Metadaten liegen in wallettracking_internal.token_metadata (nicht über die Data API exponiert, RLS aktiv, keine Client-Tabellenrechte). Keine User-ID, Wallet-Adresse oder private Safe-Token-Bezeichnung in diesem Cache. Bekannte Masterwerte in predefined_tokens werden gespiegelt; nichtleere technische Werte, Namen und Bezeichnungen bleiben geschützt. Persönliche Anzeige- und Summary-Dezimalstellen bleiben separat bei safe_tokens und werden nur für die eigene Liste geladen.

## Abruf und Wiederverwendung

- Neue Funktion token-metadata besteht aus index.ts und metadata.ts im selben Funktionsverzeichnis. resolve benötigt User-JWT oder den bestehenden serverseitigen Service-Key. Der Request liefert nur Chain/Adresse; technische Werte, Quelle und fremde User-IDs aus dem Request werden ignoriert. Historischer Block nur bei internem Service-Aufruf zulässig. Keine Preise, Rewards, Wallet-Entschlüsselung, Scan-Cursor oder Queue-Schreibvorgänge.
- EVM: konfigurierte RPC-Chain-ID prüfen, decimals() strikt als 32-Byte-ABI-Wert auswerten, 0–36 zulässig. Name/Symbol optional (String oder bytes32), kein Symbol als Identitätsbeweis. Vorhandene gültige Werte werden wiederverwendet; ein fehlender Wert wird nie als 18 geraten. Archive-/Alchemy-Endpunkt nur bei vorübergehend fehlendem RPC, niemals zur Überdeckung einer falschen Chain oder widersprüchlichen Antwort. Bereits konfigurierte projektweite Alchemy-Secrets wiederverwenden.
- Apertum: Explorer-Token-Metadaten zuerst, Antwortadresse/Token-Typ soweit geliefert prüfen; bei fehlenden Daten EVM-RPC. Zwölf Token/LPs mit 18 und unveränderte Anzeige-Werte sind aus 8.07 live bestätigt. Die alte 8.07-Apertum-Adminroute bleibt kompatibel; der neue DAO-Claim-Pfad verwendet den gemeinsamen Dienst. Aktuelle Stammdaten und zentraler Cache werden vor Wiederverwendung auf Widersprüche geprüft.
- Solana: konfigurierte RPC bzw. Alchemy-Archive-Konfiguration (bei leerem rpc_url) verwenden, getAccountInfo/jsonParsed am initialisierten Mint. Token-Program/Token-2022-Owner und Mint-Typ prüfen. Mint-Adressen bleiben gross-/kleinschreibungssensitiv; Token-Account-Skala muss zum zentralen Mint-Wert passen. Keine EVM-Adressnormalisierung auf Solana/Tron anwenden.
- Tron: decimals() über die konfigurierte /wallet/triggerconstantcontract-API mit sichtbaren Base58-Adressen. Erfolgsflag und ABI-Wert prüfen, kein universeller 6-Fallback bei TRC20-Beständen.
- Native Einheiten: explizite Protokollwerte für die aktuell unterstützten Chain-/Symbol-Kombinationen (BTC 8, XRP/TRX/AKT 6, SOL 9, bekannte EVM-Coins 18). Unbekannte zukünftige Protokolle erhalten keinen Typ-Default. Insbesondere AKT/uakt erhält 6, obwohl die ursprüngliche Native-Importfunktion Akash bislang offen liess. Für benannte Cosmos-Denoms sind passende base-/display-Einheiten und Exponent aus Bank-Metadaten erforderlich.
- V3-Pooladressen werden nur nach fehlender/revertierender decimals()-Funktion UND strukturell passenden slot0/fee/token0/token1-Antworten als not_applicable / v3_pool markiert. Technische Dezimalstellen bleiben dort NULL, UI zeigt Pool statt eines fehlenden Tokenwerts; normale ERC20-LP-Token behalten echte Contract-Decimale. Keine Erkennung allein anhand LP-Label. Pool-/Fungible-Token-Widersprüche erzeugen Konflikt.

## Persistenz und Konflikte

Service-only Speicher-/Lese-RPCs begrenzen technische Metadaten nach Chain+normalisierter Contract-/Mint-Adresse. Nur EVM-Adressen werden kleingeschrieben. Zeilen-/Advisory-Locks, Vergleich vorhandener Master-/Cachewerte, sticky conflict, Originalwert und beobachteter Wert sowie Quelle/Prüfzeit und zehn letzte Beobachtungen. Widersprüche werden nicht automatisch überschrieben oder aufgelöst. Fehlerhafte Providerantworten bleiben unavailable. Ein neuer Abruffehler löscht keinen bereits bestätigten Cachewert; refreshFailed weist auf den fehlgeschlagenen Refresh hin. Unmittelbare automatische Wiederholungen eines unavailable-Werts frühestens nach 60 Sekunden; manuelle Admin-Prüfung darf gezielt neu lesen. Ein bestätigter Contract-Wert braucht keinen RPC pro Claim. Zentrale aktuelle Metadaten sind keine Behauptung historisch unveränderter Contract-Eigenschaften; bestehende Payout-/Flow-Skalen müssen weiterhin übereinstimmen.

predefined_tokens bekommt nur fehlende technische Werte/Namen/Bezeichnungen ergänzt. Keine Neuanlage globaler Token-Definitionen für private Custom-Token. enabled/historical_only, bestehende Anzeige-Dezimalstellen, Preise und Zuordnungen unverändert. Reine technische Cache-Ergebnisse geben einen Token nicht automatisch als DAO-Reward-Asset oder sicheren Bestand frei. Die bekannte DAO-Contract-Whitelist bleibt bestehen. Alte 8.07-Felder/Funktionen bleiben erhalten, ausgeführte Migrationen werden nicht gelöscht.

## Eigene sichere Token und Browser

safe_tokens erhält nullable display_decimals und summary_decimals mit 0–18-Constraints. Leere Felder erben den vorhandenen Stammdaten-/Formatstandard. Eine persönliche Anzeige-Einstellung überschreibt die globale Darstellung nur für diesen User; leere persönliche Summary folgt dann der persönlichen Anzeige. Technische Skalierung wird dadurch nie verändert. Vorhandene globale Anzeige-Werte werden nicht auf private Listen kopiert. Eigene Bezeichnungen bleiben bestehen.

Neue read-only RPC wallettracking_list_own_safe_tokens bindet die interne technische Information nur an auth.uid()s eigene Einträge. Bestehende Safe-Token-RLS bleibt aktiv; Browser speichert persönliche Änderungen zusätzlich mit eigener User-ID und Datensatz-ID. Andere User-Listen werden weder enumeriert noch in den technischen Cache kopiert. Beim Accountwechsel werden manuelle Metadaten-Batch-Fortsetzungen zurückgesetzt.

Unter „Eigene sichere Token“ sind technische Werte/Pool/Konflikt und persönliche Anzeige-/Summary-Eingaben sichtbar. Dort prüft ein Button nur die eigene Liste. Im vordefinierten Bereich gibt es einen Admin-Button für den Katalog. Es sind jeweils höchstens zwölf Contracts pro Aufruf und vier parallele Provider-Anfragen; nextAfter wird beim nächsten manuellen Klick fortgesetzt, keine automatische Dauer-Schleife. refresh-catalog erfordert echten Admin-JWT und verarbeitet globale Definitionen plus eigene sichere Token; refresh-own benötigt User-JWT und ist nur dessen eigene Liste. Keine Request-User-ID und kein Katalogzugriff allein durch den internen Service-Key. Ergebnisse zählen verified/not_applicable/conflict/unavailable; fehlende Providerdaten bleiben sichtbar offen.

Browser-Metadaten für aktuelle/historische Preise, positive EVM-Bestände, Tron, sichere Solana-Mints und DAO-Receipt-Token verwenden den gemeinsamen Resolver. Aktuelle EVM-Nullbestände benötigen keine Metadaten. Unklare positive Bestände oder widersprüchliche Skalen führen zu einem offenen Fehler und keinem geratenen Betrag. Historische gespeicherte Flows/Rewards/Preise werden nicht umgeschrieben. Es wird keine neue Preisroute eingeführt.

## Hintergrund-Integration

DAO-Claim-Treiber verwendet den neuen Dienst und übergibt weiterhin die nachgewiesene technische Skala an den bestehenden 8.07-Finalizer. Auszahlungsbelege, NFT-Ownership und zentraler exakter Preisweg bleiben getrennt geprüft; kein Preis-/NFT-/Reward-Backfill in diesem Release.

wallet-daily-refresh liest den internen technischen Cache in begrenzten 200er-Paketen und löst fehlende Skalen positiver sicherer Token über denselben Dienst auf. Keine separate RPC-decimals-Fallbackberechnung; Konflikte stoppen die betroffene Chain statt falsche Mengen zu speichern. Native Einheiten und vorhandene Snapshot-/Retry-Logik bleiben erhalten; Solana-Mint-/Tron-Adressen werden jetzt auch im Job korrekt case-sensitiv erhalten. Bereits verifizierte V3-Pools werden aus ERC20-Beständen ausgeschlossen. Der separat vorhandene Wallet-Bestandscron wird nicht neu konfiguriert. DAO-Cron und DAO_REWARD_ENABLE_LIVE_WORKER bleiben deaktiviert; es wird kein Metadaten-Cron angelegt.

## Belegter Stand und Tests

- 8.07 live: zwölf Apertum-ERC20-/LP-Contracts verified / technische 18, Quelle Explorer, zehn vorherige NULL ergänzt, alle 13 Anzeige-Einstellungen unverändert. Proof per JSON und separater SQL-Persistenz. Natives APTM war von diesem ERC20-Test ausgenommen (technisch bereits 18).
- Nutzer-Diagnose: weitere fehlende Stammdaten auf BSC/ETH/Tron, AKT native; eigene ATOM/LPT/LCX beziehen Werte allenfalls aus Stammdaten, ZIG hat keine globale Zuordnung. Diese Werte sind vor dem Live-Abruf nicht geraten oder schon als ergänzt markiert.
- 241 relevante lokale Tests bestanden: DAO/Rewards inklusive PostgreSQL, Provideradapter, echtes SQL für Cache/Füllung/Konflikte/Pools/History/RLS/User-Isolation, HTTP-Handler/JWT/Admin-Gates/Continuation, Browser-Konvertierung/Cache/Präferenzen und täglicher Bestandsjob. Providerantworten lokal kontrolliert; 8.08-Live-Abruf/Benutzeroberfläche/Job-Integration noch offen.
- Breiter Lauf über alle tests/*.mjs: 264 Tests, 262 bestanden; zwei bereits vorhandene Fehler in docs-cleanup-regression.mjs (Erwartung an die historische Archivliste) und rpc-refresh-regression.mjs (veralteter Snapshot-Mock ohne sb.rpc). Beide Fehler separat mit unverändertem 8.07-app.js/alten Hilfsdateien reproduziert. createSnapshot ist bytegleich zu 8.07. Kein Snapshot-/Cleanup-Fix in diesem Release. Vier Preis-/Dashboard-Regressionsskripte sowie übrige breite Tests bestanden.


## Nächster Schritt

Nur `supabase/migrations/20261108222813_cross_chain_token_metadata_808.sql` vollständig im Supabase SQL Editor ausführen. Mehrere DDL-/Funktionsanweisungen in einer atomaren Transaktion; keine separaten SELECT-Resultsets. Keine Provider-Abfrage und kein Cron beim Ausführen. Erst nach Rückmeldung Deployment anleiten.

## Spätere Deployment-Reihenfolge (noch kein auszuführender Test)

Zuerst die neue Edge Function token-metadata mit index.ts UND metadata.ts (beide Dateien derselben Funktion) bereitstellen. Danach bestehende dao-reward-refresh/index.ts aktualisieren, asset-policy.js und payout-coverage.ts beibehalten. Anschliessend wallet-daily-refresh/index.ts aktualisieren. Erst danach die Webdateien austauschen. Die beiden neuen TS-Dateien nicht in asset-policy.js einfügen und keine separate Funktion metadata anlegen. Bestehende Supabase-/Alchemy-Konfiguration wird verwendet; kein neues Cron-Secret.

Die Browser-/Worker-Integration braucht die neue Funktion; Web-/Workerdateien deshalb nicht vor deren Deployment aktivieren. Laufenden DAO-Worker/Cron ausgeschaltet lassen. Nach Deployment jeweils nur den nächsten einzelnen manuellen Metadaten-Batch/SQL-/UI-Test anleiten; keine vollständige Testserie auf einmal.

DAO-Referenz zuletzt unverändert 395/388/4/3/0/0. Echte native/ERC20-Neuanlage, Referral, neue Miner-Zuordnung und vollständige inkrementelle Tagesqueue offen. Historische Referenzfälle nicht zurücksetzen. Separater TLN/VOW-Reward-Job, späterer VOW-Burn-Tab (Bridge-Transfers unterscheiden) und Apple-Passwortmanager Chrome offen. Pro Antwort nur nächste SQL-Abfrage oder nächsten Test; kleine ZIPs und echte Schweizer Zeitstempel.
### Abschluss Reto – Nachtrag Schritte 53–70 (15.11.2026)
- Globaler `exact-v13`-Abschlussaudit: **2454/2454 konsistent, 0 abweichend**.
- Reto Wallet `8a3c5dc6-0610-482d-a327-3f3ba03db158`: 393 Kandidaten, davon **377 kanonisch übernommen**, **16 bereits unter 8.42 als `failed_transaction` klassifiziert**, **0 weitere verarbeitbar**. Alle 16 behalten technische Payout-/Pipeline-Status `pending`, sind jedoch durch die Audit-Klassifikation ausgeschlossen. Keine Bereinigung dieser Statusfelder ohne neue Begründung.
- Ein Fall wurde über Explorer geprüft: Internal- und ERC20-Listen leer, Haupttransaktion `execution reverted / NothingToClaim()`; gespeicherter Status `error` stimmt. Alle 16 haben gespeicherten TX-Status `error` und keine gespeicherten Flows.
- Keinen ungeeigneten Legacy-Payout-Prüfer auf diese Fälle anwenden. **Nächste Entwicklung:** allgemeine DAO-Reward-Pipeline gesondert planen und kontrolliert testen, insbesondere inkrementellen Import, ERC20/Referral, Retry und Mehrbenutzer-Betrieb.
- **DAO-Cron und Live-Worker AUS.** Phase bleibt 8.52; dieses ZIP enthält nur Dokumentation.

### Phase 8.53 – Einzelfall-Miner-Event-Preview vorbereitet (15.11.2026)
- Schritte 71–93: sechs Benutzer / 15 EVM-Wallets im Import; sieben `complete`, acht `empty_verified` je Stream; 15 `staged` am 14.11., keine Reward-Completion daraus ableiten.
- Reto-Zusatzbestand 73 `unassigned_miner` mit nativen APTM-Reward-Flows, 76 `unassigned_legacy` ohne Eingangsflow. Pilot-TX `0xed667ac1962cbc234629b0d1258378192087f0c2445c26a6f22a99a6a2b71b32`: NFT #37084 / Collection 32887 aus RewardClaimed; 0.072141524528301886 APTM live intern bestätigt und via bestehender 8.43-Route `verified`; Owner-Zeitraum, drei vollständige Transfers, Empfänger-Gleichheit und kein Same-Block-Transfer bestätigt. Weiter kein kanonischer Claim/NFT-Feld-Write.
- 8.53 Edge-Preview **nur read-only**, kein SQL; gemeinsame Deployment-Dateien `index.ts` und `miner-event-853.js`; Admin-Einzeltest nach Installation. Release-Dokument `docs/releases/8.53-dao-miner-event-preview.md` führt den genau nächsten Test auf. DAO-Cron/Live-Worker AUS; allgemeine Pipeline weiterhin offen.

### Phase 8.54 – Pilot-NFT-Einzelzuordnung vorbereitet (15.11.2026)
- 8.53-Live-Preview abgeschlossen: `ready=true` für TX `0xed667ac1…b71b32` / NFT #37084, keine Writes.
- 8.54 SQL-RPC und Admin-Commit-Modus unter unverändertem `dao-reward-refresh` vorbereitet, ausschließlich NFT-Kandidatenfelder/status einer fest vorgegebenen TX. Kein Claim/Preis/Reward-Write. Migration, Edge-Deployment und Live-Test noch offen.
- **Nächster Schritt:** Nur `20261115162034_dao_single_miner_nft_assignment_854.sql` vollständig im Supabase SQL Editor ausführen; Rückmeldung abwarten. DAO-Cron/Live-Worker AUS. Details `docs/releases/8.54-dao-single-miner-nft-assignment.md`.

### Phase 8.55 – 8.54-SQL-Fehlerbehebung
- Nach installierter 8.54 SQL + Edge lieferte Einzelversuch `ok:false` wegen nicht existierender `dao_reward_claim_candidates.updated_at`; kein Write bestätigt.
- Neue Migration `20261115162700_dao_single_miner_nft_assignment_fix_855.sql` ersetzt dieselbe RPC ohne `updated_at`; alle Guards unverändert. **Nächster Schritt: nur SQL 8.55 installieren**, Rückmeldung abwarten. Details `docs/releases/8.55-dao-single-miner-nft-column-fix.md`.

### Phase 8.56 – Drei-Miner-Preview, noch nicht deployt
- 8.55 installiert: NFT #37084, Payout und kanonischer Reward vollständig konsistent übernommen; nun 378 Reto-Miner-Claims abgeschlossen, global 2'455/2'455 `exact-v13` mit null Abweichungen.
- 72 `unassigned_miner` und 76 `unassigned_legacy` verbleiben. 8.56 liefert nur einen Admin-Read-only-Preview für die nächsten maximal drei Miner, mit unabhängiger on-chain Auszahlung, Event, exaktem Preis und historischer NFT-Ownership-Coverage; kein Write/Cron.
- **Nächster Schritt:** Update-ZIP einspielen, `dao-reward-refresh` mit `index.ts`, `miner-event-853.js`, `miner-batch-preview-856.js` gemeinsam deployen. Rückmeldung abwarten. Details `docs/releases/8.56-dao-three-miner-preview.md`.

### Phase 8.57 – Mehrfach-Event-Aggregation vorbereitet
- 8.56 Drei-Kandidaten-Preview live: 3/3 wegen mehrerer RewardClaimed-Events blockiert, keine Writes. Explorer-Screenshots belegen mehrere Collection-IDs für NFT #37084 und identischen Staker.
- 8.57 nur read-only: identische NFT-/Staker-Identität über vollständige paginierte Logs, eindeutige Indizes, BigInt-Summe exakt zur Explorer-Auszahlung und gespeichertem bewerteten Flow. Verschiedene NFT-/Wallets/fehlende Nachweise werden blockiert.
- Nächster Schritt: ZIP einspielen, `index.ts`, `miner-multi-event-857.js`, `miner-batch-preview-856.js`, `miner-event-853.js` gemeinsam deployen; Rückmeldung abwarten. Kein SQL, Cron/Live-Worker AUS.

> **Aktuell 8.58 (15.11.2026):** Live-Preview 8.57: 3/3 Multi-Event-Claims bereit (499/500/500 Events), keine Writes. Erster TX `0xb4090cfa…` native Auszahlung 54.477996600093324995 APTM erfolgreich mit 8.43 verifiziert; SQL bestätigt 0 kanonische Claims, 1 unveränderten exact-v13-Flow, NFT leer. 8.58 **einzige feste Pilot-TX** mit 499 gleich-NFT-Events und SQL-Eigentumsprüfungen; Update-ZIP vorbereitet. **Nur nächster Schritt:** SQL-Migration 8.58 installieren, Rückmeldung abwarten. Edge danach separat. Kein DAO-Cron/Live-Worker. Detail `docs/releases/8.58-dao-multi-event-single-assignment.md`.

> **Aktuell 8.59 (15.11.2026):** Reto hat jetzt 379 kanonische Claims, global 2'456/2'456 `exact-v13` konsistent. 71 unassigned Miner verbleiben. Nächste 3 via 8.57 Preview bereit (500/500/237 Events). TX `0xed7beb78eae4965a64a2dd929edb7cf3c39ef5731b8093d445ec848d05ec93be` (Block 14331534, NFT 37084) mit 50.945303137912696144 APTM per Explorer verified und SQL bestätigt; NFT noch null, Pipeline pending. 8.59 stellt gesonderte, exakt auf diese TX beschränkte NFT-Zuordnung bereit. **Nur nächster Schritt: SQL-Migration 8.59 aus ZIP ausführen**, Rückmeldung abwarten. Edge danach separat. Keine Cron-/Worker-Aktivierung. Release-Notiz `docs/releases/8.59-dao-second-multi-event-assignment.md`.

> **Aktuell 8.60 (15.11.2026):** 8.59 dritter Multi-Event-Reto-Claim vollständig kanonisch übernommen, global **2'457/2'457 `exact-v13` ohne Abweichung**. Reto: 380 kanonische Claims, 70 unassigned Miner und 76 separate Legacy offen. 8.60 ergänzt paginierbaren, rein lesenden Admin-Preview für maximal drei weitere Miner pro Seite (`admin-miner-page-preview-860`), Cursor `afterBlock` + `afterTxHash` aus der Response `continuation`. Prüft vollständige paginierte RewardClaimed-Logs, exakte Wei-Summe, native Auszahlung/Flow, Ownership/History; enthält keinerlei neue Batch-Schreibroute. **Nächster Schritt: Update-ZIP einspielen und Edge Function deployen**, danach Rückmeldung abwarten. DAO-Cron und Live-Worker bleiben aus.

> **Aktuell 8.61 (15.11.2026):** Reto 380 kanonische Claims und 70 offene unassigned Miner, global 2'457/2'457 exact-v13 konsistent. 8.60 paginierter Read-only-Preview live zweimal mit je 3/3 `ready`; keine Writes, keine Auslassung. 8.61 ergänzt allgemeine Admin-Routen `admin-miner-nft-preview-861` (read-only) und `admin-miner-nft-assign-861` (genau ein Kandidaten-NFT-Write) plus service_role-SQL mit vollständigem historischen Ownership-/Payout-/Preis-Guard; **nur bereits verifizierte Auszahlungen** können zugeordnet werden. Der kanonische 8.49-Finalizer bleibt separat und unverändert. **Nur nächster Schritt: SQL 8.61 aus Update-ZIP installieren**, danach Rückmeldung abwarten; Edge erst danach. DAO-Cron/Live-Worker aus. Detail `docs/releases/8.61-dao-general-guarded-single-miner.md`.

> **Aktuell 8.62 (15.11.2026):** 8.61 generische NFT-Einzelzuordnung vorbereitet, **SQL-Installation fehlgeschlagen** (Syntaxfehler Zeile 123, versehentlich nach COMMIT duplizierter SQL-Rest). Keine DB-Änderung. 8.62 ist die korrigierte neue SQL-Migration, die dieselbe `wallettracking_dao_assign_multi_miner_nft_861` installiert. Projektarchiv enthält zusätzlich die korrigierte ursprüngliche 8.61-Migration zum sauberen späteren Replay. **Nächster Schritt:** nur `20261115191059_dao_general_single_miner_assignment_fix_862.sql` in Supabase SQL Editor ausführen, Rückmeldung abwarten. Kein Edge-Deploy bis SQL bestätigt; DAO-Cron/Live-Worker AUS. 380 Reto kanonisch, 70 unassigned Miner, letzter globaler Audit 2'457/2'457 exact-v13 konsistent.

> **Aktuell 8.63 (15.11.2026):** 8.62 SQL/Edge erfolgreich installiert. Letzter Audit **2'465/2'465 `exact-v13`**, 0 Abweichungen. Historische Multi-Event-Claims einzeln abgearbeitet; erste beiden unterschiedlichen NFTs #42475/#42474 trotz identischer Collection-IDs anhand eigener `RewardClaimed`-Logs und TX-Auszahlungen separat bestätigt und finalisiert. **Wiederanlauf-Test:** NFT #42475, TX `0x6423673e191513a57d90b41a59d5216b3f7ffd2c37cbe6efdea972ad5b3b866c`, Block 14711369 ist bereits zugeordnet/payout verified, aber kanonischer Claim steht aus. 8.63 ergänzt manuell abgesicherten Dreierbatch mit Read-only-Plan `admin-miner-batch-plan-863` und commit `admin-miner-batch-commit-863` (Wallet + `firstTxHash` aus Plan), Stop bei Fehler, max. 45 s Bearbeitungszeit, Wiederanlauf nach neuem Plan. **Nächster Schritt: ZIP installieren und nur dao-reward-refresh Edge deployen, danach zuerst Read-only-Plan ausführen.** Keine neue SQL; Cron/Live-Worker bleiben AUS. Für die Gesamtfreigabe fehlen weitere Wallets, Fehler-/Unterbrechungsfälle, inkrementelle Cron-Sicherheit und andere Rewards.

> **Aktuell 8.64 (15.11.2026):** 8.63 Edge deployt, aber erster schreibgeschützter Plan antwortete `Invalid guarded miner batch request`; Eingabe-UUID-RegEx enthielt versehentlich sechs statt fünf Gruppen. Vor DB-Lesen/Schreiben abgewiesen, keine Änderungen. 8.64 Hotfix korrigiert RegEx samt Regressionstest. **Nur `wallet-tracking/supabase/functions/dao-reward-refresh/index.ts` aus 8.64 ZIP deployen**, danach identische Plan-JSON-Anfrage nochmals ausführen. SQL nicht nötig, Live-Worker und Cron weiterhin AUS. Letzter Audit 2'465/2'465, 0 Abweichungen.

> **Aktuell 8.65 (15.11.2026):** Zwei erfolgreiche 3er-Batches (6 neue Claims), letzter globaler Audit **2'471/2'471 exact-v13 konsistent**, null Abweichung. Wiederanlauf und Wiederholungsschutz sind im Live-Test bestanden. Letzter SQL-Zähler **56 unassigned Miner**, alle Auszahlung/Claim pending. 8.65 ergänzt die separaten Admin-only Modi `admin-miner-batch-plan-865` und `admin-miner-batch-commit-865` bis **10 TX** bei unverändertem 45s-Zeitlimit; alte 8.63-Dreiermodi bleiben. **Als Nächstes:** ZIP installieren, nur Edge-Datei `wallet-tracking/supabase/functions/dao-reward-refresh/index.ts` deployen, dann Read-only-Plan mit `mode=admin-miner-batch-plan-865` und Test-Wallet `8a3c5dc6-0610-482d-a327-3f3ba03db158` prüfen. Commit erst nach Plan. Keine neue SQL; Cron und Live-Worker AUS. Offene Abnahme: andere Wallets, negative Fehlerfälle, Langläufe, Restart unter Zeitdruck und andere DAO Reward-Typen.

> **Aktuell 8.79 (16.11.2026, vorbereitet):** 8.78 installiert/deployed; Live-Test **5/5** der fünf ältesten *preisfähigen* offenen Legacy-MineBot-Claims `verified_preview`, historischer exact-v13-Pool-State-USD-Beleg und Native-Mint/Ownership jeweils bestätigt, **0 Writes**. 75 Legacy noch offen (davon 4 vor erstem Preisblock 88356; 71 preisfähig). **8.79** führt nur die exakt fünf Live-getesteten Transaktionen (Blöcke 165133, 957944, 1235068, 1563318, 1571769) nach erneuter vollständiger Live-Prüfung und zweifacher Admin-Bestätigung in **einer service-only SQL-Transaktion** über den vorhandenen kanonischen Finalizer aus. Bei Fehler alle fünf Rollback. SQL-Installation **erzeugt keine Claims**. Noch nicht installiert/deployed/live ausgeführt. Nächster Schritt: ZIP installieren, danach SQL, danach Edge-Deploy, dann lesende 5er-Vorschau und erst separat bewusster Commit samt DB-Abnahme. DAO-Cron/Live-Worker AUS. Details `docs/releases/8.79-dao-legacy-priced-five-atomic-commit.md`.

> **Aktuell 8.83 (17.11.2026, vorbereitet):** Vollständiges 8.82-Projektarchiv geprüft; wiederverwendbarer atomarer 1–5er-Commit unverändert, Live-Schreibvorgänge nicht ausgeführt. Benutzer nennt 36 offene preisfähige Legacy-Claims (Live-Datenbankbestätigung ausstehend). Drei nicht mehr benötigte versteckte historische 8.79–8.81-Commit-Buttons entfernt; Anzahl offener preisfähiger Claims im Admin sichtbar. Server-RPCs/Audit-Strukturen bewusst nicht ohne Live-Abhängigkeitsprüfung gelöscht. Nächster Schritt **nur 8.83-ZIP installieren, anschliessend Read-only-Vorschau und Ergebnis zurückmelden**. Vier unpriced Claims und DAO-Cron weiterhin separat/AUS. Details `docs/releases/8.83-legacy-remaining-and-audit-cleanup.md`.

> **Aktuell 8.84 (17.11.2026, vorbereitet):** 36/36 bewertbare Legacy-Claims aus acht manuell bestätigten 8.82-Stapeln übernommen und per SQL einzeln abgenommen, 0 offen. Vier separate frühe Legacy-Claims Blöcke 40707/40709/62642/62644: je Live-Native-Mint-Call/Event verifiziert, NFT #818/#819-Ownership abgedeckt, keine Claims/Flows und keine historische USD-Bewertung. 8.84 mit eigener festen, service-only, atomaren Vierer-SQL-Funktion sowie read-only Edge-Preview und explizitem Doppel-Commit erstellt. **Noch nicht installiert, deployed oder ausgeführt!** Nächster Schritt: ZIP einspielen, danach nur SQL installieren; Edge später separat. Alle USD NULL; kein Preisanker; allgemeiner Finalizer bleibt unverändert. Dokument: `docs/releases/8.84-dao-four-preanchor-unpriced-claims.md`. DAO-Cron/Live-Worker AUS.

> **Aktuell 8.85 (17.11.2026, vorbereitet):** Festgelegte Test-Wallet: historische Legacy-MineBot-Claims **76/76 kanonisch abgeschlossen**, davon vier sehr frühe Native-Auszahlungen korrekt ohne USD (`unpriced_before_exact_anchor`); unabhängige Live-SQL-Abnahme bestätigt 4/4 Claim+Flow, `legacy_noch_offen=0`. Die fünf erledigten Sonderkarten und alten Edge-Legacy-Routen sind in 8.85 entfernt. Sechs einmalige SQL-Commit-Funktionen laut Live-Abhängigkeitsabfrage 0 interne Verweise; gesicherte `DROP ... RESTRICT`-Migration `20261117100618_dao_retire_completed_legacy_helpers_885.sql` bereit. **Nächster Schritt: ZIP installieren, danach Edge `dao-reward-refresh/index.ts` deployen, erst danach SQL-Drop.** DAO-Cron/Live-Worker weiterhin AUS; multiwalletige Reward-Job-End-to-End-Prüfung und Apertum-2'048-Block-Chunks offen. Details `docs/releases/8.85-dao-completed-legacy-retirement.md`.

> **Aktuell 8.86 (17.11.2026, vorbereitet):** DAO-Dailyjob weiter AUS, 15 Wallets zuletzt `staged`. 1'870 offene Candidate-Markierungen bei bereits eindeutig kanonischen NFT-Claims. Davon 1'690 mit nativen Eingangsflows und mengen-/herkunftskonsistenten APTM-Belegen (1'600 bereits durch 7.99 markierbar, 89 winzige Binary64-Vergleichsfehler, 1 echter Prelaunch ohne USD); 164 historische positive Claims der Wallet `e8b5c835…` ohne irgendeinen Flow/Payout-Rohbeleg und 16 erfolgreiche Null-Wert-Kandidaten ohne Payout-Coverage. **8.86 liefert ausschliesslich eine Admin-Read-only-Live-Vorschau für die 164**, maximal drei pro Aufruf, strenge Mint-Trace/Event-/NFT-Guards, keine Writes. ZIP/Edge-Deploy/erster Live-Test offen. Nächster Schritt: ZIP installieren; dann genau `dao-reward-refresh/index.ts` und neues `legacy-flow-proof-886.js` deployen; danach erste drei prüfen. Details `docs/releases/8.86-dao-historical-native-flow-preview.md`.

> **Aktuell 8.87 (17.11.2026, vorbereitet):** 8.86 wurde installiert und deployed; erster read-only Preview der 164 Flow-losen Claims stoppte bei Block 1'794'927/NFT #89892 wegen nicht verifiziertem gespeicherten Ownership-Flag (0 Writes). SQL-Audit: 131/164 Claims durch acht vollständig gespeicherte NFT-Transferhistorien eindeutig gedeckt; weitere 33 Claims betreffen nur NFT #89892 (17) und #90054 (16), für beide 0 Cache-Transfers / kein Coverage. **8.87 korrigiert ausschliesslich den lesenden Prüfpfad:** Bei jeder Vorschau Live-ERC-721-Transferhistorie aus Explorer für historischen Besitzer, keine automatische Übernahme oder Änderung von Ownership/Claims/Flows. Nächster Schritt ZIP installieren, Edge `dao-reward-refresh/index.ts` mit vorhandenen Hilfsmodulen deployen, nur erste 3 erneut prüfen. SQL und Cron unverändert. `docs/releases/8.87-dao-live-historical-nft-proof.md`.

> **Aktuell 8.88 (17.11.2026, vorbereitet):** 8.87 bereits installiert/deployed; erste sechs historischen Claims (zwei Dreiergruppen) live ohne Abweichung und ohne Writes verifiziert, darunter NFT #89892 ohne globale Cache-Historie und Claim mit 2 Mint-Calls/Events. 8.88 automatisiert den weiteren **streng lesenden** Durchlauf aller übrigen 158 Claims ab Offset 6 mit bestehenden dreierweisen Edge-Belegen. Manuell stoppbar, Fortschritt im Session-Checkpoint, bei erster Abweichung Stopp. **Nur Frontend-Update, kein SQL, kein Edge-Deploy, kein Cron.** Nächster Schritt ZIP installieren, Admin → Audit → «Alle verbleibenden prüfen», nach Erfolg oder Stopp Ergebnis melden. `docs/releases/8.88-dao-historical-flow-full-read-only-check.md`.

> **Aktuell 8.89 (17.11.2026, vorbereitet):** 8.88 automatische Leseprüfung erfolgreich bis **164/164**, 0 Writes; die 164 bestehenden kanonischen Claims sind alle APTM/USD-bewertet (Preisquellen 164). Unique Flow-Key, keine tx_hash-Unique-Constraint/benutzerdefinierten Trigger. 8.89 ergänzt separaten, service-only und atomaren 1–3-Flow-Commit nur nach erneuter Live-Mint-/NFT-/Betragsprüfung, vollständig vorhandener Claim zwingend und unverändert, historischer USD-Wert erhalten, Kandidat abgeschlossen. **ZIP/SQL/Edge-Deploy und erster Commit noch offen**. Keine automatische Serienübernahme und kein DAO-Cron. Details `docs/releases/8.89-dao-historical-canonical-flow-commit.md`.

> **Aktuell 8.90 (17.11.2026, vorbereitet):** 8.89 inzwischen installiert/SQL/Edge deployed, erste 3 Flows live atomar übernommen, nachfolgender SQL-Audit pro TX 1 Claim, 1 Flow, richtige Wei/USD, Kandidat abgeschlossen. **161 historische Flows verbleiben.** 8.90 ergänzt rein im Admin-JS einen ausdrücklich bestätigten vollständigen Serienlauf mit unveränderten 8.89-Livebelegen und atomaren 3er-Transaktionen; Stopptaste, Session-Checkpoint, keine automatische Wiederholung bei Fehler. **Nur ZIP installieren; kein SQL und kein Edge-Deploy.** Danach Serienlauf starten, vollständiges Ergebnis melden und alle 164 unabhängig per SQL abnehmen. DAO-Cron/Live-Worker bleiben AUS. `docs/releases/8.90-dao-historical-flow-sequential-commit.md`.

> **Aktuell 8.91 (17.11.2026, vorbereitet):** 8.90 **vollständig live abgenommen**: 164/164 historische Claims mit je 1 Flow, APTM/USD/Kandidatenstatus korrekt. Offen bleiben 1'706 pending/pending/pending canonical false, alle kanonisch vorhanden: 1'690 mit Native-Flow, 16 ohne; alle 1'690 fachlich konsistent in 5 Prüfkategorien, 1 legitimer Prelaunch USD NULL. 8.91 neue SQL-only Funktion `wallettracking_dao_reconcile_existing_native_891(boolean DEFAULT false)`: prüft atomar und ohne Write die feste 1706/1690/16/1-Kohorte, optional späterer expliziter Commit markiert **nur** canonical_existing_verified/checked_at auf 1'690; 16 und Preis-/Pipeline-/Claim-Daten bleiben unberührt. ZIP/SQL-Installation und **nur lesende Vorschau** stehen an, kein Edge-Deploy, DAO-Cron/Live-Worker weiterhin AUS. Details `docs/releases/8.91-dao-existing-native-reconciliation.md`.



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
