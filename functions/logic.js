// Push-Nachrichten: WER bekommt WAS. Reine Logik ohne Firebase, damit sie testbar ist.
// Die Dateien in ./shared werden beim Bereitstellen aus /js kopiert (gleiche Regeln wie in der App).

import { PEOPLE, CHORES, PUSH_TYPES as TYPE_LIST } from './shared/config.js';
import { planWeek, mondayOf, weekKey, weekIndex } from './shared/chores.js';
import { isAwayForWeek } from './shared/absences.js';
import { expenseShares, formatEuro } from './shared/money.js';
import { nextDue, isDue } from './shared/reminders.js';

export const PERSON_IDS = PEOPLE.map((p) => p.id);
export const personName = (id) => PEOPLE.find((p) => p.id === id)?.name ?? 'Jemand';

// Nachrichtenarten mit Standardwert (Liste in js/config.js, gemeinsam mit der App)
export const PUSH_TYPES = Object.fromEntries(TYPE_LIST.map((t) => [t.id, t.default]));

export function wants(settings, person, type) {
  return settings?.[person]?.types?.[type] ?? PUSH_TYPES[type] ?? false;
}

const others = (person) => PERSON_IDS.filter((id) => id !== person);

function inviteWhen(at, now = new Date()) {
  if (!at) return 'jetzt';
  const d = new Date(at);
  const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const sameDay = d.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (sameDay) return `heute ${time}`;
  if (d.toDateString() === tomorrow.toDateString()) return `morgen ${time}`;
  // Anderer Tag (auch weit in der Zukunft): Datum mit angeben
  const date = d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  return `${date} ${time}`;
}

// ---------- Ereignisse ----------

export function inviteMessages(inv, now = new Date()) {
  return others(inv.createdBy).map((person) => ({
    person,
    type: 'invites',
    title: `${inv.emoji || '🙋'} ${personName(inv.createdBy)}: ${inv.title}`,
    body: [inviteWhen(inv.at, now), inv.place && `📍 ${inv.place}`, inv.note].filter(Boolean).join(' · ') + ' – bist du dabei?',
  }));
}

export function pollMessages(poll) {
  return others(poll.createdBy).map((person) => ({
    person,
    type: 'polls',
    title: `🗳️ ${personName(poll.createdBy)} fragt: ${poll.question}`,
    body: `Antworten: ${(poll.options ?? []).join(' / ')}`,
  }));
}

export function expenseMessages(expense) {
  // Automatisch gebuchte Daueraufträge nicht melden (sonst jeden Monat Nachrichten)
  if (!expense || expense.createdBy === 'auto') return [];
  const shares = expenseShares(expense, PERSON_IDS);
  return Object.entries(shares)
    .filter(([person, cents]) => cents > 0 && person !== expense.createdBy)
    .map(([person, cents]) => ({
      person,
      type: 'expenses',
      title: `💶 ${personName(expense.paidBy)} hat „${expense.description}“ eingetragen`,
      body: `${formatEuro(expense.amountCents)} – dein Anteil ${formatEuro(cents)}`,
    }));
}

// ---------- Änderungen ----------

const MONEY_FIELDS = ['amountCents', 'description', 'paidBy', 'splitAmong', 'shares'];
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Ausgabe bearbeitet: alle, die vorher oder nachher einen Anteil haben (außer wer geändert hat).
// "Alles ausgeglichen" (settlementId) ist keine Änderung.
export function expenseChangeMessages(before, after) {
  if (!before || !after || before.settlementId !== after.settlementId) return [];
  if (MONEY_FIELDS.every((f) => same(before[f], after[f]))) return [];
  const editor = after.updatedBy ?? after.createdBy;
  const old = expenseShares(before, PERSON_IDS);
  const now = expenseShares(after, PERSON_IDS);
  return PERSON_IDS
    .filter((p) => p !== editor && ((old[p] ?? 0) > 0 || (now[p] ?? 0) > 0))
    .map((person) => {
      const a = now[person] ?? 0;
      const b = old[person] ?? 0;
      const body = a > 0
        ? `${formatEuro(after.amountCents)} – dein Anteil ${a !== b ? 'jetzt ' : ''}${formatEuro(a)}${b > 0 && a !== b ? ` (vorher ${formatEuro(b)})` : ''}`
        : `Du bist nicht mehr dabei (vorher ${formatEuro(b)})`;
      return { person, type: 'expenses', title: `💶 ${personName(editor)} hat „${after.description}“ geändert`, body };
    });
}

// Schwarzes Brett: neue Notiz oder Titel/Text geändert (Verschieben/Anheften zählt nicht)
export function noteMessages(before, after) {
  if (!after) return [];
  if (before && before.title === after.title && before.text === after.text) return [];
  const editor = after.updatedBy ?? after.createdBy;
  const text = String(after.text ?? '').replace(/\s*\n+\s*/g, ' · ').trim();
  const body = `${personName(editor)}${text ? `: ${text.length > 110 ? `${text.slice(0, 107)}…` : text}` : ''}`;
  return others(editor).map((person) => ({
    person, type: 'notes', title: `📌 ${before ? 'Notiz geändert' : 'Neue Notiz'}: ${after.title}`, body,
  }));
}

// Wer hat Bock?: Der Ersteller erfährt, wer dabei ist oder absagt.
export function inviteAnswerMessages(before, after) {
  if (!before || !after) return [];
  const old = before.responses ?? {};
  const now = after.responses ?? {};
  return PERSON_IDS
    .filter((p) => p !== after.createdBy && now[p] && now[p] !== old[p])
    .map((p) => ({
      person: after.createdBy,
      type: 'invites',
      title: now[p] === 'yes' ? `${after.emoji || '🙋'} ${personName(p)} ist dabei 👍` : `${personName(p)} hat diesmal keine Zeit`,
      body: after.title,
    }));
}

// Abstimmung beendet: Ergebnis an alle außer der Person, die beendet hat
export function pollClosedMessages(before, after) {
  if (!before || !after || before.closed || !after.closed) return [];
  const options = after.options ?? [];
  const counts = options.map((_, i) => Object.values(after.votes ?? {}).filter((v) => v === i).length);
  const max = Math.max(0, ...counts);
  const winners = options.filter((_, i) => counts[i] === max && max > 0);
  const body = max === 0 ? 'Niemand hat abgestimmt.'
    : `${winners.length > 1 ? 'Gleichstand' : 'Gewonnen'}: ${winners.join(' / ')} · ${options.map((o, i) => `${o} ${counts[i]}`).join(', ')}`;
  return others(after.closedBy ?? after.createdBy).map((person) => ({
    person, type: 'polls', title: `🗳️ Ergebnis: ${after.question}`, body,
  }));
}

// Abwesenheit eingetragen
const shortDate = (iso) => { const [, m, d] = String(iso).split('-'); return `${Number(d)}.${Number(m)}.`; };
export function absenceMessages(abs, changedFrom = null) {
  if (!abs?.person) return [];
  if (changedFrom && ['person', 'from', 'to', 'note'].every((f) => changedFrom[f] === abs[f])) return [];
  const span = abs.from === abs.to ? `am ${shortDate(abs.from)}` : `vom ${shortDate(abs.from)} bis ${shortDate(abs.to)}`;
  const editor = changedFrom ? (abs.updatedBy ?? abs.createdBy) : abs.createdBy;
  return PERSON_IDS.filter((p) => p !== abs.person && p !== editor).map((person) => ({
    person,
    type: 'absences',
    title: `🌴 ${changedFrom ? 'Geändert: ' : ''}${personName(abs.person)} ist ${span} weg`,
    body: abs.note || (changedFrom ? 'Geändert unter „Wer ist weg?“' : 'Eingetragen unter „Wer ist weg?“'),
  }));
}

// „Kurz notiert“ (Startseite): neue Zettel an die anderen – gleiche Einstellung wie Schwarzes Brett.
export function quickNoteMessages(note) {
  if (!note?.createdBy || !note.text) return [];
  const text = String(note.text).replace(/\s*\n+\s*/g, ' · ').trim();
  return others(note.createdBy).map((person) => ({
    person,
    type: 'notes',
    title: `📝 ${personName(note.createdBy)} hat etwas notiert`,
    body: text.length > 120 ? `${text.slice(0, 117)}…` : text,
  }));
}

// „Ich geh jetzt einkaufen“: an die anderen, damit sie noch etwas auf die Liste setzen können.
// Nur beim Losgehen (neu oder neu gestartet), nicht bei „Bin zurück“.
export function tripMessages(before, after) {
  if (!after?.person) return [];
  if (before && before.at === after.at) return [];
  return others(after.person).map((person) => ({
    person,
    type: 'trips',
    title: `🏃 ${personName(after.person)} geht jetzt einkaufen`,
    body: 'Fehlt noch was? Schnell auf die Einkaufsliste setzen.',
  }));
}

// ---------- Putzplan ----------

// Wie in der App (weekChores): fällige Bereiche, Abwesenheiten, Tausch und Erledigt.
export function weekChores({ areas, absences = [], chores = {} }, monday) {
  const key = weekKey(monday);
  const present = PERSON_IDS.filter((id) => !isAwayForWeek(absences, id, monday));
  return planWeek(PERSON_IDS, present, areas?.length ? areas : CHORES, weekIndex(monday)).map(({ area, planned }) => {
    const saved = chores[`${key}_${area.id}`];
    return { area, assignee: saved?.assignee ?? planned, doneBy: saved?.doneBy ?? null };
  });
}

const list = (items) => items.map((c) => `${c.area.icon} ${c.area.name}`).join(', ');

// Montag: "Diese Woche bist du dran mit …"
export function choreWeekStartMessages(data, now = new Date()) {
  const week = weekChores(data, mondayOf(now));
  return PERSON_IDS
    .map((person) => ({ person, mine: week.filter((c) => c.assignee === person) }))
    .filter(({ mine }) => mine.length)
    .map(({ person, mine }) => ({
      person,
      type: 'chores',
      title: '🧹 Neue Putzwoche',
      body: `Diese Woche bist du dran mit: ${list(mine)}`,
    }));
}

// Sonntag: nur, wenn noch etwas offen ist
export function choreReminderMessages(data, now = new Date()) {
  const week = weekChores(data, mondayOf(now));
  return PERSON_IDS
    .map((person) => ({ person, open: week.filter((c) => c.assignee === person && !c.doneBy) }))
    .filter(({ open }) => open.length)
    .map(({ person, open }) => ({
      person,
      type: 'chores',
      title: '🧹 Noch offen diese Woche',
      body: `${list(open)} – heute ist der letzte Tag. Schon erledigt? Dann kurz abhaken.`,
    }));
}

// ---------- Kalender & Einkauf ----------

export function calendarMessages(todayEvents) {
  if (!todayEvents?.length) return [];
  const text = todayEvents.slice(0, 4).map((e) => (e.allDay ? e.title : `${e.title} (${e.start.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })})`)).join(', ');
  return PERSON_IDS.map((person) => ({ person, type: 'calendar', title: '📅 Heute in der WG', body: text }));
}

// Müllabfuhr am Vorabend: Termine wie „🔵 Papiertonne“, „🟡 Gelbe Tonne“, „Restmüll“, „Sperrmüll“
const WASTE_WORDS = /tonne|müll|muell|abfuhr|gelber sack|altpapier|wertstoff/i;
export const isWasteEvent = (e) => Boolean(e?.title) && WASTE_WORDS.test(e.title);
export function wasteMessages(tomorrowEvents) {
  const waste = (tomorrowEvents ?? []).filter(isWasteEvent);
  if (!waste.length) return [];
  // Vorangestellte Farb-Emojis weglassen („🔵 Papiertonne“ → „Papiertonne“), doppelte zusammenfassen
  const names = [...new Set(waste.map((e) => e.title.replace(/^[^\p{L}\d]+/u, '').trim() || e.title))];
  const text = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} und ${names.at(-1)}`;
  return PERSON_IDS.map((person) => ({
    person,
    type: 'waste',
    title: `🗑️ Morgen: ${text}`,
    body: 'Heute Abend rausstellen – wer macht’s?',
  }));
}

export function shoppingMessages(openItems) {
  if (!openItems?.length) return [];
  const names = openItems.slice(0, 6).map((i) => (i.amount ? `${i.amount} ${i.name}` : i.name)).join(', ');
  const more = openItems.length > 6 ? ` und ${openItems.length - 6} mehr` : '';
  return PERSON_IDS.map((person) => ({
    person,
    type: 'shopping',
    title: `🛒 ${openItems.length} ${openItems.length === 1 ? 'Sache fehlt' : 'Sachen fehlen'}`,
    body: `${names}${more}`,
  }));
}

// „Ab und zu“: am Tag, an dem etwas fällig wird – und samstags eine Liste, was noch offen ist
export function reminderMessages(reminders, now = new Date(), { weekly = false } = {}) {
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const list = (reminders ?? []).filter((r) => r?.name);
  if (!weekly) {
    const dueToday = list.filter((r) => nextDue(r) === today);
    if (!dueToday.length) return [];
    const names = dueToday.map((r) => r.name).join(', ');
    return PERSON_IDS.map((person) => ({
      person,
      type: 'reminders',
      title: `🔁 Ist wieder dran: ${names}`,
      body: 'Wer übernimmt es? In der App unter Putzplan → „Ab und zu“ abhaken.',
    }));
  }
  const open = list.filter((r) => isDue(r, today) && nextDue(r) !== today);
  if (!open.length) return [];
  const names = open.slice(0, 5).map((r) => r.name).join(', ');
  const more = open.length > 5 ? ` und ${open.length - 5} mehr` : '';
  return PERSON_IDS.map((person) => ({
    person,
    type: 'reminders',
    title: `🔁 Noch offen: ${open.length} ${open.length === 1 ? 'Sache' : 'Sachen'} „Ab und zu“`,
    body: `${names}${more}`,
  }));
}

// Welche Aufgaben stehen zu dieser Stunde an? (ein stündlicher Lauf erledigt alles)
export function dueJobs(now = new Date()) {
  const day = now.getDay(); // 0 = Sonntag, 1 = Montag
  const hour = now.getHours();
  const jobs = [];
  if (day === 1 && hour === 9) jobs.push('choreWeekStart');
  if (day === 0 && hour === 18) jobs.push('choreReminder');
  if (hour === 8) jobs.push('calendar');
  if (hour === 19) jobs.push('shopping', 'waste');
  if (hour === 10) jobs.push('reminders');
  if (day === 6 && hour === 11) jobs.push('remindersWeekly');
  return jobs;
}
