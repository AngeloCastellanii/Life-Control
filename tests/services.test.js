import test from 'node:test';
import assert from 'node:assert/strict';
import TimeBlockService from '../src/Components/Service/TimeBlockService/TimeBlockService.js';
import TaskService from '../src/Components/Service/TaskService/TaskService.js';
import VisionService from '../src/Components/Service/VisionService/VisionService.js';

function fakeStorage() {
   const data = new Map();
   const store = (name) => {
      if (!data.has(name)) {
         data.set(name, new Map());
      }
      return data.get(name);
   };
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

function setup() {
   const storage = fakeStorage();
   let state = {};
   globalThis.slice = {
      getComponent: (id) => (id === 'storage-service' ? storage : null),
      context: {
         getState: () => state,
         setState: (_name, update) => {
            state = update(state);
         }
      },
      events: { emit() {} }
   };
   return storage;
}

async function start(Service) {
   const service = new Service();
   await service.init();
   return service;
}

test('los bloques por defecto borrados o renombrados no vuelven al reiniciar', async () => {
   setup();
   const first = await start(TimeBlockService);
   assert.equal(first.getAll().length, 3);

   const [manana, tarde] = first.getAll();
   await first.remove(manana.id);
   await first.edit(tarde.id, { label: 'Estudio', start: tarde.start, end: tarde.end });

   const second = await start(TimeBlockService);
   assert.deepEqual(second.getAll().map((block) => block.label).sort(), ['Estudio', 'Noche']);
});

test('desmarcar y volver a marcar una tarea recurrente no la duplica', async () => {
   setup();
   const service = await start(TaskService);
   const task = await service.create({ title: 'Regar', domainId: 'd', recurrence: 'daily', dueDate: '2026-03-10' });

   await service.toggleComplete(task.id, true);
   await service.toggleComplete(task.id, false);
   await service.toggleComplete(task.id, true);

   assert.equal(service.getAll().length, 2);
});

test('una tarea completada antes de este cambio tampoco duplica su siguiente', async () => {
   const storage = setup();
   const service = await start(TaskService);
   const task = await service.create({ title: 'Regar', domainId: 'd', recurrence: 'daily', dueDate: '2026-03-10' });
   await service.toggleComplete(task.id, true);

   const legacy = { ...service.getById(task.id) };
   delete legacy.nextOccurrenceId;
   await storage.put('tasks', legacy);
   await service.syncToContext();

   await service.toggleComplete(task.id, false);
   await service.toggleComplete(task.id, true);

   assert.equal(service.getAll().length, 2);
});

test('la siguiente tarea recurrente genera a su vez la que le sigue', async () => {
   setup();
   const service = await start(TaskService);
   const task = await service.create({ title: 'Regar', domainId: 'd', recurrence: 'daily', dueDate: '2026-03-10' });

   await service.toggleComplete(task.id, true);
   const next = service.getAll().find((item) => !item.completed);
   await service.toggleComplete(next.id, true);

   assert.deepEqual(service.getAll().map((item) => item.dueDate).sort(), ['2026-03-10', '2026-03-11', '2026-03-12']);
});

test('cada foto de una meta se tacha por separado y persiste', async () => {
   setup();
   const service = await start(VisionService);
   const goal = await service.create({ title: 'Viajar', images: ['a', 'b', 'c', 'd'] });
   assert.deepEqual(goal.imagesDone, [false, false, false, false]);

   await service.toggleImageDone(goal.id, 1);
   await service.toggleImageDone(goal.id, 3);
   await service.toggleImageDone(goal.id, 3);

   const reloaded = await start(VisionService);
   assert.deepEqual(reloaded.getById(goal.id).imagesDone, [false, true, false, false]);
   assert.equal(reloaded.getById(goal.id).achieved, false);
});

test('las metas guardadas antes aparecen con las fotos sin tachar', async () => {
   const storage = setup();
   await storage.put('vision', { id: 'old', title: 'Meta antigua', image: 'a' });
   const service = await start(VisionService);

   assert.deepEqual(service.getById('old').imagesDone, [false]);
});

test('ningún servicio usa update(): Slice 4 lo reserva y le pasa un solo argumento', async () => {
   const { readdir, readFile } = await import('node:fs/promises');
   const root = new URL('../src/Components/Service/', import.meta.url);
   for (const name of await readdir(root)) {
      const source = await readFile(new URL(`${name}/${name}.js`, root), 'utf8');
      assert.doesNotMatch(source, /^\s*(async\s+)?update\s*\(/m, name);
   }
});
