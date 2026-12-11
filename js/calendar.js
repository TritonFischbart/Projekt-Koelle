// Termine aus dem gemeinsamen Google-Kalender abholen und nach Tagen sortieren.

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// "2026-11-07" -> 7. November, 0 Uhr (Ortszeit)
function localDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function eventsUrl(calendarId, apiKey, from, to, pageToken = '') {
  const params = new URLSearchParams({
    key: apiKey,
    timeMin: from.toISOString(),
    timeMax: to.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '250',
  });
  if (pageToken) params.set('pageToken', pageToken);
  return `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`;
}

// Google liefert die Beschreibung teils als HTML (<br>, <a>, <b> …) -> einfacher Text.
export function descriptionText(html = '') {
  return String(html)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h\d)>/gi, '\n')
    .replace(/<\/?(ul|ol)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (m, href, text) => (text.includes(href) || href.includes(text) ? href : `${text} (${href})`))
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeEvent(item) {
  const allDay = Boolean(item.start?.date);
  const start = allDay ? localDate(item.start.date) : new Date(item.start?.dateTime);
  const end = allDay
    ? localDate(item.end?.date ?? item.start.date)
    : new Date(item.end?.dateTime ?? item.start?.dateTime);
  return {
    id: item.id,
    // Ohne Titel: entweder wirklich leer oder Google gibt ihn nicht heraus
    // (Kalender nur als "frei/belegt" freigegeben oder Termin auf "privat").
    title: item.summary || 'Titel nicht sichtbar',
    hiddenTitle: !item.summary,
    location: item.location || '',
    description: descriptionText(item.description),
    allDay,
    start,
    end,
    link: item.htmlLink || '',
  };
}

// Gruppiert Termine nach Tag. Termine, die schon vor heute begonnen haben
// und noch laufen, erscheinen unter "heute".
export function groupByDay(events, now = new Date()) {
  const today = startOfDay(now);
  const groups = new Map();
  for (const e of events) {
    if (e.end <= today) continue;
    const day = e.start < today ? today : startOfDay(e.start);
    const key = day.getTime();
    if (!groups.has(key)) groups.set(key, { day, events: [] });
    groups.get(key).events.push(e);
  }
  const groupsSorted = [...groups.values()].sort((a, b) => a.day - b.day);
  // Ganztägige Termine zuerst, dann nach Uhrzeit.
  groupsSorted.forEach((g) => g.events.sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start)));
  return groupsSorted;
}

// Termine der nächsten 12 Monate (bei sehr vielen Terminen in mehreren Portionen).
export const CALENDAR_DAYS = 366;

export async function fetchEvents({ calendarId, apiKey }, days = CALENDAR_DAYS) {
  const from = startOfDay(new Date());
  const to = addDays(from, days);
  const items = [];
  let pageToken = '';
  for (let page = 0; page < 4; page += 1) {
    const response = await fetch(eventsUrl(calendarId, apiKey, from, to, pageToken));
    if (!response.ok) {
      const err = new Error(`Google antwortet mit Fehler ${response.status}`);
      err.status = response.status;
      throw err;
    }
    const data = await response.json();
    items.push(...(data.items ?? []));
    pageToken = data.nextPageToken ?? '';
    if (!pageToken) break;
  }
  return items.filter((i) => i.status !== 'cancelled').map(normalizeEvent);
}

// Link, um in Google Kalender einen neuen Termin anzulegen.
export function newEventLink(calendarId) {
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&src=${encodeURIComponent(calendarId)}`;
}

// ---------- Termine direkt in der App eintragen ----------

export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
export const TIME_ZONE = 'Europe/Berlin';

// Adresse zum Anlegen (ohne eventId) bzw. Ändern/Löschen eines Termins.
export function eventWriteUrl(calendarId, eventId = '') {
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;
  return eventId ? `${base}/${encodeURIComponent(eventId)}` : base;
}

// "2026-11-25" + n Tage -> "2026-11-26"
export function addDaysIso(iso, n) {
  const d = localDate(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Formular -> Termin für Google. Ganztägig: Google zählt das Ende "exklusiv" (Tag danach).
// Mit Uhrzeit: Endet er vor dem Anfang (z. B. 22:00–02:00), geht er bis zum nächsten Tag.
export function eventResource({ title, allDay, date, dateTo, from, to, location = '', description = '' }, { patch = false } = {}) {
  const body = { summary: title.trim(), location: location.trim(), description: description.trim() };
  // Beim Ändern (PATCH) mischt Google die alten Felder dazu. Deshalb das jeweils andere Feld ausdrücklich
  // leeren (null) – sonst stehen „date“ und „dateTime“ gleichzeitig drin → „Invalid start time“.
  if (allDay) {
    body.start = { date, dateTime: null, timeZone: null };
    body.end = { date: addDaysIso(dateTo && dateTo >= date ? dateTo : date, 1), dateTime: null, timeZone: null };
  } else {
    // iPhones liefern die Uhrzeit manchmal mit Sekunden („09:00:00“) – nur Stunden:Minuten verwenden
    const hhmm = (t) => String(t).slice(0, 5);
    const start = hhmm(from);
    const end = hhmm(to);
    const endDay = end > start ? date : addDaysIso(date, 1);
    body.start = { dateTime: `${date}T${start}:00`, timeZone: TIME_ZONE, date: null };
    body.end = { dateTime: `${endDay}T${end}:00`, timeZone: TIME_ZONE, date: null };
  }
  if (!patch) {
    // Neuer Termin: die null-Felder weglassen
    for (const side of [body.start, body.end]) for (const k of Object.keys(side)) if (side[k] === null) delete side[k];
  }
  return body;
}

// Termin aus der App (normalizeEvent) -> Werte fürs Formular
export function eventFormValues(e) {
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return {
    title: e.hiddenTitle ? '' : e.title,
    allDay: e.allDay,
    date: iso(e.start),
    dateTo: e.allDay ? addDaysIso(iso(e.end), -1) : iso(e.start),
    from: e.allDay ? '19:00' : hm(e.start),
    to: e.allDay ? '20:00' : hm(e.end),
    location: e.location ?? '',
    description: e.description ?? '',
  };
}

// ---------- Monatsansicht ----------
// Wochen eines Monats als Raster (Montag zuerst). Tage aus Nachbarmonaten füllen die Ränder auf.
export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Montag = 0
  const start = new Date(year, month, 1 - lead);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((lead + daysInMonth) / 7);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
    return { day, inMonth: day.getMonth() === month };
  }));
}

// Alle Termine, die an diesem Tag stattfinden (auch mehrtägige, die vorher begonnen haben).
// Ganztägige zuerst, dann nach Uhrzeit.
export function eventsOnDay(events, day) {
  const from = startOfDay(day);
  const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  return (events ?? [])
    .filter((e) => e.start < to && (e.end > from || (e.end.getTime() === e.start.getTime() && e.start >= from)))
    .sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start));
}
