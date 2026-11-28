const assert = require('node:assert');
const { By } = require('selenium-webdriver');

module.exports = {
  id: 'HU-04',
  title: 'Eliminar un gasto',
  scenarios: [
    {
      id: 'HU04-T01', type: 'Camino feliz',
      name: 'Eliminar un gasto confirmando el diálogo',
      async run(ui) {
        await ui.freshLogin();
        await ui.setBudget(1000);
        await ui.waitText('#stat-budget', (t) => t.replace(/[,\s]/g, '').includes('1000'));
        await ui.addExpense({ description: 'Cine', amount: 200, category: 'Entretenimiento' });
        await ui.waitRow('Cine');
        await ui.addExpense({ description: 'Cafe', amount: 50, category: 'Comida' });
        await ui.waitRow('Cafe');
        await ui.rowAction('Cine', 'delete');
        await ui.answerConfirm(true);
        await ui.waitNoRow('Cine');
        assert.strictEqual((await ui.rows('Cafe')).length, 1, 'Los demás gastos deben conservarse');
      },
    },
    {
      id: 'HU04-T02', type: 'Prueba negativa',
      name: 'Cancelar el diálogo de confirmación no elimina el gasto',
      async run(ui) {
        await ui.freshLogin();
        await ui.rowAction('Cafe', 'delete');
        await ui.answerConfirm(false);
        assert.strictEqual((await ui.rows('Cafe')).length, 1, 'El gasto debe seguir en la lista');
      },
    },
    {
      id: 'HU04-T03', type: 'Prueba de límites',
      name: 'Eliminar el último gasto deja la lista vacía con su mensaje',
      async run(ui) {
        await ui.freshLogin();
        await ui.rowAction('Cafe', 'delete');
        await ui.answerConfirm(true);
        await ui.waitNoRow('Cafe');
        await ui.waitText('#empty', (t) => t.includes('No hay gastos registrados'));
        assert.strictEqual((await ui.driver.findElements(By.css('#list tr'))).length, 0, 'La tabla debe quedar sin filas');
      },
    },
  ],
};
