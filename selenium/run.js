// Ejecuta todas las historias de usuario con Selenium y genera el reporte HTML.
//   npm run selenium            -> navegador visible (para grabar el video)
//   npm run selenium:headless   -> sin ventana
//   Opciones: --headless  --slow=500 (pausa en ms entre acciones)
const fs = require('node:fs');
const path = require('node:path');
const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { startServer } = require('./lib/server');
const { UI } = require('./lib/ui');
const { writeReport } = require('./lib/report');

const args = process.argv.slice(2);
const headless = args.includes('--headless');
const slowArg = args.find((a) => a.startsWith('--slow='));
const slowMs = slowArg ? Number(slowArg.split('=')[1]) : 500;

const reportsDir = path.join(__dirname, '..', 'reports');
const shotsDir = path.join(reportsDir, 'screenshots');

const stories = [
  require('./stories/hu01-login'),
  require('./stories/hu02-registrar-gasto'),
  require('./stories/hu03-editar-gasto'),
  require('./stories/hu04-eliminar-gasto'),
  require('./stories/hu05-presupuesto'),
];

async function buildDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1280,1000', '--no-sandbox');
  if (headless) options.addArguments('--headless=new');
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function main() {
  fs.rmSync(shotsDir, { recursive: true, force: true });
  fs.mkdirSync(shotsDir, { recursive: true });

  const results = [];
  const startedAt = Date.now();
  let browser = 'Chrome';

  for (const [index, story] of stories.entries()) {
    console.log(`\n${story.id} - ${story.title}`);
    // Cada historia usa un servidor nuevo (datos vacíos) y un navegador nuevo
    const server = await startServer(3100 + index);
    const driver = await buildDriver();
    try {
      const caps = await driver.getCapabilities();
      browser = `${caps.get('browserName')} ${caps.get('browserVersion')}`;
      const ui = new UI(driver, server.base, slowMs);

      for (const scenario of story.scenarios) {
        const t0 = Date.now();
        let status = 'PASSED';
        let error = '';
        try {
          await scenario.run(ui);
        } catch (e) {
          status = 'FAILED';
          error = e.message;
        }
        // Captura automática de cada escenario (también cuando falla)
        try {
          const png = await driver.takeScreenshot();
          fs.writeFileSync(path.join(shotsDir, `${scenario.id}.png`), png, 'base64');
        } catch { /* si el navegador se cerró no hay captura */ }
        const durationMs = Date.now() - t0;
        results.push({ id: scenario.id, story: `${story.id} ${story.title}`, type: scenario.type, name: scenario.name, status, error, durationMs });
        console.log(`  ${status === 'PASSED' ? 'OK    ' : 'FALLO '} ${scenario.id} [${scenario.type}] ${scenario.name}${error ? `\n         ${error}` : ''}`);
      }
    } finally {
      await driver.quit();
      server.stop();
    }
  }

  const meta = { date: new Date().toLocaleString('es-DO'), browser, durationMs: Date.now() - startedAt };
  writeReport(results, reportsDir, meta);
  const failed = results.filter((r) => r.status !== 'PASSED').length;
  console.log(`\n${results.length - failed}/${results.length} pruebas aprobadas. Reporte: reports/report.html`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
