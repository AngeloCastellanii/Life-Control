import { t } from '../../../Utils/i18n.js';
import {
   buildModalButtons,
   closeModal,
   getService,
   hideFormError,
   showFormError
} from '../formHelpers.js';

export default class FinanceForm extends HTMLElement {
   static props = {
      financeId: { type: 'string', default: null }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$form = this.querySelector('[data-role="form"]');
      this.$actions = this.querySelector('[data-role="actions"]');
      this.$typeSelect = this.querySelector('#finance-form-type');
      this.$descriptionInput = this.querySelector('#finance-form-description');
      this.$amountInput = this.querySelector('#finance-form-amount');
      this.$dueInput = this.querySelector('#finance-form-due');
      this.$accountSelect = this.querySelector('#finance-form-account');
      this.$domainSelect = this.querySelector('#finance-form-domain');
      this.$error = this.querySelector('[data-role="error"]');
      this._buttonsReady = false;
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      await this.ensureButtons();
      this.bindForm();
      this.populate();
   }

   async update() {
      await this.ensureButtons();
      this.populate();
   }

   populate() {
      hideFormError(this.$error);
      this.fillAccounts();
      this.fillDomains();
      if (this.financeId) {
         this.loadFinance(this.financeId);
      }
   }

   fillAccounts() {
      if (!this.$accountSelect) {
         return;
      }
      const methods = getService('payment-method-service', ['getAll'])?.getAll() ?? [];
      const previous = this.$accountSelect.value;
      this.$accountSelect.innerHTML = `<option value="">${t('Selecciona un método')}</option>`;
      for (const method of methods) {
         const option = document.createElement('option');
         option.value = method.id;
         option.textContent = `${method.name} (${Number(method.balance || 0).toFixed(2)})`;
         this.$accountSelect.appendChild(option);
      }
      if (previous && methods.some((method) => method.id === previous)) {
         this.$accountSelect.value = previous;
      } else if (methods[0]) {
         this.$accountSelect.value = methods[0].id;
      }
   }

   fillDomains() {
      if (!this.$domainSelect) {
         return;
      }
      const domains = getService('domain-service', ['getAll'])?.getAll() ?? [];
      this.$domainSelect.innerHTML = `<option value="">${t('Sin dominio')}</option>`;
      for (const domain of domains) {
         const option = document.createElement('option');
         option.value = domain.id;
         option.textContent = domain.name;
         this.$domainSelect.appendChild(option);
      }
   }

   loadFinance(financeId) {
      const financeService = getService('finance-service', ['getAll']);
      const item = financeService?.getAll().find((entry) => entry.id === financeId);
      if (!item) {
         showFormError(this.$error, t('No se encontró la transacción.'));
         return;
      }

      this.$typeSelect.value = item.type;
      this.$descriptionInput.value = item.description;
      this.$amountInput.value = String(item.amount);
      this.$dueInput.value = item.dueDate ?? '';
      if (this.$accountSelect) {
         this.$accountSelect.value = item.accountId ?? this.$accountSelect.value;
      }
      if (this.$domainSelect) {
         this.$domainSelect.value = item.domainId ?? '';
      }
   }

   async ensureButtons() {
      if (this._buttonsReady && this.$actions.childElementCount >= 2) {
         return;
      }
      await buildModalButtons(this, {
         submitLabel: this.financeId ? t('Guardar cambios') : t('Guardar')
      });
      this._buttonsReady = true;
   }

   bindForm() {
      if (this._formBound) {
         return;
      }
      this.$form.addEventListener('submit', (event) => {
         event.preventDefault();
         this.handleSubmit();
      });
      this._formBound = true;
   }

   async handleSubmit() {
      if (this._submitting) {
         return;
      }

      const financeService = getService('finance-service', ['create', 'edit']);
      if (!financeService) {
         showFormError(this.$error, t('Servicio de finanzas no disponible. Recarga la página.'));
         return;
      }

      const description = this.$descriptionInput.value.trim();
      const amount = Number(String(this.$amountInput.value).replace(',', '.'));
      const accountId = this.$accountSelect?.value || null;
      if (!description) {
         showFormError(this.$error, t('Ingresa una descripción.'));
         return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
         showFormError(this.$error, t('Ingresa un monto válido mayor a 0.'));
         return;
      }
      if (!accountId) {
         showFormError(this.$error, t('Elige un método de pago. Si no tienes, añade uno en Finanzas.'));
         return;
      }

      this._submitting = true;
      hideFormError(this.$error);
      try {
         const payload = {
            type: this.$typeSelect.value,
            description,
            amount,
            dueDate: this.$dueInput.value || null,
            domainId: this.$domainSelect?.value || null,
            accountId
         };

         const saved = this.financeId
            ? await financeService.edit(this.financeId, payload)
            : await financeService.create(payload);

         if (saved) {
            closeModal();
            return;
         }

         showFormError(this.$error, t('No se pudo guardar la transacción. Intenta de nuevo.'));
      } catch (error) {
         console.error('FinanceForm submit error:', error);
         showFormError(this.$error, t('Error al guardar. Intenta de nuevo.'));
      } finally {
         this._submitting = false;
      }
   }
}

customElements.define('slice-finance-form', FinanceForm);
