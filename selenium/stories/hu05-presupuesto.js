const assert = require('node:assert');

module.exports = {
  id: 'HU-05',
  title: 'Definir el presupuesto mensual',
  scenarios: [
    {
      id: 'HU05-T01', type: 'Camino feliz',
      name: 'Definir un presupuesto y ver el saldo disponible',
      async run(ui) {
        await ui.freshLogin();
        await ui.setBudget(500);
        await ui.waitText('#stat-budget', (t) => t.includes('500'));
        await ui.waitText('#stat-remaining', (t) => t.includes('500'));
      },
    },
    {
      id: 'HU05-T02', type: 'Prueba negativa',
      name: 'No se permite un presupuesto menor que lo ya gastado',
      async run(ui) {
        await ui.freshLogin();
        await ui.addExpense({ description: 'Gasto base', amount: 300, category: 'Hogar' });
        await ui.waitRow('Gasto base');
        await ui.setBudget(200);
        await ui.waitText('#error', (t) => t.includes('no puede ser menor'));
        assert.ok((await ui.text('#stat-budget')).includes('500'), 'El presupuesto debe seguir en 500');
      },
    },
    {
      id: 'HU05-T03', type: 'Prueba de límites',
      name: 'Un presupuesto igual a lo gastado se acepta y deja saldo 0',
      async run(ui) {
        await ui.freshLogin();
        await ui.setBudget(300);
        await ui.waitText('#stat-budget', (t) => t.includes('300'));
        await ui.waitText('#stat-remaining', (t) => t.includes('0.00'));
        assert.ok(!((await ui.attr('#stat-remaining', 'class')) || '').includes('over'), 'El saldo 0 no es negativo');
      },
    },
  ],
};
