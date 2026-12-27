import { t, locale } from '../../Utils/i18n.js';
import {
   getSession,
   sendSignInEmail,
   parseSignInInput,
   verifySignIn,
   signOut,
   uploadBackup,
   downloadBackup
} from '../../Utils/cloud.js';

function errorMessage(error) {
   if (error.code === 'no_session') {
      return t('Tu sesión caducó. Vuelve a entrar.');
   }
   if (error.code === 'over_email_send_rate_limit' || error.status === 429) {
      return t('Demasiados intentos. Espera un rato y prueba otra vez.');
   }
   if (error.code === 'email_address_not_authorized') {
      return t('Este correo todavía no está autorizado para recibir el acceso.');
   }
   if (error.code === 'otp_expired') {
      return t('El código o enlace caducó o ya se usó. Pide otro.');
   }
   if (!error.status) {
      return t('Sin conexión. Prueba cuando tengas internet.');
   }
   return t('No se pudo completar. Intenta de nuevo.');
}

/**
 * Controla la tarjeta «Cuenta» de Perfil.
 * @param {HTMLElement} root tarjeta con los elementos data-cloud
 * @param {{ getBackup: () => Promise<object>, restore: (data: object) => Promise<void>, onUploaded: () => void }} actions
 */
export function mountCloudPanel(root, { getBackup, restore, onUploaded }) {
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
      el('signed-out').hidden = Boolean(session);
      el('signed-in').hidden = !session;
      el('who').textContent = session ? t('Sesión iniciada: {0}', session.email) : '';
   }

   // Una sola petición a la vez, con el error siempre a la vista.
   async function run(working, task) {
      if (busy) {
         return;
      }
      busy = true;
      say(working);
      try {
         say((await task()) ?? '');
      } catch (error) {
         console.error('cloudPanel:', error);
         say(errorMessage(error), true);
      } finally {
         busy = false;
         render();
      }
   }

   el('send').addEventListener('click', () => {
      const email = el('email').value.trim();
      if (!el('email').checkValidity() || !email) {
         say(t('Escribe un correo válido.'), true);
         return;
      }
      run(t('Enviando…'), async () => {
         await sendSignInEmail(email);
         el('code-step').hidden = false;
         return t('Revisa tu correo. Toca el enlace, o cópialo y pégalo aquí.');
      });
   });

   el('verify').addEventListener('click', () => {
      const payload = parseSignInInput(el('email').value.trim(), el('code').value);
      if (!payload) {
         say(t('Pega el enlace completo o el código del correo.'), true);
         return;
      }
      run(t('Comprobando…'), async () => {
         await verifySignIn(payload);
         el('code').value = '';
         el('code-step').hidden = true;
      });
   });

   el('upload').addEventListener('click', () => {
      if (!window.confirm(t('Se reemplazará el respaldo que tengas en la nube. ¿Continuar?'))) {
         return;
      }
      run(t('Subiendo…'), async () => {
         const when = await uploadBackup(await getBackup());
         onUploaded();
         return t('Respaldo guardado en la nube: {0}', new Date(when).toLocaleString(locale));
      });
   });

   el('download').addEventListener('click', () => {
      run(t('Descargando…'), async () => {
         const row = await downloadBackup();
         if (!row) {
            return t('Todavía no hay ningún respaldo en la nube.');
         }
         await restore(row.data);
      });
   });

   el('signout').addEventListener('click', () => run(t('Cerrando sesión…'), signOut));

   render();
}
