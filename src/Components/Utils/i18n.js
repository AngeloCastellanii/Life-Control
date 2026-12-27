import { DICTIONARY } from './i18nDictionary.js';

export const LANGUAGES = { es: 'Español', en: 'English', it: 'Italiano' };
const LANG_KEY = 'lc_lang';

function detectLanguage() {
   // Fuera del navegador (pruebas) se usa el idioma base.
   if (typeof window === 'undefined') {
      return 'es';
   }
   try {
      const saved = localStorage.getItem(LANG_KEY);
      if (LANGUAGES[saved]) {
         return saved;
      }
   } catch {
      /* sin almacenamiento */
   }
   const device = String(navigator.language || '').slice(0, 2);
   return LANGUAGES[device] ? device : 'en';
}

export const language = detectLanguage();

/** Formato de fecha y hora: la región del dispositivo si habla el idioma elegido. */
export const locale = (() => {
   const device = typeof window === 'undefined' ? '' : String(navigator.language || '');
   if (device.startsWith(language)) {
      return device;
   }
   return { es: 'es-ES', en: 'en-US', it: 'it-IT' }[language];
})();

/** Traduce un texto en español. Los huecos {0}, {1}… se rellenan con los argumentos. */
export function t(text, ...args) {
   const entry = language === 'es' ? null : DICTIONARY.get(text);
   const out = entry ? entry[language === 'en' ? 0 : 1] : text;
   return args.length ? out.replace(/\{(\d)\}/g, (_, i) => String(args[i] ?? '')) : out;
}

export function tn(count, one, many) {
   return t(count === 1 ? one : many, count);
}

export function setLanguage(next) {
   if (!LANGUAGES[next] || next === language) {
      return;
   }
   localStorage.setItem(LANG_KEY, next);
   window.location.reload();
}

const ATTRIBUTES = ['placeholder', 'aria-label', 'title', 'alt'];

/** Traduce los textos fijos de una plantilla. Llamar antes de pintar datos del usuario. */
export function translateDom(root) {
   if (language === 'es' || !root) {
      return;
   }
   const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
   for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const clean = node.nodeValue.replace(/\s+/g, ' ').trim();
      if (clean && DICTIONARY.has(clean)) {
         const lead = /^\s/.test(node.nodeValue) ? ' ' : '';
         const trail = /\s$/.test(node.nodeValue) ? ' ' : '';
         node.nodeValue = lead + t(clean) + trail;
      }
   }
   for (const el of root.querySelectorAll(ATTRIBUTES.map((name) => `[${name}]`).join(','))) {
      for (const name of ATTRIBUTES) {
         const value = el.getAttribute(name);
         if (value && DICTIONARY.has(value)) {
            el.setAttribute(name, t(value));
         }
      }
   }
}
