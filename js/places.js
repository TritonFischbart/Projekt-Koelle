// Orte bei Terminen, Aktionen und Abstimmungen: Link zu Google Maps zum direkten Navigieren.

// Orte in der eigenen Wohnung brauchen keine Karte ("Wohnzimmer", "bei uns", "Küche" …).
const HOME_WORDS = ['wohnzimmer', 'küche', 'kueche', 'bei uns', 'zu hause', 'zuhause', 'daheim', 'flur', 'balkon',
  'keller', 'bad', 'wg', 'vor dem haus', 'vor der tür', 'treppenhaus', 'im haus', 'unser zimmer', 'mein zimmer', 'dachboden', 'hof', 'innenhof'];

export function isHomePlace(place) {
  const p = String(place ?? '').trim().toLowerCase();
  if (!p) return true;
  return HOME_WORDS.some((w) => p === w || p === `in der ${w}` || p === `im ${w}` || p === `auf dem ${w}` || p === `bei ${w}`
    || new RegExp(`^(bei|in|im)? ?(jana|jul|lukas)s? ?(zimmer)?$`).test(p));
}

// Route von hier zum Ort – öffnet auf dem Handy die Google-Maps-App (falls installiert), sonst die Website.
export const mapsRouteUrl = (place) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(String(place).trim())}`;
// Ort auf der Karte zeigen
export const mapsSearchUrl = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(String(place).trim())}`;
