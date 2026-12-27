import { t } from '../../Utils/i18n.js';
import { todayISO } from './plannerDates.js';

function daysBetween(fromISO, toISO) {
   const a = new Date(`${fromISO}T12:00:00`);
   const b = new Date(`${toISO}T12:00:00`);
   return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatShortDate(iso) {
   const [y, m, d] = iso.split('-');
   return `${d}/${m}/${y}`;
}

export function getReminderWindowDays(frequency) {
   switch (frequency) {
      case 'daily':
         return 0;
      case 'weekly':
         return 3;
      case 'monthly':
         return 7;
      case 'yearly':
         return 14;
      default:
         return 7;
   }
}

export function getDueStatus(item) {
   if (item?.paused) {
      return { state: 'paused', label: t('En reposo'), priority: 80 };
   }

   const today = todayISO();
   const next = item.nextDueAt ?? today;

   if (item.checked) {
      if (next <= today) {
         return { state: 'renew', label: t('Toca de nuevo'), priority: 0 };
      }
      const diff = daysBetween(today, next);
      const window = getReminderWindowDays(item.frequency);
      if (diff <= window) {
         if (diff === 0) {
            return { state: 'today', label: t('Toca hoy'), priority: -5 };
         }
         if (diff === 1) {
            return { state: 'soon', label: t('Mañana'), priority: 1 };
         }
         return { state: 'approaching', label: t('En {0} días', diff), priority: diff };
      }
      return { state: 'done', label: t('Próximo: {0}', formatShortDate(next)), priority: 5 };
   }

   const diff = daysBetween(today, next);
   if (diff < 0) {
      const overdue = Math.abs(diff);
      return {
         state: 'overdue',
         label: overdue === 1 ? t('Vencido ayer') : t('Vencido hace {0} días', overdue),
         priority: -10 + overdue
      };
   }
   if (diff === 0) {
      return { state: 'today', label: t('Toca hoy'), priority: -5 };
   }
   if (diff === 1) {
      return { state: 'soon', label: t('Mañana'), priority: 1 };
   }
   return { state: 'upcoming', label: t('En {0} días', diff), priority: diff };
}
