import { t } from '../../../Utils/i18n.js';
import { removeWithUndo } from '../../sections/undo.js';
import { FINANCE_TYPE } from '../../sections/lifeControlConstants.js';
import { toISO } from '../../sections/plannerDates.js';

export default class PaymentMethodLedgerPanel extends HTMLElement {
   static props = {
      paymentMethodId: { type: 'string', default: null }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$title = this.querySelector('[data-role="title"]');
      this.$subtitle = this.querySelector('[data-role="subtitle"]');
      this.$balance = this.querySelector('[data-role="balance"]');
      this.$totalIn = this.querySelector('[data-role="total-in"]');
      this.$totalOut = this.querySelector('[data-role="total-out"]');
      this.$filterIn = this.querySelector('[data-role="filter-in"]');
      this.$filterOut = this.querySelector('[data-role="filter-out"]');
      this.$list = this.querySelector('[data-role="list"]');
      this.$empty = this.querySelector('[data-role="empty"]');
      this.$methodActions = this.querySelector('[data-role="method-actions"]');
      this.$editMethod = this.querySelector('[data-role="edit-method"]');
      this.$deleteMethod = this.querySelector('[data-role="delete-method"]');
      this.$cashIn = this.querySelector('[data-role="cash-in"]');
      this.$cashOut = this.querySelector('[data-role="cash-out"]');
      /** @type {null | 'in' | 'out'} */
      this._typeFilter = null;
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      this.financeService = slice.getComponent('finance-service');
      this.paymentMethodService = slice.getComponent('payment-method-service');
      this.bindFilters();

      slice.context.watch(
         'lifeControl',
         this,
         () => this.paint(),
         (state) => ({
            finances: state?.finances ?? [],
            paymentMethods: state?.paymentMethods ?? [],
            walletBalance: state?.walletBalance ?? 0
         })
      );

      this.paint();
   }

   async update() {
      this.financeService = slice.getComponent('finance-service');
      this.paymentMethodService = slice.getComponent('payment-method-service');
      this.bindFilters();
      this.paint();
   }

   bindFilters() {
      if (this._filtersBound) {
         return;
      }

      const bind = (el, filter) => {
         if (!el) {
            return;
         }
         el.addEventListener('click', () => {
            this._typeFilter = filter;
            this.paint();
         });
         el.addEventListener('dblclick', (event) => {
            event.preventDefault();
            this._typeFilter = null;
            this.paint();
         });
      };

      bind(this.$filterIn, 'in');
      bind(this.$filterOut, 'out');

      this.$cashIn?.addEventListener('click', () => this.openCashEntry('receive'));
      this.$cashOut?.addEventListener('click', () => this.openCashEntry('pay'));

      this.$editMethod?.addEventListener('click', () => {
         const method = this.method();
         if (!method) {
            return;
         }
         slice.events.emit('ui:modal:open', {
            title: t('Editar método de pago'),
            form: 'PaymentMethodForm',
            paymentMethodId: method.id
         });
      });
      this.$deleteMethod?.addEventListener('click', async () => {
         const method = this.method();
         if (!method) {
            return;
         }
         const pool = this.paymentMethodService?.getPool?.();
         const refund = !method.isPool && pool ? t(' El saldo volverá a “{0}”.', pool.name) : '';
         if (!confirm(t('¿Eliminar “{0}”?{1}', method.name, refund))) {
            return;
         }
         try {
            await removeWithUndo(t('Método eliminado'), () => this.paymentMethodService.remove(method.id));
            slice.events.emit('ui:modal:close');
         } catch (error) {
            alert(error.message || t('No se pudo eliminar.'));
         }
      });

      this._filtersBound = true;
   }

   formatMoney(value) {
      return `$${(Number(value) || 0).toFixed(2)}`;
   }

   formatDate(iso) {
      if (!iso) {
         return '—';
      }
      const [y, m, d] = String(iso).slice(0, 10).split('-');
      if (!y || !m || !d) {
         return '—';
      }
      return `${d}/${m}/${y}`;
   }

   isAll() {
      return !this.paymentMethodId || this.paymentMethodId === 'all';
   }

   method() {
      if (this.isAll()) {
         return null;
      }
      return this.paymentMethodService?.getById?.(this.paymentMethodId) ?? null;
   }

   transactions() {
      const list = this.financeService?.getAll?.() ?? [];
      if (this.isAll()) {
         return [...list];
      }
      return list.filter((item) => item.accountId === this.paymentMethodId);
   }

   transactionSortKey(item) {
      return item.settledAt || item.dueDate || item.createdAt || '';
   }

   openCashEntry(entryType) {
      const incoming = entryType === 'receive';
      const methodId = this.isAll() ? null : this.paymentMethodId;
      slice.events.emit('ui:modal:open', {
         title: incoming ? t('Registrar dinero') : t('Descontar dinero'),
         form: 'CashEntryForm',
         entryType: incoming ? 'receive' : 'pay',
         paymentMethodId: methodId
      });
   }

   openDetail(financeId) {
      slice.events.emit('ui:modal:open', {
         title: t('Detalle de transacción'),
         form: 'FinanceDetailPanel',
         financeId
      });
   }

   syncFilterUi() {
      const filter = this._typeFilter;
      this.$filterIn?.classList.toggle('payment-method-ledger__stat--active', filter === 'in');
      this.$filterOut?.classList.toggle('payment-method-ledger__stat--active', filter === 'out');
      this.$filterIn?.setAttribute('aria-pressed', filter === 'in' ? 'true' : 'false');
      this.$filterOut?.setAttribute('aria-pressed', filter === 'out' ? 'true' : 'false');
   }

   paint() {
      const method = this.method();
      if (this.$methodActions) {
         this.$methodActions.hidden = this.isAll() || !method;
      }
      const allItems = this.transactions().sort((a, b) =>
         String(this.transactionSortKey(b)).localeCompare(String(this.transactionSortKey(a)))
      );

      if (this.isAll()) {
         this.$title.textContent = t('Todos los movimientos');
         this.$subtitle.textContent = t('Entradas y salidas de todos los métodos');
         const total =
            this.paymentMethodService?.getTotalBalance?.() ??
            slice.context.getState('lifeControl')?.walletBalance ??
            0;
         this.$balance.textContent = this.formatMoney(total);
      } else if (method) {
         this.$title.textContent = method.name;
         this.$subtitle.textContent = t('Movimientos de este método');
         this.$balance.textContent = this.formatMoney(method.balance);
         this.style.setProperty('--ledger-color', method.color || 'var(--primary-color)');
      } else {
         this.$title.textContent = t('Método no encontrado');
         this.$subtitle.textContent = '';
         this.$balance.textContent = '';
      }

      let totalIn = 0;
      let totalOut = 0;
      for (const item of allItems) {
         const amount = Number(item.amount) || 0;
         if (item.type === FINANCE_TYPE.RECEIVE) {
            totalIn += amount;
         } else {
            totalOut += amount;
         }
      }
      this.$totalIn.textContent = this.formatMoney(totalIn);
      this.$totalOut.textContent = this.formatMoney(totalOut);
      this.syncFilterUi();

      const items =
         this._typeFilter === 'in'
            ? allItems.filter((item) => item.type === FINANCE_TYPE.RECEIVE)
            : this._typeFilter === 'out'
              ? allItems.filter((item) => item.type === FINANCE_TYPE.PAY)
              : allItems;

      this.$list.innerHTML = '';
      this.$empty.hidden = items.length > 0;
      if (items.length === 0) {
         this.$empty.textContent =
            this._typeFilter === 'in'
               ? t('Sin entradas en este método.')
               : this._typeFilter === 'out'
                 ? t('Sin salidas en este método.')
                 : t('Sin movimientos en este método todavía.');
      }

      for (const item of items) {
         const isPay = item.type === FINANCE_TYPE.PAY;
         const settled = !!item.settled;
         const li = document.createElement('li');
         li.className = `payment-method-ledger__item payment-method-ledger__item--${isPay ? 'out' : 'in'}`;
         if (!settled) {
            li.classList.add('payment-method-ledger__item--pending');
         }
         li.tabIndex = 0;
         li.setAttribute('role', 'button');
         li.setAttribute('aria-label', t('Ver {0}', item.description));

         const open = () => this.openDetail(item.id);
         li.addEventListener('click', open);
         li.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
               event.preventDefault();
               open();
            }
         });

         const dir = document.createElement('span');
         dir.className = 'payment-method-ledger__dir';
         dir.textContent = isPay ? t('Salida') : t('Entrada');

         const body = document.createElement('div');
         body.className = 'payment-method-ledger__body';

         const title = document.createElement('span');
         title.className = 'payment-method-ledger__item-title';
         title.textContent = item.description;

         const meta = document.createElement('span');
         meta.className = 'payment-method-ledger__item-meta';
         const bits = [];
         if (this.isAll()) {
            const name =
               this.paymentMethodService?.getById?.(item.accountId)?.name ?? t('Sin método');
            bits.push(name);
         }
         bits.push(settled ? (isPay ? t('Pagado') : t('Cobrado')) : t('Pendiente'));
         bits.push(this.formatDate(item.settledAt || item.dueDate || (item.createdAt && toISO(new Date(item.createdAt)))));
         meta.textContent = bits.join(' · ');

         body.append(title, meta);

         const amount = document.createElement('span');
         amount.className = 'payment-method-ledger__item-amount';
         amount.textContent = `${isPay ? '−' : '+'}${this.formatMoney(item.amount)}`;

         li.append(dir, body, amount);
         this.$list.appendChild(li);
      }
   }
}

customElements.define('slice-payment-method-ledger-panel', PaymentMethodLedgerPanel);
