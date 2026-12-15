# DEV-Testautomatisierung – Stand 10.79-r2

Stand: 10.12.2026. Nur DEV, keine PROD-Installation.

- Zentraler Einstieg: `~/work/wallet-tracking/scripts/_wt-dev-test.command`.
- Testblock 12: TLN/VOW und Alchemy; 114 TLN/VOW-Dateien und der Alchemy-Guard-Test 10.28. Alle 115 Dateien bestanden auf dem Mac vor der zentralen Integration.
- Der neue Block erhaelt den bisherigen Testbestand, erfasst weitere TLN/VOW-Tests automatisch und bricht bei fehlenden Pflichttests, Fehlern oder uebersprungenen Tests ab.
- Aktive Edge-Referenz: `dev/runtime/edge-source-current` -> `edge-source-10.79-r2`; 10.78 und 10.79 bleiben unveraendert.
- 30 VM-Tests: lexikalische Ausfuehrung und simulierte Alchemy-Gate/Event-RPCs. Acht weitere Tests: aktuelle Betriebsarten, gezielter Schreibschutz, Scan-Verfahren und Blockgrenzen.
- TLN-Worker: Supabase-URL-Variable umbenannt, damit sie den URL-Konstruktor nicht verdeckt; Regressionstest prueft gesperrtes Gate, Gate-Ausfall, Erfolg, Rate-Limit, Event-Fehler und Cron-Authentifizierung.
- DAO: Preview schliesst reine Solana-Wallets aus; exakte SQL-Betragskonvertierung in 10.79. Historische APTM-Preistests mit simulierten RPC- und DB-Antworten.

Offen: zentrale Integration auf dem Mac abnehmen; echte DEV-DB-Integration TLN/Alchemy und historische APTM-Kursfindung; PROD-Auswirkungen des Alchemy-Fehlers pruefen; PROD-Nachtjob vom 10.12. pruefen; lokale Weboberflaeche, Installations- und Restore-Automatisierung. Vor Release muessen betroffene Hilfe, Systemuebersicht, technische Dokumentation, offene Punkte, Installation und Uebergabe synchronisiert werden. Keine Freigabe allein aus Node-Tests.
