/**
 * Los datos siguen a la cuenta: copia completa que se sube tras cada cambio y se
 * baja cuando otro dispositivo guardó algo más nuevo. Si cambiaron ambos, decide
 * la persona: nunca se pisa nada sin preguntar.
 */
import { t } from '../../Utils/i18n.js';
import { getSession, remoteStamp, uploadBackup, downloadBackup, signIn, signOut } from '../../Utils/cloud.js';
import { exportAppData, importAppData } from './dataBackup.js';
import { markBackupDone } from './backupReminder.js';

const STATE_KEY = 'lc_sync';
const DELAY = 3000;
const WRITES = ['put', 'putAll', 'delete', 'clearStore', 'replaceStore', 'replaceAllStores'];
const CONTENT_STORES = ['domains', 'tasks', 'finances', 'shopping', 'notes', 'habits', 'vision'];

let storage = null;
let importing = false;
let timer = 0;
let queue = Promise.resolve();

export function readState() {
   try {
      return JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
   } catch {
      return {};
   }
}

function writeState(patch) {
   localStorage.setItem(STATE_KEY, JSON.stringify({ ...readState(), ...patch }));
   window.dispatchEvent(new CustomEvent('lc:sync'));
}

/** Qué hacer según lo que hay en la cuenta y en el dispositivo. */
export function decide({ remote, known, dirty, linked, hasData }) {
   if (!remote) {
      return 'push';
   }
   if (!linked) {
      return hasData ? 'choose' : 'pull';
   }
   if (remote !== known) {
      return dirty ? 'choose' : 'pull';
   }
   return dirty ? 'push' : 'none';
}

/** Al iniciar sesión manda la cuenta; si eso borra algo local, antes se pregunta. */
export function decideSignIn({ remote, linked, hasData }) {
   if (!remote || linked) {
      return 'sync';
   }
   return hasData ? 'confirm' : 'pull';
}

async function hasLocalData() {
   for (const name of CONTENT_STORES) {
      if ((await storage.getAll(name)).length) {
         return true;
      }
   }
   const methods = await storage.getAll('paymentMethods');
   return methods.some((method) => Number(method.balance) !== 0);
}

export function notify(text) {
   document.querySelector('.lc-undo')?.remove();
   const toast = document.createElement('div');
   toast.className = 'lc-undo';
   toast.setAttribute('role', 'status');
   toast.textContent = text;
   document.body.appendChild(toast);
   setTimeout(() => toast.remove(), 7000);
}

function askToChoose() {
   writeState({ conflict: true });
   notify(t('Hay dos versiones de tus datos. Elige cuál conservar en Perfil.'));
}

async function push(expected) {
   const session = getSession();
   // Se marca limpio antes de exportar: lo que cambie mientras tanto vuelve a marcarlo.
   writeState({ dirty: false });
   let stamp;
   try {
      stamp = await uploadBackup(await exportAppData(storage), expected);
   } catch (error) {
      writeState({ dirty: true });
      throw error;
   }
   if (!stamp) {
      writeState({ dirty: true });
      askToChoose();
      return;
   }
   markBackupDone();
   writeState({ userId: session.userId, stamp, conflict: false });
}

async function pull() {
   const row = await downloadBackup();
   if (!row) {
      return;
   }
   importing = true;
   try {
      await importAppData(storage, row.data);
   } finally {
      importing = false;
   }
   writeState({ userId: getSession().userId, stamp: row.updated_at, dirty: false, conflict: false });
   window.location.reload();
}

async function syncOnce() {
   const session = getSession();
   if (!storage || !session) {
      return;
   }
   const state = readState();
   const linked = state.userId === session.userId;
   if (state.conflict && linked) {
      return;
   }
   const remote = await remoteStamp();
   const action = decide({
      remote,
      known: state.stamp,
      dirty: Boolean(state.dirty),
      linked,
      hasData: linked ? true : await hasLocalData()
   });
   if (action === 'push') {
      await push(linked && remote ? remote : null);
   } else if (action === 'pull') {
      // Con un formulario abierto se espera: recargar borraría lo que se escribe.
      if (!document.querySelector('.modal-shell:not([hidden])')) {
         await pull();
      }
   } else if (action === 'choose') {
      writeState({ userId: session.userId });
      askToChoose();
   }
}

/** Una sola sincronización a la vez. Devuelve el error de esta vuelta, si lo hubo. */
function enqueue(task) {
   const run = queue.then(task);
   queue = run.catch(() => {});
   return run;
}

export function syncNow() {
   return enqueue(syncOnce);
}

function syncQuietly() {
   syncNow().catch((error) => console.warn('No se pudo sincronizar:', error));
}

/** @returns {Promise<boolean>} false si prefirió no reemplazar lo de este dispositivo. */
export function signInAndSync(email, password) {
   return enqueue(async () => {
      const session = await signIn(email, password);
      const remote = await remoteStamp();
      const linked = readState().userId === session.userId;
      const action = decideSignIn({ remote, linked, hasData: await hasLocalData() });
      if (action === 'sync') {
         await syncOnce();
         return true;
      }
      const question = t('Se mostrarán los datos de tu cuenta y se borrará lo que hay ahora en este dispositivo. ¿Continuar?');
      if (action === 'confirm' && !window.confirm(question)) {
         await signOut();
         return false;
      }
      await pull();
      return true;
   });
}

/** La persona eligió qué versión conservar. */
export function resolveConflict(keep) {
   return enqueue(async () => {
      if (keep === 'account') {
         await pull();
         return;
      }
      await push(null);
   });
}

export async function leaveAccount() {
   try {
      await syncNow();
   } catch {
      /* sin red: los cambios quedan marcados y suben al volver a entrar */
   }
   await signOut();
   window.dispatchEvent(new CustomEvent('lc:sync'));
}

function onWrite() {
   if (importing) {
      return;
   }
   if (!readState().dirty) {
      writeState({ dirty: true });
   }
   clearTimeout(timer);
   timer = setTimeout(syncQuietly, DELAY);
}

export function startSync(storageService) {
   if (!storageService || storage) {
      return;
   }
   storage = storageService;
   for (const name of WRITES) {
      const original = storage[name]?.bind(storage);
      if (original) {
         storage[name] = async (...args) => {
            const result = await original(...args);
            onWrite();
            return result;
         };
      }
   }
   window.addEventListener('online', syncQuietly);
   document.addEventListener('visibilitychange', syncQuietly);
   syncQuietly();
}
