# DEV-Webmodus 10.79 – Offline-Datenmigrationen und Cache-Trennung

- R2: Wallet-Zuordnung über Benutzer-ID, Wallet-ID, Eigentümerstatus und EVM-Eignung statt der unverschlüsselten Label-Spalte. Vorheriger Bereinigungsversuch brach vor jeder Löschung ab.
- 11.12.2026: 3 leere Apertum-NFT-Cache-Einträge und 3 DAO1-NFT-Bootstrap-Statuszeilen nach Webtest. Ausschliesslich bekannte lokale Testwallets; gezielte transaktionale Bereinigung mit protokollierter Sicherung.
- Beide lokalen Webserver überspringen automatische Release-Datenmigrationen nur in der ausgelieferten Offline-Kopie. Produktiver Quellcode, CSP, Provider-Sperren und Regressionstests bleiben unverändert.
- Demomodus prüft zusätzlich NFT-Cache und wallet_refresh_state vor Start und bei Bereinigung. Unerwartete Daten werden nicht automatisch gelöscht; bei fehlgeschlagener Bereinigung bleibt die Sperre erhalten.
- Webtest ist kein Live-NFT-/Datenmigrationstest. Andere manuell erzeugte Daten und bestehende user_data_migrations-Statuswerte werden nicht zurückgesetzt. Vollständige isolierte Web-Testdatenbank bzw. reproduzierbarer Reset bleibt offen.
- Separat prüfen: fachliches Verhalten von NFT-Refresh und Ownership-Reparatur bei Provider-Ausfall (kein falscher erfolgreicher Nullbestand). Release-Hilfe, Installations-, Übergabe- und offene-Punkte-Dokumentation vor PROD-Freigabe synchronisieren.
- Projekt-Downloads: ~/work/wallet-tracking/download/.
