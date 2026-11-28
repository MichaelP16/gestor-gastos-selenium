const assert = require('node:assert');
const { By, until } = require('selenium-webdriver');

module.exports = {
  id: 'HU-01',
  title: 'Iniciar sesión',
  scenarios: [
    {
      id: 'HU01-T01', type: 'Camino feliz',
      name: 'Inicio de sesión con credenciales válidas',
      async run(ui) {
        await ui.freshLogin();
        assert.strictEqual(await ui.driver.getCurrentUrl(), `${ui.base}/`);
        assert.ok(await ui.displayed('#logout-btn'), 'Debe verse el botón Cerrar sesión');
        assert.strictEqual(await ui.text('h1'), 'Gestor de Gastos');
      },
    },
    {
      id: 'HU01-T02', type: 'Prueba negativa',
      name: 'Contraseña incorrecta muestra error y no da acceso',
      async run(ui) {
        await ui.open('/login.html');
        await ui.driver.manage().deleteAllCookies();
        await ui.open('/login.html');
        await ui.login('admin', 'clave-incorrecta');
        await ui.waitText('#login-error', (t) => t.includes('incorrectos'));
        assert.ok((await ui.driver.getCurrentUrl()).includes('/login.html'), 'Debe permanecer en el login');
        // Sin sesión, la página principal redirige al login
        await ui.open('/');
        await ui.driver.wait(until.urlContains('/login.html'), 5000, 'Debió redirigir al login');
      },
    },
    {
      id: 'HU01-T03', type: 'Prueba de límites',
      name: 'Usuario de 21 caracteres es rechazado; de 20 caracteres se valida normal',
      async run(ui) {
        await ui.open('/login.html');
        await ui.driver.manage().deleteAllCookies();
        await ui.open('/login.html');
        await ui.login('a'.repeat(21), 'x');
        await ui.waitText('#login-error', (t) => t.includes('no puede superar los 20 caracteres'));
        await ui.login('a'.repeat(20), 'x');
        await ui.waitText('#login-error', (t) => t.includes('incorrectos'), 'Con 20 caracteres debe llegar a validar credenciales');
        assert.ok((await ui.driver.getCurrentUrl()).includes('/login.html'));
      },
    },
  ],
};
