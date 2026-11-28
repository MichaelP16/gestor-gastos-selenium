const assert = require('node:assert');

module.exports = {
  id: 'HU-03',
  title: 'Editar un gasto',
  scenarios: [
    {
      id: 'HU03-T01', type: 'Camino feliz',
      name: 'Editar monto y categoría de un gasto',
      async run(ui) {
        await ui.freshLogin();
        await ui.setBudget(2000);
        await ui.waitText('#stat-budget', (t) => t.replace(/[,\s]/g, '').includes('2000'));
        await ui.addExpense({ description: 'Taxi', amount: 300, category: 'Transporte' });
        await ui.waitRow('Taxi');
        await ui.rowAction('Taxi', 'edit');
        await ui.waitText('#form-title', (t) => t.includes('Editar'));
        await ui.type('#amount', 450);
        await ui.click('#category option[value="Otros"]');
        await ui.click('#submit-btn');
        await ui.waitUntil(async () => {
          const row = await ui.rowText('Taxi');
          return row.includes('450') && row.includes('Otros');
        }, 'La fila no se actualizó');
      },
    },
    {
      id: 'HU03-T02', type: 'Prueba negativa',
      name: 'Editar un gasto por encima del presupuesto es rechazado',
      async run(ui) {
        await ui.freshLogin();
        await ui.rowAction('Taxi', 'edit');
        await ui.type('#amount', 5000);
        await ui.click('#submit-btn');
        await ui.waitText('#error', (t) => t.includes('supera el presupuesto'));
        const row = await ui.rowText('Taxi');
        assert.ok(row.includes('450') && !row.replace(/[,\s]/g, '').includes('5000'), `El monto no debía cambiar: ${row}`);
      },
    },
    {
      id: 'HU03-T03', type: 'Prueba de límites',
      name: 'El monto mínimo permitido (0.01) se acepta y el 0 no',
      async run(ui) {
        await ui.freshLogin();
        await ui.rowAction('Taxi', 'edit');
        await ui.type('#amount', 0);
        assert.strictEqual(await ui.isValid('#amount'), false, 'El monto 0 debe ser inválido');
        await ui.type('#amount', '0.01');
        assert.strictEqual(await ui.isValid('#amount'), true, 'El monto 0.01 debe ser válido');
        await ui.click('#submit-btn');
        await ui.waitUntil(async () => (await ui.rowText('Taxi')).includes('0.01'), 'No se guardó el monto mínimo');
      },
    },
  ],
};
