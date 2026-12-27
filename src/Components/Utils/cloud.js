/**
 * Cuenta y respaldo en Supabase con fetch, sin librería.
 * La clave publicable puede estar en el cliente: el acceso lo limitan las reglas (RLS).
 */
const URL_BASE = 'https://hlakebjcwcwcqmwvwwud.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_GP_JeLgKevlk3jcMBKzjGA_ay2yH2bJ';
const SESSION_KEY = 'lc_session';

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
      email: data.user?.email ?? emailFromToken(data.access_token)
   };
   localStorage.setItem(SESSION_KEY, JSON.stringify(session));
   return session;
}

export function emailFromToken(token) {
   try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(part)).email ?? '';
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
   }
   window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

export function sendSignInEmail(email) {
   const back = encodeURIComponent(`${window.location.origin}/settings`);
   return request(`/auth/v1/otp?redirect_to=${back}`, { method: 'POST', body: { email, create_user: true } });
}

/**
 * Acepta el código del correo o el enlace copiado. Pegar el enlace sirve en la app
 * instalada del teléfono, donde tocarlo abriría el navegador en su lugar.
 */
export function parseSignInInput(email, input) {
   const value = String(input ?? '').trim();
   if (/^\d{6,10}$/.test(value)) {
      return { type: 'email', email, token: value };
   }
   try {
      const link = new URL(value);
      const token = link.searchParams.get('token');
      if (token) {
         return { type: link.searchParams.get('type') || 'magiclink', token_hash: token };
      }
   } catch {
      /* no es un enlace */
   }
   return null;
}

export async function verifySignIn(payload) {
   return saveSession(await request('/auth/v1/verify', { method: 'POST', body: payload }));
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
}

export async function uploadBackup(data) {
   const token = await accessToken();
   const [row] = await request('/rest/v1/backups?on_conflict=user_id&select=updated_at', {
      method: 'POST',
      token,
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: { data }
   });
   return row.updated_at;
}

/** @returns {Promise<{data: object, updated_at: string}|null>} */
export async function downloadBackup() {
   const token = await accessToken();
   const rows = await request('/rest/v1/backups?select=data,updated_at', { token });
   return rows[0] ?? null;
}
