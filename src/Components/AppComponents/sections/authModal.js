/**
 * Ventana de acceso: iniciar sesión, crear cuenta y recuperar la contraseña.
 * Es un <dialog> nativo: atrapa el foco, cierra con Escape y queda sobre todo.
 */
import { t, translateDom } from '../../Utils/i18n.js';
import { signUp, sendRecovery, verifyRecoveryCode, needsNewPassword, updatePassword } from '../../Utils/cloud.js';
import { signInAndSync, syncNow, notify } from './accountSync.js';

const MIN_PASSWORD = 8;

const VIEWS = {
   login: { title: 'Inicia sesión', lead: 'Verás los datos guardados en tu cuenta.', submit: 'Iniciar sesión' },
   signup: { title: 'Crea tu cuenta', lead: 'Lo que ya tienes en este dispositivo se guarda en ella.', submit: 'Crear cuenta' },
   forgot: { title: 'Recupera tu contraseña', lead: 'Te enviamos un correo para cambiarla.', submit: 'Enviar correo' },
   code: {
      title: 'Revisa tu correo',
      lead: 'Si trae un código, escríbelo aquí. Si trae un enlace, tócalo una sola vez y crea la contraseña en la página que se abre.',
      submit: 'Guardar contraseña'
   },
   password: { title: 'Contraseña nueva', lead: 'Elige la que usarás a partir de ahora.', submit: 'Guardar contraseña' }
};

export function errorMessage(error) {
   const known = {
      no_session: t('Tu sesión caducó. Vuelve a entrar.'),
      invalid_credentials: t('Correo o contraseña incorrectos. Si nunca creaste una contraseña, usa «Olvidé mi contraseña».'),
      over_email_send_rate_limit: t('Se alcanzó el límite de correos. Espera una hora y pide otro.'),
      email_not_confirmed: t('Confirma tu correo con el enlace que te enviamos y luego entra.'),
      user_already_exists: t('Ese correo ya tiene cuenta. Entra o recupera la contraseña.'),
      weak_password: t('La contraseña es muy débil. Usa una más larga.'),
      same_password: t('Usa una contraseña distinta a la anterior.'),
      email_address_not_authorized: t('El servicio de correo todavía no puede enviar a esta dirección.'),
      otp_expired: t('El código es incorrecto o caducó. Pide otro.')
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

const TEMPLATE = `
  <form class="lc-auth__body" novalidate>
    <header class="lc-auth__top">
      <span class="lc-auth__brand"><span class="lc-auth__logo" aria-hidden="true">LC</span>Life Control</span>
      <button type="button" class="lc-auth__close" data-auth="close">Cerrar</button>
    </header>
    <h2 class="lc-auth__title" id="lc-auth-title" data-auth="title"></h2>
    <p class="lc-auth__lead" data-auth="lead"></p>

    <label class="lc-auth__field" data-auth="email-field">
      <span class="lc-label">Correo</span>
      <input class="lc-input" type="email" autocomplete="username" inputmode="email" data-auth="email" />
    </label>
    <label class="lc-auth__field" data-auth="code-field">
      <span class="lc-label">Código del correo</span>
      <input class="lc-input lc-auth__code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" data-auth="code" />
    </label>
    <div class="lc-auth__field" data-auth="password-field">
      <label class="lc-label" for="lc-auth-password">Contraseña</label>
      <div class="lc-auth__password">
        <input class="lc-input" id="lc-auth-password" type="password" data-auth="password" />
        <button type="button" class="lc-auth__reveal" data-auth="reveal">Ver</button>
      </div>
    </div>
    <button type="button" class="lc-auth__link lc-auth__link--end" data-auth="forgot">Olvidé mi contraseña</button>

    <p class="lc-auth__status" data-auth="status" role="status" hidden></p>
    <button type="submit" class="lc-auth__submit" data-auth="submit"></button>

    <button type="button" class="lc-auth__link lc-auth__switch" data-auth="switch"></button>
  </form>`;

let dialog = null;

export function openAuth(mode = 'login') {
   dialog?.remove();
   dialog = document.createElement('dialog');
   dialog.className = 'lc-auth';
   dialog.setAttribute('aria-labelledby', 'lc-auth-title');
   dialog.innerHTML = TEMPLATE;
   translateDom(dialog);
   document.body.appendChild(dialog);
   wire(dialog, mode);
   dialog.showModal();
   dialog.querySelector(mode === 'password' ? '[data-auth="password"]' : '[data-auth="email"]').focus();
}

/** Si se llegó con un enlace de recuperación, se pide la contraseña nueva. */
export function initAuth() {
   if (needsNewPassword()) {
      openAuth('password');
   }
}

function wire(root, initial) {
   const el = (name) => root.querySelector(`[data-auth="${name}"]`);
   let mode = initial;
   let busy = false;

   function say(text, isError = false) {
      el('status').textContent = text;
      el('status').hidden = !text;
      el('status').classList.toggle('lc-auth__status--error', isError);
   }

   function render() {
      const view = VIEWS[mode];
      el('title').textContent = t(view.title);
      el('lead').textContent = t(view.lead);
      el('submit').textContent = t(view.submit);
      el('email-field').hidden = mode === 'password' || mode === 'code';
      el('code-field').hidden = mode !== 'code';
      el('password-field').hidden = mode === 'forgot';
      el('forgot').hidden = mode !== 'login';
      el('switch').hidden = mode === 'password';
      el('switch').textContent =
         mode === 'login' ? t('¿No tienes cuenta? Créala') : mode === 'signup' ? t('¿Ya tienes cuenta? Inicia sesión') : t('Volver a iniciar sesión');
      el('password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
   }

   function show(next) {
      mode = next;
      say('');
      render();
   }

   function close(message) {
      root.close();
      root.remove();
      window.dispatchEvent(new CustomEvent('lc:sync'));
      if (message) {
         notify(message);
      }
   }

   async function run(working, task) {
      if (busy) {
         return;
      }
      busy = true;
      el('submit').disabled = true;
      say(working);
      try {
         await task();
      } catch (error) {
         console.error('authModal:', error);
         say(errorMessage(error), true);
         window.dispatchEvent(new CustomEvent('lc:sync'));
      } finally {
         busy = false;
         el('submit').disabled = false;
      }
   }

   const actions = {
      async login(email, password) {
         if (await signInAndSync(email, password)) {
            close(t('Sesión iniciada.'));
         } else {
            say(t('No se cambió nada en este dispositivo.'));
         }
      },
      async signup(email, password) {
         if (await signUp(email, password)) {
            await syncNow();
            close(t('Cuenta creada. Tus datos quedaron guardados.'));
         } else {
            show('login');
            say(t('Cuenta creada. Confírmala con el enlace de tu correo y luego entra.'));
         }
      },
      async forgot(email) {
         await sendRecovery(email);
         show('code');
         el('code').focus();
      },
      async code(email, password) {
         try {
            await verifyRecoveryCode(email, el('code').value.trim());
            await updatePassword(password);
         } catch (error) {
            // El código ya se gastó: solo falta una contraseña que se acepte.
            if (needsNewPassword()) {
               show('password');
            }
            throw error;
         }
         await syncNow();
         close(t('Contraseña actualizada.'));
      },
      async password(_email, password) {
         await updatePassword(password);
         await syncNow();
         close(t('Contraseña actualizada.'));
      }
   };

   root.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      const email = el('email').value.trim();
      const password = el('password').value;
      if (mode !== 'password' && mode !== 'code' && (!email || !el('email').checkValidity())) {
         say(t('Escribe un correo válido.'), true);
         return;
      }
      if (mode === 'code' && !/^\d{6,10}$/.test(el('code').value.trim())) {
         say(t('Escribe el código numérico del correo.'), true);
         return;
      }
      if (mode !== 'forgot' && password.length < MIN_PASSWORD) {
         say(t('La contraseña necesita al menos {0} caracteres.', MIN_PASSWORD), true);
         return;
      }
      const working = { login: t('Entrando…'), signup: t('Creando cuenta…'), forgot: t('Enviando…'), password: t('Guardando…'), code: t('Comprobando…') };
      run(working[mode], () => actions[mode](email, password));
   });

   el('reveal').addEventListener('click', () => {
      const hidden = el('password').type === 'password';
      el('password').type = hidden ? 'text' : 'password';
      el('reveal').textContent = hidden ? t('Ocultar') : t('Ver');
   });
   el('forgot').addEventListener('click', () => show('forgot'));
   el('switch').addEventListener('click', () => show(mode === 'login' ? 'signup' : 'login'));
   el('close').addEventListener('click', () => close());
   root.addEventListener('cancel', () => root.remove());
   render();
}
