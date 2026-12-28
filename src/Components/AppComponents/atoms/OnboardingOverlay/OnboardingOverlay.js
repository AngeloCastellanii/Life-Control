import { t } from '../../../Utils/i18n.js';
import { getSession } from '../../../Utils/cloud.js';
import { openAuth } from '../../sections/authModal.js';
const STORAGE_KEY = 'lc_onboarded';

const THEME_OPTIONS = [
   { id: 'Light', label: t('Claro'), bg: '#eef6ff', fg: '#0f172a', accent: '#2563eb' },
   { id: 'Dark', label: t('Oscuro'), bg: '#09090b', fg: '#fafafa', accent: '#3b82f6' },
   { id: 'Pink', label: t('Rosa'), bg: '#fff1f5', fg: '#3f1d2e', accent: '#db2777' },
   { id: 'Purple', label: t('Morado'), bg: '#f5f3ff', fg: '#2e1065', accent: '#7c3aed' },
   { id: 'Wine', label: 'Wine', bg: '#ffffff', fg: '#1a0c10', accent: '#6e1224' },
   { id: 'Slice', label: t('Verde'), bg: '#b7cec0', fg: '#171717', accent: '#3f7359' },
   { id: 'Obsidian', label: t('Obsidiana'), bg: '#0b0f19', fg: '#e2e8f0', accent: '#22d3ee' }
];

export function shouldShowOnboarding() {
   try {
      return localStorage.getItem(STORAGE_KEY) !== 'done';
   } catch {
      return false;
   }
}

export default class OnboardingOverlay extends HTMLElement {
   static props = {
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$root = this.querySelector('[data-role="root"]');
      this.$progress = [...this.querySelectorAll('[data-role="progress"] span')];
      this.$screens = [...this.querySelectorAll('[data-screen]')];
      this.$nameInput = this.querySelector('[data-role="name-input"]');
      this.$themeField = this.querySelector('[data-role="theme-field"]');
      this.$next = this.querySelector('[data-role="next"]');
      this.$back = this.querySelector('[data-role="back"]');
      this.$skip = this.querySelector('[data-role="skip"]');
      this.$account = this.querySelector('[data-role="account"]');
      this._index = 0;
      slice.controller.setComponentProps(this, props);
   }

   init() {
      this.$next.addEventListener('click', () => this.advance());
      this.$back.addEventListener('click', () => this.goBack());
      this.$skip.addEventListener('click', () => this.finish());
      this.$account.addEventListener('click', () => this.signIn('login'));
      this.querySelector('[data-role="login"]').addEventListener('click', () => this.signIn('login'));
      this.querySelector('[data-role="signup"]').addEventListener('click', () => this.signIn('signup'));
      this.$root.addEventListener('keydown', (event) => {
         if (event.key === 'Escape') {
            this.finish();
         }
      });
      this.$nameInput.value = slice.getComponent('profile-service')?.getDisplayName?.() ?? '';
      this.buildThemeOptions();
      this.open();
   }

   open() {
      this.$root.hidden = false;
      this.renderStep();
   }

   buildThemeOptions() {
      this.$themeField.innerHTML = '';
      this._themeButtons = THEME_OPTIONS.map((theme) => {
         const button = document.createElement('button');
         button.type = 'button';
         button.className = 'onboarding__theme';
         button.dataset.theme = theme.id;
         button.style.setProperty('--onb-bg', theme.bg);
         button.style.setProperty('--onb-fg', theme.fg);
         button.style.setProperty('--onb-accent', theme.accent);

         const preview = document.createElement('span');
         preview.className = 'onboarding__theme-preview';
         const chip = document.createElement('span');
         chip.className = 'onboarding__theme-chip';
         preview.appendChild(chip);

         const label = document.createElement('span');
         label.className = 'onboarding__theme-label';
         label.textContent = theme.label;

         button.append(preview, label);
         button.addEventListener('click', () => this.selectTheme(theme.id));
         this.$themeField.appendChild(button);
         return button;
      });
   }

   async selectTheme(themeId) {
      try {
         localStorage.setItem('sliceTheme', themeId);
         await slice.setTheme(themeId);
         slice.events.emit('theme:changed', { theme: themeId });
      } catch {
         /* ignore */
      }
      this.syncThemeActive();
   }

   syncThemeActive() {
      const current = slice.theme;
      for (const button of this._themeButtons ?? []) {
         button.classList.toggle('onboarding__theme--active', button.dataset.theme === current);
      }
   }

   renderStep() {
      const first = this._index === 0;
      const last = this._index === this.$screens.length - 1;
      this.$screens.forEach((screen, index) => (screen.hidden = index !== this._index));
      this.$progress.forEach((bar, index) => bar.classList.toggle('is-done', index <= this._index));
      if (this._index === 1) {
         this.syncThemeActive();
      }
      this.$back.hidden = first;
      this.$account.hidden = !first || Boolean(getSession());
      const signedIn = Boolean(getSession());
      this.querySelector('[data-role="signin"]').hidden = signedIn;
      this.$next.textContent = first ? t('Empezar') : !last ? t('Siguiente') : signedIn ? t('Comenzar') : t('Usar sin cuenta');
      // Tras pintarse: el botón principal queda a un Enter.
      requestAnimationFrame(() => this.$next.focus({ preventScroll: true }));
   }

   async persistName() {
      const name = this.$nameInput.value.trim();
      const profile = slice.getComponent('profile-service');
      if (name && name !== profile?.getDisplayName?.()) {
         await profile?.setDisplayName?.(name);
      }
   }

   async advance() {
      if (this._index === 1) {
         await this.persistName();
      }
      if (this._index < this.$screens.length - 1) {
         this._index += 1;
         this.renderStep();
         return;
      }
      this.finish();
   }

   goBack() {
      if (this._index > 0) {
         this._index -= 1;
         this.renderStep();
      }
   }

   signIn(mode) {
      this.finish();
      openAuth(mode);
   }

   finish() {
      try {
         localStorage.setItem(STORAGE_KEY, 'done');
      } catch {
         /* ignore */
      }
      this.$root.hidden = true;
      slice.controller.destroyComponent(this.sliceId);
      this.remove();
   }
}

customElements.define('slice-onboarding-overlay', OnboardingOverlay);
