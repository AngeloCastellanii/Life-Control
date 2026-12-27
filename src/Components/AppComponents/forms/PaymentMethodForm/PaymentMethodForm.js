import { t } from '../../../Utils/i18n.js';
import {
   buildModalButtons,
   closeModal,
   getService,
   hideFormError,
   showFormError
} from '../formHelpers.js';
const DEFAULT_COLOR = '#3f7359';

export default class PaymentMethodForm extends HTMLElement {
   static props = {
      paymentMethodId: { type: 'string', default: null }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$form = this.querySelector('[data-role="form"]');
      this.$actions = this.querySelector('[data-role="actions"]');
      this.$name = this.querySelector('#payment-method-form-name');
      this.$balance = this.querySelector('#payment-method-form-balance');
      this.$balanceLabel = this.querySelector('[data-role="balance-label"]');
      this.$pool = this.querySelector('[data-role="pool"]');
      this.$color = this.querySelector('[data-role="color-input"]');
      this.$error = this.querySelector('[data-role="error"]');
      this._color = DEFAULT_COLOR;
      this._buttonsReady = false;
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      this.bindColor();
      await this.ensureButtons();
      this.bindForm();
      this.populate();
   }

   async update() {
      await this.ensureButtons();
      this.populate();
   }

   bindColor() {
      if (!this.$color || this._colorBound) {
         return;
      }
      this.$color.addEventListener('input', () => {
         this._color = this.$color.value;
      });
      this._colorBound = true;
   }

   selectColor(color) {
      this._color = color || DEFAULT_COLOR;
      if (this.$color) {
         this.$color.value = this._color;
      }
   }

   async ensureButtons() {
      if (this._buttonsReady && this.$actions.childElementCount >= 2) {
         return;
      }
      await buildModalButtons(this, {
         submitLabel: this.paymentMethodId ? t('Guardar') : t('Añadir método')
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

   populate() {
      hideFormError(this.$error);
      const service = getService('payment-method-service', ['getById', 'getAll', 'getLegacyWalletBalance']);
      const methods = service?.getAll?.() ?? [];

      if (this.paymentMethodId) {
         const method = service?.getById?.(this.paymentMethodId);
         if (!method) {
            showFormError(this.$error, t('No se encontró el método.'));
            return;
         }
         this.$name.value = method.name;
         this.$balance.value = String(method.balance);
         this.$pool.checked = Boolean(method.isPool);
         this.selectColor(method.color || DEFAULT_COLOR);
      } else {
         this.$name.value = '';
         this.$pool.checked = false;
         this.selectColor(DEFAULT_COLOR);

         // Solo sugiere el saldo legado si aún no hay métodos (no inventa cuentas).
         const legacy =
            methods.length === 0 ? Number(service?.getLegacyWalletBalance?.() || 0) : 0;
         this.$balance.value = legacy > 0 ? String(legacy) : '0';
      }
   }

   async handleSubmit() {
      if (this._submitting) {
         return;
      }
      const service = getService('payment-method-service', ['create', 'edit']);
      if (!service) {
         showFormError(this.$error, t('Servicio no disponible.'));
         return;
      }

      const name = this.$name.value.trim();
      const balance = Number(String(this.$balance.value).replace(',', '.'));
      const isPool = Boolean(this.$pool?.checked);
      if (!name) {
         showFormError(this.$error, t('Ingresa un nombre.'));
         return;
      }
      if (!Number.isFinite(balance)) {
         showFormError(this.$error, t('Ingresa un saldo válido.'));
         return;
      }

      this._submitting = true;
      hideFormError(this.$error);
      try {
         const payload = { name, balance, color: this._color, isPool };
         const saved = this.paymentMethodId
            ? await service.edit(this.paymentMethodId, payload)
            : await service.create(payload);
         if (saved) {
            closeModal();
            return;
         }
         showFormError(this.$error, t('No se pudo guardar.'));
      } catch (error) {
         showFormError(this.$error, error.message || t('Error al guardar.'));
      } finally {
         this._submitting = false;
      }
   }
}

customElements.define('slice-payment-method-form', PaymentMethodForm);
