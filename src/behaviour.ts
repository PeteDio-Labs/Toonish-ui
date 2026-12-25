// Browser behaviour for the kit: toggle groups, modals, scroll reveal, the card deck, tab bars and disclosure rows. No framework, no dependencies.
// dist/toonish.js runs it on load. Import `initToonish` from the package instead to run it yourself.
//
// Modals: a native <dialog> gives the focus trap, Esc and an inert page. This adds opening, backdrop taps, scroll lock,
// and a shared dialog that shows another page's <article>. If <dialog> is missing or the fetch fails, a link keeps
// working as a plain link.

import { viewer3dLoader, type Viewer3dHandle } from './viewer3d.ts';
import { DEFAULT_ICON_THEME, ICON_THEMES, ICON_THEME_ATTR, type IconTheme } from './icon-themes.ts';

const started = new WeakSet<Document>();
const ICON_THEME_KEY = 'toon-icon-theme';

/** The icon theme in force on an element: its own or its nearest ancestor's `data-icon-theme`, else the default. */
export function iconTheme(el: Element = document.documentElement): IconTheme {
  const v = el.closest(`[${ICON_THEME_ATTR}]`)?.getAttribute(ICON_THEME_ATTR);
  return (ICON_THEMES as readonly string[]).includes(v ?? '') ? (v as IconTheme) : DEFAULT_ICON_THEME;
}

/**
 * Switches the icon theme for a page, or for one subtree when you pass an element. A name that is not in `ICON_THEMES` throws.
 * On the page root the choice is kept in `localStorage`, and `initToonish` restores it. Storage can be blocked, so a failure to save is not an error.
 */
export function setIconTheme(theme: IconTheme, el: Element = document.documentElement): void {
  if (!(ICON_THEMES as readonly string[]).includes(theme)) throw new Error(`setIconTheme: unknown theme ${JSON.stringify(String(theme))}. Known: ${ICON_THEMES.join(', ')}`);
  el.setAttribute(ICON_THEME_ATTR, theme);
  if (el === el.ownerDocument.documentElement) {
    try { localStorage.setItem(ICON_THEME_KEY, theme); } catch { /* blocked storage: the theme still applies for this page */ }
  }
}


/** Drops inline event handlers and javascript: URLs from markup fetched into the shared modal. */
function clean(node: Node): Node {
  if (node instanceof Element) {
    for (const el of [node, ...node.querySelectorAll('*')]) {
      for (const a of [...el.attributes]) {
        if (/^on/i.test(a.name) || (/^(href|src|action|formaction|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
      }
    }
  }
  return node;
}

const DECK_QUERY = '(min-width: 768px)';

/**
 * A card deck (see `deck()` in markup.ts). The pile is on at phone width, or at every width when the value is `always`.
 * The breakpoint is the one in the CSS, read through matchMedia, so a rotated phone or a resized window updates it.
 * State changes at once on every flip. The slide is a CSS animation that the motion rules cancel, so nothing here waits on
 * `transitionend` or `animationend`.
 */
function initDeck(deck: HTMLElement): void {
  const pile = deck.querySelector<HTMLElement>('.toon-deck-pile');
  const cards = pile ? [...pile.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c.classList.contains('toon-deck-card')) : [];
  const count = deck.querySelector<HTMLElement>('.toon-deck-count');
  if (!pile || cards.length < 2) return;
  const n = cards.length;
  const always = deck.dataset.toonDeck === 'always';
  const mq = window.matchMedia(DECK_QUERY);
  const flies = new Map<HTMLElement, number>();
  let i = 0;

  const on = () => deck.hasAttribute('data-toon-deck-on');
  const render = () => {
    cards.forEach((c, k) => {
      const pos = (k - i + n) % n;
      c.dataset.pos = String(Math.min(pos, 3));
      c.inert = pos !== 0;
    });
    if (count) count.textContent = `${i + 1} / ${n}`;
  };
  const apply = () => {
    if (always || !mq.matches) {
      deck.setAttribute('data-toon-deck-on', '');
      render();
    } else {
      end(false); // the breakpoint changed mid-drag
      deck.removeAttribute('data-toon-deck-on');
      cards.forEach((c) => {
        delete c.dataset.pos;
        delete c.dataset.dragging;
        delete c.dataset.fly;
        c.inert = false;
      });
    }
  };
  const fly = (card: HTMLElement, kind: 'in' | 'out', dir: number) => {
    window.clearTimeout(flies.get(card));
    delete card.dataset.fly;
    void card.offsetWidth; // restart the animation on a quick second flip
    card.style.setProperty('--dir', String(dir));
    card.dataset.fly = kind;
    flies.set(card, window.setTimeout(() => {
      delete card.dataset.fly;
      card.style.removeProperty('--dx');
      card.style.removeProperty('--rot');
    }, 320));
  };
  /** Moves by `d` cards. Forward, the top card leaves toward `dir`. Back, the card that returns arrives from `dir`. */
  const go = (d: 1 | -1, dir: number) => {
    if (!on()) return;
    const top = cards[i]!;
    i = (i + d + n) % n;
    render();
    fly(d === 1 ? top : cards[i]!, d === 1 ? 'out' : 'in', dir);
  };

  deck.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (!b || !deck.contains(b)) return;
    if (b.hasAttribute('data-toon-deck-next')) go(1, -1);
    else if (b.hasAttribute('data-toon-deck-prev')) go(-1, 1);
  });
  deck.addEventListener('keydown', (e) => {
    const t = e.target as Element;
    if (!on() || !t.closest('.toon-deck-controls') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1, -1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, 1); }
  });

  // Swipe. A drag is tracked from pointerdown but the pointer is captured only once it is clearly horizontal, so a vertical
  // drag is never touched and the page scrolls (touch-action: pan-y does the rest). A tap on a link still navigates: the
  // click is suppressed only after a drag that flipped.
  let drag: { id: number; x: number; y: number; t: number; card: HTMLElement; horizontal: boolean; dx: number } | null = null;
  let suppress = false;
  let suppressTimer = 0;
  const end = (flip: boolean) => {
    const d = drag;
    drag = null;
    if (!d) return;
    if (d.horizontal) {
      try { pile.releasePointerCapture(d.id); } catch { /* the pointer is already gone */ }
      delete d.card.dataset.dragging;
      if (flip) {
        suppress = true;
        window.clearTimeout(suppressTimer);
        suppressTimer = window.setTimeout(() => { suppress = false; }, 400);
        // Left is next and right is previous, like turning pages. Both wrap, so the pile loops in either direction.
        if (d.dx < 0) {
          // The card leaves from where the finger let go.
          d.card.style.setProperty('--dx', `${d.dx}px`);
          d.card.style.setProperty('--rot', `${d.dx / 20}deg`);
          go(1, -1);
        } else {
          // The card under the finger stays in the pile, so it must not keep the drag offset for a later flip.
          d.card.style.removeProperty('--dx');
          d.card.style.removeProperty('--rot');
          go(-1, 1);
        }
        return;
      }
    }
    d.card.style.removeProperty('--dx');
    d.card.style.removeProperty('--rot');
  };
  pile.addEventListener('pointerdown', (e) => {
    if (!on() || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    suppress = false; // a press starts fresh: a swipe that fired no click must not swallow this tap
    if (drag) end(false); // a press released outside the pile sent no pointerup, so drop its stale drag
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, card: cards[i]!, horizontal: false, dx: 0 };
  });
  pile.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.5) { drag = null; return; } // vertical, or too diagonal: leave it to the page
      drag.horizontal = true;
      pile.setPointerCapture(e.pointerId);
      drag.card.dataset.dragging = '';
    }
    drag.dx = dx;
    drag.card.style.setProperty('--dx', `${dx}px`);
    drag.card.style.setProperty('--rot', `${dx / 20}deg`);
  });
  pile.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dt = Math.max(1, e.timeStamp - drag.t);
    const speed = Math.abs(drag.dx) / dt; // px per ms
    end(drag.horizontal && (Math.abs(drag.dx) >= 48 || (Math.abs(drag.dx) >= 20 && speed > 0.5)));
  });
  pile.addEventListener('pointercancel', () => end(false));
  // The event bubbles, and the browser also reports the release of its implicit capture on the card, so only the pile's own counts.
  pile.addEventListener('lostpointercapture', (e) => { if (e.target === pile) end(false); });
  pile.addEventListener('click', (e) => {
    if (!suppress) return;
    suppress = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  pile.addEventListener('dragstart', (e) => e.preventDefault()); // a link or picture must not start a native drag

  if (mq.addEventListener) mq.addEventListener('change', apply);
  else mq.addListener(apply);
  apply();
}

/**
 * A 3D viewer (see `viewer3d()` in markup.ts). The still and the text version are in the page from the start. This reveals the Explore button only when
 * WebGL works, loads the engine and the model when the reader presses it, and keeps the scene drawing only while it is on screen, the tab is visible and
 * the reader has not paused it. If the engine, the network or the model fails, the still comes back with a line saying so.
 */
function initViewer3d(fig: HTMLElement): void {
  const q = <T extends HTMLElement>(sel: string) => fig.querySelector<T>(sel);
  const still = q<HTMLImageElement>('.toon-viewer3d-still');
  const canvas = q<HTMLCanvasElement>('.toon-viewer3d-canvas');
  const go = q<HTMLButtonElement>('[data-toon-viewer3d-go]');
  const pause = q<HTMLButtonElement>('[data-toon-viewer3d-pause]');
  const reset = q<HTMLButtonElement>('[data-toon-viewer3d-reset]');
  const status = q<HTMLElement>('.toon-viewer3d-status');
  if (!still || !canvas || !go || !pause || !reset || !status) return;
  const say = (t: string) => { status.textContent = t; };

  let gl = false;
  try {
    const probe = document.createElement('canvas');
    gl = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch { /* a blocked or missing context means no 3D */ }
  if (!gl) { say('3D is not available on this device. The still and the text version show the same model.'); return; }
  go.hidden = false;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches && document.documentElement.dataset.motion !== 'on' || document.documentElement.dataset.motion === 'off';
  let handle: Viewer3dHandle | undefined;
  let loading = false;
  let userStarted = false; // focus moves only for a reader who pressed Explore, never for an automatic start
  let onScreen = false;
  let paused = false;
  const sync = () => {
    if (!handle) return;
    if (onScreen && !paused && document.visibilityState === 'visible') handle.start();
    else handle.stop();
  };
  const fail = (why: string) => {
    handle?.dispose();
    handle = undefined;
    canvas.hidden = true;
    still.hidden = false;
    pause.hidden = true;
    reset.hidden = true;
    go.hidden = false;
    loading = false;
    paused = false;
    pause.setAttribute('aria-pressed', 'false');
    go.disabled = false;
    go.removeAttribute('aria-disabled');
    say(why);
    if (userStarted) go.focus({ preventScroll: true });
  };
  const begin = async () => {
    if (handle || loading) return;
    const load = viewer3dLoader();
    if (!load) { say('3D is not set up on this page. The still and the text version show the same model.'); return; }
    loading = true;
    go.setAttribute('aria-disabled', 'true');
    say('Loading the 3D model.');
    try {
      const engine = await load();
      const css = getComputedStyle(fig);
      const c = (n: string, d: string) => css.getPropertyValue(`--toon-color-${n}`).trim() || css.getPropertyValue(`--color-toon-${n}`).trim() || d;
      canvas.hidden = false;
      const h = await engine.mount({
        canvas,
        model: fig.dataset.model ?? '',
        fps: Number(fig.dataset.fps) || 30,
        reducedMotion: reduced(),
        colours: {
          floor: css.getPropertyValue('--toon-scene-floor').trim() || '#12404c',
          grid: css.getPropertyValue('--toon-scene-grid').trim() || '#1f5866',
          blue: c('blue', '#6fa6dc'), red: c('red', '#e0834a'), yellow: c('yellow', '#dca994'), violet: c('violet', '#a99ad0'), green: c('green', '#86c49b'),
        },
      });
      handle = h;
      still.hidden = true;
      go.hidden = true;
      go.removeAttribute('aria-disabled');
      pause.hidden = false;
      reset.hidden = false;
      loading = false;
      if (userStarted) pause.focus({ preventScroll: true });
      say('The 3D view is ready. Drag to turn it. The text version below says the same.');
      sync();
    } catch (e) {
      fail(`The 3D view could not load${e instanceof Error && e.message ? ` (${e.message})` : ''}. The still and the text version show the same model.`);
    }
  };

  go.addEventListener('click', () => {
    if (go.getAttribute('aria-disabled') === 'true') return;
    userStarted = true;
    void begin().finally(() => { userStarted = false; });
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    say(paused ? 'Paused.' : 'Playing.');
    sync();
  });
  reset.addEventListener('click', () => handle?.reset());
  const onMotion = () => handle?.setReducedMotion?.(reduced());
  if (motion.addEventListener) motion.addEventListener('change', onMotion);
  else motion.addListener(onMotion);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const auto = fig.dataset.toonViewer3d === 'visible';
    new IntersectionObserver((entries) => {
      for (const en of entries) {
        onScreen = en.isIntersecting;
        if (onScreen && auto && !reduced() && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData && !handle && !loading) void begin();
      }
      sync();
    }, { threshold: 0.1 }).observe(fig);
  } else {
    onScreen = true;
  }
}

/**
 * A tab bar (see `tabbar()` in markup.ts). A click switches panels and scrolls to the top. ArrowLeft, ArrowRight, Home and End move
 * between tabs, and the focused tab is the selected one, so the tab stop roves. The selected tab is kept in `location.hash`, and a
 * link to `#id` or a reload opens that tab. Each tab is a real link, so a modified click still opens a new tab.
 */
function initTabs(nav: HTMLElement): void {
  const tabs = [...nav.querySelectorAll<HTMLElement>('[role="tab"]')];
  if (!tabs.length) return;
  const panelOf = (t: HTMLElement) => document.getElementById(t.getAttribute('aria-controls') ?? '');
  const byHash = (hash: string) => {
    let id: string;
    try { id = decodeURIComponent(hash.replace(/^#/, '')); } catch { return undefined; } // a malformed hash such as #% must not stop the script
    return tabs.find((t) => t.getAttribute('aria-controls') === id);
  };
  const select = (tab: HTMLElement, bounce: boolean) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = panelOf(t);
      if (p) p.hidden = !on;
    });
    if (bounce) {
      tab.classList.remove('toon-boing');
      void tab.offsetWidth; // restart the animation on a repeat tap
      tab.classList.add('toon-boing');
    }
  };
  const record = (tab: HTMLElement, push: boolean) => {
    const hash = '#' + (tab.getAttribute('aria-controls') ?? '');
    if (location.hash === hash) return;
    if (push) history.pushState(null, '', hash);
    else history.replaceState(null, '', hash);
  };

  // A browser focuses the target of the address's hash, and a panel is focusable, so a load with a tab's hash would ring
  // the whole panel before the visitor did anything. It may do so after this script runs. So the panel the address names
  // drops that one focus, unless a key or pointer press came first. Every later focus stays, whoever asked for it: a
  // keyboard, a screen reader in browse mode, voice control or a script.
  const named = byHash(location.hash);
  const namedPanel = named ? panelOf(named) : null;
  if (namedPanel) {
    let touched = false;
    const touch = () => { touched = true; };
    const off = () => {
      window.removeEventListener('keydown', touch, true);
      window.removeEventListener('pointerdown', touch, true);
      namedPanel.removeEventListener('focus', drop);
    };
    const drop = () => {
      off();
      if (!touched) namedPanel.blur();
    };
    window.addEventListener('keydown', touch, true);
    window.addEventListener('pointerdown', touch, true);
    if (document.activeElement === namedPanel) namedPanel.blur();
    else namedPanel.addEventListener('focus', drop);
    // A browser that focuses the hash target does so by the time the page has loaded. After that, nothing is dropped.
    const done = () => setTimeout(off, 500);
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done, { once: true });
  }

  const home = tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? tabs[0]!; // the tab the markup selected
  const first = byHash(location.hash);
  select(first ?? home, false);
  if (first) {
    // The browser scrolled to the panel before the other panels hid, and may scroll again once the page loads.
    const top = () => window.scrollTo({ top: 0, behavior: 'instant' }); // not the smooth scroll of the page: the visitor has not asked to move
    top();
    window.addEventListener('load', top, { once: true });
  }

  nav.addEventListener('click', (e) => {
    const m = e as MouseEvent;
    const tab = (e.target as Element).closest<HTMLElement>('[role="tab"]');
    if (!tab || !nav.contains(tab) || m.button !== 0 || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
    e.preventDefault();
    select(tab, true);
    record(tab, true);
    window.scrollTo(0, 0);
  });
  nav.addEventListener('keydown', (e) => {
    const tab = (e.target as Element).closest<HTMLElement>('[role="tab"]');
    if (!tab || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ') {
      e.preventDefault();
      tab.click();
      return;
    }
    const i = tabs.indexOf(tab);
    const to = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    const next = tabs[to]!;
    select(next, true);
    record(next, false);
    next.focus();
  });
  // A link to a tab's hash, the Back button, or an edit of the address.
  window.addEventListener('hashchange', () => {
    // Back to an entry with no hash returns to the tab the markup selected.
    const tab = byHash(location.hash) ?? (location.hash === '' ? home : undefined);
    if (!tab) return;
    select(tab, false);
    window.scrollTo(0, 0);
  });
}

export function initToonish(root: Document = document): void {
  if (started.has(root)) return;
  started.add(root);
  const html = root.documentElement;

  // Icon theme: restore a saved choice unless the page set one itself.
  if (!html.hasAttribute(ICON_THEME_ATTR)) {
    try {
      const saved = localStorage.getItem(ICON_THEME_KEY);
      if (saved && (ICON_THEMES as readonly string[]).includes(saved)) html.setAttribute(ICON_THEME_ATTR, saved);
    } catch { /* blocked storage */ }
  }

  // Scroll reveal: blocks rise into view the first time they appear. Blocks already in view at load stay put.
  if ('IntersectionObserver' in window) {
    html.classList.add('toon-js');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('toon-in');
            io.unobserve(en.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    root.querySelectorAll('main h2, main .toon-callout, main .toon-frame, main .toon-bubble, .toon-footer').forEach((n) => {
      if (n.getBoundingClientRect().top < innerHeight) return;
      n.classList.add('toon-reveal');
      io.observe(n);
    });
  }

  root.querySelectorAll<HTMLElement>('[data-toon-deck]').forEach(initDeck);
  root.querySelectorAll<HTMLElement>('[data-toon-tabs]').forEach(initTabs);
  root.querySelectorAll<HTMLElement>('[data-toon-viewer3d]').forEach(initViewer3d);

  // Disclosure rows: a button with aria-controls shows or hides its panel. A `<details>` row needs no script.
  root.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button.toon-disclosure-btn[aria-controls]');
    if (!btn) return;
    const panel = root.getElementById(btn.getAttribute('aria-controls') ?? '');
    if (!panel) return;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  });

  // A switch button that says it is disabled keeps focus and its visible reason, so it is aria-disabled and not `disabled`. Drop its click before any handler sees it.
  root.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-toon-switch-to][aria-disabled="true"], .toon-toggle[aria-disabled="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // Toggle groups: one pressed button at a time, with a bounce on the newly pressed one.
  root.querySelectorAll<HTMLElement>('[data-toon-toggle]').forEach((group) => {
    group.addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button');
      if (!b || !group.contains(b)) return;
      group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      b.classList.remove('toon-boing');
      void b.offsetWidth; // restart the animation on a repeat tap
      b.classList.add('toon-boing');
    });
  });

  // Settings menu: a <details> that opens without script. Escape, a tap outside and choosing an item close it.
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = (e.target as Element | null)?.closest?.<HTMLDetailsElement>('details.toon-settings[open]');
    if (!d) return;
    d.open = false;
    d.querySelector<HTMLElement>('summary')?.focus();
  });
  root.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (!t?.closest) return;
    root.querySelectorAll<HTMLDetailsElement>('details.toon-settings[open]').forEach((d) => {
      if (!d.contains(t) || t.closest('.toon-settings-item')) d.open = false;
    });
  });

  const lock = (on: boolean) => html.classList.toggle('toon-modal-open', on);
  const open = (d: HTMLDialogElement) => {
    d.showModal();
    lock(true);
  };
  root.addEventListener(
    'close',
    (e) => {
      const t = e.target as Element;
      // Keep the lock while another modal is still open.
      if (t.classList && t.classList.contains('toon-modal')) lock(root.querySelector('dialog.toon-modal[open]') !== null);
    },
    true,
  );
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLDialogElement;
    if (t.classList && t.classList.contains('toon-modal')) t.close(); // a tap on the backdrop
  });
  if (typeof HTMLDialogElement !== 'function') return;

  const el = (tag: string, cls?: string, text?: string) => {
    const n = root.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const cache = new Map<string, { title: string; nodes: Element[] }>();
  let shared: HTMLDialogElement | undefined;
  const sharedDialog = () => {
    if (shared) return shared;
    const d = el('dialog', 'toon-modal') as HTMLDialogElement;
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'toon-modal-title');
    const box = el('div', 'toon-modal-box');
    const head = el('div', 'toon-modal-head');
    const title = el('h2', 'toon-heading m-0 text-display2');
    title.id = 'toon-modal-title';
    const x = el('button', 'toon-btn toon-btn-red toon-modal-x', 'Close') as HTMLButtonElement;
    x.type = 'button';
    x.dataset.toonModalClose = '';
    head.append(title, x);
    // The body scrolls, so it takes focus and a name: the arrow keys read a long page without hunting for a link.
    const scroller = el('div', 'toon-modal-body');
    scroller.tabIndex = 0;
    scroller.setAttribute('role', 'region');
    scroller.setAttribute('aria-labelledby', 'toon-modal-title');
    box.append(head, scroller);
    d.append(box);
    root.body.append(d);
    return (shared = d);
  };
  const showPage = async (link: HTMLAnchorElement) => {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) throw new Error('cross-origin');
    const key = url.pathname + url.search;
    if (!cache.has(key)) {
      const res = await fetch(key, { headers: { Accept: 'text/html' } });
      if (!res.ok) throw new Error(String(res.status));
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const article = doc.querySelector('article');
      const h1 = article?.querySelector('h1');
      if (!article || !h1) throw new Error('no article');
      // Lettered headings carry their words twice, once for the eye. Read the copy a screen reader reads.
      const words = h1.cloneNode(true) as Element;
      words.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      cache.set(key, { title: (words.textContent ?? '').trim(), nodes: [...article.children].filter((n) => n !== h1) });
    }
    const page = cache.get(key)!;
    const d = sharedDialog();
    d.querySelector('#toon-modal-title')!.textContent = page.title;
    const body = d.querySelector('.toon-modal-body')!;
    body.replaceChildren(...page.nodes.map((n) => clean(root.importNode(n, true))));
    const more = el('p', 'mb-0 mt-s6 text-footnote');
    const a = el('a', 'toon-link', 'Open as a full page') as HTMLAnchorElement;
    a.href = key;
    more.append(a);
    body.append(more);
    body.scrollTop = 0;
    open(d);
  };
  root.addEventListener('click', (e) => {
    const t = e.target as Element;
    const closer = t.closest('[data-toon-modal-close]');
    if (closer) {
      closer.closest('dialog')?.close();
      return;
    }
    const opener = t.closest<HTMLElement>('[data-toon-modal-open]');
    if (opener) {
      const d = root.getElementById(opener.dataset.toonModalOpen ?? '') as HTMLDialogElement | null;
      if (d) open(d);
      return;
    }
    const link = t.closest<HTMLAnchorElement>('a[data-toon-modal]');
    const m = e as MouseEvent;
    if (!link || e.defaultPrevented || m.button !== 0 || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
    e.preventDefault();
    showPage(link).catch(() => {
      location.href = link.href;
    });
  });
}
