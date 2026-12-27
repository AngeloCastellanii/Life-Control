import { t } from '../../../Utils/i18n.js';
export default class ModalShell extends HTMLElement {
   static props = {
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$root = this.querySelector('[data-role="root"]');
      this.$backdrop = this.querySelector('[data-role="backdrop"]');
      this.$close = this.querySelector('[data-role="close"]');
      this.$title = this.querySelector('[data-role="title"]');
      this.$body = this.querySelector('[data-role="body"]');
      this.$footer = this.querySelector('[data-role="footer"]');
      this._currentForm = null;
      this._openToken = 0;
      this._opening = false;
      this._openPending = null;
      slice.controller.setComponentProps(this, props);
   }

   init() {
      this.$close.addEventListener('click', () => this.close());
      this.$backdrop.addEventListener('click', () => this.close());

      this._onKeydown = (event) => {
         if (event.key === 'Escape') {
            this.close();
         }
      };

      this._onModalOpen = (payload) => this.open(payload);
      this._onModalClose = () => this.close();
      slice.events.subscribe('ui:modal:open', this._onModalOpen, { component: this });
      slice.events.subscribe('ui:modal:close', this._onModalClose, { component: this });
   }

   getAppShell() {
      return this.closest('.app-shell');
   }

   formSliceId(payload = {}) {
      const resourceId =
         payload.blockId ??
         payload.taskId ??
         payload.domainId ??
         payload.shoppingId ??
         payload.financeId ??
         payload.noteId ??
         payload.habitId ??
         payload.visionId ??
         payload.paymentMethodId ??
         payload.ledgerAccountId ??
         payload.entryType ??
         null;
      const entry =
         payload.entryType && (payload.paymentMethodId || payload.ledgerAccountId)
            ? `-${payload.entryType}`
            : '';
      return `modal-${payload.form?.toLowerCase() ?? 'form'}${resourceId ? `-${resourceId}` : ''}${entry}`;
   }

   unmountForm(sliceId = null) {
      const ids = new Set();
      if (sliceId) {
         ids.add(sliceId);
      }
      if (this._currentForm?.sliceId) {
         ids.add(this._currentForm.sliceId);
      }

      for (const id of ids) {
         if (slice.controller.activeComponents.has(id)) {
            slice.controller.destroyComponent(id);
         }
      }

      this._currentForm = null;
      this.$body.innerHTML = '';
      if (this.$footer) {
         this.$footer.innerHTML = '';
         this.$footer.hidden = true;
      }
   }

   async open(payload = {}) {
      if (this._opening) {
         this._openPending = payload;
         return;
      }

      this._opening = true;
      try {
         await this._doOpen(payload);
         while (this._openPending) {
            const next = this._openPending;
            this._openPending = null;
            await this._doOpen(next);
         }
      } finally {
         this._opening = false;
      }
   }

   async _doOpen(payload = {}) {
      const token = ++this._openToken;
      const formSliceId = this.formSliceId(payload);

      this.unmountForm(formSliceId);
      this.$title.textContent = payload.title ?? t('Nuevo');

      if (!payload.form) {
         this.$root.hidden = false;
         document.addEventListener('keydown', this._onKeydown);
         this.getAppShell()?.classList.add('app-shell--modal-open');
         return;
      }

      // Solo las props con valor: cada formulario declara las suyas.
      const props = Object.fromEntries(
         Object.entries({
            blockId: payload.blockId,
            taskId: payload.taskId,
            domainId: payload.domainId,
            shoppingId: payload.shoppingId,
            financeId: payload.financeId,
            noteId: payload.noteId,
            habitId: payload.habitId,
            visionId: payload.visionId,
            paymentMethodId: payload.paymentMethodId ?? payload.ledgerAccountId,
            entryType: payload.entryType
         }).filter(([, value]) => value != null)
      );
      const form = await slice.build(payload.form, { sliceId: formSliceId, ...props });

      if (token !== this._openToken) {
         if (form?.sliceId) {
            this.unmountForm(form.sliceId);
         }
         return;
      }

      if (!form) {
         this.$body.innerHTML = `<p class="lc-empty">${t('No se pudo cargar el formulario.')}</p>`;
      } else {
         this._currentForm = form;
         this.$body.appendChild(form);
         this.mountFooter(form);
      }

      this.$root.hidden = false;
      document.addEventListener('keydown', this._onKeydown);
      this.getAppShell()?.classList.add('app-shell--modal-open');
   }

   close() {
      this._openToken += 1;
      this._openPending = null;
      this.unmountForm();
      this.$root.hidden = true;
      document.removeEventListener('keydown', this._onKeydown);
      this.getAppShell()?.classList.remove('app-shell--modal-open');
      slice.events.emit('ui:modal:closed', {});
   }

   mountFooter(form) {
      if (!this.$footer) {
         return;
      }
      const actions =
         form?.querySelector?.('[data-role="actions"]') ||
         this.$footer.querySelector('[data-role="actions"]');
      if (!actions) {
         this.$footer.hidden = true;
         this.$footer.innerHTML = '';
         return;
      }
      this.$footer.hidden = false;
      if (actions.parentElement !== this.$footer) {
         this.$footer.replaceChildren(actions);
      }
   }
}

customElements.define('slice-modal-shell', ModalShell);
