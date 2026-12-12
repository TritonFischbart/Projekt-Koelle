"""Erzeugt das Kölle-Wappen (Krone + Schild mit Skyline + Zahnrad) als SVG-Dateien.
Aufruf im Projektordner: python3 tools/app-icon/emblem.py
- icons/logo.svg     : rote Kachel mit Wappen (App-Symbol-Vorlage, Anmeldung)
- icons/emblem.svg   : nur das Wappen, farbig, ohne Hintergrund (Intro, Startseite)
"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
ic = (root / 'icons/icon.svg').read_text()
GEAR = re.search(r'<!-- Zahnrad[^\n]*\n\s*<path d="([^"]+)"', ic).group(1)
RAYS = re.search(r'<g clip-path="url\(#bg\)" fill="#ffffff">(<path d="M256 300[^"]+"/>)', ic).group(1)

# Skyline aus dem Intro (Koordinaten 0..360 x 0..100, Grundlinie y=100); Helios-Leuchtturm 1,5x größer
HELIOS = 'M22 100 L27 54 H37 L42 100 M26 54 V46 H38 V54 M25 46 L32 38 L39 46 M32 38 V33'
SKY = [
  '<g transform="translate(32 100) scale(1.5) translate(-32 -100)"><path d="%s"/></g>' % HELIOS,
  '<path d="M48 100 V80 L58 71 L68 80 V100 M68 100 V86 H82 V100"/>',
  '<path d="M102 100 L104 46 M110 100 L108 46 M96 46 H116 L113 40 H99 Z M106 40 V14"/>',
  '<path d="M160 100 V56 L170 16 L180 56 V100 M180 100 V56 L190 16 L200 56 V100 M170 16 V10 M190 16 V10 M200 100 V70 L222 62 L232 70 V100 M140 100 V74 L160 66"/>',
  '<path d="M238 92 H356 M240 92 Q259 66 278 92 M278 92 Q297 66 316 92 M316 92 Q335 66 354 92"/>',
]
SHIELD = 'M146 206 H366 V328 C366 398 318 432 256 462 C194 432 146 398 146 328 Z'
INNER = 'M160 220 H352 V328 C352 388 310 418 256 446 C202 418 160 388 160 328 Z'
CROWN = ['M150 210 V150 H168 V132 H184 V150 H196 V132 H212 V150 H222 V210 Z',
         'M290 210 V150 H300 V132 H316 V150 H328 V132 H344 V150 H362 V210 Z',
         'M214 210 V124 H226 V102 H242 V124 H270 V102 H286 V124 H298 V210 Z']
SPLIT = 322   # Trennlinie rot/weiß = Grundlinie der Skyline (Rhein)
SKY_T = 'translate(161 %d) scale(.53) translate(0 -100)' % SPLIT   # Skyline 180 breit, mittig im Schild

def emblem(color=True, sky_w=9):
    """Wappen in Koordinaten 140..372 x 96..468"""
    dark, red, white = '#7d0a11', '#b5121b', '#ffffff'
    sky = '<g transform="%s" fill="none" stroke="#fff" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</g>' % (SKY_T, sky_w, ''.join(SKY))
    gear = '<g transform="translate(256 %d) scale(.6) translate(-256 -330)"><path d="%s" fill="%s"/><circle cx="256" cy="330" r="22" fill="%s"/></g>' % (SPLIT + 58, GEAR, red, white)
    if color:
        return ''.join([
          '<g fill="#fff" stroke="%s" stroke-width="6" stroke-linejoin="round">' % dark,
          ''.join('<path d="%s"/>' % c for c in CROWN),
          '<rect x="146" y="176" width="220" height="40" rx="4"/></g>',
          '<g fill="%s"><path d="M176 210 V198 Q176 186 186 186 Q196 186 196 198 V210 Z"/><path d="M316 210 V198 Q316 186 326 186 Q336 186 336 198 V210 Z"/><path d="M240 210 V194 Q240 180 256 180 Q272 180 272 194 V210 Z"/><circle cx="256" cy="148" r="11"/></g>' % red,
          '<path d="%s" fill="#fff" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % (SHIELD, dark),
          '<clipPath id="inner"><path d="%s"/></clipPath>' % INNER,
          '<g clip-path="url(#inner)"><rect x="140" y="210" width="232" height="%d" fill="%s"/></g>' % (SPLIT - 210, red),
          sky, gear,
          '<path d="%s" fill="none" stroke="%s" stroke-width="4"/>' % (INNER, dark),
        ])
    # Linien-Version (weiß): Krone, Schild, Skyline, Zahnrad als Umriss
    return ''.join([
      '<g fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">',
      '<path d="M150 210 V150 H168 V132 H184 V150 H196 V132 H212 V150 H222 V176 M290 176 V150 H300 V132 H316 V150 H328 V132 H344 V150 H362 V176 M222 176 V124 H226 V102 H242 V124 H270 V102 H286 V124 H290 V176"/>',
      '<rect x="146" y="176" width="220" height="30" rx="4"/>',
      '<path d="%s"/></g>' % SHIELD,
      '<g transform="%s" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">%s<path d="M-6 100 H366"/></g>' % (SKY_T, ''.join(SKY)),
    ])

def tile(rx=112, scale=1.08):
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- Projekt Kölle: Wappen-Logo (Ehrenfelder Wappen mit Köln-Skyline im Schild) – erzeugt von tools/app-icon/emblem.py -->
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#f0242c"/><stop offset=".55" stop-color="#d5141c"/><stop offset="1" stop-color="#a80d14"/></linearGradient>
    <radialGradient id="f" cx="256" cy="290" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="m"><rect width="512" height="512" fill="url(#f)"/></mask>
    <clipPath id="bg"><rect width="512" height="512" rx="%(rx)s"/></clipPath>
  </defs>
  <rect width="512" height="512" rx="%(rx)s" fill="url(#g)"/>
  <g clip-path="url(#bg)" fill="#fff" mask="url(#m)">%(rays)s</g>
  <g transform="translate(256 268) scale(%(scale)s) translate(-256 -282)">%(emblem)s</g>
</svg>
''' % dict(rx=rx, scale=scale, rays=RAYS.replace('256 300', '256 290'), emblem=emblem())

(root / 'icons/logo.svg').write_text(tile())
# Vorlagen für die PNG-App-Symbole (eckig, iOS/Android runden selbst; maskable mit Rand für Android)
(root / 'tools/app-icon/square.svg').write_text(tile(rx=0))
(root / 'tools/app-icon/square-maskable.svg').write_text(tile(rx=0, scale=0.86))
(root / 'icons/emblem.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="136 92 240 380">\n  <!-- Projekt Kölle: Wappen ohne Hintergrund – erzeugt von tools/app-icon/emblem.py -->\n  %s\n</svg>\n' % emblem())
print('fertig')
