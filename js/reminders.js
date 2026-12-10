// „Ab und zu“: Haushaltsdinge, die nur alle paar Monate anstehen (Rauchmelder testen,
// Heizung entlüften …). Reine Rechenlogik – ohne Datenbank, damit sie testbar ist.

export const REMINDER_EVERY = { 1: 'jeden Monat', 2: 'alle 2 Monate', 3: 'alle 3 Monate', 6: 'alle 6 Monate', 12: 'einmal im Jahr' };

export const REMINDER_TEMPLATES = [
  { name: 'Rauchmelder testen', every: 12 },
  { name: 'Heizung entlüften', every: 12 },
  { name: 'Kühlschrank auswischen', every: 3 },
  { name: 'Backofen putzen', every: 3 },
  { name: 'Fenster putzen', every: 3 },
  { name: 'Duschkopf entkalken', every: 3 },
  { name: 'Waschmaschine reinigen', every: 2 },
  { name: 'Dunstabzug-Filter wechseln', every: 6 },
  { name: 'Wasserkocher entkalken', every: 2 },
];

const pad = (n) => String(n).padStart(2, '0');
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "2026-11-30" + 3 Monate → "2027-02-28" (Monatsende wird abgeschnitten, nicht übergelaufen) */
export function addMonthsIso(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const total = (m - 1) + months;
  const year = y + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const last = new Date(year, month + 1, 0).getDate();
  return `${year}-${pad(month + 1)}-${pad(Math.min(d, last))}`;
}

/** Wann ist es wieder dran? Nie erledigt → sofort (null). */
export function nextDue(reminder) {
  const every = Number(reminder.every) || 3;
  return /^\d{4}-\d{2}-\d{2}$/.test(reminder.lastDone ?? '') ? addMonthsIso(reminder.lastDone, every) : null;
}

export function isDue(reminder, todayIso) {
  const next = nextDue(reminder);
  return next === null || next <= todayIso;
}

const dayNumber = (iso) => Math.round(Date.UTC(...iso.split('-').map((n, i) => (i === 1 ? n - 1 : Number(n)))) / 86400000);

/** Kurzer Text: „fällig“, „seit 3 Wochen fällig“, „in 5 Tagen“, „in 2 Monaten“ */
export function dueText(reminder, todayIso) {
  const next = nextDue(reminder);
  if (next === null) return 'noch nie erledigt';
  const days = dayNumber(next) - dayNumber(todayIso);
  if (days === 0) return 'heute fällig';
  if (days < 0) {
    const ago = -days;
    if (ago < 7) return 'fällig';
    if (ago < 60) return `seit ${Math.floor(ago / 7)} ${Math.floor(ago / 7) === 1 ? 'Woche' : 'Wochen'} fällig`;
    return `seit ${Math.floor(ago / 30)} Monaten fällig`;
  }
  if (days === 1) return 'morgen';
  if (days < 14) return `in ${days} Tagen`;
  if (days < 60) return `in ${Math.round(days / 7)} Wochen`;
  return `in ${Math.round(days / 30)} Monaten`;
}

/** Fällige zuerst (am längsten fällig oben), dann nach nächstem Termin */
export function sortReminders(list) {
  return [...list].sort((a, b) => (nextDue(a) ?? '').localeCompare(nextDue(b) ?? '') || String(a.name).localeCompare(String(b.name), 'de'));
}

// Passendes Symbol (nur Emojis, die die App als Zeichnung kennt – siehe icons.js)
const ICONS = [
  [/rauchmelder|feuer/i, '🚨'], [/dusch|bad|wc|klo/i, '🚿'], [/fenster/i, '🪟'], [/backofen|ofen|herd|dunstabzug|abzug/i, '🍳'],
  [/kühlschrank|gefrier|tiefkühl/i, '❄'], [/waschmaschine|wäsche|trockner/i, '🧺'], [/heizung|thermostat/i, '🧖'],
  [/wasserkocher|kaffee|espresso/i, '☕'], [/pflanze|blume|garten|balkon/i, '🪴'], [/lampe|licht|birne/i, '💡'],
  [/schlüssel|schloss|tür/i, '🔑'], [/müll|tonne/i, '🗑'], [/staub|sauger|teppich|matratze/i, '🧹'],
];
export function reminderIcon(name) {
  return ICONS.find(([re]) => re.test(String(name ?? '')))?.[1] ?? '🔁';
}
