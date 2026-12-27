import { t } from '../../../Utils/i18n.js';
import { removeWithUndo } from '../undo.js';
import { SHOPPING_FREQUENCY } from '../lifeControlConstants.js';
import { getDueStatus } from '../shoppingDue.js';
import { getService } from '../../forms/formHelpers.js';
import { shoppingItemById } from '../shoppingLookup.js';

const COLUMNS = [
   { frequency: SHOPPING_FREQUENCY.DAILY, list: 'daily-list', empty: 'daily-empty' },
   { frequency: SHOPPING_FREQUENCY.WEEKLY, list: 'weekly-list', empty: 'weekly-empty' },
   { frequency: SHOPPING_FREQUENCY.MONTHLY, list: 'monthly-list', empty: 'monthly-empty' },
   { frequency: SHOPPING_FREQUENCY.YEARLY, list: 'yearly-list', empty: 'yearly-empty' }
];

const FREQUENCY_LABELS = {
   [SHOPPING_FREQUENCY.DAILY]: t('Diaria'),
   [SHOPPING_FREQUENCY.WEEKLY]: t('Semanal'),
   [SHOPPING_FREQUENCY.MONTHLY]: t('Mensual'),
   [SHOPPING_FREQUENCY.YEARLY]: t('Anual')
};

export default class ShoppingSection extends HTMLElement {
   static props = {
      params: { type: 'object', default: {} },
      metadata: { type: 'object', default: {} }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this._selectedByFrequency = {};

      this.$rest = this.querySelector('[data-role="rest"]');
      this.$restList = this.querySelector('[data-role="rest-list"]');

      this.$columns = COLUMNS.map((col) => {
         const $col = this.querySelector(`[data-frequency="${col.frequency}"]`);
         return {
            ...col,
            $col,
            $list: this.querySelector(`[data-role="${col.list}"]`),
            $empty: this.querySelector(`[data-role="${col.empty}"]`),
            $editBtn: $col?.querySelector('[data-action="edit"]'),
            $deleteBtn: $col?.querySelector('[data-action="delete"]')
         };
      });

      slice.controller.setComponentProps(this, props);
   }

   getShoppingService() {
      return getService('shopping-service', ['getAll', 'getById', 'toggleChecked', 'remove']);
   }

   async init() {
      this.shoppingService = this.getShoppingService();
      if (!this.shoppingService) {
         slice.logger.logError('ShoppingSection', t('ShoppingService no disponible'));
      }

      for (const col of this.$columns) {
         col.$editBtn?.addEventListener('click', () => this.editSelected(col.frequency));
         col.$deleteBtn?.addEventListener('click', () => this.deleteSelected(col.frequency));
      }

      slice.context.watch(
         'lifeControl',
         this,
         (shopping) => this.render(shopping),
         (state) => state?.shopping ?? []
      );

      const items = this.shoppingService?.getAll?.() ?? slice.context.getState('lifeControl')?.shopping ?? [];
      this.render(items);
   }

   async update() {
      this.shoppingService = this.getShoppingService();
      const items = slice.context.getState('lifeControl')?.shopping ?? this.shoppingService?.getAll?.() ?? [];
      this.render(items);
   }

   getSelectedId(frequency) {
      return this._selectedByFrequency[frequency] ?? null;
   }

   setSelected(frequency, itemId) {
      this._selectedByFrequency[frequency] = itemId;
      this.syncSelectionStyles();
      this.syncColumnButtons();
   }

   getSelectedItem(frequency) {
      const id = this.getSelectedId(frequency);
      if (!id) {
         return null;
      }
      return shoppingItemById(id, this.shoppingService);
   }

   syncSelectionStyles() {
      for (const col of this.$columns) {
         const selectedId = this.getSelectedId(col.frequency);
         for (const row of col.$list.querySelectorAll('.shopping-section__item')) {
            row.classList.toggle('shopping-section__item--selected', row.dataset.id === selectedId);
         }
      }
   }

   syncColumnButtons() {
      for (const col of this.$columns) {
         const hasSelection = Boolean(this.getSelectedId(col.frequency));
         if (col.$editBtn) {
            col.$editBtn.disabled = !hasSelection;
         }
         if (col.$deleteBtn) {
            col.$deleteBtn.disabled = !hasSelection;
         }
      }
   }

   openEdit(shoppingId) {
      slice.events.emit('ui:modal:open', {
         title: t('Editar artículo'),
         form: 'ShoppingForm',
         shoppingId
      });
   }

   editSelected(frequency) {
      const item = this.getSelectedItem(frequency);
      if (!item) {
         return;
      }
      this.openEdit(item.id);
   }

   async deleteSelected(frequency) {
      const service = this.getShoppingService();
      const item = this.getSelectedItem(frequency);
      if (!item || !service) {
         return;
      }
      if (!window.confirm(t('¿Eliminar "{0}"?', item.name))) {
         return;
      }
      await removeWithUndo(t('Artículo eliminado'), () => service.remove(item.id));
      delete this._selectedByFrequency[frequency];
   }

   openDetail(item) {
      this.setSelected(item.frequency, item.id);
      slice.events.emit('ui:modal:open', {
         title: FREQUENCY_LABELS[item.frequency] ?? t('Compra'),
         form: 'ShoppingDetailPanel',
         shoppingId: item.id
      });
   }

   renderColumn(frequency, listEl, emptyEl, items) {
      listEl.innerHTML = '';
      emptyEl.hidden = items.length > 0;

      const selectedId = this.getSelectedId(frequency);
      if (selectedId && !items.some((item) => item.id === selectedId)) {
         delete this._selectedByFrequency[frequency];
      }

      for (const item of items) {
         const row = document.createElement('li');
         row.className = 'shopping-section__item';
         row.dataset.id = item.id;
         if (item.checked) {
            row.classList.add('shopping-section__item--checked');
         }
         if (item.id === this.getSelectedId(frequency)) {
            row.classList.add('shopping-section__item--selected');
         }

         const check = document.createElement('input');
         check.type = 'checkbox';
         check.className = 'shopping-section__check';
         check.checked = !!item.checked;
         check.addEventListener('change', () => {
            const active = this.getShoppingService();
            active?.toggleChecked?.(item.id, check.checked);
         });

         const body = document.createElement('div');
         body.className = 'shopping-section__item-body';

         const nameBtn = document.createElement('button');
         nameBtn.type = 'button';
         nameBtn.className = 'shopping-section__item-name';
         nameBtn.textContent = item.name;
         nameBtn.title = item.name;
         nameBtn.addEventListener('click', () => this.openDetail(item));

         const meta = document.createElement('div');
         meta.className = 'shopping-section__item-meta';

         const due = document.createElement('span');
         const status = getDueStatus(item);
         due.className = `shopping-section__item-due shopping-section__item-due--${status.state}`;
         due.textContent = status.label;
         meta.appendChild(due);

         if (item.price != null && Number(item.price) > 0) {
            const price = document.createElement('span');
            price.className = 'shopping-section__item-price';
            price.textContent = `$${Number(item.price).toFixed(2)}`;
            meta.appendChild(price);
         }

         body.appendChild(nameBtn);
         body.appendChild(meta);

         row.appendChild(check);
         row.appendChild(body);
         listEl.appendChild(row);
      }
   }

   render(shopping) {
      const service = this.getShoppingService();
      const list = Array.isArray(shopping)
         ? shopping
         : (service?.getAll?.() ?? slice.context.getState('lifeControl')?.shopping ?? []);

      for (const col of this.$columns) {
         const items = list.filter((item) => item.frequency === col.frequency && !item.paused);
         this.renderColumn(col.frequency, col.$list, col.$empty, items);
      }

      this.renderRest(list.filter((item) => item.paused));
      this.syncColumnButtons();
   }

   renderRest(items) {
      if (!this.$rest || !this.$restList) {
         return;
      }
      this.$rest.hidden = items.length === 0;
      this.$restList.replaceChildren();
      for (const item of items) {
         const row = document.createElement('li');
         row.className = 'shopping-section__item shopping-section__item--paused';

         const body = document.createElement('div');
         body.className = 'shopping-section__item-body';

         const nameBtn = document.createElement('button');
         nameBtn.type = 'button';
         nameBtn.className = 'shopping-section__item-name';
         nameBtn.textContent = item.name;
         nameBtn.addEventListener('click', () => this.openDetail(item));

         const meta = document.createElement('div');
         meta.className = 'shopping-section__item-meta';
         const due = document.createElement('span');
         due.className = 'shopping-section__item-due shopping-section__item-due--paused';
         due.textContent = t('{0} · En reposo', FREQUENCY_LABELS[item.frequency] ?? t('Compra'));
         meta.appendChild(due);

         body.append(nameBtn, meta);
         row.appendChild(body);
         this.$restList.appendChild(row);
      }
   }
}

customElements.define('slice-shopping-section', ShoppingSection);
