import { t } from '../../../Utils/i18n.js';
const MODAL_BY_PATH = {
   '/': { title: t('Nueva tarea en inbox'), form: 'TaskForm' },
   '/planner': { title: t('Nueva tarea'), form: 'TaskForm' },
   '/finances': { title: t('Nueva transacción'), form: 'FinanceForm' },
   '/shopping': { title: t('Nuevo artículo'), form: 'ShoppingForm' },
   '/notes': { title: t('Nueva nota'), form: 'NoteForm' },
   '/habits': { title: t('Nuevo hábito'), form: 'HabitForm' },
   '/vision': { title: t('Nueva meta'), form: 'VisionForm' }
};

export default class Fab extends HTMLElement {
   static props = {
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$btn = this.querySelector('.fab');
      slice.controller.setComponentProps(this, props);
   }

   init() {
      this.syncVisibility();

      this.$btn.addEventListener('click', () => {
         const path = window.location.pathname.replace(/\/+$/, '') || '/';
         const payload = MODAL_BY_PATH[path];
         if (payload) {
            slice.events.emit('ui:modal:open', payload);
         }
      });

      slice.events.subscribe('router:change', () => this.syncVisibility());
   }

   syncVisibility() {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hasForm = Boolean(MODAL_BY_PATH[path]);
      this.$btn.hidden = !hasForm;
      this.hidden = !hasForm;
   }
}

customElements.define('slice-fab', Fab);
