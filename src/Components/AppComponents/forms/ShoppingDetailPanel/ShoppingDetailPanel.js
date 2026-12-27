import { t } from '../../../Utils/i18n.js';
import { removeWithUndo } from '../../sections/undo.js';
import { formatShortDate, getDueStatus } from '../../sections/shoppingDue.js';
import { closeModal } from '../formHelpers.js';
import { shoppingItemById } from '../../sections/shoppingLookup.js';

const FREQUENCY_LABELS = {
   daily: t('Diaria'),
   weekly: t('Semanal'),
   monthly: t('Mensual'),
   yearly: t('Anual')
};

export default class ShoppingDetailPanel extends HTMLElement {
   static props = {
      shoppingId: { type: 'string', default: null }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$name = this.querySelector('[data-role="name"]');
      this.$status = this.querySelector('[data-role="status"]');
      this.$frequency = this.querySelector('[data-role="frequency"]');
      this.$price = this.querySelector('[data-role="price"]');
      this.$last = this.querySelector('[data-role="last"]');
      this.$next = this.querySelector('[data-role="next"]');
      this.$pause = this.querySelector('[data-role="pause"]');
      this.$edit = this.querySelector('[data-role="edit"]');
      this.$delete = this.querySelector('[data-role="delete"]');
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      this.shoppingService = slice.getComponent('shopping-service');
      this.$pause.addEventListener('click', () => this.togglePause());
      this.$edit.addEventListener('click', () => this.openEdit());
      this.$delete.addEventListener('click', () => this.removeItem());

      slice.context.watch(
         'lifeControl',
         this,
         () => this.paint(),
         (state) => state?.shopping ?? []
      );
      this.paint();
   }

   item() {
      return shoppingItemById(this.shoppingId, this.shoppingService);
   }

   paint() {
      const item = this.item();
      if (!item) {
         this.$name.textContent = t('Artículo no encontrado');
         this.$status.textContent = '';
         this.$frequency.textContent = '—';
         this.$price.textContent = '—';
         this.$last.textContent = '—';
         this.$next.textContent = '—';
         this.$pause.hidden = true;
         this.$edit.hidden = true;
         this.$delete.hidden = true;
         return;
      }

      const status = getDueStatus(item);
      this.$name.textContent = item.name;
      this.$status.textContent = status.label;
      this.$status.className = `shopping-detail__status shopping-detail__status--${status.state}`;
      this.$frequency.textContent = FREQUENCY_LABELS[item.frequency] ?? item.frequency;
      this.$price.textContent =
         item.price != null && Number(item.price) > 0 ? `$${Number(item.price).toFixed(2)}` : '—';
      this.$last.textContent = item.lastDoneAt ? formatShortDate(item.lastDoneAt) : '—';
      this.$next.textContent = item.nextDueAt ? formatShortDate(item.nextDueAt) : '—';
      this.$pause.hidden = false;
      this.$pause.textContent = item.paused ? t('Activar') : t('Poner en reposo');
      this.$edit.hidden = false;
      this.$delete.hidden = false;
   }

   async togglePause() {
      const item = this.item();
      if (!item || !this.shoppingService?.setPaused) {
         return;
      }
      await this.shoppingService.setPaused(item.id, !item.paused);
   }

   openEdit() {
      const item = this.item();
      if (!item) {
         return;
      }
      slice.events.emit('ui:modal:open', {
         title: t('Editar artículo'),
         form: 'ShoppingForm',
         shoppingId: item.id
      });
   }

   async removeItem() {
      const item = this.item();
      if (!item || !this.shoppingService?.remove) {
         return;
      }
      if (!window.confirm(t('¿Eliminar "{0}"?', item.name))) {
         return;
      }
      await removeWithUndo(t('Artículo eliminado'), () => this.shoppingService.remove(item.id));
      closeModal();
   }
}

customElements.define('slice-shopping-detail-panel', ShoppingDetailPanel);
