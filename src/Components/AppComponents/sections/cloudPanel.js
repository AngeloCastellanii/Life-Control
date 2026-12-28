import { t, locale } from '../../Utils/i18n.js';
import {
   getSession,
   signIn,
   signUp,
   sendRecovery,
   parseEmailLink,
   openEmailLink,
   needsNewPassword,
   updatePassword
} from '../../Utils/cloud.js';
import { readState, syncNow, resolveConflict, leaveAccount } from './accountSync.js';

const MIN_PASSWORD = 8;

function errorMessage(error) {
   const known = {
      no_session: t('Tu sesión caducó. Vuelve a entrar.'),
      invalid_credentials: t('Correo o contraseña incorrectos.'),
      email_not_confirmed: t('Confirma tu correo con el enlace que te enviamos y luego entra.'),
      user_already_exists: t('Ese correo ya tiene cuenta. Entra o recupera la contraseña.'),
      weak_password: t('La contraseña es muy débil. Usa una más larga.'),
      same_password: t('Usa una contraseña distinta a la anterior.'),
      email_address_not_authorized: t('El servicio de correo todavía no puede enviar a esta dirección.'),
      otp_expired: t('El enlace caducó o ya se usó. Pide otro.')
   };
   if (known[error.code]) {
      return known[error.code];
   }
   if (error.status === 429) {
      return t('Demasiados intentos. Espera un rato y prueba otra vez.');
   }
   if (!error.status) {
      return t('Sin conexión. Prueba cuando tengas internet.');
   }
   return t('No se pudo completar. Intenta de nuevo.');
}

/** Controla la tarjeta «Cuenta» de Perfil. */
export function mountCloudPanel(root) {
   const el = (name) => root.querySelector(`[data-cloud="${name}"]`);
   const status = el('status');
   let creating = false;
   let busy = false;

   function say(text, isError = false) {
      status.textContent = text;
      status.hidden = !text;
      status.classList.toggle('settings-section__status--error', isError);
   }

   function render() {
      const session = getSession();
      const recovering = needsNewPassword();
      const state = readState();
      el('signed-out').hidden = Boolean(session);
      el('recovery').hidden = !recovering;
      el('signed-in').hidden = !session || recovering;
      el('submit').textContent = creating ? t('Crear cuenta') : t('Entrar');
      el('toggle').textContent = creating ? t('Ya tengo cuenta') : t('Crear una cuenta');
      el('forgot').hidden = creating;
      el('password').autocomplete = creating ? 'new-password' : 'current-password';
      if (!session) {
         return;
      }
      el('who').textContent = session.email;
      el('conflict').hidden = !state.conflict;
      el('sync').hidden = Boolean(state.conflict);
      el('saved').hidden = Boolean(state.conflict);
      if (state.conflict) {
         el('saved').textContent = '';
      } else if (state.dirty || !state.stamp) {
         el('saved').textContent = t('Hay cambios por guardar.');
      } else {
         el('saved').textContent = t('Guardado en tu cuenta: {0}', new Date(state.stamp).toLocaleString(locale));
      }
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

   function validEmail() {
      const input = el('email');
      input.value = input.value.trim();
      if (!input.value || !input.checkValidity()) {
         say(t('Escribe un correo válido.'), true);
         return null;
      }
      return input.value;
   }

   function validPassword(input) {
      if (input.value.length < MIN_PASSWORD) {
         say(t('La contraseña necesita al menos {0} caracteres.', MIN_PASSWORD), true);
         return null;
      }
      return input.value;
   }

   el('signed-out').addEventListener('submit', (event) => {
      event.preventDefault();
      const email = validEmail();
      const password = email && validPassword(el('password'));
      if (!password) {
         return;
      }
      run(creating ? t('Creando cuenta…') : t('Entrando…'), async () => {
         if (creating) {
            if (!(await signUp(email, password))) {
               creating = false;
               return t('Cuenta creada. Confírmala con el enlace de tu correo y luego entra.');
            }
         } else {
            await signIn(email, password);
         }
         el('password').value = '';
         await syncNow();
      });
   });

   el('toggle').addEventListener('click', () => {
      creating = !creating;
      say('');
      render();
   });

   el('forgot').addEventListener('click', () => {
      const email = validEmail();
      if (!email) {
         return;
      }
      run(t('Enviando…'), async () => {
         await sendRecovery(email);
         el('link-step').hidden = false;
         return t('Te enviamos un enlace. Ábrelo, o cópialo y pégalo aquí.');
      });
   });

   el('open-link').addEventListener('click', () => {
      const payload = parseEmailLink(el('link').value);
      if (!payload) {
         say(t('Pega el enlace completo del correo.'), true);
         return;
      }
      run(t('Comprobando…'), async () => {
         await openEmailLink(payload);
         el('link').value = '';
         el('link-step').hidden = true;
      });
   });

   el('recovery').addEventListener('submit', (event) => {
      event.preventDefault();
      const password = validPassword(el('new-password'));
      if (!password) {
         return;
      }
      run(t('Guardando…'), async () => {
         await updatePassword(password);
         el('new-password').value = '';
         await syncNow();
         return t('Contraseña actualizada.');
      });
   });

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
