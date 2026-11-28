// Genera el reporte HTML con los resultados y las capturas de pantalla.
const fs = require('node:fs');
const path = require('node:path');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function writeReport(results, outDir, meta) {
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.length - passed;
  const rows = results.map((r) => `
      <tr class="${r.status === 'PASSED' ? 'ok' : 'bad'}">
        <td>${esc(r.id)}</td>
        <td>${esc(r.story)}</td>
        <td>${esc(r.type)}</td>
        <td>${esc(r.name)}${r.error ? `<pre>${esc(r.error)}</pre>` : ''}</td>
        <td><span class="badge ${r.status === 'PASSED' ? 'ok' : 'bad'}">${r.status === 'PASSED' ? 'APROBADO' : 'FALLIDO'}</span></td>
        <td>${(r.durationMs / 1000).toFixed(1)} s</td>
        <td><a href="screenshots/${esc(r.id)}.png" target="_blank"><img src="screenshots/${esc(r.id)}.png" alt="Captura ${esc(r.id)}"></a></td>
      </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte de pruebas automatizadas - Gestor de Gastos</title>
<style>
  body { font-family: system-ui, Arial, sans-serif; margin: 2rem; color: #1f2937; background: #f9fafb; }
  h1 { margin-bottom: .25rem; }
  .meta { color: #6b7280; margin-bottom: 1rem; }
  .summary { display: flex; gap: 1rem; margin: 1rem 0 1.5rem; }
  .card { background: #fff; border-radius: 8px; padding: .75rem 1.25rem; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
  .card strong { display: block; font-size: 1.8rem; }
  table { width: 100%; border-collapse: collapse; background: #fff; }
  th, td { padding: .6rem; border-bottom: 1px solid #e5e7eb; text-align: left; vertical-align: top; }
  th { background: #f3f4f6; }
  img { width: 220px; border: 1px solid #d1d5db; border-radius: 4px; }
  pre { white-space: pre-wrap; color: #b91c1c; font-size: .8rem; }
  .badge { padding: .15rem .6rem; border-radius: 999px; font-weight: 700; font-size: .8rem; }
  .badge.ok { background: #dcfce7; color: #166534; }
  .badge.bad { background: #fee2e2; color: #991b1b; }
</style>
</head>
<body>
  <h1>Reporte de pruebas automatizadas</h1>
  <div class="meta">Gestor de Gastos &middot; Selenium WebDriver (JavaScript) &middot; ${esc(meta.date)} &middot; Navegador: ${esc(meta.browser)}</div>
  <div class="summary">
    <div class="card"><span>Total</span><strong>${results.length}</strong></div>
    <div class="card"><span>Aprobadas</span><strong style="color:#166534">${passed}</strong></div>
    <div class="card"><span>Fallidas</span><strong style="color:#991b1b">${failed}</strong></div>
    <div class="card"><span>Duración</span><strong>${(meta.durationMs / 1000).toFixed(0)} s</strong></div>
  </div>
  <table>
    <thead><tr><th>ID</th><th>Historia</th><th>Tipo</th><th>Escenario</th><th>Resultado</th><th>Tiempo</th><th>Captura</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>
`;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'report.html'), html);
}

module.exports = { writeReport };
