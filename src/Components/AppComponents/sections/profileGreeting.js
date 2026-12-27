import { t } from '../../Utils/i18n.js';
export function greetingForName(displayName) {
   const hour = new Date().getHours();
   let timeGreeting = t('Buenas noches');

   if (hour >= 5 && hour < 12) {
      timeGreeting = t('Buenos días');
   } else if (hour >= 12 && hour < 19) {
      timeGreeting = t('Buenas tardes');
   }

   const name = displayName?.trim();
   if (!name) {
      return t('Bienvenido');
   }

   return `${timeGreeting}, ${name}`;
}
