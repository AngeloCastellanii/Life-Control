import { t } from '../../Utils/i18n.js';
const STORAGE_KEY = 'lc_nav_views_v2';
const LEGACY_KEY = 'lc_nav_views_v1';

export const NAV_CATALOG = [
   { id: 'dashboard', path: '/', text: t('Dashboard'), locked: 'start' },
   { id: 'planner', path: '/planner', text: t('Planificador') },
   { id: 'finances', path: '/finances', text: t('Finanzas') },
   { id: 'shopping', path: '/shopping', text: t('Compras'), placement: 'dashboard' },
   { id: 'notes', path: '/notes', text: t('Notas'), placement: 'dashboard' },
   { id: 'habits', path: '/habits', text: t('Hábitos'), placement: 'dashboard' },
   { id: 'vision', path: '/vision', text: t('Vision Board'), placement: 'dashboard' },
   { id: 'settings', path: '/settings', text: t('Perfil'), locked: 'end' }
];

const DEFAULT_ORDER = NAV_CATALOG.map((item) => item.id);
const DEFAULT_HIDDEN = ['vision'];

function catalogById() {
   return Object.fromEntries(NAV_CATALOG.map((item) => [item.id, item]));
}

function readPrefs() {
   try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && Array.isArray(parsed.order)) {
         return {
            order: parsed.order.filter((id) => catalogById()[id]),
            hidden: Array.isArray(parsed.hidden)
               ? parsed.hidden.filter((id) => catalogById()[id])
               : [...DEFAULT_HIDDEN]
         };
      }
   } catch {
      /* ignore */
   }

   try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
      if (legacy && Array.isArray(legacy.order)) {
         const hidden = Array.isArray(legacy.hidden)
            ? legacy.hidden.filter((id) => catalogById()[id])
            : [];
         if (!hidden.includes('vision')) {
            hidden.push('vision');
         }
         const migrated = {
            order: legacy.order.filter((id) => catalogById()[id]),
            hidden
         };
         writePrefs(migrated);
         return migrated;
      }
   } catch {
      /* ignore */
   }

   return { order: [...DEFAULT_ORDER], hidden: [...DEFAULT_HIDDEN] };
}

function writePrefs(prefs) {
   try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
   } catch {
      /* ignore */
   }
}

export function getNavPrefs() {
   const catalog = catalogById();
   const prefs = readPrefs();
   const seen = new Set();
   const order = [];
   for (const id of prefs.order) {
      if (catalog[id] && !seen.has(id)) {
         order.push(id);
         seen.add(id);
      }
   }
   for (const item of NAV_CATALOG) {
      if (!seen.has(item.id)) {
         order.push(item.id);
      }
   }
   const hidden = prefs.hidden.filter((id) => catalog[id]?.locked == null);
   return { order, hidden };
}

export function setNavPrefs(next) {
   const catalog = catalogById();
   const order = [];
   const seen = new Set();
   for (const id of next.order ?? []) {
      if (catalog[id] && !seen.has(id)) {
         order.push(id);
         seen.add(id);
      }
   }
   for (const item of NAV_CATALOG) {
      if (!seen.has(item.id)) {
         order.push(item.id);
      }
   }
   const hidden = (next.hidden ?? []).filter((id) => catalog[id]?.locked == null);
   writePrefs({ order, hidden });
   slice.events?.emit?.('nav:items-changed', { order, hidden });
   return { order, hidden };
}

export function getNavItems() {
   return NAV_CATALOG.filter((item) => item.placement !== 'dashboard').map((item) => ({
      id: item.id,
      path: item.path,
      text: item.text
   }));
}

export function getNavPaths() {
   return getNavItems().map((item) => item.path);
}

export function moveNavView(id, direction) {
   const catalog = catalogById();
   const item = catalog[id];
   if (!item || item.locked) {
      return getNavPrefs();
   }
   const prefs = getNavPrefs();
   const index = prefs.order.indexOf(id);
   const swapWith = index + direction;
   if (index < 0 || swapWith < 0 || swapWith >= prefs.order.length) {
      return prefs;
   }
   const other = catalog[prefs.order[swapWith]];
   if (other?.locked) {
      return prefs;
   }
   const order = [...prefs.order];
   [order[index], order[swapWith]] = [order[swapWith], order[index]];
   return setNavPrefs({ ...prefs, order });
}

export function toggleNavViewHidden(id) {
   const catalog = catalogById();
   if (!catalog[id] || catalog[id].locked) {
      return getNavPrefs();
   }
   const prefs = getNavPrefs();
   const hidden = prefs.hidden.includes(id)
      ? prefs.hidden.filter((value) => value !== id)
      : [...prefs.hidden, id];
   return setNavPrefs({ ...prefs, hidden });
}
