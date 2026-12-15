# DEV 10.79-r2 – Safari / Realtime

- Befund: Safari blockiert `ws://127.0.0.1:55421/realtime/v1/websocket` per CSP. Synchroner Fehler im optionalen Support-Chat-Abo unterbricht `onLoggedIn` vor dem Laden der Bestände.
- DEV-Webserver (Basis und Demo): Nur in der ausgelieferten Kopie wird `setupChatRealtime` übersprungen; kein Realtime-Dienst in DEV. CSP, Netzwerkisolation, REST, Auth und Bestands-Polling unverändert.
- DEV-Programmquelle `js/app.js`: synchroner Fehler beim Chat-Abo wird protokolliert, restliche Initialisierung läuft weiter. Keine Änderung an PROD.
- Offene Abnahme: Safari und Chrome, alle Wallet-Filter, Demo-Bereinigung und Gesamttest; Support-Chat-Realtime selbst nicht getestet. Asynchrone Fehler und tatsächlicher PROD-Transport separat prüfen. Release-Hilfe, Installations- und Übergabedokumentation vor Freigabe synchronisieren.
