// Erzeugt die App-Symbole (icons/icon-192/512.png, icon-maskable-512.png, apple-touch-icon.png) aus icon.html.
// Aufruf im Projektordner: node tools/app-icon/render.mjs  (braucht Playwright + Python/Pillow)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const icons = path.join(dir, '..', '..', 'icons');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 2 });
await page.goto('file://' + path.join(dir, 'icon.html'));
await page.evaluate(() => document.fonts.ready);
await page.locator('.ic').screenshot({ path: '/tmp/app-icon-1024.png' });
await page.evaluate(() => document.querySelector('.ic').classList.add('maskable'));
await page.locator('.ic').screenshot({ path: '/tmp/app-icon-maskable-1024.png' });
await browser.close();
const py = `
from PIL import Image
a=Image.open('/tmp/app-icon-1024.png').convert('RGB'); m=Image.open('/tmp/app-icon-maskable-1024.png').convert('RGB')
d='${icons}'
a.resize((512,512),Image.LANCZOS).save(d+'/icon-512.png',optimize=True)
a.resize((192,192),Image.LANCZOS).save(d+'/icon-192.png',optimize=True)
a.resize((180,180),Image.LANCZOS).save(d+'/apple-touch-icon.png',optimize=True)
m.resize((512,512),Image.LANCZOS).save(d+'/icon-maskable-512.png',optimize=True)
`;
execFileSync('python3', ['-c', py], { stdio: 'inherit' });
console.log('fertig');
