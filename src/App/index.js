import { installFetchCacheBust } from './fetchCacheBust.js';
import { consumeAuthRedirect } from '../Components/Utils/cloud.js';
import { startSync } from '../Components/AppComponents/sections/accountSync.js';
import { initAuth } from '../Components/AppComponents/sections/authModal.js';

installFetchCacheBust();
// Antes de que el router toque la URL: recoge la sesión del enlace del correo.
consumeAuthRedirect();

// El router se arranca solo a los 50 ms; AppShell espera esta promesa para no
// construir las vistas antes de que existan los servicios.
let markServicesReady;
window.lifeControlReady = new Promise((resolve) => {
   markServicesReady = resolve;
});

import Slice from '/Slice/Slice.js';
import { language, t, translateDom } from '../Components/Utils/i18n.js';

document.documentElement.lang = language;

// Todas las plantillas pasan por aquí: se traducen antes de pintar datos.
const attachTemplate = slice.attachTemplate.bind(slice);
slice.attachTemplate = (component) => {
   const result = attachTemplate(component);
   translateDom(component);
   return result;
};

slice.router.afterEach((to) => {
   document.title = `${t(to.metadata?.title ?? 'Life Control')} · Life Control`;
   window.setTimeout(syncOfflineCache, 600);
});

// Forzar tema fresco desde /Themes (sin CSS viejo en memoria/localStorage).
try {
   let themeName = localStorage.getItem('sliceTheme') || slice.theme || 'Light';
   if (themeName === 'DarkRed') {
      themeName = 'Wine';
      localStorage.setItem('sliceTheme', 'Wine');
   }
   slice.stylesManager?.themeManager?.themeStyles?.delete(themeName);
   localStorage.removeItem(`sliceTheme-${themeName}`);
   await slice.setTheme(themeName);
} catch (error) {
   console.warn('No se pudo refrescar el tema:', error);
}

/**
 * Inicializa un servicio de forma tolerante a fallos: si su init() lanza,
 * se registra el error pero NO se aborta el arranque de la app. Así un
 * servicio con problemas (p. ej. un store nuevo en una base de datos vieja)
 * nunca deja la pantalla en blanco.
 */
async function initService(name, sliceId) {
   try {
      const service = await slice.build(name, { sliceId, singleton: true });
      if (!service) {
         console.error(`No se pudo crear ${name}`);
         return null;
      }
      if (typeof service.init === 'function') {
         await service.init();
      }
      return service;
   } catch (error) {
      console.error(`Fallo al iniciar ${name}:`, error);
      return null;
   }
}

async function bootstrapLifeControl() {
   slice.context.create('lifeControl', {
      domains: [],
      tasks: [],
      timeBlocks: [],
      finances: [],
      paymentMethods: [],
      shopping: [],
      notes: [],
      habits: [],
      vision: [],
      walletBalance: 0,
      profile: { displayName: '' }
   });

   // El almacenamiento es la base; se inicia primero (tolerante a fallos).
   await initService('StorageService', 'storage-service');

   await initService('DomainService', 'domain-service');
   await initService('TaskService', 'task-service');
   await initService('ExchangeRateService', 'exchange-rate-service');
   await initService('TimeBlockService', 'time-block-service');
   await initService('PaymentMethodService', 'payment-method-service');
   await initService('FinanceService', 'finance-service');
   await initService('ShoppingService', 'shopping-service');
   await initService('ProfileService', 'profile-service');
   await initService('NotesService', 'notes-service');
   await initService('HabitsService', 'habits-service');
   await initService('VisionService', 'vision-service');
}

registerServiceWorker();

try {
   await bootstrapLifeControl();
} catch (error) {
   console.error('Error al iniciar Life Control:', error);
} finally {
   markServicesReady();
   slice.loading?.stop();
}

// Con sesión iniciada, los datos se guardan y se traen solos.
startSync(slice.getComponent('storage-service'));
initAuth();

// Los avisos esperan al Service Worker y al sistema: corren aparte para no
// retrasar ni bloquear las vistas.
initService('ReminderService', 'reminder-service');

// Arrancamos el router SIEMPRE: aunque algún servicio haya fallado, la app
// se muestra (mejor una vista parcial que una pantalla en blanco).
if (!slice.router._started) {
   try {
      await slice.router.start();
   } catch (error) {
      console.error('Error al arrancar el router:', error);
   }
}

function collectCacheableUrls() {
   const urls = new Set();
   for (const el of document.querySelectorAll('script[src], link[href], img[src]')) {
      const url = el.src || el.href;
      if (url && url.startsWith(window.location.origin)) {
         urls.add(url);
      }
   }
   try {
      for (const entry of performance.getEntriesByType('resource')) {
         if (entry.name && entry.name.startsWith(window.location.origin)) {
            urls.add(entry.name);
         }
      }
   } catch {
      /* ignore */
   }
   return [...urls];
}

function syncOfflineCache() {
   if (!('serviceWorker' in navigator)) {
      return;
   }
   const worker = navigator.serviceWorker.controller;
   worker?.postMessage({ type: 'CACHE_URLS', urls: collectCacheableUrls() });
}

function registerServiceWorker() {
   if (!('serviceWorker' in navigator)) {
      return;
   }

   navigator.serviceWorker
      .register('/service-worker.js', { updateViaCache: 'none' })
      .then(async (registration) => {
         await navigator.serviceWorker.ready;
         const worker = registration.active || navigator.serviceWorker.controller;
         worker?.postMessage({ type: 'CACHE_URLS', urls: collectCacheableUrls() });
         window.setTimeout(syncOfflineCache, 1500);
      })
      .catch((error) => {
         console.warn('No se pudo registrar el Service Worker:', error);
      });

   navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'NAVIGATE' && event.data.route) {
         slice.router?.navigate?.(event.data.route);
      }
   });
}
