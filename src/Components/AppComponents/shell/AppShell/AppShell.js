import { preloadModalForms } from '../../forms/preloadForms.js';
import { shouldShowOnboarding } from '../../atoms/OnboardingOverlay/OnboardingOverlay.js';
import { getNavItems, getNavPaths } from '../../sections/navViews.js';
import { mountInDock } from '../../sections/floatDock.js';

export default class AppShell extends HTMLElement {
   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$sidebar = this.querySelector('[data-role="sidebar"]');
      this.$content = this.querySelector('.app-shell__content');
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      // FocusSection redirige a "/" antes de que exista el panel: recordar la ruta de entrada.
      const openFocus = window.location.pathname.replace(/\/+$/, '') === '/focus';
      await window.lifeControlReady;
      await preloadModalForms();

      this._sidebar = await slice.build('Sidebar', {
         sliceId: 'app-sidebar',
         items: getNavItems()
      });
      this.$sidebar.appendChild(this._sidebar);

      this.$multiRoute = await slice.build('MultiRoute', {
         sliceId: 'app-content',
         routes: [
            { path: '/', component: 'DashboardSection' },
            { path: '/planner', component: 'PlannerSection' },
            { path: '/finances', component: 'FinancesSection' },
            { path: '/shopping', component: 'ShoppingSection' },
            { path: '/notes', component: 'NotesSection' },
            { path: '/habits', component: 'HabitsSection' },
            { path: '/focus', component: 'FocusSection' },
            { path: '/stats', component: 'DashboardSection' },
            { path: '/vision', component: 'VisionSection' },
            { path: '/settings', component: 'SettingsSection' }
         ]
      });
      this.$content.appendChild(this.$multiRoute);
      if (typeof this.$multiRoute.render === 'function') {
         await this.$multiRoute.render();
      }

      const modalShell = await slice.build('ModalShell', { sliceId: 'modal-shell' });
      this.appendChild(modalShell);

      const fab = await slice.build('Fab', { sliceId: 'app-fab' });
      this.appendChild(fab);

      const focusOverlay = await slice.build('FocusOverlay', { sliceId: 'focus-overlay' });
      mountInDock(focusOverlay, 'prepend');
      if (openFocus) {
         slice.events.emit('ui:focus:open');
      }

      this.setupSwipeNavigation();
      slice.events.subscribe('nav:items-changed', () => this.refreshNav(), { component: this });
      slice.events.subscribe('ui:onboarding:open', () => this.openOnboarding(), { component: this });

      if (window.location.pathname.replace(/\/+$/, '') === '/stats') {
         requestAnimationFrame(() => document.getElementById('dashboard-stats')?.scrollIntoView({ behavior: 'smooth' }));
      }

      try {
         if (shouldShowOnboarding()) {
            await this.openOnboarding();
         }
      } catch (error) {
         console.error('No se pudo mostrar el onboarding:', error);
      }
   }

   async openOnboarding() {
      if (slice.controller.activeComponents?.has?.('onboarding-overlay')) {
         return;
      }
      const onboarding = await slice.build('OnboardingOverlay', { sliceId: 'onboarding-overlay' });
      if (onboarding) {
         this.appendChild(onboarding);
      }
   }

   async refreshNav() {
      if (!this._sidebar) {
         return;
      }
      this._sidebar.items = getNavItems();
      if (typeof this._sidebar.renderItems === 'function') {
         await this._sidebar.renderItems();
         this._sidebar.syncActivePath?.({ immediate: true, scroll: true });
      }
   }

   setupSwipeNavigation() {
      const stage = this.querySelector('.app-shell__stage');
      if (!stage || this._swipeBound) {
         return;
      }

      let startX = 0;
      let startY = 0;
      let tracking = false;
      let previewing = false;

      const isInteractive = (target) =>
         Boolean(
            target?.closest?.(
               'input, textarea, select, button, a, [contenteditable="true"], .modal-shell, .onboarding, .lc-auth, .sidebar, .lc-notice-root, .lc-focus-root, .lc-focus-stage, .lc-float-dock'
            )
         );

      const inHorizontalScroller = (target) => {
         let el = target instanceof Element ? target : null;
         while (el && el !== stage) {
            if (el.classList?.contains('finances-section__methods')) {
               return el.scrollWidth > el.clientWidth + 4;
            }
            const overflowX = getComputedStyle(el).overflowX;
            if (
               (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay') &&
               el.scrollWidth > el.clientWidth + 4
            ) {
               return true;
            }
            el = el.parentElement;
         }
         return false;
      };

      const currentNavIndex = () => {
         const current = window.location.pathname.replace(/\/+$/, '') || '/';
         return getNavPaths().indexOf(current);
      };

      stage.addEventListener(
         'touchstart',
         (event) => {
            if (event.touches.length !== 1 || isInteractive(event.target) || inHorizontalScroller(event.target)) {
               tracking = false;
               previewing = false;
               return;
            }
            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;
            tracking = true;
            previewing = false;
         },
         { passive: true }
      );

      stage.addEventListener(
         'touchmove',
         (event) => {
            if (!tracking || !event.touches?.[0] || this.classList.contains('app-shell--modal-open')) {
               return;
            }

            const dx = event.touches[0].clientX - startX;
            const dy = event.touches[0].clientY - startY;
            if (Math.abs(dy) > Math.abs(dx) * 1.1) {
               if (previewing) {
                  slice.events.emit('nav:swipe-cancel', {});
                  previewing = false;
               }
               return;
            }

            const paths = getNavPaths();
            const index = currentNavIndex();
            if (index < 0) {
               return;
            }

            const direction = dx < 0 ? 1 : -1;
            const toIndex = index + direction;
            if (toIndex < 0 || toIndex >= paths.length) {
               return;
            }

            const progress = Math.min(1, Math.abs(dx) / 120);
            if (progress < 0.08) {
               return;
            }

            previewing = true;
            slice.events.emit('nav:swipe-preview', {
               fromIndex: index,
               toIndex,
               progress
            });
         },
         { passive: true }
      );

      stage.addEventListener(
         'touchend',
         (event) => {
            if (!tracking || !event.changedTouches?.[0]) {
               return;
            }
            tracking = false;

            const dx = event.changedTouches[0].clientX - startX;
            const dy = event.changedTouches[0].clientY - startY;
            if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.35) {
               if (previewing) {
                  slice.events.emit('nav:swipe-cancel', {});
               }
               previewing = false;
               return;
            }

            previewing = false;
            this.navigateBySwipe(dx < 0 ? 1 : -1);
         },
         { passive: true }
      );

      stage.addEventListener(
         'touchcancel',
         () => {
            tracking = false;
            if (previewing) {
               slice.events.emit('nav:swipe-cancel', {});
            }
            previewing = false;
         },
         { passive: true }
      );

      this._swipeBound = true;
   }

   navigateBySwipe(direction) {
      if (this.classList.contains('app-shell--modal-open')) {
         return;
      }

      const current = window.location.pathname.replace(/\/+$/, '') || '/';
      const paths = getNavPaths();
      const index = paths.indexOf(current);
      if (index < 0) {
         return;
      }

      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= paths.length) {
         return;
      }

      const content = this.$content;
      content?.classList.remove('app-shell__content--swipe-left', 'app-shell__content--swipe-right');
      void content?.offsetWidth;
      content?.classList.add(
         direction > 0 ? 'app-shell__content--swipe-left' : 'app-shell__content--swipe-right'
      );

      window.setTimeout(() => {
         slice.router?.navigate?.(paths[nextIndex]);
         content?.classList.remove('app-shell__content--swipe-left', 'app-shell__content--swipe-right');
      }, 160);
   }

   async update() {
      const multiRoute =
         this.$multiRoute ??
         slice.getComponent('app-content') ??
         this.querySelector('slice-multi-route');

      if (typeof multiRoute?.render === 'function') {
         await multiRoute.render();
      }
   }
}

customElements.define('slice-app-shell', AppShell);
