// Fechas en hora local. Venezuela es UTC-4: desde las 8 p. m. la fecha UTC ya es mañana.
process.env.TZ = 'America/Caracas';

import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

const TODAY = '2026-03-15';
mock.timers.enable({ apis: ['Date'], now: new Date('2026-03-15T21:30:00-04:00') });

const base = '../src/Components';
const shopping = await import(`${base}/Service/ShoppingService/ShoppingService.js`);
const shoppingDue = await import(`${base}/AppComponents/sections/shoppingDue.js`);
const { default: FinanceService } = await import(`${base}/Service/FinanceService/FinanceService.js`);
const { default: TaskService } = await import(`${base}/Service/TaskService/TaskService.js`);

const financeWith = (finances) => {
   globalThis.slice = { context: { getState: () => ({ finances }) } };
   return new FinanceService();
};

test('compras: hoy es la fecha local', () => {
   assert.equal(shopping.todayISO(), TODAY);
   assert.equal(shoppingDue.getDueStatus({ nextDueAt: TODAY }).state, 'today');
});

test('finanzas: un pago de hoy no aparece como vencido de mañana', () => {
   const service = financeWith([{ id: 'a', dueDate: '2026-03-16', settled: false }]);
   assert.deepEqual(service.getUpcoming({ withinDays: 0 }), []);
});

test('finanzas: lo vencido se arrastra al día de hoy', () => {
   const service = financeWith([{ id: 'a', dueDate: '2026-03-14', settled: false }]);
   assert.equal(service.getDueOnDate(TODAY).length, 1);
});

test('tareas: la de mañana no avisa hoy', () => {
   const service = new TaskService();
   service.getAll = () => [{ id: 'a', dueDate: '2026-03-16' }];
   assert.deepEqual(service.getDueReminders(), []);
});

test('compras: sumar un mes no se salta febrero', () => {
   assert.equal(shopping.addPeriod('2026-01-31', 'monthly'), '2026-02-28');
   assert.equal(shopping.addPeriod('2028-02-29', 'yearly'), '2029-02-28');
   assert.equal(shopping.addPeriod(TODAY, 'daily'), '2026-03-16');
   assert.equal(shopping.addPeriod(TODAY, 'weekly'), '2026-03-22');
});

test('tareas recurrentes: la mensual de fin de mes cae en fin de mes', async () => {
   const saved = [];
   globalThis.slice = { getComponent: () => null, events: { emit() {} } };
   const service = new TaskService();
   service.storage = { getAll: async () => [], put: async (_store, item) => saved.push(item) };
   service.syncToContext = async () => {};
   await service.spawnNextOccurrence({ recurrence: 'monthly', startDate: '2026-01-31', dueDate: '2026-01-31' });
   assert.equal(saved[0].dueDate, '2026-02-28');
});
