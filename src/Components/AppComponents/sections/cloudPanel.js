import { t, locale } from '../../Utils/i18n.js';
import { getSession } from '../../Utils/cloud.js';
import { readState, syncNow, resolveConflict, leaveAccount } from './accountSync.js';
import { openAuth, errorMessage } from './authModal.js';

/** Controla la tarjeta «Cuenta» de Perfil. */
export function mountCloudPanel(root) {
   const el = (name) => root.querySelector(`[data-cloud="${name}"]`);
   const status = el('status');
   let busy = false;

   function say(text, isError = false) {
      status.textContent = text;
      status.hidden = !text;
      status.classList.toggle('settings-section__status--error', isError);
   }

   function render() {
      const session = getSession();
      const state = readState();
      el('signed-out').hidden = Boolean(session);
      el('signed-in').hidden = !session;
      if (!session) {
         return;
      }
      el('who').textContent = session.email;
      el('conflict').hidden = !state.conflict;
      el('sync').hidden = Boolean(state.conflict);
      el('saved').hidden = Boolean(state.conflict);
      el('saved').textContent =
         state.dirty || !state.stamp
            ? t('Hay cambios por guardar.')
            : t('Guardado en tu cuenta: {0}', new Date(state.stamp).toLocaleString(locale));
   }

   // Una sola petición a la vez, con el error siempre a la vista.
   async function run(working, task) {
      if (busy) {
         return;
      }
      busy = true;
      say(working);
      try {
         await task();
         say('');
      } catch (error) {
         console.error('cloudPanel:', error);
         say(errorMessage(error), true);
      } finally {
         busy = false;
         render();
      }
   }

   el('login').addEventListener('click', () => openAuth('login'));
   el('signup').addEventListener('click', () => openAuth('signup'));
   el('sync').addEventListener('click', () => run(t('Sincronizando…'), syncNow));
   el('use-account').addEventListener('click', () => {
      if (window.confirm(t('Se reemplazará lo de este dispositivo con lo de tu cuenta. ¿Continuar?'))) {
         run(t('Descargando…'), () => resolveConflict('account'));
      }
   });
   el('use-device').addEventListener('click', () => {
      if (window.confirm(t('Se reemplazará lo de tu cuenta con lo de este dispositivo. ¿Continuar?'))) {
         run(t('Subiendo…'), () => resolveConflict('device'));
      }
   });
   el('signout').addEventListener('click', () => run(t('Cerrando sesión…'), leaveAccount));

   // La tarjeta puede salir del DOM: el aviso global no debe tocarla después.
   window.addEventListener('lc:sync', () => root.isConnected && render());
   render();
}
