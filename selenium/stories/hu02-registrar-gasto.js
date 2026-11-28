const assert = require('node:assert');

module.exports = {
  id: 'HU-02',
  title: 'Registrar un gasto',
  scenarios: [
    {
      id: 'HU02-T01', type: 'Camino feliz',
      name: 'Registrar un gasto válido y verlo en la lista',
      async run(ui) {
        await ui.freshLogin();
        await ui.setBudget(1000);
        await ui.waitText('#stat-budget', (t) => t.replace(/[,\s]/g, '').includes('1000'));
        await ui.addExpense({ description: 'Almuerzo', amount: 250, category: 'Comida' });
        await ui.waitRow('Almuerzo');
        const row = await ui.rowText('Almuerzo');
        assert.ok(row.includes('Comida') && row.includes('250'), `Fila inesperada: ${row}`);
      },
    },
    {
      id: 'HU02-T02', type: 'Prueba negativa',
      name: 'Un gasto que supera el presupuesto es rechazado',
      async run(ui) {
        await ui.freshLogin();
        await ui.addExpense({ description: 'Compra grande', amount: 5000, category: 'Hogar' });
        await ui.waitText('#error', (t) => t.includes('supera el presupuesto'));
        assert.strictEqual((await ui.rows('Compra grande')).length, 0, 'El gasto rechazado no debe aparecer');
      },
    },
    {
      id: 'HU02-T03', type: 'Prueba de límites',
      name: 'Descripción limitada a 40 caracteres y gasto exacto al saldo disponible',
      async run(ui) {
        await ui.freshLogin();
        await ui.type('#description', 'x'.repeat(41));
        assert.strictEqual((await ui.value('#description')).length, 40, 'La descripción debe truncarse a 40 caracteres');
        // Disponible = 1000 - 250 = 750: se registra exactamente ese monto
        await ui.addExpense({ description: 'Limite exacto', amount: 750, category: 'Otros' });
        await ui.waitRow('Limite exacto');
        await ui.waitText('#stat-remaining', (t) => t.includes('0.00') && !t.includes('750'));
        assert.ok(!((await ui.attr('#stat-remaining', 'class')) || '').includes('over'), 'El saldo no debe marcarse en negativo');
      },
    },
  ],
};
