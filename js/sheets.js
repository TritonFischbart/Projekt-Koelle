// Fenster von unten („Sheets“) wie in Apple-Apps:
// - nach unten wegwischen schließt sie (oben am Griff oder überall, wenn ganz nach oben gescrollt)
// - Schließen mit kleiner Animation nach unten
// - eigene Nachfrage-Fenster (askConfirm) statt der grauen Browser-Fenster

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fenster mit kurzer Animation nach unten schließen. */
export function closeSheet(dialog) {
  if (!dialog?.open) return;
  if (!dialog.classList.contains('sheet') || reduceMotion()) { dialog.close(); return; }
  dialog.classList.add('sheet-closing');
  dialog.style.transform = '';
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    dialog.classList.remove('sheet-closing');
    dialog.style.transform = '';
    dialog.style.transition = '';
    if (dialog.open) dialog.close();
  };
  dialog.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 320); // falls das Ereignis nicht kommt
}

const NO_DRAG = 'input, textarea, select, [contenteditable], .no-swipe, .item-rows, .ordering';

/** Alle Fenster mit Klasse „sheet“ lassen sich nach unten wegwischen. */
export function enableSheetSwipe(root = document) {
  let drag = null;

  root.addEventListener('touchstart', (event) => {
    const dialog = event.target.closest?.('dialog.sheet[open]');
    if (!dialog || event.touches.length !== 1) { drag = null; return; }
    if (window.matchMedia('(min-width: 700px)').matches) { drag = null; return; } // iPad: Fenster in der Mitte
    if (event.target.closest(NO_DRAG)) { drag = null; return; }
    const t = event.touches[0];
    const rect = dialog.getBoundingClientRect();
    drag = {
      dialog,
      startY: t.clientY, startX: t.clientX, lastY: t.clientY, lastT: event.timeStamp, speed: 0,
      // Oben am Griff darf man immer ziehen, sonst nur, wenn der Inhalt ganz oben steht
      fromHandle: t.clientY - rect.top < 44,
      active: false,
    };
  }, { passive: true });

  root.addEventListener('touchmove', (event) => {
    if (!drag) return;
    const t = event.touches[0];
    const dy = t.clientY - drag.startY;
    const dx = t.clientX - drag.startX;
    if (!drag.active) {
      if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
      const canStart = dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.3 && (drag.fromHandle || drag.dialog.scrollTop <= 0);
      if (!canStart) { drag = null; return; }
      drag.active = true;
      drag.startY = t.clientY; // ab hier mitziehen, ohne Sprung
      drag.dialog.style.transition = 'none';
      document.activeElement?.blur?.();
    }
    event.preventDefault(); // kein Gummiband-Scrollen, solange wir ziehen
    const offset = Math.max(0, t.clientY - drag.startY);
    const dt = event.timeStamp - drag.lastT;
    if (dt > 0) drag.speed = (t.clientY - drag.lastY) / dt;
    drag.lastY = t.clientY;
    drag.lastT = event.timeStamp;
    drag.dialog.style.transform = `translateY(${offset}px)`;
  }, { passive: false });

  const end = () => {
    if (!drag) return;
    const { dialog, active, speed } = drag;
    drag = null;
    if (!active) return;
    const offset = new DOMMatrixReadOnly(getComputedStyle(dialog).transform).m42 || 0;
    const shouldClose = offset > Math.min(140, dialog.offsetHeight * 0.3) || (speed > 0.6 && offset > 30);
    dialog.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)';
    if (shouldClose) {
      dialog.style.transform = `translateY(${dialog.offsetHeight + 20}px)`;
      setTimeout(() => {
        dialog.close();
        dialog.style.transition = '';
        dialog.style.transform = '';
      }, 220);
    } else {
      dialog.style.transform = '';
      setTimeout(() => { dialog.style.transition = ''; }, 240);
    }
  };
  root.addEventListener('touchend', end, { passive: true });
  root.addEventListener('touchcancel', end, { passive: true });
}

/**
 * Eigene Nachfrage im App-Design. Gibt ein Promise<boolean> zurück.
 * onYes wird direkt beim Tippen auf „Ja“ aufgerufen (wichtig, wenn danach ein Google-Fenster aufgehen muss).
 */
export function askConfirm(text, { ok = 'Ja', cancel = 'Abbrechen', title = '', onYes = null } = {}) {
  const dialog = document.getElementById('confirm-dialog');
  if (!dialog) return Promise.resolve(window.confirm(text));
  if (dialog.open) { dialog.classList.remove('sheet-closing'); dialog.close(); }
  dialog.querySelector('.confirm-title').textContent = title;
  dialog.querySelector('.confirm-title').hidden = !title;
  const body = dialog.querySelector('.confirm-text');
  body.textContent = text;
  const okBtn = dialog.querySelector('[data-confirm=ok]');
  const cancelBtn = dialog.querySelector('[data-confirm=cancel]');
  okBtn.textContent = ok;
  cancelBtn.textContent = cancel;
  return new Promise((resolve) => {
    let answered = false;
    const answer = (yes) => {
      if (answered) return;
      answered = true;
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      if (yes) onYes?.();
      resolve(yes);
    };
    okBtn.onclick = () => { answer(true); closeSheet(dialog); };
    cancelBtn.onclick = () => { answer(false); closeSheet(dialog); };
    dialog.showModal();
    // erst nach einem evtl. noch ausstehenden „close“ der vorigen Nachfrage mithören
    setTimeout(() => dialog.addEventListener('close', () => answer(false), { once: true }), 0);
  });
}

/**
 * Lange drücken (0,5 s) auf ein Element mit data-menu öffnet ein Menü (wie in Apple-Apps).
 * onMenu(element) wird aufgerufen; der folgende Klick wird geschluckt.
 */
export function enableLongPress(onMenu, root = document) {
  let press = null;
  let swallow = null; // { el, until }: der Klick nach dem langen Drücken auf dasselbe Element
  const cancel = () => { if (press) clearTimeout(press.timer); press = null; };
  root.addEventListener('touchstart', (event) => {
    cancel();
    const el = event.target.closest?.('[data-menu]');
    if (!el || event.touches.length !== 1 || document.querySelector('dialog[open]')) return;
    const t = event.touches[0];
    press = {
      el, x: t.clientX, y: t.clientY,
      timer: setTimeout(() => {
        const target = press?.el;
        press = null;
        if (!target?.isConnected) return;
        swallow = { el: target, until: Date.now() + 1500 };
        haptic();
        onMenu(target);
      }, 500),
    };
  }, { passive: true });
  root.addEventListener('touchmove', (event) => {
    if (!press) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - press.x, t.clientY - press.y) > 10) cancel();
  }, { passive: true });
  root.addEventListener('touchend', cancel, { passive: true });
  root.addEventListener('touchcancel', cancel, { passive: true });
  // iOS zeigt sonst beim langen Drücken das Text-/Link-Menü
  root.addEventListener('contextmenu', (event) => {
    if (event.target.closest?.('[data-menu]')) event.preventDefault();
  });
  root.addEventListener('click', (event) => {
    if (!swallow) return;
    const { el, until } = swallow;
    swallow = null;
    if (Date.now() < until && el.contains(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
}

/** Menü von unten: items = [{ label, icon (SVG-HTML), run, danger }] */
export function openActionMenu(title, items) {
  const dialog = document.getElementById('menu-dialog');
  dialog.querySelector('.menu-title').textContent = title;
  const list = dialog.querySelector('.menu-list');
  list.innerHTML = '';
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `menu-item${item.danger ? ' danger' : ''}`;
    btn.innerHTML = item.icon ?? ''; // fertige Zeichnung (icon() aus icons.js)
    btn.append(document.createTextNode(item.label));
    btn.addEventListener('click', () => {
      dialog.close();
      item.run();
    });
    list.append(btn);
  });
  dialog.showModal();
}

/**
 * Kurzes Antippen-Gefühl (Haptik) wie in Apple-Apps.
 * iPhone (ab iOS 18): Safari lässt Websites nicht direkt vibrieren – ein unsichtbarer
 * Schalter (`<input switch>`) gibt aber beim Umschalten das System-Feedback. Android: vibrate.
 * Muss direkt beim Tippen aufgerufen werden.
 */
export function haptic() {
  try {
    if (navigator.vibrate) { navigator.vibrate(10); return; }
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.append(input);
    document.body.append(label);
    label.click();
    label.remove();
  } catch { /* egal */ }
}
