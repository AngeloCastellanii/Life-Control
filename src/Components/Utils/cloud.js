/**
 * Cuenta y respaldo en Supabase con fetch, sin librería.
 * La clave publicable puede estar en el cliente: el acceso lo limitan las reglas (RLS).
 */
const URL_BASE = 'https://hlakebjcwcwcqmwvwwud.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_GP_JeLgKevlk3jcMBKzjGA_ay2yH2bJ';
const SESSION_KEY = 'lc_session';
const RECOVERY_KEY = 'lc_recovery';

export function getSession() {
   try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
   } catch {
      return null;
   }
}

function saveSession(data) {
   const session = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + Number(data.expires_in || 3600) * 1000,
      email: data.user?.email ?? claim(data.access_token, 'email'),
      userId: data.user?.id ?? claim(data.access_token, 'sub')
   };
   localStorage.setItem(SESSION_KEY, JSON.stringify(session));
   return session;
}

function claim(token, name) {
   try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(part))[name] ?? '';
   } catch {
      return '';
   }
}

export class CloudError extends Error {
   constructor(status, code, message) {
      super(message || code || `HTTP ${status}`);
      this.status = status;
      this.code = code;
   }
}

async function request(path, { token, headers, body, ...options } = {}) {
   const response = await fetch(URL_BASE + path, {
      ...options,
      headers: {
         apikey: PUBLISHABLE_KEY,
         'Content-Type': 'application/json',
         ...(token ? { Authorization: `Bearer ${token}` } : {}),
         ...headers
      },
      body: body ? JSON.stringify(body) : undefined
   });
   const text = await response.text();
   const data = text ? JSON.parse(text) : null;
   if (!response.ok) {
      throw new CloudError(response.status, data?.error_code ?? data?.code, data?.msg ?? data?.message);
   }
   return data;
}

/** El enlace del correo vuelve a la app con los tokens en el fragmento de la URL. */
export function consumeAuthRedirect() {
   const params = new URLSearchParams(window.location.hash.slice(1));
   if (!params.get('access_token') && !params.get('error_description')) {
      return;
   }
   if (params.get('access_token')) {
      saveSession({
         access_token: params.get('access_token'),
         refresh_token: params.get('refresh_token'),
         expires_in: params.get('expires_in')
      });
      if (params.get('type') === 'recovery') {
         localStorage.setItem(RECOVERY_KEY, '1');
      }
   }
   window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

const backHere = () => encodeURIComponent(`${window.location.origin}/settings`);

/** @returns {Promise<boolean>} true si ya quedó dentro; false si falta confirmar el correo. */
export async function signUp(email, password) {
   const data = await request(`/auth/v1/signup?redirect_to=${backHere()}`, { method: 'POST', body: { email, password } });
   if (data.access_token) {
      saveSession(data);
      return true;
   }
   // Supabase responde «bien» a un correo ya registrado, pero sin identidades.
   if (Array.isArray(data.identities) && data.identities.length === 0) {
      throw new CloudError(422, 'user_already_exists');
   }
   return false;
}

export async function signIn(email, password) {
   return saveSession(await request('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }));
}

export function sendRecovery(email) {
   return request(`/auth/v1/recover?redirect_to=${backHere()}`, { method: 'POST', body: { email } });
}

/**
 * Enlace copiado del correo. Pegarlo sirve en la app instalada, donde tocarlo
 * abriría el navegador en su lugar.
 */
export function parseEmailLink(input) {
   try {
      const link = new URL(String(input ?? '').trim());
      const token = link.searchParams.get('token');
      return token ? { type: link.searchParams.get('type') || 'recovery', token_hash: token } : null;
   } catch {
      return null;
   }
}

export async function openEmailLink(payload) {
   saveSession(await request('/auth/v1/verify', { method: 'POST', body: payload }));
   if (payload.type === 'recovery') {
      localStorage.setItem(RECOVERY_KEY, '1');
   }
}

export function needsNewPassword() {
   return Boolean(getSession()) && localStorage.getItem(RECOVERY_KEY) === '1';
}

export async function updatePassword(password) {
   await request('/auth/v1/user', { method: 'PUT', token: await accessToken(), body: { password } });
   localStorage.removeItem(RECOVERY_KEY);
}

async function accessToken() {
   const session = getSession();
   if (!session) {
      throw new CloudError(401, 'no_session');
   }
   if (session.expiresAt - Date.now() > 60_000) {
      return session.accessToken;
   }
   try {
      const data = await request('/auth/v1/token?grant_type=refresh_token', {
         method: 'POST',
         body: { refresh_token: session.refreshToken }
      });
      return saveSession(data).accessToken;
   } catch (error) {
      // Sesión revocada o caducada. Un fallo de red no cierra la sesión.
      if (error.status === 400 || error.status === 401) {
         localStorage.removeItem(SESSION_KEY);
         throw new CloudError(401, 'no_session');
      }
      throw error;
   }
}

export async function signOut() {
   try {
      await request('/auth/v1/logout?scope=local', { method: 'POST', token: await accessToken() });
   } catch {
      /* aunque falle la red, se cierra en este dispositivo */
   }
   localStorage.removeItem(SESSION_KEY);
   localStorage.removeItem(RECOVERY_KEY);
}

/** @returns {Promise<string|null>} fecha del respaldo de la cuenta, o null si no hay. */
export async function remoteStamp() {
   const rows = await request('/rest/v1/backups?select=updated_at', { token: await accessToken() });
   return rows[0]?.updated_at ?? null;
}

/**
 * Guarda el respaldo. Con `expected` solo escribe si nadie lo cambió desde entonces.
 * @returns {Promise<string|null>} la nueva fecha, o null si otro dispositivo se adelantó.
 */
export async function uploadBackup(data, expected = null) {
   const token = await accessToken();
   const rows = expected
      ? await request(
           `/rest/v1/backups?user_id=eq.${getSession().userId}&updated_at=eq.${encodeURIComponent(expected)}&select=updated_at`,
           { method: 'PATCH', token, headers: { Prefer: 'return=representation' }, body: { data } }
        )
      : await request('/rest/v1/backups?on_conflict=user_id&select=updated_at', {
           method: 'POST',
           token,
           headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
           body: { data }
        });
   return rows[0]?.updated_at ?? null;
}

/** @returns {Promise<{data: object, updated_at: string}|null>} */
export async function downloadBackup() {
   const token = await accessToken();
   const rows = await request('/rest/v1/backups?select=data,updated_at', { token });
   return rows[0] ?? null;
}
