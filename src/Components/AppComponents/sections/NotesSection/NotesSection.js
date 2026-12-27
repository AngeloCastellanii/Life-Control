import { t, locale } from '../../../Utils/i18n.js';
import { removeWithUndo } from '../undo.js';
import {
   notificationPermission,
   notificationsSupported,
   requestNotificationPermission,
   setNotificationsEnabled
} from '../notifications.js';
import { paintIconButton } from '../iconButtons.js';

const ICON_ARCHIVE =
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="3" y="3" width="18" height="4" rx="1"/><path d="M5 7v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7M10 12h4" stroke-linecap="round"/></svg>';
const ICON_RESTORE =
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" stroke-linecap="round"/><path d="M3 4v5h5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function formatReminder(iso) {
   const date = new Date(iso);
   if (Number.isNaN(date.getTime())) {
      return '';
   }
   return date.toLocaleString(locale, {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
   });
}

function isListComplete(note) {
   return (
      note.type === 'list' &&
      Array.isArray(note.checklist) &&
      note.checklist.length > 0 &&
      note.checklist.every((item) => item.done)
   );
}

export default class NotesSection extends HTMLElement {
   static props = {
      params: { type: 'object', default: {} },
      metadata: { type: 'object', default: {} }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$list = this.querySelector('[data-role="list"]');
      this.$empty = this.querySelector('[data-role="empty"]');
      this.$reminderCta = this.querySelector('[data-role="reminder-cta"]');
      this.$enableNotifications = this.querySelector('[data-role="enable-notifications"]');
      this.$filters = this.querySelectorAll('[data-filter]');
      this._view = 'active';
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      this.notesService = slice.getComponent('notes-service');
      if (!this.notesService) {
         slice.logger?.logError?.('NotesSection', t('NotesService no disponible'));
         return;
      }

      this.$enableNotifications.addEventListener('click', () => this.enableNotifications());

      for (const button of this.$filters) {
         button.addEventListener('click', () => this.setView(button.dataset.filter));
      }

      slice.context.watch(
         'lifeControl',
         this,
         () => this.renderList(),
         (state) => ({ notes: state?.notes ?? [] })
      );

      this.syncReminderCta();
      this.syncFilters();
      this.renderList();
   }

   setView(view) {
      this._view = view === 'archived' ? 'archived' : 'active';
      this.syncFilters();
      this.renderList();
   }

   syncFilters() {
      const archivedCount = (this.notesService?.getAll?.() ?? []).filter((note) => note.archived).length;
      for (const button of this.$filters) {
         const active = button.dataset.filter === this._view;
         button.classList.toggle('notes-section__filter--active', active);
         button.setAttribute('aria-selected', active ? 'true' : 'false');
         if (button.dataset.filter === 'archived') {
            button.textContent = archivedCount ? t('Archivadas ({0})', archivedCount) : t('Archivadas');
         }
      }
   }

   syncReminderCta() {
      const notes = this.notesService.getAll();
      const hasReminders = notes.some((note) => note.remindAt && !note.archived);
      const shouldAsk =
         notificationsSupported() && notificationPermission() === 'default' && hasReminders;
      this.$reminderCta.hidden = !shouldAsk || this._view === 'archived';
   }

   editChecklistItem(noteId, item, button) {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'lc-input notes-section__check-edit';
      input.value = item.text;
      input.setAttribute('aria-label', t('Editar ítem'));
      button.replaceWith(input);
      input.focus();
      input.select();

      let done = false;
      const commit = async (save) => {
         if (done) {
            return;
         }
         done = true;
         const next = input.value.trim();
         if (save && next && next !== item.text) {
            await this.notesService.renameChecklistItem(noteId, item.id, next);
            return;
         }
         this.renderList();
      };
      input.addEventListener('keydown', (event) => {
         if (event.key === 'Enter') {
            event.preventDefault();
            commit(true);
         } else if (event.key === 'Escape') {
            event.preventDefault();
            commit(false);
         }
      });
      input.addEventListener('blur', () => commit(true));
   }

   async enableNotifications() {
      const result = await requestNotificationPermission();
      if (result === 'granted') {
         setNotificationsEnabled(true);
         slice.getComponent('reminder-service')?.check?.();
      }
      this.syncReminderCta();
   }

   openEdit(noteId) {
      slice.events.emit('ui:modal:open', {
         title: t('Editar nota'),
         form: 'NoteForm',
         noteId
      });
   }

   closeAppend() {
      if (this.$appendDialog?.open) {
         this.$appendDialog.close();
      }
      this.$appendDialog?.remove();
      this.$appendDialog = null;
   }

   openAppend(noteId) {
      const note = this.notesService.getById(noteId);
      if (!note || note.archived) {
         return;
      }

      this.closeAppend();

      const isList = note.type === 'list';
      const dialog = document.createElement('dialog');
      dialog.className = 'notes-section__append-dialog';
      dialog.setAttribute('aria-labelledby', 'notes-append-title');
      dialog.setAttribute('aria-describedby', 'notes-append-hint');

      const title = document.createElement('h2');
      title.id = 'notes-append-title';
      title.className = 'notes-section__append-title';
      title.textContent = isList ? t('Añadir ítem') : t('Añadir a la nota');

      const hint = document.createElement('p');
      hint.id = 'notes-append-hint';
      hint.className = 'notes-section__append-hint';
      hint.textContent = isList
         ? t('Un ítem por línea.')
         : t('Se anexa al final de la nota.');

      const form = document.createElement('form');
      form.className = 'notes-section__append-form';
      form.method = 'dialog';

      const label = document.createElement('label');
      label.className = 'lc-label';
      label.setAttribute('for', 'notes-append-input');
      label.textContent = isList ? t('Nuevo ítem') : t('Texto a añadir');

      const input = document.createElement('textarea');
      input.id = 'notes-append-input';
      input.className = 'lc-input notes-section__append-input';
      input.rows = 3;
      input.required = true;
      input.setAttribute('aria-required', 'true');
      input.placeholder = '';

      const error = document.createElement('p');
      error.className = 'notes-section__append-error';
      error.hidden = true;
      error.setAttribute('role', 'alert');

      const actions = document.createElement('div');
      actions.className = 'notes-section__append-actions';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'lc-btn-outline';
      cancelBtn.textContent = t('Cancelar');
      cancelBtn.addEventListener('click', () => this.closeAppend());

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'notes-section__append-submit';
      submitBtn.textContent = t('Añadir');

      actions.append(cancelBtn, submitBtn);
      form.append(label, input, error, actions);

      const onKeyDown = (event) => {
         if (event.key === 'Escape') {
            event.preventDefault();
            this.closeAppend();
         }
         if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            form.requestSubmit();
         }
      };

      form.addEventListener('submit', async (event) => {
         event.preventDefault();
         const value = input.value.trim();
         if (!value) {
            error.hidden = false;
            error.textContent = t('Escribe algo para añadir.');
            input.focus();
            return;
         }

         submitBtn.disabled = true;
         const saved = await this.notesService.appendContent(note.id, value);
         if (!saved) {
            submitBtn.disabled = false;
            error.hidden = false;
            error.textContent = t('No se pudo añadir.');
            input.focus();
            return;
         }

         this.closeAppend();
      });

      dialog.append(title, hint, form);
      dialog.addEventListener('keydown', onKeyDown);
      dialog.addEventListener('cancel', (event) => {
         event.preventDefault();
         this.closeAppend();
      });
      dialog.addEventListener('click', (event) => {
         if (event.target === dialog) {
            this.closeAppend();
         }
      });

      this.$appendDialog = dialog;
      this.appendChild(dialog);
      dialog.showModal();
      input.focus();
   }

   renderList() {
      const notes = this.notesService.getAll();
      const showArchived = this._view === 'archived';
      const visible = notes.filter((note) => Boolean(note.archived) === showArchived);
      this.$list.innerHTML = '';

      this.$empty.hidden = visible.length > 0;
      this.$empty.textContent = showArchived ? t('Nada archivado.') : t('Sin notas. Pulsa +.');
      this.syncReminderCta();
      this.syncFilters();

      const now = Date.now();

      for (const note of visible) {
         const card = document.createElement('article');
         card.className = 'notes-section__card lc-card';
         card.style.setProperty('--note-accent', note.color);
         if (note.pinned) {
            card.classList.add('notes-section__card--pinned');
         }
         if (note.archived) {
            card.classList.add('notes-section__card--archived');
         }

         const head = document.createElement('div');
         head.className = 'notes-section__card-head';

         const title = document.createElement('h3');
         title.className = 'notes-section__card-title';
         title.textContent = note.title;

         const headActions = document.createElement('div');
         headActions.className = 'notes-section__head-actions';

         if (!note.archived) {
            const pinBtn = document.createElement('button');
            pinBtn.type = 'button';
            pinBtn.className = 'notes-section__pin';
            pinBtn.classList.toggle('notes-section__pin--active', note.pinned);
            pinBtn.innerHTML = note.pinned
               ? '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M8 3h8l-1.1 5.2H18L12 16.4 6 8.2h3.1L8 3zm3.2 13.6V21h1.6v-4.4L12 16.4z"/></svg>'
               : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 17.2V21M8 3h8l-1 5.2H18L12 17.2 6 8.2h3L8 3z" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            pinBtn.setAttribute('aria-label', note.pinned ? t('Desfijar') : t('Fijar'));
            pinBtn.addEventListener('click', () => this.notesService.togglePinned(note.id));
            headActions.appendChild(pinBtn);
         }

         const archiveBtn = document.createElement('button');
         archiveBtn.type = 'button';
         archiveBtn.className = 'notes-section__archive';
         const complete = isListComplete(note);
         archiveBtn.classList.toggle('notes-section__archive--ready', complete && !note.archived);
         archiveBtn.innerHTML = note.archived ? ICON_RESTORE : ICON_ARCHIVE;
         archiveBtn.setAttribute(
            'aria-label',
            note.archived ? t('Restaurar') : complete ? t('Archivar lista completada') : t('Archivar')
         );
         archiveBtn.title = note.archived ? t('Restaurar') : t('Archivar');
         archiveBtn.addEventListener('click', () => this.notesService.toggleArchived(note.id));
         headActions.appendChild(archiveBtn);

         head.append(title, headActions);
         card.appendChild(head);

         if (note.type === 'list' && note.checklist?.length) {
            const checklist = document.createElement('ol');
            checklist.className = 'notes-section__checklist';
            note.checklist.forEach((item, index) => {
               const li = document.createElement('li');
               li.className = 'notes-section__check-item';
               if (item.done) {
                  li.classList.add('notes-section__check-item--done');
               }

               const num = document.createElement('span');
               num.className = 'notes-section__check-num';
               num.textContent = `${index + 1}.`;

               const check = document.createElement('button');
               check.type = 'button';
               check.className = 'notes-section__check';
               check.disabled = Boolean(note.archived);
               check.setAttribute('aria-label', item.done ? t('Marcar pendiente') : t('Marcar hecho'));
               check.textContent = '';
               if (!note.archived) {
                  check.addEventListener('click', () =>
                     this.notesService.toggleChecklistItem(note.id, item.id)
                  );
               }

               const text = document.createElement('button');
               text.type = 'button';
               text.className = 'notes-section__check-text';
               text.textContent = item.text;
               text.disabled = Boolean(note.archived);
               if (!note.archived) {
                  text.addEventListener('click', () => this.editChecklistItem(note.id, item, text));
               }

               li.append(num, check, text);
               checklist.appendChild(li);
            });
            card.appendChild(checklist);
         } else if (note.body) {
            const body = document.createElement('p');
            body.className = 'notes-section__card-body';
            body.textContent = note.body;
            card.appendChild(body);
         }

         if (note.remindAt && !note.archived) {
            const badge = document.createElement('span');
            badge.className = 'notes-section__reminder';
            const overdue = new Date(note.remindAt).getTime() <= now;
            badge.classList.toggle('notes-section__reminder--overdue', overdue && !note.notified);
            badge.textContent = `⏰ ${formatReminder(note.remindAt)}`;
            card.appendChild(badge);
         }

         const actions = document.createElement('div');
         actions.className = 'notes-section__actions';

         if (note.archived) {
            const restoreBtn = document.createElement('button');
            restoreBtn.type = 'button';
            restoreBtn.className = 'notes-section__add';
            restoreBtn.textContent = t('Restaurar');
            restoreBtn.addEventListener('click', () => this.notesService.toggleArchived(note.id));
            actions.appendChild(restoreBtn);
         } else {
            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'notes-section__add';
            addBtn.textContent = t('Agregar');
            addBtn.setAttribute(
               'aria-label',
               note.type === 'list' ? t('Añadir ítem a {0}', note.title) : t('Añadir contenido a {0}', note.title)
            );
            addBtn.addEventListener('click', () => this.openAppend(note.id));
            actions.appendChild(addBtn);
         }

         const editBtn = document.createElement('button');
         editBtn.type = 'button';
         editBtn.className = 'lc-icon-btn notes-section__edit';
         editBtn.setAttribute('aria-label', t('Editar'));
         paintIconButton(editBtn, 'edit');
         editBtn.disabled = Boolean(note.archived);
         if (!note.archived) {
            editBtn.addEventListener('click', () => this.openEdit(note.id));
         }

         const deleteBtn = document.createElement('button');
         deleteBtn.type = 'button';
         deleteBtn.className = 'lc-icon-btn lc-icon-btn--danger notes-section__delete';
         deleteBtn.setAttribute('aria-label', t('Eliminar'));
         paintIconButton(deleteBtn, 'delete');
         deleteBtn.addEventListener('click', () => {
            if (confirm(t('¿Eliminar esta nota?'))) {
               removeWithUndo(t('Nota eliminada'), () => this.notesService.remove(note.id));
            }
         });

         actions.append(editBtn, deleteBtn);
         card.appendChild(actions);

         this.$list.appendChild(card);
      }
   }
}

customElements.define('slice-notes-section', NotesSection);
