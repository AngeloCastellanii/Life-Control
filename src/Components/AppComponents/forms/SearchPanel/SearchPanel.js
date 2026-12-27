import { t } from '../../../Utils/i18n.js';
import { closeModal } from '../formHelpers.js';

function normalize(text) {
   return (text ?? '')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
}

const VIEWS = [
   { kind: t('Vista'), text: t('Dashboard'), sub: t('Resumen del día'), route: '/', aliases: ['inicio', 'home', 'resumen'] },
   { kind: t('Vista'), text: t('Planificador'), sub: t('Tareas y bloques'), route: '/planner', aliases: ['planner', 'tareas', 'agenda'] },
   { kind: t('Vista'), text: t('Finanzas'), sub: t('Pagos y cobros'), route: '/finances', aliases: ['dinero', 'pagos', 'cobros'] },
   { kind: t('Vista'), text: t('Compras'), sub: t('Lista de compras'), route: '/shopping', aliases: ['shopping', 'super'] },
   { kind: t('Vista'), text: t('Notas'), sub: t('Notas y recordatorios'), route: '/notes', aliases: ['nota', 'lista'] },
   { kind: t('Vista'), text: t('Hábitos'), sub: t('Racha y calendario'), route: '/habits', aliases: ['habito', 'habitos', 'racha'] },
   { kind: t('Vista'), text: t('Enfoque'), sub: t('Flotante del bloque actual'), route: '/', aliases: ['focus', 'concentracion'], openFocus: true },
   { kind: t('Vista'), text: t('Estadísticas'), sub: t('En el dashboard'), route: '/', aliases: ['stats', 'estadisticas'], hash: 'dashboard-stats' },
   { kind: t('Vista'), text: t('Vision Board'), sub: t('Metas visuales'), route: '/vision', aliases: ['vision', 'metas', t('sueños')] },
   { kind: t('Vista'), text: t('Perfil'), sub: t('Ajustes y dominios'), route: '/settings', aliases: ['settings', 'ajustes', 'configuracion'] }
];

export default class SearchPanel extends HTMLElement {
   static props = {
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$input = this.querySelector('[data-role="input"]');
      this.$results = this.querySelector('[data-role="results"]');
      this.$empty = this.querySelector('[data-role="empty"]');
      slice.controller.setComponentProps(this, props);
   }

   init() {
      this.$input.addEventListener('input', () => this.runSearch());
      setTimeout(() => this.$input?.focus(), 50);
      this.runSearch();
   }

   collectContent() {
      const state = slice.context.getState('lifeControl') ?? {};
      const items = [];

      for (const task of state.tasks ?? []) {
         items.push({
            kind: t('Tarea'),
            text: task.title,
            sub: task.completed ? t('Completada') : t('Pendiente'),
            route: '/planner'
         });
      }
      for (const finance of state.finances ?? []) {
         items.push({
            kind: finance.type === 'receive' ? t('Cobro') : t('Pago'),
            text: finance.description,
            sub: `$${(Number(finance.amount) || 0).toFixed(2)}`,
            route: '/finances'
         });
      }
      for (const item of state.shopping ?? []) {
         items.push({ kind: t('Compra'), text: item.name, sub: '', route: '/shopping' });
      }
      for (const note of state.notes ?? []) {
         const checklistText = (note.checklist ?? []).map((i) => i.text).join(' ');
         items.push({
            kind: note.type === 'list' ? t('Lista') : t('Nota'),
            text: note.title,
            sub: note.archived
               ? t('Archivada')
               : note.body?.slice(0, 60) || checklistText.slice(0, 60) || '',
            route: '/notes'
         });
      }
      for (const habit of state.habits ?? []) {
         items.push({ kind: t('Hábito'), text: habit.name, sub: '', route: '/habits' });
      }
      for (const vision of state.vision ?? []) {
         items.push({
            kind: t('Meta'),
            text: vision.title,
            sub: vision.achieved ? t('Lograda') : vision.description?.slice(0, 60) || '',
            route: '/vision'
         });
      }
      for (const domain of state.domains ?? []) {
         items.push({ kind: t('Dominio'), text: domain.name, sub: '', route: '/settings' });
      }

      return items;
   }

   matchViews(query) {
      if (!query) {
         return VIEWS.map((view) => ({ ...view, priority: 0 }));
      }
      return VIEWS.filter((view) => {
         const haystack = [view.text, view.sub, ...(view.aliases ?? [])].map(normalize).join(' ');
         return haystack.includes(query);
      }).map((view) => ({ ...view, priority: 0 }));
   }

   runSearch() {
      const raw = this.$input.value.trim();
      const query = normalize(raw);
      this.$results.innerHTML = '';

      const viewMatches = this.matchViews(query);
      const contentMatches = query
         ? this.collectContent().filter(
              (item) =>
                 normalize(item.text).includes(query) ||
                 normalize(item.sub).includes(query) ||
                 normalize(item.kind).includes(query)
           )
         : [];

      const matches = [...viewMatches, ...contentMatches];

      if (matches.length === 0) {
         this.$empty.hidden = false;
         this.$empty.textContent = query ? t('Sin resultados.') : t('Escribe para buscar vistas o contenido.');
         return;
      }

      this.$empty.hidden = true;

      if (!query) {
         const hint = document.createElement('li');
         hint.className = 'search-panel__hint';
         hint.textContent = t('Vistas');
         this.$results.appendChild(hint);
      }

      for (const match of matches.slice(0, 40)) {
         const li = document.createElement('li');
         li.className = 'search-panel__result';
         if (match.kind === t('Vista')) {
            li.classList.add('search-panel__result--view');
         }
         li.setAttribute('role', 'button');
         li.tabIndex = 0;

         const kind = document.createElement('span');
         kind.className = 'search-panel__kind';
         kind.textContent = match.kind;

         const text = document.createElement('span');
         text.className = 'search-panel__text';
         text.textContent = match.text;

         if (match.sub) {
            const sub = document.createElement('span');
            sub.className = 'search-panel__sub';
            sub.textContent = match.sub;
            text.appendChild(sub);
         }

         li.append(kind, text);
         const go = () => {
            if (match.openFocus) {
               slice.events.emit('ui:focus:open');
               closeModal();
               return;
            }
            slice.router?.navigate?.(match.route);
            closeModal();
            if (match.hash) {
               requestAnimationFrame(() => {
                  document.getElementById(match.hash)?.scrollIntoView({ behavior: 'smooth' });
               });
            }
         };
         li.addEventListener('click', go);
         li.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
               event.preventDefault();
               go();
            }
         });
         this.$results.appendChild(li);
      }
   }
}

customElements.define('slice-search-panel', SearchPanel);
