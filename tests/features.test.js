import test from 'node:test';
import assert from 'node:assert/strict';
import ShoppingService from '../src/Components/Service/ShoppingService/ShoppingService.js';
import FinanceService from '../src/Components/Service/FinanceService/FinanceService.js';
import PaymentMethodService from '../src/Components/Service/PaymentMethodService/PaymentMethodService.js';
import VisionService from '../src/Components/Service/VisionService/VisionService.js';
import { addDays, todayISO } from '../src/Components/AppComponents/sections/plannerDates.js';
import { isBackupDue } from '../src/Components/AppComponents/sections/backupReminder.js';
import { fitWithin } from '../src/Components/AppComponents/sections/imageResize.js';
import { weeklySummary } from '../src/Components/AppComponents/sections/statsSummary.js';
import { captureChange } from '../src/Components/AppComponents/sections/undo.js';
import { downloadJsonBackup } from '../src/Components/AppComponents/sections/dataBackup.js';

function fakeStorage() {
   const data = new Map();
   const store = (name) => data.get(name) ?? data.set(name, new Map()).get(name);
   return {
      db: {},
      async init() {},
      async getAll(name) {
         return structuredClone([...store(name).values()]);
      },
      async put(name, item) {
         store(name).set(item.id, structuredClone(item));
         return item;
      },
      async delete(name, id) {
         store(name).delete(id);
         return true;
      }
   };
}

async function setup() {
   const storage = fakeStorage();
   const services = { 'storage-service': storage };
   let state = {};
   globalThis.slice = {
      getComponent: (id) => services[id] ?? null,
      context: {
         getState: () => state,
         setState: (_name, update) => {
            state = update(state);
         }
      },
      events: { emit() {} }
   };
   for (const [id, Service] of [
      ['payment-method-service', PaymentMethodService],
      ['finance-service', FinanceService],
      ['shopping-service', ShoppingService],
      ['vision-service', VisionService]
   ]) {
      services[id] = new Service();
      await services[id].init();
   }
   return { storage, get: (id) => services[id] };
}

const balance = (app) => app.get('payment-method-service').getAll().reduce((sum, m) => sum + m.balance, 0);

test('desmarcar una compra el mismo día la deja pendiente y devuelve el dinero', async () => {
   const app = await setup();
   await app.get('payment-method-service').create({ name: 'Efectivo', balance: 100 });
   const shopping = app.get('shopping-service');
   const item = await shopping.create({ name: 'Café', frequency: 'weekly', price: 8 });

   await shopping.toggleChecked(item.id, true);
   assert.equal(balance(app), 92);
   await shopping.toggleChecked(item.id, false);

   assert.equal(shopping.getById(item.id).checked, false);
   assert.equal(balance(app), 100);
   assert.equal(app.get('finance-service').getAll().length, 0);

   await shopping.toggleChecked(item.id, true);
   assert.equal(balance(app), 92);
});

test('desmarcar otro día repone el artículo sin borrar el gasto ya hecho', async () => {
   const app = await setup();
   await app.get('payment-method-service').create({ name: 'Efectivo', balance: 100 });
   const shopping = app.get('shopping-service');
   const item = await shopping.create({ name: 'Café', frequency: 'weekly', price: 8 });
   await shopping.toggleChecked(item.id, true);

   const yesterday = addDays(todayISO(), -1);
   await app.storage.put('shopping', { ...shopping.getById(item.id), lastDoneAt: yesterday, lastFinanceAt: yesterday });
   await shopping.syncToContext();
   await shopping.toggleChecked(item.id, false);

   assert.equal(shopping.getById(item.id).checked, false);
   assert.equal(balance(app), 92);
});

test('cada foto guarda su nombre', async () => {
   const app = await setup();
   const goal = await app.get('vision-service').create({ title: 'M', images: ['a', 'b'], captions: [' Japón ', ''] });
   assert.deepEqual(goal.captions, ['Japón', '']);
   await app.get('vision-service').toggleImageDone(goal.id, 0);
   assert.deepEqual(app.get('vision-service').getById(goal.id).captions, ['Japón', '']);
});

test('el aviso de respaldo sale tras 30 días y se puede posponer', () => {
   const day = 86400000;
   const now = 100 * day;
   assert.equal(isBackupDue({ firstSeenAt: now - 29 * day }, now), false);
   assert.equal(isBackupDue({ firstSeenAt: now - 31 * day }, now), true);
   assert.equal(isBackupDue({ firstSeenAt: 0, lastBackupAt: now - 5 * day }, now), false);
   assert.equal(isBackupDue({ firstSeenAt: 0, lastBackupAt: now - 40 * day, snoozedUntil: now + day }, now), false);
});

test('las fotos grandes se reducen sin deformarse y las pequeñas no se amplían', () => {
   assert.deepEqual(fitWithin(4000, 3000, 1280), { width: 1280, height: 960 });
   assert.deepEqual(fitWithin(3000, 4000, 1280), { width: 960, height: 1280 });
   assert.deepEqual(fitWithin(600, 400, 1280), { width: 600, height: 400 });
});

test('el resumen semanal cuenta solo de lunes a hoy', () => {
   // 2026-03-18 es miércoles; la semana empieza el 16.
   const summary = weeklySummary(
      {
         tasks: [
            { completed: true, completedAt: '2026-03-16' },
            { completed: true, completedAt: '2026-03-15' },
            { completed: false }
         ],
         finances: [
            { type: 'pay', settled: true, settledAt: '2026-03-17', amount: 10 },
            { type: 'receive', settled: true, settledAt: '2026-03-18', amount: 25 },
            { type: 'pay', settled: true, settledAt: '2026-03-10', amount: 99 },
            { type: 'pay', settled: false, dueDate: '2026-03-17', amount: 99 }
         ],
         habits: [
            { name: 'Leer', doneDates: ['2026-03-15', '2026-03-16', '2026-03-17', '2026-03-18'] },
            { name: 'Pausado', paused: true, doneDates: ['2026-03-18'] }
         ]
      },
      '2026-03-18'
   );
   assert.equal(summary.tasksDone, 1);
   assert.equal(summary.spent, 10);
   assert.equal(summary.received, 25);
   assert.deepEqual(summary.habits, [{ name: 'Leer', done: 3, streak: 4 }]);
});

test('deshacer un borrado recupera el movimiento y el saldo', async () => {
   const app = await setup();
   const method = await app.get('payment-method-service').create({ name: 'Efectivo', balance: 100 });
   const finance = app.get('finance-service');
   const item = await finance.create({ description: 'Luz', amount: 30, type: 'pay', accountId: method.id });
   await finance.toggleSettled(item.id, true);

   const undo = await captureChange(app.storage, ['paymentMethods', 'finances'], () => finance.remove(item.id));
   assert.equal((await app.storage.getAll('paymentMethods'))[0].balance, 100);

   assert.equal(await undo(), true);
   assert.equal((await app.storage.getAll('paymentMethods'))[0].balance, 70);
   assert.equal((await app.storage.getAll('finances')).length, 1);
});

test('deshacer no pisa cambios hechos después del borrado', async () => {
   const storage = fakeStorage();
   await storage.put('notes', { id: 'a', title: 'uno' });
   await storage.put('notes', { id: 'b', title: 'dos' });
   const undo = await captureChange(storage, ['notes'], async () => {
      await storage.delete('notes', 'a');
      await storage.put('notes', { id: 'b', title: 'tocada por el borrado' });
   });
   await storage.put('notes', { id: 'b', title: 'editada después' });

   assert.equal(await undo(), false);
   assert.equal((await storage.getAll('notes')).length, 1);
});

test('si compartir el respaldo falla, se descarga', async () => {
   let clicked = 0;
   Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
         canShare: () => true,
         share: async () => {
            throw Object.assign(new Error('no'), { name: 'NotAllowedError' });
         }
      }
   });
   globalThis.document = {
      createElement: () => ({ style: {}, click: () => clicked++, remove() {} }),
      body: { appendChild() {} }
   };
   URL.createObjectURL = () => 'blob:x';
   URL.revokeObjectURL = () => {};

   assert.equal(await downloadJsonBackup({ stores: {} }), 'download');
   assert.equal(clicked, 1);

   navigator.share = async () => {
      throw Object.assign(new Error('cancel'), { name: 'AbortError' });
   };
   await assert.rejects(downloadJsonBackup({ stores: {} }), { name: 'AbortError' });
});

test('solo se admite el enlace completo del correo', async () => {
   const { parseEmailLink } = await import('../src/Components/Utils/cloud.js');
   assert.deepEqual(parseEmailLink('https://x.supabase.co/auth/v1/verify?token=abc&type=recovery'), { type: 'recovery', token_hash: 'abc' });
   assert.equal(parseEmailLink('hola'), null);
});

test('al iniciar sesión manda la cuenta y se pregunta antes de borrar', async () => {
   const { decideSignIn } = await import('../src/Components/AppComponents/sections/accountSync.js');
   assert.equal(decideSignIn({ remote: null, linked: false, hasData: true }), 'sync');
   assert.equal(decideSignIn({ remote: 'r1', linked: true, hasData: true }), 'sync');
   assert.equal(decideSignIn({ remote: 'r1', linked: false, hasData: true }), 'confirm');
   assert.equal(decideSignIn({ remote: 'r1', linked: false, hasData: false }), 'pull');
});

test('la sincronización nunca pisa datos sin preguntar', async () => {
   const { decide } = await import('../src/Components/AppComponents/sections/accountSync.js');
   const base = { remote: 'r1', known: 'r1', dirty: false, linked: true, hasData: true };
   assert.equal(decide({ ...base, remote: null }), 'push');
   assert.equal(decide(base), 'none');
   assert.equal(decide({ ...base, dirty: true }), 'push');
   assert.equal(decide({ ...base, remote: 'r2' }), 'pull');
   assert.equal(decide({ ...base, remote: 'r2', dirty: true }), 'choose');
   assert.equal(decide({ ...base, linked: false }), 'choose');
   assert.equal(decide({ ...base, linked: false, hasData: false }), 'pull');
});
