// Kölle-Grafiken: Linienzeichnungen in der Handschrift des Intros und App-Symbols
// (rote Linie, runde Enden, Köln-Skyline). Alles als SVG mit currentColor –
// passt sich so an Hell/Dunkel und an die Farbe des umgebenden Textes an.

// Skyline aus dem Intro: Helios-Leuchtturm, Häuser, Colonius, Dom, Hohenzollernbrücke, Rhein
const SKYLINE = [
  'M22 100 L27 54 H37 L42 100 M26 54 V46 H38 V54 M25 46 L32 38 L39 46 M32 38 V33',
  'M48 100 V80 L58 71 L68 80 V100 M68 100 V86 H82 V100 M56 88 h4 M73 92 h4',
  'M102 100 L104 46 M110 100 L108 46 M96 46 H116 L113 40 H99 Z M106 40 V14 M103 26 H109',
  'M160 100 V56 L170 16 L180 56 V100 M180 100 V56 L190 16 L200 56 V100 M170 16 V10 M190 16 V10 M200 100 V70 L222 62 L232 70 V100 M140 100 V74 L160 66 M166 70 v10 M186 70 v10',
  'M238 92 H356 M240 92 Q259 66 278 92 M278 92 Q297 66 316 92 M316 92 Q335 66 354 92 M259 79 V92 M297 79 V92 M335 79 V92',
  'M4 100 H356',
];

// Was am Himmel steht, je nach Uhrzeit: Morgens Sonne über dem Rhein, abends Mond und Sterne
export function skyOf(hour) {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 18) return 'day';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
}

const SKY = {
  morning: '<circle class="art-sun" cx="296" cy="40" r="13"/><path class="art-soft" d="M296 18 v-6 M318 40 h6 M274 40 h-6 M311 25 l4 -4 M281 25 l-4 -4"/>',
  day: '<circle class="art-sun" cx="300" cy="26" r="11"/><path class="art-soft" d="M262 30 q6 -8 14 -3 q6 -6 12 1 q6 0 6 5 H260 q-2 -3 2 -3"/>',
  evening: '<path class="art-sun" d="M286 60 a16 16 0 0 1 32 0"/><path class="art-soft" d="M276 60 H328"/>',
  night: '<path class="art-sun" d="M306 16 a13 13 0 1 0 10 22 a10 10 0 1 1 -10 -22 Z"/><path class="art-soft" d="M262 18 v6 M259 21 h6 M140 26 v4 M138 28 h4 M232 12 v4 M230 14 h4"/>',
};

// Skyline mit Himmel. draw = Linien zeichnen sich nacheinander (wie im Intro)
export function skylineArt({ sky = 'day', draw = false, cls = '' } = {}) {
  const paths = SKYLINE.map((d, i) => `<path pathLength="1" style="--d:${i}" d="${d}"/>`).join('');
  return `<svg class="art-skyline${draw ? ' draw' : ''}${cls ? ` ${cls}` : ''}" viewBox="0 0 360 106" aria-hidden="true"
    fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <g class="art-sky">${SKY[sky] ?? ''}</g>${paths}</svg>`;
}

// Kleine Zeichnungen für leere Listen (64 × 64, gleiche Linie)
const SPOTS = {
  // Zwei Kölsch-Stangen, die anstoßen
  koelsch: '<path d="M16 22 h11 l-1 32 h-9 Z M37 22 h11 l-1 32 h-9 Z"/><path class="art-soft" d="M15 22 q2 -5 6 -3 q3 -4 7 1 M36 22 q2 -5 6 -3 q3 -4 7 1 M30 12 l2 -5 M33 14 l5 -3 M27 14 l-4 -3"/><path class="art-soft" d="M18 34 h7 M39 34 h7"/>',
  // Kölner Dom (klein)
  dom: '<path d="M16 54 V28 L22 8 L28 28 V54 M28 54 V28 L34 8 L40 28 V54 M40 54 V38 L50 34 L54 38 V54 M8 54 H58"/><path class="art-soft" d="M22 8 V4 M34 8 V4 M21 36 v6 M33 36 v6"/>',
  // Haus mit drei hellen Fenstern = alle da
  house: '<path d="M10 30 L32 12 L54 30 V54 H10 Z M27 54 V42 h10 v12"/><path class="art-soft" d="M17 33 h7 v6 h-7 Z M40 33 h7 v6 h-7 Z M29 24 h6 v5 h-6 Z"/>',
  // Zettel mit Pin
  note: '<path d="M16 14 H48 V44 L38 54 H16 Z M38 54 V44 H48"/><path class="art-soft" d="M22 26 h20 M22 33 h20 M22 40 h12"/><circle class="art-sun" cx="32" cy="12" r="3"/>',
  // Wahlzettel in Box
  vote: '<path d="M12 34 H52 V54 H12 Z M24 34 L28 14 H44 L40 34"/><path class="art-soft" d="M31 24 l3 3 l6 -7 M20 44 h24"/>',
  // Zwei Münzen mit Haken = ausgeglichen
  coins: '<ellipse cx="26" cy="40" rx="14" ry="6"/><path d="M12 40 v6 a14 6 0 0 0 28 0 v-6"/><circle cx="42" cy="22" r="12"/><path class="art-soft" d="M37 22 l4 4 l7 -8"/>',
  // Sofa mit „z z“ = diese Woche frei, nichts zu tun
  sofa: '<path d="M12 34 v-6 a4 4 0 0 1 4 -4 h32 a4 4 0 0 1 4 4 v6"/><path d="M6 38 a4 4 0 0 1 8 0 v4 h36 v-4 a4 4 0 0 1 8 0 v10 H6 Z M11 48 v4 M53 48 v4"/><path class="art-soft" d="M32 26 v14 M38 8 h6 l-6 7 h6 M49 14 h4 l-4 5 h4"/>',
  // Blitzblanker Eimer mit Funkeln = alles erledigt
  shine: '<path d="M16 26 H48 L44 54 H20 Z M14 26 h36"/><path d="M19 26 a13 13 0 0 1 26 0"/><path class="art-soft" d="M25 39 l5 5 l9 -9 M54 8 v10 M49 13 h10 M10 10 v7 M6.5 13.5 h7 M56 30 v5 M53.5 32.5 h5"/>',
  // Besen und Eimer mit Schaum = du bist dran
  broom: '<path d="M40 4 L27 33"/><path d="M21 30 L33 35 L28 56 L8 47 Z"/><path class="art-soft" d="M14 45 l-2 5 M19 47 l-2 6 M24 49 l-1 6 M16 39 l12 5"/><path d="M38 38 H58 L55 56 H41 Z"/><path class="art-soft" d="M40 38 q2 -5 6 -3 q3 -5 7 0 q4 -1 4 3 M50 28 a2 2 0 1 0 0.1 0 M56 24 a1.5 1.5 0 1 0 0.1 0"/>',
  // Einkaufstüte mit Baguette
  bag: '<path d="M14 24 H50 L46 56 H18 Z M24 24 v-4 a8 8 0 0 1 16 0 v4"/><path class="art-soft" d="M42 26 L52 8 l4 2 L46 28"/>',
};

export function spotArt(kind) {
  return `<svg class="art-spot" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${SPOTS[kind] ?? SPOTS.dom}</svg>`;
}

// Leerer Zustand mit Zeichnung
export function emptyArt(kind, html) {
  return `<div class="empty-art">${spotArt(kind)}<p>${html}</p></div>`;
}

// Kölle-Konfetti in Rot und Weiß für Erfolgsmomente (Liste leer, Putzen erledigt, alles ausgeglichen)
export function confetti(origin = null) {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight * 0.45;
  const colors = ['#ed1c24', '#ffffff', '#c4121a', '#ffd5d7'];
  for (let i = 0; i < 34; i += 1) {
    const piece = document.createElement('i');
    piece.style.background = colors[i % colors.length];
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    if (i % 3 === 0) piece.style.borderRadius = '50%';
    layer.append(piece);
    const angle = (Math.PI * 2 * i) / 34 + Math.random() * 0.4;
    const dist = 70 + Math.random() * 110;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 60;
    piece.animate([
      { transform: 'translate(-50%, -50%) rotate(0deg) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 540}deg) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx * 1.1}px), calc(-50% + ${dy + 150}px)) rotate(${Math.random() * 900}deg) scale(0.6)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' });
  }
  setTimeout(() => layer.remove(), 1700);
}

// Kurze kölsche Sprüche für Erfolgsmomente (mit Übersetzung im Kopf: „Gut gemacht!“)
export const JOOT = ['Joot jemaht!', 'Läuft!', 'Spitze!', 'Su weed et jemaht!'];
export const joot = () => JOOT[Math.floor(Math.random() * JOOT.length)];
