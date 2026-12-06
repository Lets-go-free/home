// Phase 7.55 · 09.10.2026 00:31:46 CEST: Projekt-Token aus der Dashboard-Kursübersicht ausblenden; standardmäßig sichtbar, weiterhin nur bei vorhandenem Projekt. Release-READMEs unter docs/releases archiviert; Usertests APTM-24h und Entdecken bestätigt. Build 20261009-003146.
// Phase 7.42 · 06.10.2026 13:54:49 CEST: Endgültige Kontolöschung mit serverseitiger Admin-Sperre; Datenreset erhält Adminrechte; neutrale Registrierungsmeldung. Build 20261006-135449.
// Phase 7.39 · 05.10.2026 17:43:04 CEST: Privater Datenbank-Backup-Helper inkl. Auth; Kauf-/Upgrade-Datum sichtbar. Build 20261005-174304.
// Phase 7.38 · 05.10.2026 16:38:37 CEST: Prelaunch-Claims getrennt von fehlenden USD-Preisen; Claim-Prüfpunkt niedrige Priorität; Backup-Dokumentation. Build 20261005-163837.
/* Phase 7.37: Admin-only master data export; shared UI and offline SQL formatter. */
(function(global){
  'use strict';
  const keys={chains:['chain_key'],defi_projects:['project_key'],defi_project_tokens:['project_key','chain_key','role','contract_address'],defi_staking_contracts:['project_key','chain_key','contract_address'],dex_configs:['chain_key','dex_key'],predefined_tokens:['chain','address'],project_nfts:['project_key','chain_key','nft_contract','nft_id'],tax_asset_prices:['tax_year','asset_code'],tax_fx_rates:['tax_year','from_currency','to_currency']};
  const ident=value=>'"'+String(value).replace(/"/g,'""')+'"';
  const literal=value=>"'"+String(value).replace(/'/g,"''")+"'";
  function validate(data){
    if(data?.format!=='wallettracking-master-data-v1'||!data.exported_at||!data.tables)throw Error('Unbekanntes Exportformat.');
    const names=Object.keys(data.tables);
    if(names.length!==Object.keys(keys).length||names.some(t=>!Object.hasOwn(keys,t)))throw Error('Unvollständiger Export oder nicht freigegebene Tabelle.');
    for(const [table,k] of Object.entries(keys)){
      const block=data.tables[table];
      if(!Array.isArray(block.columns)||!Array.isArray(block.rows)||block.count!==block.rows.length)throw Error(`Ungültige Daten: ${table}`);
      if(new Set(block.columns).size!==block.columns.length||!k.every(c=>block.columns.includes(c)))throw Error(`Ungültige Spalten: ${table}`);
      const seen=new Set();
      for(const row of block.rows){
        if(!row||typeof row!=='object'||Array.isArray(row)||k.some(c=>row[c]===null||row[c]===undefined))throw Error(`Fehlender Schlüssel: ${table}`);
        if(Object.keys(row).some(c=>!block.columns.includes(c)))throw Error(`Unbekannte Spalte: ${table}`);
        const id=JSON.stringify(k.map(c=>row[c]));if(seen.has(id))throw Error(`Doppelter Schlüssel: ${table}`);seen.add(id);
      }
    }
    return data;
  }
  function makeSql(data){
    validate(data);
    const out=[`-- WalletTracking Stammdaten ${data.exported_at}`, '-- Nur globale Stammdaten; kompatible Baseline erforderlich. Keine Löschungen.', 'BEGIN;', "SET LOCAL standard_conforming_strings = on;"];
    for(const [table,k] of Object.entries(keys)){
      const {columns,rows}=data.tables[table];
      if(!rows.length){out.push(`-- public.${table}: 0 Zeilen`);continue;}
      const sorted=[...rows].sort((a,b)=>JSON.stringify(k.map(c=>a[c])).localeCompare(JSON.stringify(k.map(c=>b[c]))));
      const updates=columns.filter(c=>!k.includes(c)&&c!=='id').map(c=>`${ident(c)} = EXCLUDED.${ident(c)}`);
      const cols=columns.map(ident).join(', ');
      out.push(`INSERT INTO public.${ident(table)} (${cols})\nSELECT ${cols} FROM jsonb_populate_recordset(NULL::public.${ident(table)}, ${literal(JSON.stringify(sorted))}::jsonb)\nON CONFLICT (${k.map(ident).join(', ')}) ${updates.length?'DO UPDATE SET '+updates.join(', '):'DO NOTHING'};`);
      if(columns.includes('id'))out.push(`DO $sequence$ DECLARE seq text; top_id bigint; BEGIN\nseq := pg_get_serial_sequence(${literal('public.'+table)}, 'id');\nIF seq IS NOT NULL THEN SELECT MAX(id) INTO top_id FROM public.${ident(table)}; IF top_id IS NOT NULL THEN EXECUTE format('SELECT setval(%L, greatest(%s, (SELECT last_value FROM %s)), true)', seq, top_id, seq); END IF; END IF;\nEND $sequence$;`);
    }
    out.push('COMMIT;');return out.join('\n\n')+'\n';
  }
  function download(name,text,type){
    const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function exportData(format){
    if(typeof isAdmin==='undefined'||!isAdmin)return;
    const status=document.getElementById('adminExportStatus');
    const buttons=document.querySelectorAll('[data-master-export]');buttons.forEach(b=>b.disabled=true);
    if(status)status.textContent='Stammdaten werden aus der Datenbank gelesen…';
    try{
      const {data,error}=await sb.rpc('wallettracking_export_master_data');
      if(error)throw Error(error.message+' (Migration 089 und Admin-Anmeldung prüfen.)');
      validate(data);
      const stamp=new Date(data.exported_at).toISOString().replace(/[-:]/g,'').replace('T','-').slice(0,15);
      download(`wt-master-data-${stamp}-UTC.${format}`,format==='sql'?makeSql(data):JSON.stringify(data,null,2),format==='sql'?'text/plain':'application/json');
      if(status)status.textContent='Export erstellt: '+Object.entries(data.tables).map(([t,b])=>`${t}: ${b.count}`).join(' · ')+'. Stand: '+new Date(data.exported_at).toLocaleString('de-CH')+'. JSON und SQL je Klick aus einem neuen Snapshot.';
    }catch(e){if(status)status.textContent='Export fehlgeschlagen: '+e.message;}
    finally{buttons.forEach(b=>b.disabled=false);}
  }
  function render(){return `<div class="custom-token-card"><h3>Export- und Backup-Werkzeuge</h3>
<p>Globale Stammdaten, ohne private Wallet- oder Auth-Daten. Nur bei Bedarf exportieren; Dateien vor Veröffentlichung auf Secrets prüfen.</p>
<button type="button" data-master-export onclick="WTAdminExports.exportData('json')">Stammdaten als JSON</button>
<button type="button" data-master-export onclick="WTAdminExports.exportData('sql')">Stammdaten als SQL</button>
<p id="adminExportStatus" class="meta" role="status">Export erfolgt nur auf Klick.</p>
<h4>Lokale Werkzeuge</h4><p>Im verknüpften lokalen Projektordner ausführen; Supabase CLI und Docker/OrbStack erforderlich. Der Browser führt keine Datenbankbefehle aus.</p>
<p><a href="./_wt-db-backup.command" download>Datenbank-Backup-Helper</a> · <a href="./_wt-db-baseline.command" download>Struktur-Dump-Helper</a> · <a href="./_wt-db-seed-export.command" download>CLI-Stammdatenexport</a></p>
<p>Private Backups ausserhalb von Git und Website speichern. Wiederherstellung zuerst in separater Testumgebung prüfen. Details im Abschnitt Installation &amp; Wartung.</p></div>`;}
  global.WTAdminExports={keys,validate,makeSql,exportData,render};
})(typeof window!=='undefined'?window:globalThis);
