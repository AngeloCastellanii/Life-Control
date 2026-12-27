const KEY = 'lc_backup_info';
const DAY = 86400000;
const EVERY_DAYS = 30;
const SNOOZE_DAYS = 7;

/** Toca respaldar si pasaron 30 días desde el último (o desde el primer uso). */
export function isBackupDue({ firstSeenAt = 0, lastBackupAt = 0, snoozedUntil = 0 } = {}, now = Date.now()) {
   if (now < snoozedUntil) {
      return false;
   }
   return now - (lastBackupAt || firstSeenAt) >= EVERY_DAYS * DAY;
}

function save(info) {
   try {
      localStorage.setItem(KEY, JSON.stringify(info));
   } catch {
      /* sin localStorage no hay recordatorio */
   }
}

export function readBackupInfo() {
   let info = {};
   try {
      info = JSON.parse(localStorage.getItem(KEY) || '{}') ?? {};
   } catch {
      /* ignore */
   }
   if (!info.firstSeenAt) {
      info.firstSeenAt = Date.now();
      save(info);
   }
   return info;
}

export function markBackupDone() {
   save({ ...readBackupInfo(), lastBackupAt: Date.now(), snoozedUntil: 0 });
}

export function snoozeBackupReminder() {
   save({ ...readBackupInfo(), snoozedUntil: Date.now() + SNOOZE_DAYS * DAY });
}
