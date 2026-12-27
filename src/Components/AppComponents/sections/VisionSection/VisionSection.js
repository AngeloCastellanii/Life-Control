import { t, locale } from '../../../Utils/i18n.js';
import { removeWithUndo } from '../undo.js';
import { paintIconButton } from '../iconButtons.js';
import { todayISO } from '../plannerDates.js';

function formatTarget(iso) {
   if (!iso) {
      return '';
   }
   const date = new Date(`${iso}T12:00:00`);
   if (Number.isNaN(date.getTime())) {
      return '';
   }
   return date.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysUntilLabel(iso, achieved) {
   if (achieved) {
      return t('Lograda');
   }
   const target = new Date(`${iso}T12:00:00`);
   if (Number.isNaN(target.getTime())) {
      return '';
   }
   const today = new Date();
   today.setHours(12, 0, 0, 0);
   const days = Math.round((target.getTime() - today.getTime()) / 86400000);
   if (days > 1) {
      return t('{0} días', days);
   }
   if (days === 1) {
      return t('{0} día', 1);
   }
   if (days === 0) {
      return t('Hoy');
   }
   if (days === -1) {
      return t('Hace 1 día');
   }
   return t('Hace {0} días', Math.abs(days));
}

function getImages(item) {
   if (Array.isArray(item.images) && item.images.length) {
      return item.images;
   }
   return item.image ? [item.image] : [];
}

export default class VisionSection extends HTMLElement {
   static props = {
      params: { type: 'object', default: {} },
      metadata: { type: 'object', default: {} }
   };

   constructor(props) {
      super();
      slice.attachTemplate(this);
      this.$grid = this.querySelector('[data-role="grid"]');
      this.$empty = this.querySelector('[data-role="empty"]');
      this._lightbox = null;
      slice.controller.setComponentProps(this, props);
   }

   async init() {
      this.service = slice.getComponent('vision-service');
      if (!this.service) {
         slice.logger?.logError?.('VisionSection', t('VisionService no disponible'));
         return;
      }

      slice.context.watch(
         'lifeControl',
         this,
         () => this.renderList(),
         (state) => ({ vision: state?.vision ?? [] })
      );

      this.renderList();
   }

   openEdit(id) {
      slice.events.emit('ui:modal:open', {
         title: t('Editar meta'),
         form: 'VisionForm',
         visionId: id
      });
   }

   openLightbox(images, startIndex = 0, captions = []) {
      this.closeLightbox();
      if (!images.length) {
         return;
      }

      let index = Math.max(0, Math.min(startIndex, images.length - 1));

      const root = document.createElement('div');
      root.className = 'vision-lightbox';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-label', t('Vista de imagen'));

      const backdrop = document.createElement('button');
      backdrop.type = 'button';
      backdrop.className = 'vision-lightbox__backdrop';
      backdrop.setAttribute('aria-label', t('Cerrar'));
      backdrop.addEventListener('click', () => this.closeLightbox());

      const figure = document.createElement('div');
      figure.className = 'vision-lightbox__frame';

      const img = document.createElement('img');
      img.className = 'vision-lightbox__img';
      img.alt = t('Foto ampliada');

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'lc-icon-btn vision-lightbox__close';
      closeBtn.setAttribute('aria-label', t('Cerrar'));
      paintIconButton(closeBtn, 'close');
      closeBtn.addEventListener('click', () => this.closeLightbox());

      const counter = document.createElement('span');
      counter.className = 'vision-lightbox__counter';

      const show = () => {
         img.src = images[index];
         const position = images.length > 1 ? `${index + 1} / ${images.length}` : '';
         counter.textContent = [captions[index], position].filter(Boolean).join(' · ');
         counter.hidden = !counter.textContent;
         if (prevBtn) {
            prevBtn.hidden = images.length <= 1;
         }
         if (nextBtn) {
            nextBtn.hidden = images.length <= 1;
         }
      };

      let prevBtn = null;
      let nextBtn = null;

      if (images.length > 1) {
         prevBtn = document.createElement('button');
         prevBtn.type = 'button';
         prevBtn.className = 'lc-icon-btn vision-lightbox__nav vision-lightbox__nav--prev';
         prevBtn.setAttribute('aria-label', t('Anterior'));
         paintIconButton(prevBtn, 'prev');
         prevBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            index = (index - 1 + images.length) % images.length;
            show();
         });

         nextBtn = document.createElement('button');
         nextBtn.type = 'button';
         nextBtn.className = 'lc-icon-btn vision-lightbox__nav vision-lightbox__nav--next';
         nextBtn.setAttribute('aria-label', t('Siguiente'));
         paintIconButton(nextBtn, 'next');
         nextBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            index = (index + 1) % images.length;
            show();
         });
      }

      const onKey = (event) => {
         if (event.key === 'Escape') {
            this.closeLightbox();
         } else if (event.key === 'ArrowLeft' && images.length > 1) {
            index = (index - 1 + images.length) % images.length;
            show();
         } else if (event.key === 'ArrowRight' && images.length > 1) {
            index = (index + 1) % images.length;
            show();
         }
      };

      figure.append(img, closeBtn, counter);
      if (prevBtn) {
         figure.append(prevBtn, nextBtn);
      }
      root.append(backdrop, figure);
      document.body.appendChild(root);
      document.addEventListener('keydown', onKey);
      show();

      this._lightbox = { root, onKey };
   }

   closeLightbox() {
      if (!this._lightbox) {
         return;
      }
      document.removeEventListener('keydown', this._lightbox.onKey);
      this._lightbox.root.remove();
      this._lightbox = null;
   }

   buildMediaCollage(item, images) {
      const { title } = item;
      const media = document.createElement('div');
      const count = Math.min(images.length, 4);
      media.className = `vision-section__media vision-section__media--${count}`;

      images.slice(0, 4).forEach((src, index) => {
         const done = Boolean(item.imagesDone?.[index]);
         const tile = document.createElement('div');
         tile.className = 'vision-section__tile';
         tile.classList.toggle('vision-section__tile--done', done);

         const cell = document.createElement('button');
         cell.type = 'button';
         cell.className = 'vision-section__cell';
         cell.setAttribute('aria-label', t('Ver foto {0} de {1}', index + 1, title));

         const img = document.createElement('img');
         img.src = src;
         img.alt = title;
         img.loading = 'lazy';
         img.addEventListener('error', () => {
            tile.hidden = true;
         });

         cell.appendChild(img);
         cell.addEventListener('click', () => this.openLightbox(images, index, item.captions));

         const check = document.createElement('button');
         check.type = 'button';
         check.className = 'vision-section__check';
         check.setAttribute('aria-pressed', String(done));
         check.setAttribute('aria-label', t('Foto {0} de {1} lograda', index + 1, title));
         check.textContent = '✓';
         check.addEventListener('click', () => this.service.toggleImageDone(item.id, index));

         tile.append(cell, check);
         const name = item.captions?.[index];
         if (name) {
            const label = document.createElement('span');
            label.className = 'vision-section__caption';
            label.textContent = name;
            tile.appendChild(label);
            check.setAttribute('aria-label', t('{0}: lograda', name));
         }
         media.appendChild(tile);
      });

      return media;
   }

   renderList() {
      const items = this.service.getAll();
      this.$grid.innerHTML = '';
      this.$empty.hidden = items.length > 0;
      const today = todayISO();

      for (const item of items) {
         const card = document.createElement('article');
         card.className = 'vision-section__card lc-card';
         if (item.achieved) {
            card.classList.add('vision-section__card--achieved');
         }

         const images = getImages(item);
         if (images.length > 0) {
            card.appendChild(this.buildMediaCollage(item, images));
         }

         const body = document.createElement('div');
         body.className = 'vision-section__body';

         const title = document.createElement('h3');
         title.className = 'vision-section__title';
         title.textContent = item.title;
         body.appendChild(title);

         const doneCount = item.imagesDone?.filter(Boolean).length ?? 0;
         if (doneCount > 0) {
            const progress = document.createElement('p');
            progress.className = 'vision-section__progress';
            progress.textContent = t(images.length === 1 ? '{0} de {1} lograda' : '{0} de {1} logradas', doneCount, images.length);
            body.appendChild(progress);
         }

         if (item.description) {
            const desc = document.createElement('p');
            desc.className = 'vision-section__desc';
            desc.textContent = item.description;
            body.appendChild(desc);
         }

         if (item.targetDate) {
            const row = document.createElement('div');
            row.className = 'vision-section__dates';

            const badge = document.createElement('span');
            badge.className = 'vision-section__target';
            const overdue = !item.achieved && item.targetDate < today;
            badge.classList.toggle('vision-section__target--overdue', overdue);
            badge.textContent = `${overdue ? '⚠️' : '🎯'} ${formatTarget(item.targetDate)}`;

            const remain = document.createElement('span');
            remain.className = 'vision-section__remain';
            remain.classList.toggle('vision-section__remain--overdue', overdue);
            remain.classList.toggle('vision-section__remain--done', Boolean(item.achieved));
            remain.textContent = daysUntilLabel(item.targetDate, item.achieved);

            row.append(badge, remain);
            body.appendChild(row);
         }

         const actions = document.createElement('div');
         actions.className = 'vision-section__actions';

         const achieveBtn = document.createElement('button');
         achieveBtn.type = 'button';
         achieveBtn.className = 'vision-section__achieve';
         achieveBtn.textContent = item.achieved ? t('✓ Lograda') : t('Marcar lograda');
         achieveBtn.addEventListener('click', () => this.service.toggleAchieved(item.id));

         const editBtn = document.createElement('button');
         editBtn.type = 'button';
         editBtn.className = 'lc-icon-btn vision-section__edit';
         editBtn.setAttribute('aria-label', t('Editar'));
         paintIconButton(editBtn, 'edit');
         editBtn.addEventListener('click', () => this.openEdit(item.id));

         const deleteBtn = document.createElement('button');
         deleteBtn.type = 'button';
         deleteBtn.className = 'lc-icon-btn lc-icon-btn--danger vision-section__delete';
         deleteBtn.setAttribute('aria-label', t('Eliminar'));
         paintIconButton(deleteBtn, 'delete');
         deleteBtn.addEventListener('click', () => {
            if (confirm(t('¿Eliminar esta meta del Vision Board?'))) {
               removeWithUndo(t('Meta eliminada'), () => this.service.remove(item.id));
            }
         });

         actions.append(achieveBtn, editBtn, deleteBtn);
         body.appendChild(actions);
         card.appendChild(body);

         this.$grid.appendChild(card);
      }
   }

   disconnectedCallback() {
      this.closeLightbox();
   }
}

customElements.define('slice-vision-section', VisionSection);
