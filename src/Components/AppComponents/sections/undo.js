import { t } from '../../Utils/i18n.js';
import { reloadAllServicesFromStorage, STORE_NAMES } from './dataBackup.js';

const VISIBLE_MS = 7000;

async function snapshot(storage, stores) {
   const result = new Map();
   for (const store of stores) {
      for (const item of await storage.getAll(store)) {
         result.set(`${store}\n${item.id}`, { store, item, json: JSON.stringify(item) });
      }
   }
   return result;
}

/**
 * Ejecuta `action` y devuelve cómo revertir solo los registros que cambió.
 * La reversión no hace nada si alguno de ellos volvió a cambiar después.
 */
export async function captureChange(storage, stores, action) {
   const before = await snapshot(storage, stores);
   await action();
   const after = await snapshot(storage, stores);
   const changed = [...new Set([...before.keys(), ...after.keys()])].filter(
      (key) => before.get(key)?.json !== after.get(key)?.json
   );

   return async () => {
      const current = await snapshot(storage, stores);
      if (changed.some((key) => current.get(key)?.json !== after.get(key)?.json)) {
         return false;
      }
      for (const key of changed) {
         const previous = before.get(key);
         if (previous) {
            await storage.put(previous.store, previous.item);
         } else {
            const added = after.get(key);
            await storage.delete(added.store, added.item.id);
         }
      }
      return true;
   };
}

let toast = null;
let timer = 0;

function hideToast() {
   clearTimeout(timer);
   toast?.remove();
   toast = null;
}

function showToast(message, onUndo) {
   hideToast();
   toast = document.createElement('div');
   toast.className = 'lc-undo';
   toast.setAttribute('role', 'status');

   const text = document.createElement('span');
   text.textContent = message;
   toast.appendChild(text);

   if (onUndo) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lc-undo__button';
      button.textContent = t('Deshacer');
      button.addEventListener('click', onUndo);
      toast.appendChild(button);
   }

   document.body.appendChild(toast);
   timer = setTimeout(hideToast, VISIBLE_MS);
}

/** Borra con opción de deshacer. Devuelve lo que devuelva `action`. */
export async function removeWithUndo(message, action) {
   const storage = slice.getComponent('storage-service');
   let result;
   const undo = await captureChange(storage, STORE_NAMES, async () => {
      result = await action();
   });
   if (result === false || result === null) {
      return result;
   }
   showToast(message, async () => {
      hideToast();
      const restored = await undo();
      await reloadAllServicesFromStorage();
      if (!restored) {
         showToast(t('No se pudo deshacer: los datos cambiaron.'));
      }
   });
   return result;
}
