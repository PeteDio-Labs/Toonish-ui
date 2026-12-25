// Markup helpers for the kit's SVG and lettered display type. They return HTML strings, so any server-side
// templating works. Every interpolated string goes through esc().
export type Accent = 'blue' | 'red' | 'yellow' | 'violet';

const ENT: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ENT[c]!);

export const HEX: Record<Accent, string> = { blue: '#6fa6dc', red: '#e0834a', yellow: '#dca994', violet: '#a99ad0' };
/** The accent at a depth that reads on paper: 3:1 or better for large text. The fills in HEX are 1.4 to 2.7:1 on paper. */
export const HEX_TEXT: Record<Accent, string> = { blue: '#2b6eb0', red: '#aa521d', yellow: '#a45538', violet: '#755db4' };
/** Shadow paired with each accent: never a complementary clash, never the fill's own colour. */
export const PAIR: Record<Accent, Accent> = { blue: 'yellow', red: 'yellow', yellow: 'blue', violet: 'red' };
/** The badge class for an accent. Red is the base badge and has no modifier. */
export const BADGE: Record<Accent, string> = { blue: 'toon-badge-blue', red: '', yellow: 'toon-badge-yellow', violet: 'toon-badge-violet' };

const accentOf = (accent: string): Accent => {
  if (!Object.hasOwn(HEX, accent)) throw new Error(`unknown accent "${accent}": use one of ${Object.keys(HEX).join(', ')}`);
  return accent as Accent;
};

/** A comic starburst, drawn once per accent: the shape behind a hero word or a figure. */
export const burst = (accent: Accent, cls = ''): string => {
  accentOf(accent);
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const r = i % 2 ? 44 : 60;
    const a = (i / 24) * Math.PI * 2;
    pts.push(`${(60 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<svg class="toon-burst ${esc(cls)}" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><polygon points="${pts.join(' ')}" fill="${HEX[accent]}" stroke="#061a20" stroke-width="5" stroke-linejoin="round"/></svg>`;
};

/** Speed lines: a fan of yellow strokes behind a panel. Ink would vanish on the teal ground. */
export const speedLines = (cls = ''): string =>
  `<svg class="toon-speed ${esc(cls)}" viewBox="0 0 200 120" aria-hidden="true" focusable="false" preserveAspectRatio="none"><g stroke="#dca994" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke">${[8, 26, 44, 62, 80, 98, 116].map((y, i) => `<line class="toon-speed-line" style="--i:${i}" x1="4" y1="${y}" x2="${120 + (i % 3) * 30}" y2="${y}" pathLength="100" vector-effect="non-scaling-stroke"/>`).join('')}</g></svg>`;

export interface LettersOptions { live?: boolean; flat?: boolean; /** Use the deeper accent, which reads on paper. Default is the fill for the teal ground. */ onPaper?: boolean; cls?: string; size?: number }

/**
 * Display type: a heavy sans in the accent colour. With `live`, the comic face with an ink outline and a short shadow in
 * the paired colour, for the logo and the hero. Each letter is its own span, so the kit's CSS can tilt them in turn.
 * The letters are hidden from assistive technology, because a browser reads a span per letter as separate letters.
 * A visually hidden span carries the text as written, so a screen reader and search get words.
 */
export const letters = (text: string, accent: Accent = 'blue', opts: LettersOptions = {}): string => {
  accentOf(accent);
  return `<span class="toon-type${opts.live ? ' toon-type-comic' : ''}${opts.flat ? ' toon-type-flat' : ''} ${esc(opts.cls ?? '')}" style="--toon-fill:${(opts.onPaper ? HEX_TEXT : HEX)[accent]}; --toon-shade:${HEX[PAIR[accent]]}${opts.size !== undefined ? `; font-size:${Number(opts.size)}px` : ''}"><span class="toon-type-sr sr-only">${esc(text)}</span><span aria-hidden="true">${text
    .split(' ')
    .map((word) => `<span class="toon-word">${[...word].map((c) => `<span>${esc(c)}</span>`).join('')}</span>`)
    .join(' ')}</span></span>`;
};

/**
 * The largest font size, in px and at most `max`, at which the longest word of `value` fits in `avail` px.
 * Words wrap between spaces, so the longest word sets the width. The display face runs about 0.6em per character.
 */
export const fitSize = (value: string, max: number, avail: number): number => {
  const longest = Math.max(...value.split(' ').map((w) => w.length), 1);
  return Math.max(18, Math.min(max, Math.floor(avail / (longest * 0.6))));
};

/** A figure on a paper card: the display type, flat and heavy. It shrinks as the value gets longer, so it stays inside the card. */
export const figure = (value: string, accent: Accent, max: number, avail: number): string =>
  letters(value, accent, { flat: true, onPaper: true, cls: 'block max-w-full leading-none', size: fitSize(value, max, avail) });

export interface ShotOptions {
  src: string;
  /** What the image shows, for people who cannot see it. Required: an empty alt would hide the picture. */
  alt: string;
  width: number;
  height: number;
  caption?: string;
  badge?: string;
  accent?: Accent;
  /** The text of the image, one line per message. Rendered below the image in a disclosure. */
  transcript?: string;
  /** Show the transcript expanded. */
  open?: boolean;
  /** Makes the whole picture a link to this URL (the full-size file), opened in a new tab. Needs `hrefLabel`. */
  href?: string;
  /** The link's accessible name, such as "Open the full-size picture". Required with `href`. */
  hrefLabel?: string;
  /** A short second badge on the top right corner, such as "1 / 4" for a picture in a sequence. */
  corner?: string;
  /** A "Tap to enlarge" style hint on the bottom right corner. It hides from `lg`. Use it with `href`. */
  hint?: string;
  /** Load the image at once. Use it for a shot above the fold; the default is lazy. */
  eager?: boolean;
  cls?: string;
}

/** A screenshot in a comic panel: `<figure>` with the image, optional corner badges, a caption and a transcript. With `href`, the image is a link. */
export const shot = (o: ShotOptions): string => {
  if (!o.alt.trim()) throw new Error('shot: alt text is required');
  if (!Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width <= 0 || o.height <= 0)
    throw new Error('shot: width and height must be positive integers');
  const accent = accentOf(o.accent ?? 'red');
  if (o.href !== undefined && !o.hrefLabel?.trim()) throw new Error('shot: hrefLabel is required with href');
  const badge = o.badge ? `<span class="toon-badge ${BADGE[accent]} toon-shot-badge">${esc(o.badge)}</span>` : '';
  const corner = o.corner ? `<span class="toon-badge toon-badge-paper toon-shot-badge toon-shot-badge-end">${esc(o.corner)}</span>` : '';
  const hint = o.hint ? `<span class="toon-badge toon-badge-paper toon-shot-hint" aria-hidden="true">${esc(o.hint)}</span>` : '';
  const img0 = `<img src="${esc(o.src)}" alt="${esc(o.alt)}" width="${o.width}" height="${o.height}" decoding="async"${o.eager ? '' : ' loading="lazy"'}>`;
  const img = o.href !== undefined ? `<a class="toon-shot-link" href="${esc(o.href)}" target="_blank" rel="noopener" aria-label="${esc(o.hrefLabel!)}">${img0}</a>` : img0;
  const cap = o.caption ? `<figcaption class="toon-shot-cap"><span class="toon-caption">${esc(o.caption)}</span></figcaption>` : '';
  const lines = (o.transcript ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  const text = lines.length
    ? `<details class="toon-shot-text"${o.open ? ' open' : ''}><summary>Transcript</summary>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}</details>`
    : '';
  return `<figure class="toon-shot${o.cls ? ' ' + esc(o.cls) : ''}"><div class="toon-shot-panel">${img}${badge}${corner}${hint}</div>${cap}${text}</figure>`;
};

/** A badge colour: an accent, or `paper` or `mist` for a neutral. */
export type Tone = Accent | 'paper' | 'mist';
const TONE_CLASS: Record<Tone, string> = { ...BADGE, paper: 'toon-badge-paper', mist: 'toon-badge-mist' };
const toneOf = (tone: string): Tone => {
  if (!Object.hasOwn(TONE_CLASS, tone)) throw new Error(`unknown tone "${tone}": use one of ${Object.keys(TONE_CLASS).join(', ')}`);
  return tone as Tone;
};

/** A badge with an optional count, such as a status and how many items have it. */
export const badge = (text: string, tone: Tone = 'red', count?: number): string =>
  `<span class="${['toon-badge', TONE_CLASS[toneOf(tone)]].filter(Boolean).join(' ')}">${esc(text)}${count === undefined ? '' : `<span class="toon-badge-count"> ${Number(count)}</span>`}</span>`;

/** A small tag. */
export const chip = (text: string): string => `<span class="toon-chip">${esc(text)}</span>`;

/** A figure tile: label, value and an optional line of detail. Put tiles inside `<div class="toon-stats">`. */
export const stat = (label: string, value: string, detail = ''): string =>
  `<div class="toon-stat"><span class="toon-stat-label">${esc(label)}</span><span class="toon-stat-value">${esc(value)}</span>${detail ? `<span class="toon-stat-detail">${esc(detail)}</span>` : ''}</div>`;

export interface RowOptions {
  /** The lead: a date or a tag. */
  lead?: string;
  title: string;
  /** Quieter text after the title. */
  sub?: string;
  /** Text at the end of the row. */
  aside?: string;
  /** A colour dot before the aside. */
  dot?: Tone;
  /** The colour of the small dot before the lead. Default ink. Needs `lead`. */
  leadTone?: Tone;
  /** An inline `<svg>` drawn for the row, about 48 px square. It is decoration: the row's text says everything the icon does, so the helper hides it from a screen reader. */
  icon?: string;
}

/** An icon is markup the caller drew, so it must be one `<svg>` made only of drawing elements: no script, no link, no HTML, no event attribute, no character reference. */
const ICON_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'lineargradient', 'radialgradient', 'stop', 'title']);
const iconMarkup = (svg: string): string => {
  if (!/^<svg[\s>]/.test(svg) || !/<\/svg>\s*$/.test(svg)) throw new Error('icon must be one <svg> element');
  for (const m of svg.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9-]*)/g)) if (!ICON_TAGS.has(m[1]!.toLowerCase())) throw new Error(`icon must hold only drawing elements, not <${m[1]}>`);
  if (svg.indexOf('<svg', 1) !== -1 && (svg.match(/<svg[\s>]/gi) ?? []).length !== 1) throw new Error('icon must be one <svg> element');
  if (/&#|javascript:|[\s/"']on[a-z]+\s*=|\s(?:href|xlink:href|style)\s*=/i.test(svg)) throw new Error('icon must not hold event attributes, links, styles or character references');
  return svg;
};

/** A row for `list()`. It is a `listitem`, so the container must be `role="list"`. */
export const row = (o: RowOptions): string => {
  const dot = o.dot ? `<i style="--toon-dot:${TONE_HEX[toneOf(o.dot)]}"></i>` : '';
  const leadDot = o.leadTone ? ` style="--toon-lead-dot:${TONE_HEX[toneOf(o.leadTone)]}"` : '';
  const icon = o.icon ? `<span class="toon-row-icon" aria-hidden="true">${iconMarkup(o.icon)}</span>` : '';
  return `<div class="toon-row" role="listitem">${icon}${o.lead ? `<span class="toon-row-lead"${leadDot}>${esc(o.lead)}</span>` : ''}<span class="toon-row-body"><b>${esc(o.title)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span>${o.aside ? `<span class="toon-row-aside">${dot}${esc(o.aside)}</span>` : ''}</div>`;
};
export interface ListOptions {
  /** Names the list for a screen reader. Required. */
  label: string;
  cls?: string;
}

/** A panel of rows. A `div` with grid layout loses its list semantics in some readers, so the helper sets `role="list"`. Pass rows from `row()`. */
export const list = (rows: string[], o: ListOptions): string => {
  if (!o.label?.trim()) throw new Error('list: label is required');
  if (!rows.length) throw new Error('list: at least one row is required');
  return `<div class="toon-list${o.cls ? ' ' + esc(o.cls) : ''}" role="list" aria-label="${esc(o.label)}">${rows.join('')}</div>`;
};

export type ButtonKind = 'primary' | 'secondary' | 'accent' | 'danger';
const BUTTON_KIND: Record<ButtonKind, string> = { primary: '', secondary: ' toon-btn-paper', accent: ' toon-btn-yellow', danger: ' toon-btn-red' };

/** Which accent a comic-theme icon fills with. It groups icons by what they are, so a diagram reads by kind. */
export type IconTone = 'ui' | 'actor' | 'service' | 'secure' | 'alert';
// Each icon is drawn on a 24 px grid. A shape that can take a fill carries `%B`; the rest is line work.
const ICONS = {
  'arrow-left': ['ui', '<path d="M20 12H4M10 6l-6 6 6 6"/>'],
  'arrow-right': ['ui', '<path d="M4 12h16M14 6l6 6-6 6"/>'],
  plus: ['ui', '<path d="M12 4v16M4 12h16"/>'],
  check: ['ui', '<path d="M4 12.5l5 5L20 6.5"/>'],
  external: ['ui', '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>'],
  redirect: ['ui', '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>'],
  user: ['actor', '<circle cx="12" cy="8" r="4" %B/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" %B/>'],
  agent: ['actor', '<rect x="5" y="8" width="14" height="11" rx="3" %B/><path d="M12 8V5M3 12v4M21 12v4M9.5 16.5h5"/><circle cx="12" cy="3.7" r="1.4"/><circle cx="9" cy="13" r=".6"/><circle cx="15" cy="13" r=".6"/>'],
  browser: ['actor', '<rect x="3" y="4" width="18" height="16" rx="2" %B/><path d="M3 9h18M6.5 6.5h.1M9.5 6.5h.1"/>'],
  service: ['service', '<rect x="4" y="4" width="16" height="6" rx="1.5" %B/><rect x="4" y="14" width="16" height="6" rx="1.5" %B/><path d="M8 7h.1M8 17h.1M12 7h5M12 17h5"/>'],
  database: ['service', '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3z" %B/><path d="M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'],
  cloud: ['service', '<path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.7 1.2A3.4 3.4 0 0117 18z" %B/>'],
  lab: ['service', '<path d="M3 11l9-7 9 7v9H3z" %B/><path d="M9 20v-6h6v6"/>'],
  tunnel: ['service', '<path d="M3 20v-8a9 9 0 0118 0v8z" %B/><path d="M8 20v-8a4 4 0 018 0v8"/>'],
  identity: ['secure', '<rect x="3" y="5" width="18" height="14" rx="2" %B/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16.5c.6-2 2-2.8 3.5-2.8s2.9.8 3.5 2.8M15 10h4M15 14h3"/>'],
  vault: ['secure', '<rect x="3" y="4" width="18" height="16" rx="2" %B/><circle cx="12" cy="12" r="4"/><path d="M12 9.5V12l1.8 1M6 20v1.5M18 20v1.5"/>'],
  lock: ['secure', '<rect x="5" y="11" width="14" height="9" rx="2" %B/><path d="M8 11V8a4 4 0 018 0v3M12 15v2"/>'],
  key: ['secure', '<circle cx="8" cy="15" r="4" %B/><path d="M11 12.2L20 3.2M17 6.2l3 3M14 9.2l2.5 2.5"/>'],
  shield: ['secure', '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" %B/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
  alert: ['alert', '<path d="M12 3l10 18H2z" %B/><path d="M12 10v5M12 18h.1"/>'],
} as const satisfies Record<string, readonly [IconTone, string]>;
export type IconName = keyof typeof ICONS;
/** Every icon name, in drawing order. */
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export interface IconOptions {
  /** Which accent the comic theme fills the icon with. Defaults to the icon's own group. */
  tone?: IconTone;
  /** Gives the icon a role and a name. Leave it out for decoration, which is the usual case: the text beside the icon says it. */
  label?: string;
  /** Extra classes. */
  cls?: string;
}
/**
 * One icon as an inline `<svg>` on a 24 px grid. Its look comes from the icon theme: set `data-icon-theme` on `<html>` or on any
 * ancestor. The icon is `aria-hidden` unless you pass `label`.
 */
const drawIcon = (name: IconName, o: IconOptions): string => {
  if (!Object.hasOwn(ICONS, name)) throw new Error(`icon: unknown icon ${JSON.stringify(String(name))}`);
  const [defaultTone, art] = ICONS[name];
  const tone = o.tone ?? defaultTone;
  if (!['ui', 'actor', 'service', 'secure', 'alert'].includes(tone)) throw new Error(`icon: unknown tone ${JSON.stringify(String(tone))}`);
  const body = art.replaceAll('%B', 'class="toon-icon-body"');
  const a11y = o.label?.trim() ? `role="img" aria-label="${esc(o.label.trim())}"` : 'aria-hidden="true"';
  return `<svg class="toon-icon${o.cls ? ' ' + esc(o.cls) : ''}" data-icon="${name}" data-tone="${tone}" viewBox="0 0 24 24" ${a11y} focusable="false"><g class="toon-icon-shadow">${body}</g><g class="toon-icon-art">${body}</g></svg>`;
};
export const icon = (name: IconName, o: IconOptions = {}): string => drawIcon(name, o);

export type ButtonIcon = IconName;
export interface ButtonOptions {
  /** The words on the button. Required, because the icon is decoration. */
  label: string;
  /** Makes the button a link (`<a>`). Without it the helper writes `<button>`. */
  href?: string;
  /** The look: `primary` blue, `secondary` paper, `accent` yellow, `danger` red. Default `primary`. */
  kind?: ButtonKind;
  /** A built-in icon name, or your own inline `<svg>` (the same rules as `row({ icon })`). */
  icon?: ButtonIcon | (string & {});
  /** Which side of the label the icon sits on. `back` and `next` choose the arrow and the side for you. */
  iconPosition?: 'start' | 'end';
  /** `back` puts a left arrow before the label and `next` puts a right arrow after it. The arrow nudges to say which way the button goes. */
  direction?: 'back' | 'next';
  /** `type` of a `<button>`. Default `button`. */
  type?: 'button' | 'submit' | 'reset';
  /** The button fills its row. */
  full?: boolean;
  cls?: string;
  /** Extra attributes, such as `data-*` or `aria-*`. Keys are lower case names. `class`, `href`, `type` and event handlers are refused. */
  attrs?: Record<string, string>;
}

/**
 * A button or a link styled as one. The icon is decoration and the label says what it does, so the icon is `aria-hidden`.
 * Use `direction: 'back'` for a way out of a page and `direction: 'next'` for a way on: the arrow nudges, so the button reads as something you press.
 */
export const button = (o: ButtonOptions): string => {
  if (!o.label?.trim()) throw new Error('button: label is required');
  const kind = o.kind ?? 'primary';
  if (!Object.hasOwn(BUTTON_KIND, kind)) throw new Error(`button: unknown kind "${kind}"`);
  let icon = o.icon;
  let pos = o.iconPosition ?? 'start';
  if (o.direction) {
    if (o.direction !== 'back' && o.direction !== 'next') throw new Error('button: direction is back or next');
    icon = icon ?? (o.direction === 'back' ? 'arrow-left' : 'arrow-right');
    pos = o.direction === 'back' ? 'start' : 'end';
  }
  let svg = '';
  if (icon) {
    svg = `<span class="toon-btn-ico" aria-hidden="true">${Object.hasOwn(ICONS, icon) ? drawIcon(icon as IconName, {}) : iconMarkup(icon)}</span>`;
  }
  const extra = Object.entries(o.attrs ?? {}).map(([k, v]) => {
    if (!/^(?:data|aria)-[a-z0-9-]+$/.test(k)) throw new Error(`button: attribute "${k}" is not allowed`);
    return ` ${k}="${esc(String(v))}"`;
  }).join('');
  const cls = `toon-btn${BUTTON_KIND[kind]}${svg ? ' toon-btn-icon' : ''}${o.direction ? ` toon-btn-${o.direction}` : ''}${o.full ? ' toon-btn-full' : ''}${o.cls ? ' ' + esc(o.cls) : ''}`;
  const inner = `${svg && pos === 'start' ? svg : ''}<span class="toon-btn-label">${esc(o.label)}</span>${svg && pos === 'end' ? svg : ''}`;
  if (o.href !== undefined) {
    if (!/^(\/(?!\/)|#|\?|https?:|mailto:)/i.test(o.href)) throw new Error('button: href must start with /, #, ?, https:, http: or mailto:');
    return `<a class="${cls}" href="${esc(o.href)}"${extra}>${inner}</a>`;
  }
  return `<button type="${o.type ?? 'button'}" class="${cls}"${extra}>${inner}</button>`;
};

/** A skip link: the first focusable element on the page, hidden until it takes focus. Point it at the id of `<main>`. */
export const skipLink = (target = 'main', text = 'Skip to content'): string => {
  if (!/^[A-Za-z][\w-]*$/.test(target)) throw new Error(`skipLink: target "${target}" is not a valid id`);
  return `<a class="toon-skip" href="#${target}">${esc(text)}</a>`;
};

const TONE_HEX: Record<Tone, string> = { ...HEX, paper: '#e9eeee', mist: '#b4cdd2' };

export interface BarSegment {
  value: number;
  tone: Tone | 'hatch';
  /** Names the segment for a screen reader. */
  label: string;
}
export interface BarColumn {
  label: string;
  /** A second line under the label, such as a date. */
  sub?: string;
  segments: BarSegment[];
  /** Marks the column that stands for now. */
  current?: boolean;
}
export interface BarsOptions {
  columns: BarColumn[];
  /** The value that fills the plot. Defaults to the largest stack, and never less than `target`. */
  max?: number;
  /** Draws a dashed reference line at this value. */
  target?: number;
  /** Names the chart for a screen reader. */
  label: string;
}

const SEG_CLASS: Record<Tone | 'hatch', string> = { blue: '', red: 'toon-bar-seg-red', yellow: 'toon-bar-seg-yellow', violet: 'toon-bar-seg-violet', paper: 'toon-bar-seg-paper', mist: 'toon-bar-seg-mist', hatch: 'toon-bar-seg-hatch' };

/**
 * Stacked columns on one scale. Heights are percentages of `max`, so the CSS needs no script. Each column carries
 * an `aria-label` with its numbers, because the shapes alone do not say them.
 */
export const bars = (o: BarsOptions): string => {
  if (!o.label.trim()) throw new Error('bars: label is required');
  if (!o.columns.length) throw new Error('bars: at least one column is required');
  for (const c of o.columns) for (const g of c.segments) {
    if (!Number.isFinite(g.value) || g.value < 0) throw new Error(`bars: segment "${g.label}" needs a value of 0 or more`);
    if (g.tone !== 'hatch') toneOf(g.tone);
  }
  const stack = (c: BarColumn) => Number(c.segments.reduce((a, g) => a + g.value, 0).toFixed(2));
  const max = o.max ?? Math.max(...o.columns.map(stack), o.target ?? 0);
  if (!(max > 0)) throw new Error('bars: max must be above 0: every column is empty and no target is set');
  const pct = (v: number) => ((v / max) * 100).toFixed(2);
  const line = o.target === undefined ? '' : `<div class="toon-bars-target" style="--at:${pct(o.target)}" aria-hidden="true"></div>`;
  const cols = o.columns.map((c) => {
    const said = c.segments.filter((g) => g.value > 0).map((g) => `${g.label} ${Number(g.value.toFixed(2))}`).join(', ') || 'none';
    const segs = c.segments.filter((g) => g.value > 0).map((g) => `<div class="toon-bar-seg ${SEG_CLASS[g.tone]}" style="--h:${pct(g.value)}"></div>`).join('');
    return `<div class="toon-bar" role="listitem" aria-label="${esc(`${c.label}${c.sub ? ' ' + c.sub : ''}: ${said}`)}"${c.current ? ' aria-current="date"' : ''}><span class="toon-bar-total">${stack(c) || ''}</span><div class="toon-bar-plot">${line}<div class="toon-bar-stack">${segs}</div></div><span class="toon-bar-label"><b>${esc(c.label)}</b>${c.sub ? esc(c.sub) : ''}</span></div>`;
  }).join('');
  return `<div class="toon-bars" role="list" aria-label="${esc(o.label)}" style="--toon-cols:${o.columns.length}">${cols}</div>`;
};

export interface KickerOptions {
  /** A short link at the end of the row, such as "All case studies". */
  link?: { href: string; text: string; cls?: string };
  /** Makes the label a heading of this level, so the section shows in the page outline. The number chip is then `aria-hidden`. */
  heading?: 2 | 3 | 4 | 5 | 6;
  cls?: string;
}

/** A section lead-in: a number chip, a short label, a rule to the right edge and an optional link. */
export const kicker = (num: string, label: string, o: KickerOptions = {}): string => {
  if (!num.trim() || !label.trim()) throw new Error('kicker: num and label are required');
  const link = o.link ? `<a class="toon-link toon-kicker-link${o.link.cls ? ' ' + esc(o.link.cls) : ''}" href="${esc(o.link.href)}">${esc(o.link.text)}</a>` : '';
  if (o.heading !== undefined && ![2, 3, 4, 5, 6].includes(o.heading)) throw new Error('kicker: heading is a level from 2 to 6');
  const tag = o.heading ? `h${o.heading}` : 'span';
  return `<div class="toon-kicker${o.cls ? ' ' + esc(o.cls) : ''}"><span class="toon-kicker-num"${o.heading ? ' aria-hidden="true"' : ''}>${esc(num)}</span><${tag} class="toon-kicker-label">${esc(label)}</${tag}><span class="toon-kicker-rule" aria-hidden="true"></span>${link}</div>`;
};

export interface StripCell {
  value: string;
  label: string;
  /** Makes the whole cell a link. */
  href?: string;
  /** The figure's colour. Without it the colour cycles by cell. */
  accent?: Accent;
}
export interface StripOptions {
  /** Names the strip for a screen reader. */
  label?: string;
  cls?: string;
}

/** A row of figure cells in one bordered panel: four across, two by two on a phone. A space sits between the figure and its label, so a linked cell is named "22 case studies", not "22case studies". */
export const strip = (cells: StripCell[], o: StripOptions = {}): string => {
  if (!cells.length) throw new Error('strip: at least one cell is required');
  const items = cells.map((c) => {
    if (!c.value.trim() || !c.label.trim()) throw new Error('strip: every cell needs a value and a label');
    const fill = c.accent ? ` style="--toon-fill:${HEX_TEXT[accentOf(c.accent)]}"` : '';
    const inner = `<span class="toon-strip-value"${fill}>${esc(c.value)}</span> <span class="toon-strip-label">${esc(c.label)}</span>`;
    return `<li class="toon-strip-cell">${c.href ? `<a class="toon-strip-item" href="${esc(c.href)}">${inner}</a>` : `<div class="toon-strip-item">${inner}</div>`}</li>`;
  }).join('');
  return `<ul class="toon-strip${o.cls ? ' ' + esc(o.cls) : ''}" role="list"${o.label ? ` aria-label="${esc(o.label)}"` : ''} style="--toon-cols:${cells.length}">${items}</ul>`;
};

export interface Step {
  title: string;
  body: string;
}
export interface StepsOptions {
  /** Names the list for a screen reader. */
  label?: string;
  cls?: string;
}

const ARROW = '<span class="toon-step-arrow" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><path d="M2 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

/** Numbered panels read in order, with a decorative arrow between them: right in a row, down when stacked. */
export const steps = (items: Step[], o: StepsOptions = {}): string => {
  if (!items.length) throw new Error('steps: at least one step is required');
  const lis = items.map((s, i) => {
    if (!s.title.trim() || !s.body.trim()) throw new Error('steps: every step needs a title and a body');
    return `<li class="toon-step"><span class="toon-step-num" aria-hidden="true">${i + 1}</span><strong class="toon-step-title">${esc(s.title)}</strong><p class="toon-step-body">${esc(s.body)}</p>${i < items.length - 1 ? ARROW : ''}</li>`;
  }).join('');
  return `<ol class="toon-steps${o.cls ? ' ' + esc(o.cls) : ''}" role="list"${o.label ? ` aria-label="${esc(o.label)}"` : ''} style="--toon-cols:${items.length}">${lis}</ol>`;
};

export interface SfxOptions {
  size?: 'sm' | 'lg';
  /** An outline only, low in contrast, for sitting behind content. */
  ghost?: boolean;
  /** A sticker on the top right corner of a `relative` parent, at every width. */
  corner?: boolean;
  cls?: string;
}

// Per-letter turn, rise (em) and size, cycled by index. Fixed tables, not Math.random: the same word always letters the same way.
const SFX_TURN = [-7, 4, -3, 8, -5, 2];
const SFX_RISE = [0, -0.08, 0.06, -0.04, 0.1, -0.02];
const SFX_SIZE = [1, 1.12, 0.92, 1.06, 0.96, 1.1];

/**
 * A sound-effect word in the comic face, each letter turned, raised and sized by its index so it looks hand-lettered.
 * Decoration only: it is `aria-hidden`, so put real meaning in text elsewhere. Place it with `absolute` inside a `relative` parent.
 */
export const sfx = (text: string, accent: Accent = 'red', opts: SfxOptions = {}): string => {
  accentOf(accent);
  if (!text.trim()) throw new Error('sfx: text is required');
  if (opts.size !== undefined && opts.size !== 'sm' && opts.size !== 'lg') throw new Error(`unknown sfx size "${String(opts.size)}": use sm or lg`);
  const cls = ['toon-sfx', opts.size ? `toon-sfx-${opts.size}` : '', opts.ghost ? 'toon-sfx-ghost' : '', opts.corner ? 'toon-sfx-corner' : '', opts.cls ? esc(opts.cls) : ''].filter(Boolean).join(' ');
  const spans = [...text].map((c, i) => `<span style="--n:${i};--r:${SFX_TURN[i % 6]}deg;--y:${SFX_RISE[(i * 5) % 6]}em;--s:${SFX_SIZE[(i * 7) % 6]}">${esc(c)}</span>`).join('');
  return `<span class="${cls}" style="--toon-fill:${HEX[accent]}; --toon-shade:${HEX[PAIR[accent]]}" aria-hidden="true">${spans}</span>`;
};

export interface DeckOptions {
  /** Names the pile for a screen reader, such as "More recent case studies". Required. */
  label: string;
  /** Keep the pile at every width. By default it turns off from `md`, and the cards lay out as a grid. */
  always?: boolean;
  /** Columns of the grid from `md` up. Defaults to 3. */
  cols?: number;
  /** Text of the previous and next buttons. Default "Previous" and "Next". */
  prevLabel?: string;
  nextLabel?: string;
  cls?: string;
}

const CHEVRON = (d: string) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * A pile of cards you flip through on a phone, and a grid from `md` up. Pass each card as HTML: the helper wraps it and
 * does NOT escape it, because a card is markup you wrote, so escape any text you put in a card yourself. It does escape
 * `label` and every other string option. `initToonish` (dist/toonish.js) builds the pile; without script the cards
 * are a plain list and the controls stay hidden. Each card is a group labelled "1 of 3" and every card but the top one
 * is `inert` while the pile is on.
 */
export const deck = (cards: string[], o: DeckOptions): string => {
  if (!o.label?.trim()) throw new Error('deck: label is required');
  if (!cards.length) throw new Error('deck: at least one card is required');
  const cols = o.cols ?? 3;
  if (!Number.isInteger(cols) || cols < 1 || cols > 6) throw new Error('deck: cols must be a whole number from 1 to 6');
  const items = cards.map((c, i) => `<div class="toon-deck-card" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${cards.length}">${c}</div>`).join('');
  const prev = o.prevLabel ?? 'Previous';
  const next = o.nextLabel ?? 'Next';
  const controls = `<div class="toon-deck-controls"><button type="button" class="toon-btn toon-btn-paper toon-deck-btn" data-toon-deck-prev>${CHEVRON('M10 3 5 8l5 5')}${esc(prev)}</button><span class="toon-deck-count" role="status" aria-live="polite" aria-atomic="true">1 / ${cards.length}</span><button type="button" class="toon-btn toon-btn-yellow toon-deck-btn" data-toon-deck-next>${esc(next)}${CHEVRON('m6 3 5 5-5 5')}</button></div>`;
  return `<div class="toon-deck${o.cls ? ' ' + esc(o.cls) : ''}" data-toon-deck="${o.always ? 'always' : 'phone'}" style="--toon-cols:${cols}"><div class="toon-deck-pile" role="group" aria-roledescription="carousel" aria-label="${esc(o.label)}">${items}</div>${controls}</div>`;
};

export interface PortraitOptions {
  /** A cut-out portrait with a transparent background (PNG or WebP). The kit draws the backdrop behind it. */
  src: string;
  /** Who is shown and how, for people who cannot see it. Required: an empty alt would hide the picture. */
  alt: string;
  width: number;
  height: number;
  /** `slate` is a dark studio grey. `paper` is the kit's cool grey. */
  backdrop?: 'slate' | 'paper';
  /** The colour of the halftone dots and ring in the corner. */
  accent?: Accent;
  eager?: boolean;
  cls?: string;
}

const BACKDROPS = { slate: { a: '#6d7281', b: '#383c49', dot: 0.22 }, paper: { a: '#f6f8fa', b: '#d0d9da', dot: 0.4 } } as const;

/**
 * A portrait on a themed vector backdrop. Pass any cut-out of a person (transparent PNG or WebP) and the kit draws a soft
 * radial gradient, a halftone corner and a ring behind it, so every portrait on a site shares one studio look.
 * The backdrop is SVG, so it stays sharp at any size and costs no image bytes. Size the figure with `cls` or its parent.
 */
export const portrait = (o: PortraitOptions): string => {
  if (!o.alt.trim()) throw new Error('portrait: alt text is required');
  if (!Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width <= 0 || o.height <= 0)
    throw new Error('portrait: width and height must be positive integers');
  const tone = o.backdrop ?? 'slate';
  if (!Object.hasOwn(BACKDROPS, tone)) throw new Error(`unknown portrait backdrop "${String(o.backdrop)}": use slate or paper`);
  const bg = BACKDROPS[tone];
  const accent = accentOf(o.accent ?? 'blue');
  const dots: string[] = [];
  for (let row = 0; row < 6; row++) for (let col = 0; col < 6 - row; col++) {
    dots.push(`<circle cx="${(94 - col * 8).toFixed(1)}" cy="${(6 + row * 8).toFixed(1)}" r="${(2.6 - row * 0.3).toFixed(2)}"/>`);
  }
  const id = `toon-portrait-${tone}`;
  const svg = `<svg class="toon-portrait-bg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
    `<defs><radialGradient id="${id}" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${bg.a}"/><stop offset="1" stop-color="${bg.b}"/></radialGradient></defs>` +
    `<rect width="100" height="100" fill="url(#${id})"/>` +
    `<circle cx="6" cy="96" r="30" fill="none" stroke="${HEX[accent]}" stroke-width="2.5" opacity="0.55"/>` +
    `<g fill="${HEX[accent]}" opacity="${bg.dot}">${dots.join('')}</g></svg>`;
  const img = `<img src="${esc(o.src)}" alt="${esc(o.alt)}" width="${o.width}" height="${o.height}" decoding="async"${o.eager ? '' : ' loading="lazy"'}>`;
  return `<div class="toon-portrait${o.cls ? ' ' + esc(o.cls) : ''}" data-backdrop="${tone}">${svg}${img}</div>`;
};

export interface PagerLink {
  href: string;
  /** The title of the page the link opens. Shown as plain text under the direction. */
  title: string;
  /** The direction word. "Previous" or "Next" unless you set it. */
  dir?: string;
}
export interface PagerOptions {
  prev?: PagerLink;
  next?: PagerLink;
  /** Names the nav for a screen reader. */
  label: string;
  cls?: string;
}

/**
 * Previous and next links in the shape of the deck's switcher: an arrow in a disc, the direction in bold and the
 * destination's title under it. Pass either link or both. Every string is escaped.
 */
export const pager = (o: PagerOptions): string => {
  if (!o.label?.trim()) throw new Error('pager: label is required');
  if (!o.prev && !o.next) throw new Error('pager: pass prev, next or both');
  const link = (l: PagerLink, kind: 'prev' | 'next') => {
    const dir = l.dir ?? (kind === 'prev' ? 'Previous' : 'Next');
    if (!l.href.trim() || !l.title.trim() || !dir.trim()) throw new Error('pager: a link needs an href, a title and a direction');
    return `<a class="toon-pager-link toon-pager-${kind}" href="${esc(l.href)}"><span class="toon-pager-arrow" aria-hidden="true">${CHEVRON(kind === 'prev' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5')}</span><span class="toon-pager-text"><span class="toon-pager-dir">${esc(dir)}<span class="toon-pager-sep">: </span></span><span class="toon-pager-title">${esc(l.title)}</span></span></a>`;
  };
  return `<nav class="toon-pager${o.cls ? ' ' + esc(o.cls) : ''}" aria-label="${esc(o.label)}">${o.prev ? link(o.prev, 'prev') : ''}${o.next ? link(o.next, 'next') : ''}</nav>`;
};

// ---- Desk components: delta, scale, meter, tab bar, disclosure and spark. -------------------------------------------------

const INK = '#061a20';
const num = (n: number): string => String(Number(n.toFixed(2)) + 0); // trims float noise, and "-0" becomes "0"

/** A number the helper can draw: it throws on NaN and on infinity, and on a value outside `lo`..`hi` unless `clamp` is set. */
const bound = (who: string, what: string, v: number, lo: number, hi: number, clamp?: boolean): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${who}: ${what} must be a finite number, got ${String(v)}`);
  if (v >= lo && v <= hi) return v;
  if (!clamp) throw new Error(`${who}: ${what} ${v} is outside ${lo} to ${hi}; pass clamp: true to clamp it`);
  return Math.min(hi, Math.max(lo, v));
};

/** Who owns an item. `a` is ink with a solid dot; `b` is violet with a ringed dot, so the shape changes as well as the colour. */
export type Owner = 'a' | 'b';
const ownerOf = (who: string, owner: string): Owner => {
  if (owner !== 'a' && owner !== 'b') throw new Error(`${who}: unknown owner "${owner}": use a or b`);
  return owner;
};

export interface DeltaOptions {
  /** Text after the number, such as "%". The spoken form says "points" when you give none. */
  unit?: string;
  /** Swap the colours for a measure where down is good. The glyph still says which way it moved. */
  invert?: boolean;
  /** Use the colours that read on the teal ground. The default reads on paper. */
  ground?: boolean;
}

/** A signed change such as "▲ 4", "▼ 32" or "· 0". The glyph is visible text, and `aria-label` says it aloud. Direction is never colour alone. */
export const delta = (n: number, o: DeltaOptions = {}): string => {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error(`delta: n must be a finite number, got ${String(n)}`);
  const dir = Number(n.toFixed(2)) > 0 ? 'up' : Number(n.toFixed(2)) < 0 ? 'down' : 'flat'; // a change that rounds to 0 is flat
  const unit = o.unit ?? '';
  const spoken = unit.trim() === '%' ? 'percent' : unit.trim() || 'points';
  const text = `${dir === 'up' ? '▲' : dir === 'down' ? '▼' : '·'} ${num(Math.abs(n))}${unit}`;
  const label = dir === 'flat' ? 'no change' : `${dir} ${num(Math.abs(n))} ${spoken}`;
  const cls = ['toon-delta', `toon-delta-${dir}`, o.invert ? 'toon-delta-invert' : '', o.ground ? 'toon-delta-ground' : ''].filter(Boolean).join(' ');
  return `<span class="${cls}" role="img" aria-label="${esc(label)}">${esc(text)}</span>`;
};

export interface ScaleOptions {
  /** The current value from 0 to 100, or `null` for an item with no score. */
  value: number | null;
  /** Past values, oldest first. The last one is the previous value, and the move segment runs from it to `value`. */
  history?: number[];
  owner?: Owner;
  /** Draw ticks at 25, 50 and 75. Default true. */
  ticks?: boolean;
  /** Says the score and the move for a screen reader, such as "P-01 scores 82, up 4 from 78". Required. */
  label: string;
  /** Clamp a value outside 0 to 100 instead of throwing. */
  clamp?: boolean;
}

/** A 0 to 100 track with one current marker, faint dots for past values and a segment for the latest move. Every part is a span, so it can sit inside a button. */
export const scale = (o: ScaleOptions): string => {
  if (!o.label?.trim()) throw new Error('scale: label is required');
  const owner = ownerOf('scale', o.owner ?? 'a');
  if (o.value === null) return `<span class="toon-scale toon-scale-empty" role="img" aria-label="${esc(o.label)}"></span>`;
  const value = bound('scale', 'value', o.value, 0, 100, o.clamp);
  const history = (o.history ?? []).map((h, i) => bound('scale', `history[${i}]`, h, 0, 100, o.clamp));
  const prev = history.at(-1);
  const ticks = o.ticks === false ? '' : [25, 50, 75].map((t) => `<span class="toon-scale-tick" style="--at:${t}"></span>`).join('');
  const past = history.map((h) => `<span class="toon-scale-past" style="--at:${num(h)}"></span>`).join('');
  const move = prev === undefined || prev === value
    ? ''
    : `<span class="toon-scale-move toon-scale-move-${value > prev ? 'up' : 'down'}" style="--lo:${num(Math.min(prev, value))};--hi:${num(Math.max(prev, value))}"></span>`;
  return `<span class="toon-scale" role="img" aria-label="${esc(o.label)}" style="--v:${num(value)};--p:${num(prev ?? value)}">${ticks}${past}${move}<span class="toon-scale-mark toon-owner-${owner}"></span></span>`;
};

/** The axis row for a column of scales: 0, 25, 50, 75 and 100. It repeats what the page says, so it is hidden from a screen reader. */
export const scaleAxis = (): string =>
  `<span class="toon-scale-axis" aria-hidden="true">${[0, 25, 50, 75, 100].map((t) => `<span style="--at:${t}">${t}</span>`).join('')}</span>`;

export type MeterTone = 'blue' | 'red' | 'yellow' | 'violet' | 'mist' | 'green';
const METER_FILL: Record<MeterTone, string> = { blue: '', red: 'toon-meter-fill-red', yellow: 'toon-meter-fill-yellow', violet: 'toon-meter-fill-violet', mist: 'toon-meter-fill-mist', green: 'toon-meter-fill-green' };

export interface MeterOptions {
  /** Names the bar for a screen reader, and shows above it. Required. */
  label: string;
  value: number;
  /** The value that fills the bar. Default 100. */
  max?: number;
  tone?: MeterTone;
  /** `lg` makes the bar 16 px tall and the number larger. Default `md`. */
  size?: 'md' | 'lg';
  /** A second line under the label, such as "vs US, was 42". */
  sub?: string;
  /** Labels under a large meter, left to right, such as "0 · coincidence". */
  scaleLabels?: string[];
  /** Replaces the printed number and the spoken value, such as "~7%". */
  valueText?: string;
  /** Clamp a value outside 0 to `max` instead of throwing. */
  clamp?: boolean;
  /** The id prefix for the label. Default is generated, so pass one for stable output. */
  id?: string;
}

let uid = 0;

/** One value out of a maximum. The bar is `role="meter"`, named by the visible label. */
export const meter = (o: MeterOptions): string => {
  if (!o.label?.trim()) throw new Error('meter: label is required');
  const max = o.max ?? 100;
  if (typeof max !== 'number' || !Number.isFinite(max) || max <= 0) throw new Error(`meter: max must be above 0, got ${String(max)}`);
  const value = bound('meter', 'value', o.value, 0, max, o.clamp);
  const tone = o.tone ?? 'blue';
  if (!Object.hasOwn(METER_FILL, tone)) throw new Error(`unknown meter tone "${tone}": use one of ${Object.keys(METER_FILL).join(', ')}`);
  const size = o.size ?? 'md';
  if (size !== 'md' && size !== 'lg') throw new Error(`unknown meter size "${String(size)}": use md or lg`);
  if (o.id !== undefined && !/^[A-Za-z][\w-]*$/.test(o.id)) throw new Error(`meter: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-meter-${++uid}`;
  const vt = o.valueText?.trim() || undefined; // an empty valueText is unset
  const text = vt ?? num(value);
  const fill = value > 0 ? `<span class="toon-meter-fill${METER_FILL[tone] ? ' ' + METER_FILL[tone] : ''}" style="--w:${num((value / max) * 100)}"></span>` : '';
  const sub = o.sub ? `<span class="toon-meter-sub" id="${id}-sub">${esc(o.sub)}</span>` : '';
  const labels = (o.scaleLabels ?? []).filter((l) => l.trim());
  const scaleRow = labels.length ? `<span class="toon-meter-scale">${labels.map((l) => `<span>${esc(l)}</span>`).join('')}</span>` : '';
  return `<div class="toon-meter${size === 'lg' ? ' toon-meter-lg' : ''}"><span class="toon-meter-name"><span class="toon-meter-label" id="${id}-label">${esc(o.label)}</span>${sub}</span>` +
    `<span class="toon-meter-bar" role="meter" aria-labelledby="${id}-label"${sub ? ` aria-describedby="${id}-sub"` : ''} aria-valuemin="0" aria-valuenow="${num(value)}" aria-valuemax="${num(max)}" aria-valuetext="${esc(vt ?? `${num(value)} of ${num(max)}`)}">${fill}</span>` +
    `<span class="toon-meter-value" aria-hidden="true">${esc(text)}</span>${scaleRow}</div>`;
};

export interface MetersOptions {
  /** Names the list for a screen reader. Required. */
  label: string;
  cls?: string;
}

/** A list of meters with ink dividers, for use inside a card. Pass options, or markup from `meter()`. */
export const meters = (items: (MeterOptions | string)[], o: MetersOptions): string => {
  if (!o.label?.trim()) throw new Error('meters: label is required');
  if (!items.length) throw new Error('meters: at least one meter is required');
  return `<div class="toon-meters${o.cls ? ' ' + esc(o.cls) : ''}" role="list" aria-label="${esc(o.label)}">${items.map((m) => `<div class="toon-meters-item" role="listitem">${typeof m === 'string' ? m : meter(m)}</div>`).join('')}</div>`;
};

export interface TabSpec {
  /** The id of the panel this tab opens. The hash holds it, so `#board` opens the tab for `board`. */
  id: string;
  label: string;
  /** An SVG you trust. The helper hides it from a screen reader. */
  icon?: string;
}
export interface TabbarOptions {
  /** Names the nav for a screen reader. Required. */
  label: string;
  /** The id of the selected tab. Default is the first. */
  selected?: string;
  /** From md, show the bar as a row of pills at the top of the page. */
  top?: boolean;
  cls?: string;
}

const ID_RE = /^[A-Za-z][\w-]*$/;

/**
 * A tab bar for a single-page app with up to five sections. `initToonish` wires it: a click switches panels, the arrow keys,
 * Home and End move between tabs, and the hash keeps the selected tab. Without script every panel shows and each tab is an in-page link.
 * Pair each tab with `tabpanel(id, html)`.
 */
export const tabbar = (tabs: TabSpec[], o: TabbarOptions): string => {
  if (!o.label?.trim()) throw new Error('tabbar: label is required');
  if (tabs.length < 2 || tabs.length > 5) throw new Error(`tabbar: needs 2 to 5 tabs, got ${tabs.length}`);
  const ids = new Set<string>();
  for (const t of tabs) {
    if (!ID_RE.test(t.id)) throw new Error(`tabbar: tab id "${t.id}" is not a valid id`);
    if (!t.label.trim()) throw new Error(`tabbar: tab "${t.id}" needs a label`);
    if (ids.has(t.id)) throw new Error(`tabbar: tab id "${t.id}" is used twice`);
    ids.add(t.id);
  }
  const selected = o.selected ?? tabs[0]!.id;
  if (!ids.has(selected)) throw new Error(`tabbar: selected tab "${selected}" is not one of the tabs`);
  const items = tabs.map((t) => `<a class="toon-tab" role="tab" id="${t.id}-tab" href="#${t.id}" aria-selected="${t.id === selected}" aria-controls="${t.id}">${t.icon ? `<span class="toon-tab-icon" aria-hidden="true">${t.icon}</span>` : ''}<span class="toon-tab-label">${esc(t.label)}</span></a>`).join('');
  return `<nav class="toon-tabbar${o.top ? ' toon-tabbar-top' : ''}${o.cls ? ' ' + esc(o.cls) : ''}" aria-label="${esc(o.label)}" data-toon-tabs><div class="toon-tablist" role="tablist" aria-label="${esc(o.label)}">${items}</div></nav>`;
};

/** The panel for a tab made by `tabbar()`. It is labelled by that tab. `html` is markup you wrote and is not escaped. */
export const tabpanel = (id: string, html: string, cls = ''): string => {
  if (!ID_RE.test(id)) throw new Error(`tabpanel: id "${id}" is not a valid id`);
  return `<div class="toon-tabpanel${cls ? ' ' + esc(cls) : ''}" role="tabpanel" tabindex="0" id="${id}" aria-labelledby="${id}-tab">${html}</div>`;
};

export interface DisclosureOptions {
  /** Prefix for the ids. The panel takes it, and the button takes `<id>-btn`. Required. */
  id: string;
  /** A mono id for the row, such as "P-01". Required. */
  lead: string;
  title: string;
  /** A line of plain words under the title: what the row means, in muted type. It wraps, and a screen reader reads it with the row. */
  sub?: string;
  /** A badge after the title. Text, or text with a tone (default yellow). */
  badge?: string | { text: string; tone?: Tone };
  /** A large figure at the end of the line. */
  value?: string | number;
  /** A short text at the end of the line, such as an age or a host. It is quieter than `value`, which is sized for a figure. Not with `value`. */
  note?: string;
  /** The signed change after the value. */
  delta?: number | (DeltaOptions & { value: number });
  /** A full-width slot under the line, such as a `scale()`. Markup you trust, not escaped. */
  below?: string;
  /** The detail. Markup you trust, not escaped. */
  panel: string;
  open?: boolean;
  owner?: Owner;
  /** The colour of the lead's dot. Default ink, or violet for owner `b`. */
  tone?: Tone;
  /** Says the owner aloud, such as "Pedro". The dot and colour show it to the eye. */
  ownerLabel?: string;
  /** Use `<details>` and `<summary>`, which work without script. */
  native?: boolean;
  /** Wrap the button in a heading of this level. Not for `native`. */
  heading?: 2 | 3 | 4 | 5 | 6;
}

/**
 * A list row that opens to show detail. It is a `listitem`, so put it in `list()`. By default the row is a `<button>` with
 * `aria-expanded` and `aria-controls` that `initToonish` toggles. With `native`, it is `<details>` and needs no script.
 */
export const disclosure = (o: DisclosureOptions): string => {
  if (!ID_RE.test(o.id)) throw new Error(`disclosure: id "${o.id}" is not a valid id`);
  if (!o.lead?.trim() || !o.title?.trim()) throw new Error('disclosure: lead and title are required');
  const owner = ownerOf('disclosure', o.owner ?? 'a');
  if (o.value !== undefined && o.note !== undefined) throw new Error('disclosure: pass value or note, not both');
  if (o.heading !== undefined && (o.native || ![2, 3, 4, 5, 6].includes(o.heading))) throw new Error('disclosure: heading is a level from 2 to 6, and not for native');
  const b = typeof o.badge === 'string' ? { text: o.badge, tone: 'yellow' as Tone } : o.badge ? { text: o.badge.text, tone: o.badge.tone ?? 'yellow' } : undefined;
  const d = o.delta === undefined ? '' : typeof o.delta === 'number' ? delta(o.delta) : delta(o.delta.value, o.delta);
  const inner = `<span class="toon-disclosure-lead toon-owner-${owner}"${o.tone ? ` style="--toon-lead-dot:${TONE_HEX[toneOf(o.tone)]}"` : ''}>${o.ownerLabel?.trim() ? `<span class="toon-disclosure-owner">Owner: ${esc(o.ownerLabel)}. </span>` : ''}${esc(o.lead)}</span>` +
    `<span class="toon-disclosure-title">${esc(o.title)}${b ? ' ' + badge(b.text, b.tone) : ''}</span>` +
    `${o.sub?.trim() ? `<span class="toon-disclosure-sub">${esc(o.sub.trim())}</span>` : ''}` +
    `${o.value === undefined ? '' : `<span class="toon-disclosure-value">${esc(String(o.value))}</span>`}${o.note?.trim() ? `<span class="toon-disclosure-value toon-disclosure-note">${esc(o.note.trim())}</span>` : ''}${d}` +
    `${o.below ? `<span class="toon-disclosure-below">${o.below}</span>` : ''}`;
  const panel = `<div class="toon-disclosure-panel" id="${o.id}"${o.native || o.open ? '' : ' hidden'}>${o.panel}</div>`;
  if (o.native) return `<div class="toon-disclosure" role="listitem"><details class="toon-disclosure-details"${o.open ? ' open' : ''}><summary class="toon-disclosure-btn" id="${o.id}-btn">${inner}</summary>${panel}</details></div>`;
  const btn = `<button type="button" class="toon-disclosure-btn" id="${o.id}-btn" aria-expanded="${o.open ? 'true' : 'false'}" aria-controls="${o.id}">${inner}</button>`;
  return `<div class="toon-disclosure" role="listitem">${o.heading ? `<h${o.heading} class="toon-disclosure-h">${btn}</h${o.heading}>` : btn}${panel}</div>`;
};

export interface SparkOptions {
  min?: number;
  max?: number;
  accent?: Accent;
  /** Draws a dashed baseline at this value. */
  target?: number;
  /** Names what the trend measures. The helper adds "Trend from 73 to 82 over 8 readings". Required. */
  label: string;
  /** `sm` is 64 by 20. `lg` is 120 by 32. Default `sm`. */
  size?: 'sm' | 'lg';
  /** Clamp a value outside `min` to `max` instead of throwing. */
  clamp?: boolean;
}

const SPARK_SIZE = { sm: { w: 64, h: 20 }, lg: { w: 120, h: 32 } } as const;

/** A small inline trend: an ink line, a dot per reading and a ringed last dot in the accent. Drawn for paper. */
export const spark = (values: number[], o: SparkOptions): string => {
  if (!o.label?.trim()) throw new Error('spark: label is required');
  if (!Array.isArray(values) || values.length < 2) throw new Error('spark: at least 2 values are required');
  const min = o.min ?? 0;
  const max = o.max ?? 100;
  if (!Number.isFinite(min) || !Number.isFinite(max) || !(max > min)) throw new Error(`spark: max must be above min, got ${min} and ${max}`);
  const accent = accentOf(o.accent ?? 'blue');
  const size = o.size ?? 'sm';
  if (!Object.hasOwn(SPARK_SIZE, size)) throw new Error(`unknown spark size "${String(size)}": use sm or lg`);
  const vs = values.map((v, i) => bound('spark', `values[${i}]`, v, min, max, o.clamp));
  const { w, h } = SPARK_SIZE[size];
  const pad = 5; // room for the last dot (r 3) and its ring
  const x = (i: number) => pad + (i / (vs.length - 1)) * (w - pad * 2);
  const y = (v: number) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
  const pts = vs.map((v, i) => [x(i), y(v)] as const);
  const line = `<polyline points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dots = pts.slice(0, -1).map(([px, py]) => `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.5" fill="${INK}"/>`).join('');
  const [lx, ly] = pts.at(-1)!;
  const last = `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3" fill="${HEX[accent]}" stroke="${INK}" stroke-width="1.5"/>`;
  const ty = o.target === undefined ? undefined : y(bound('spark', 'target', o.target, min, max, o.clamp)).toFixed(1);
  const base = ty === undefined ? '' : `<line class="toon-spark-target" x1="0" x2="${w}" y1="${ty}" y2="${ty}" stroke="#3f5a61" stroke-width="1" stroke-dasharray="3 3"/>`;
  const label = `${o.label}. Trend from ${num(vs[0]!)} to ${num(vs.at(-1)!)} over ${vs.length} readings`;
  return `<svg class="toon-spark toon-spark-${size}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" focusable="false">${base}${line}${dots}${last}</svg>`;
};

// ---- Dashboard components: uptime strip, line chart, status tile, switch row. -----------------------------------------------
// Each one is drawn for paper (put it in a `toon-card`), carries meaning in a glyph, a pattern or text as well as colour, and has
// a text equivalent. Times are ISO 8601 strings and the helpers print them in UTC.

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const pad2 = (n: number) => String(n).padStart(2, '0');
/** Formats an ISO time as "Nov 16 14:02 UTC" (or "Nov 16" for a date). Any other string is returned as written. */
const fmtAt = (x: string, part: 'full' | 'day' | 'time' = 'full'): string => {
  if (!ISO.test(x)) return x;
  const d = new Date(x.length === 10 ? `${x}T00:00:00Z` : /(Z|[+-]\d{2}:?\d{2})$/.test(x) ? x : `${x}Z`);
  if (Number.isNaN(d.getTime())) return x;
  const day = `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
  const time = `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (part === 'day' || x.length === 10) return day;
  return part === 'time' ? time : `${day} ${time} UTC`;
};

export type UptimeState = 'ok' | 'down' | 'unknown';
const STATE_GLYPH: Record<UptimeState, string> = { ok: '✓', down: '✕', unknown: '?' };
const stateOf = (who: string, s: string): UptimeState => {
  if (s !== 'ok' && s !== 'down' && s !== 'unknown') throw new Error(`${who}: unknown state "${s}": use ok, down or unknown`);
  return s;
};

export interface UptimeCell {
  /** When the interval was read, as an ISO time. */
  at: string;
  state: UptimeState;
  /** Spoken after the state, such as "timeout after 5 s". */
  detail?: string;
}
export interface UptimeOptions {
  /** Names the strip for a screen reader and heads it. Required. */
  label: string;
  /** The span the strip covers, such as "last 24 hours". Shown after the label. */
  windowLabel?: string;
  cells: UptimeCell[];
}

/**
 * One cell per interval, oldest first. State shows three ways: colour, height (an unknown cell is short and outlined) and a hatch
 * on a down cell. The summary line counts all three states, so an unknown interval never reads as ok.
 */
export const uptime = (o: UptimeOptions): string => {
  if (!o.label?.trim()) throw new Error('uptime: label is required');
  if (!Array.isArray(o.cells) || !o.cells.length) throw new Error('uptime: at least one cell is required');
  if (o.cells.length > 150) throw new Error(`uptime: at most 150 cells fit a phone, got ${o.cells.length}; group the readings into longer intervals`);
  const n = { ok: 0, down: 0, unknown: 0 };
  const cells = o.cells.map((c, i) => {
    const s = stateOf(`uptime: cells[${i}]`, c.state);
    if (typeof c.at !== 'string' || !c.at.trim()) throw new Error(`uptime: cells[${i}].at is required`);
    n[s]++;
    const said = `${fmtAt(c.at)}: ${s}${c.detail?.trim() ? `. ${c.detail.trim()}` : ''}`;
    return `<span class="toon-uptime-cell toon-uptime-${s}" role="listitem" aria-label="${esc(said)}"></span>`;
  }).join('');
  const total = o.cells.length;
  const parts = [`${n.ok} of ${total} intervals ok`, ...(n.down ? [`${n.down} down`] : []), ...(n.unknown ? [`${n.unknown} unknown`] : [])];
  const key = (['ok', 'down', 'unknown'] as const).map((s) => `<span class="toon-uptime-key toon-uptime-key-${s}"><i aria-hidden="true"></i>${s === 'ok' ? 'Ok' : s === 'down' ? 'Down' : 'Unknown'}</span>`).join('');
  const first = o.cells[0]!.at, last = o.cells.at(-1)!.at;
  return `<figure class="toon-uptime"><figcaption class="toon-chart-title">${esc(o.label)}${o.windowLabel ? `<span class="toon-chart-unit"> · ${esc(o.windowLabel)}</span>` : ''}</figcaption>` +
    `<div class="toon-uptime-cells" role="list" aria-label="${esc(o.label)}">${cells}</div>` +
    `<p class="toon-uptime-ends" aria-hidden="true"><span>${esc(fmtAt(first, 'day'))}</span><span>${esc(fmtAt(last, 'day'))}</span></p>` +
    `<p class="toon-uptime-summary"><span aria-hidden="true">${n.unknown || n.down ? '! ' : '✓ '}</span>${esc(parts.join(', '))}</p><p class="toon-uptime-keys" aria-hidden="true">${key}</p></figure>`;
};

export interface LinePoint {
  /** An ISO time, or any label. Points with the same `x` line up across series. */
  x: string;
  y: number;
}
export interface LineSeries {
  name: string;
  points: LinePoint[];
}
export interface LineOptions {
  /** Names the chart. Required. */
  label: string;
  /** Up to four series. Each gets its own colour, dash pattern and marker shape. */
  series: LineSeries[];
  /** Printed after the label and after each end value, such as "ms". */
  yUnit?: string;
  /** Draws a dashed reference line and names it in the table. */
  target?: number;
  /** The bottom of the scale. Default 0. A value below it throws. */
  min?: number;
  /** The top of the scale. Default: the largest value or target, rounded up. */
  max?: number;
  /** The summary on the table's toggle. Default "Show as table". */
  tableLabel?: string;
}

const LINE_TONES: Accent[] = ['blue', 'red', 'violet', 'yellow'];
const DASH = ['', '7 3', '2 3', '8 3 2 3'];
const marker = (shape: number, x: number, y: number, c: string): string => {
  const f = `fill="${c}" stroke="#fff" stroke-width="1"`;
  switch (shape % 4) {
    case 0: return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" ${f}/>`;
    case 1: return `<rect x="${(x - 3.5).toFixed(1)}" y="${(y - 3.5).toFixed(1)}" width="7" height="7" ${f}/>`;
    case 2: return `<polygon points="${x.toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + 4.5).toFixed(1)},${(y + 3.5).toFixed(1)} ${(x - 4.5).toFixed(1)},${(y + 3.5).toFixed(1)}" ${f}/>`;
    default: return `<polygon points="${x.toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + 4.5).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + 4.5).toFixed(1)} ${(x - 4.5).toFixed(1)},${y.toFixed(1)}" ${f}/>`;
  }
};
const niceMax = (v: number): number => {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= v) ?? 10 * p);
};

/**
 * A line chart for values over time, with a table of the same numbers. The key under the chart prints each series' latest
 * value, so the chart needs no hover. Points sit on an even category axis, one slot per distinct `x`, oldest first.
 */
export const line = (o: LineOptions): string => {
  if (!o.label?.trim()) throw new Error('line: label is required');
  if (!Array.isArray(o.series) || !o.series.length) throw new Error('line: at least one series is required');
  if (o.series.length > LINE_TONES.length) throw new Error(`line: at most ${LINE_TONES.length} series, got ${o.series.length}`);
  const min = o.min ?? 0;
  if (!Number.isFinite(min)) throw new Error('line: min must be a finite number');
  const names = new Set<string>();
  const data = o.series.map((s, i) => {
    if (!s.name?.trim()) throw new Error(`line: series[${i}].name is required`);
    if (names.has(s.name)) throw new Error(`line: two series are named "${s.name}"`);
    names.add(s.name);
    if (!Array.isArray(s.points) || !s.points.length) throw new Error(`line: series "${s.name}" needs at least one point`);
    const m = new Map<string, number>();
    s.points.forEach((p, j) => {
      if (typeof p.x !== 'string' || !p.x.trim()) throw new Error(`line: series "${s.name}" points[${j}].x is required`);
      if (typeof p.y !== 'number' || !Number.isFinite(p.y)) throw new Error(`line: series "${s.name}" points[${j}].y must be a finite number, got ${String(p.y)}`);
      if (p.y < min) throw new Error(`line: series "${s.name}" points[${j}].y ${p.y} is below min ${min}; pass min`);
      if (m.has(p.x)) throw new Error(`line: series "${s.name}" has two points at ${p.x}`);
      m.set(p.x, p.y);
    });
    return { name: s.name, m };
  });
  const seen = [...new Set(data.flatMap((s) => [...s.m.keys()]))];
  const ms = (x: string) => new Date(x.length === 10 ? `${x}T00:00:00Z` : /(Z|[+-]\d{2}:?\d{2})$/.test(x) ? x : `${x}Z`).getTime();
  const allIso = seen.every((x) => ISO.test(x) && !Number.isNaN(ms(x)));
  const xs = allIso ? [...seen].sort((a, b) => ms(a) - ms(b)) : seen; // times sort by instant, other labels keep the order you gave them
  if (xs.length < 2) throw new Error('line: at least 2 distinct x values are required');
  if (o.target !== undefined && (!Number.isFinite(o.target) || o.target < min)) throw new Error(`line: target must be a finite number of at least min ${min}, got ${String(o.target)}`);
  const top = Math.max(...data.flatMap((s) => [...s.m.values()]), o.target ?? min);
  const max = o.max ?? niceMax(top);
  if (!Number.isFinite(max) || !(max > min)) throw new Error(`line: max must be above min, got ${min} and ${max}`);
  if (top > max) throw new Error(`line: a value ${top} is above max ${max}`);
  const W = 320, H = 172, L = 46, R = 10, T = 10, B = 28; // axis text is 14 units, so it stays at 12 px while the chart is at least 275 px wide
  const px = (i: number) => L + (i / (xs.length - 1)) * (W - L - R);
  const py = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const sameDay = allIso && xs.every((x) => x.length > 10 && new Date(ms(x)).toISOString().slice(0, 10) === new Date(ms(xs[0]!)).toISOString().slice(0, 10));
  const axis = (x: string) => fmtAt(x, sameDay ? 'time' : 'day');
  const grid = [0, 1, 2, 3, 4].map((k) => { const v = min + ((max - min) * k) / 4; const y = py(v).toFixed(1); return `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#c9cde0" stroke-width="1"/><text x="${L - 5}" y="${(py(v) + 4.5).toFixed(1)}" text-anchor="end" font-size="14" fill="${INK}">${num(v)}</text>`; }).join('');
  const ticks = [...new Set([0, Math.floor((xs.length - 1) / 2), xs.length - 1])];
  const xlabels = ticks.map((i) => `<text x="${px(i).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === xs.length - 1 ? 'end' : 'middle'}" font-size="14" fill="${INK}">${esc(axis(xs[i]!))}</text>`).join('');
  const tgt = o.target === undefined ? '' : `<line x1="${L}" x2="${W - R}" y1="${py(o.target).toFixed(1)}" y2="${py(o.target).toFixed(1)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>`;
  const unit = o.yUnit?.trim() ? ` ${o.yUnit.trim()}` : '';
  const drawn = data.map((s, si) => {
    const colour = HEX_TEXT[LINE_TONES[si]!];
    let d = '';
    let run = false;
    xs.forEach((x, i) => { const v = s.m.get(x); if (v === undefined) { run = false; return; } d += `${run ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`; run = true; });
    const showAll = xs.length <= 12;
    const lastX = [...xs].reverse().find((x) => s.m.has(x))!;
    const dots = xs.map((x, i) => (s.m.has(x) && (showAll || x === lastX || !s.m.has(xs[i - 1]!) && !s.m.has(xs[i + 1]!)) ? marker(si, px(i), py(s.m.get(x)!), colour) : '')).join('');
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${DASH[si] ? ` stroke-dasharray="${DASH[si]}"` : ''}/>${dots}`;
  }).join('');
  const end = (s: (typeof data)[number]) => { const lastX = [...xs].reverse().find((x) => s.m.has(x))!; return { x: lastX, v: s.m.get(lastX)! }; };
  const said = data.map((s) => { const f = xs.find((x) => s.m.has(x))!; const e = end(s); const vals = [...s.m.values()]; return `${s.name}: ${num(s.m.get(f)!)} to ${num(e.v)}${unit}, from ${num(Math.min(...vals))} to ${num(Math.max(...vals))} over ${vals.length} readings`; }).join('. ');
  const key = data.map((s, si) => {
    const c = HEX_TEXT[LINE_TONES[si]!]; const e = end(s);
    const sw = `<svg class="toon-chart-swatch" viewBox="0 0 28 10" width="28" height="10" aria-hidden="true" focusable="false"><line x1="1" x2="27" y1="5" y2="5" stroke="${c}" stroke-width="2.5"${DASH[si] ? ` stroke-dasharray="${DASH[si]}"` : ''}/>${marker(si, 14, 5, c)}</svg>`;
    return `<li>${sw}<span class="toon-chart-name">${esc(s.name)}</span><b class="toon-chart-end">${num(e.v)}${esc(unit)}</b><span class="toon-chart-at">${esc(fmtAt(e.x))}</span></li>`;
  }).join('');
  const head = `<tr><th scope="col">Time</th>${data.map((s) => `<th scope="col">${esc(s.name)}${esc(unit ? ` (${unit.trim()})` : '')}</th>`).join('')}</tr>`;
  const rows = xs.map((x) => `<tr><th scope="row">${esc(fmtAt(x))}</th>${data.map((s) => `<td>${s.m.has(x) ? num(s.m.get(x)!) : '–'}</td>`).join('')}</tr>`).join('');
  const foot = o.target === undefined ? '' : `<tfoot><tr><th scope="row">Target</th><td colspan="${data.length}">${num(o.target)}${esc(unit)}</td></tr></tfoot>`;
  const tgtSaid = o.target === undefined ? '' : `. Target ${num(o.target)}${unit}`;
  return `<figure class="toon-chart toon-line"><figcaption class="toon-chart-title">${esc(o.label)}${unit ? `<span class="toon-chart-unit"> · ${esc(unit.trim())}</span>` : ''}</figcaption>` +
    `<svg class="toon-line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${o.label}. ${said}${tgtSaid}`)}" focusable="false">${grid}${tgt}${drawn}${xlabels}</svg>` +
    `<ul class="toon-chart-key" role="list" aria-label="Latest values">${key}</ul>` +
    `<details class="toon-chart-table"><summary>${esc(o.tableLabel?.trim() || 'Show as table')}</summary><div class="toon-table-wrap"><table class="toon-table"><caption class="toon-chart-cap">${esc(o.label)}</caption><thead>${head}</thead><tbody>${rows}</tbody>${foot}</table></div></details></figure>`;
};

export type TileState = 'ok' | 'warn' | 'down' | 'unknown';
const TILE_WORD: Record<TileState, string> = { ok: 'Ok', warn: 'Warning', down: 'Down', unknown: 'Unknown' };
const TILE_GLYPH: Record<TileState, string> = { ok: '✓', warn: '!', down: '✕', unknown: '?' };

export interface StatusTileOptions {
  label: string;
  /** The reading. Leave it out, or pass `null`, when the state is `unknown`: the tile prints "no reading". */
  value?: string | null;
  /** The state: a glyph and a word as well as a colour. `unknown` is a state of its own and never reads as ok. */
  state: TileState;
  /** A change since the last reading. A number, or the options of `delta()`. */
  delta?: number | { value: number; unit?: string; invert?: boolean };
  /** When the value was read, as an ISO time. Printed on the tile. */
  readAt?: string;
  /** Text to print in place of the formatted `readAt`, such as "4 min ago". */
  readAtText?: string;
  /** A line under the value. */
  detail?: string;
  /** Markup you trust, such as a `spark()`. It is not escaped. */
  extra?: string;
}

/** A figure with a state. The state is a glyph and a word, so colour is a second cue. Put tiles in `<div class="toon-tiles">`. */
export const statusTile = (o: StatusTileOptions): string => {
  if (!o.label?.trim()) throw new Error('statusTile: label is required');
  if (!Object.hasOwn(TILE_WORD, o.state)) throw new Error(`statusTile: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  const has = typeof o.value === 'string' && o.value.trim() !== '';
  if (!has && o.state !== 'unknown') throw new Error(`statusTile: a ${o.state} tile needs a value; leave it out only when the state is unknown`);
  const when = o.readAtText?.trim() || (o.readAt?.trim() ? fmtAt(o.readAt) : '');
  const d = o.delta === undefined ? '' : ` ${delta(typeof o.delta === 'number' ? o.delta : o.delta.value, typeof o.delta === 'number' ? {} : { unit: o.delta.unit, invert: o.delta.invert })}`;
  const read = o.readAt?.trim() && !o.readAtText?.trim() ? `<time class="toon-tile-read" datetime="${esc(o.readAt.trim())}">Read ${esc(when)}</time>` : when ? `<span class="toon-tile-read">Read ${esc(when)}</span>` : '';
  const value = has ? `<span class="toon-tile-value">${esc(o.value!)}</span>` : `<span class="toon-tile-value toon-tile-none"><span aria-hidden="true">—</span><span class="toon-tile-sr">no reading</span></span>`;
  return `<div class="toon-tile toon-tile-${o.state}"><span class="toon-tile-label">${esc(o.label)}</span>${value}` +
    `<span class="toon-tile-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${TILE_WORD[o.state]}${d}</span>` +
    `${o.detail ? `<span class="toon-tile-detail">${esc(o.detail)}</span>` : ''}${read}${o.extra ?? ''}</div>`;
};

export type Place = 'lab' | 'cloud';
export interface SwitchRowOptions {
  /** The service name. Required. */
  name: string;
  hostname?: string;
  /** Which side serves traffic now. */
  active: Place;
  labState: UptimeState;
  cloudState: UptimeState;
  /** How old each reading is, as text such as "4 min ago". */
  labAge?: string;
  cloudAge?: string;
  /** What the service holds, such as "stateless" or "database". */
  dataClass?: string;
  /** The service is pinned to its side and the switch is off the table. */
  pinned?: boolean;
  /** Whether a switch is allowed now. When it is not, `reason` is required. */
  canSwitch: boolean;
  /** Why a switch is not allowed, or what a switch waits for. Shown under the row, and the control points to it. */
  reason?: string;
  /** The button's text. Default "Switch to cloud" or "Switch to lab". */
  buttonLabel?: string;
  /** Markup you trust, in place of the default button. You attach its handler. */
  action?: string;
  /** `button` (the default) or `toggle`: a `role="switch"` control between the two side names, checked when the cloud serves. */
  control?: 'button' | 'toggle';
  /** The words for each side. Default "Lab" and "Cloud". */
  labels?: { lab?: string; cloud?: string };
  /** The id prefix. Default is generated. */
  id?: string;
}

/**
 * A service that runs in the lab or in the cloud: both sides next to each other, each with a state glyph and word and the age
 * of its reading, and a button to switch. The kit attaches no handler. The button carries `data-toon-switch` (the name) and
 * `data-toon-switch-to` (the side), and `aria-disabled` while `canSwitch` is false: the kit script drops a click on it.
 */
export const switchRow = (o: SwitchRowOptions): string => {
  if (!o.name?.trim()) throw new Error('switchRow: name is required');
  if (o.active !== 'lab' && o.active !== 'cloud') throw new Error(`switchRow: unknown active "${String(o.active)}": use lab or cloud`);
  stateOf('switchRow: labState', o.labState);
  stateOf('switchRow: cloudState', o.cloudState);
  if (!o.canSwitch && !o.reason?.trim()) throw new Error('switchRow: reason is required when canSwitch is false');
  if (o.id !== undefined && !/^[A-Za-z][\w-]*$/.test(o.id)) throw new Error(`switchRow: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-switch-${++uid}`;
  if (o.control !== undefined && o.control !== 'button' && o.control !== 'toggle') throw new Error(`switchRow: unknown control "${String(o.control)}": use button or toggle`);
  const other: Place = o.active === 'lab' ? 'cloud' : 'lab';
  const word: Record<Place, string> = { lab: o.labels?.lab?.trim() || 'Lab', cloud: o.labels?.cloud?.trim() || 'Cloud' };
  const side = (p: Place, state: UptimeState, age?: string) => {
    const on = o.active === p;
    return `<div class="toon-switch-side${on ? ' toon-switch-side-on' : ''}"><span class="toon-switch-where">${esc(word[p])}</span>` +
      `<span class="toon-switch-state toon-switch-${state}"><span aria-hidden="true">${STATE_GLYPH[state]}</span> ${state === 'ok' ? 'Up' : state === 'down' ? 'Down' : 'Unknown'}</span>` +
      `${age ? `<span class="toon-switch-age">Read ${esc(age)}</span>` : ''}${on ? '<span class="toon-switch-serving"><span aria-hidden="true">●</span> Serving</span>' : ''}</div>`;
  };
  const why = o.reason?.trim() ? ` aria-describedby="${id}-reason"` : '';
  const reason = o.reason?.trim() ? `<p class="toon-switch-reason" id="${id}-reason">${esc(o.reason!.trim())}</p>` : '';
  const label = o.buttonLabel?.trim() || (o.control === 'toggle' ? `${o.name}: run on ${word.cloud.toLowerCase()}` : `Switch to ${word[other].toLowerCase()}`);
  const button = o.action ?? (o.control === 'toggle'
    ? toggle({ label, checked: o.active === 'cloud', off: word.lab, on: word.cloud, disabled: !o.canSwitch, describedBy: o.reason?.trim() ? `${id}-reason` : undefined, id: `${id}-toggle`, attrs: { 'data-toon-switch': o.name, 'data-toon-switch-to': other } })
    : `<button type="button" class="toon-btn toon-btn-yellow toon-switch-btn" data-toon-switch="${esc(o.name)}" data-toon-switch-to="${other}"${o.canSwitch ? '' : ' aria-disabled="true"'}${why}>${esc(label)}</button>`);
  const tags = `${o.dataClass?.trim() ? chip(o.dataClass.trim()) : ''}${o.pinned ? ' <span class="toon-badge toon-badge-violet">Pinned</span>' : ''}`;
  return `<div class="toon-switch-row" role="group" aria-labelledby="${id}-name"><div class="toon-switch-head"><b class="toon-switch-name" id="${id}-name">${esc(o.name)}</b>${o.hostname ? `<span class="toon-switch-host">${esc(o.hostname)}</span>` : ''}${tags ? `<span class="toon-switch-tags">${tags}</span>` : ''}</div>` +
    `<div class="toon-switch-sides">${side('lab', o.labState, o.labAge)}${side('cloud', o.cloudState, o.cloudAge)}</div>${button}${reason}</div>`;
};

export interface SegmentedItem {
  /** The visible word, such as "Needs you". Required. */
  text: string;
  /** The key the page reads from `data-value`. Required. */
  value: string;
  /** A count after the word, such as 2. */
  count?: number;
  pressed?: boolean;
}

export interface SegmentedOptions {
  /** Names the group for a screen reader, such as "Show". Required. */
  label: string;
  items: SegmentedItem[];
  cls?: string;
}

/**
 * A filter switch: two to five buttons joined in one pill, where one is pressed. Each button is `aria-pressed` and carries
 * `data-value`. The pressed one is filled and bold, so the state is never colour alone. The kit attaches no handler: your page
 * sets `aria-pressed` when the view changes. Exactly one item must be pressed.
 */
export const segmented = (o: SegmentedOptions): string => {
  if (!o.label?.trim()) throw new Error('segmented: label is required');
  if (!Array.isArray(o.items) || o.items.length < 2 || o.items.length > 5) throw new Error('segmented: pass two to five items');
  if (o.items.filter((i) => i.pressed).length !== 1) throw new Error('segmented: exactly one item must be pressed');
  const btns = o.items.map((i) => {
    if (!i.text?.trim() || !i.value?.trim()) throw new Error('segmented: each item needs text and value');
    if (i.count !== undefined && (!Number.isInteger(i.count) || i.count < 0)) throw new Error(`segmented: count must be a whole number from 0, got ${String(i.count)}`);
    return `<button type="button" class="toon-seg-btn" aria-pressed="${i.pressed ? 'true' : 'false'}" data-value="${esc(i.value.trim())}">${esc(i.text.trim())}${i.count === undefined ? '' : ` <span class="toon-seg-count">${i.count}</span>`}</button>`;
  }).join('');
  return `<div class="toon-seg${o.cls ? ' ' + esc(o.cls) : ''}" role="group" aria-label="${esc(o.label.trim())}">${btns}</div>`;
};

/** The tones of a case row's score and status chip. */
export type CaseTone = 'blue' | 'red' | 'yellow' | 'violet' | 'mist';
const CASE_TONES: readonly CaseTone[] = ['blue', 'red', 'yellow', 'violet', 'mist'];

export interface CaseDetail {
  /** The label, such as "Stated cause". Required. */
  term: string;
  /** One sentence per point. Required, at least one. A single point is written as a bare `dd`; more become a list. */
  points: string[];
  /** Marks an open item: a dot and a text colour on the term. */
  flag?: boolean;
}

export interface CaseItem {
  name: string;
  /** The large figure, such as "1%". */
  score: string;
  /** Mono caps, such as "NOV 12-13 · GLOBAL". */
  when?: string;
  /** The words on the chip. The chip always carries words, so colour is never the only cue. */
  status?: string;
  tone?: CaseTone;
  /** One plain sentence. Required. */
  line: string;
  detail?: CaseDetail[];
  open?: boolean;
}

export interface CaseListOptions {
  /** The accessible name of the list. Required. */
  label: string;
  items: CaseItem[];
}

/**
 * A list of scored items. Each row is a native `<details>`: name, score, chevron, a meta row and one sentence, and the full
 * detail opens on tap. It needs no script. Throws on a blank label, name, score or line, an unknown tone, or a detail with
 * no term or points.
 */
export const caseList = (o: CaseListOptions): string => {
  if (!o.label?.trim()) throw new Error('caseList: label is required');
  if (!Array.isArray(o.items) || !o.items.length) throw new Error('caseList: at least one item is required');
  const rows = o.items.map((i) => {
    if (!i.name?.trim()) throw new Error('caseList: each item needs a name');
    if (!i.score?.trim()) throw new Error(`caseList: "${i.name}" needs a score`);
    if (!i.line?.trim()) throw new Error(`caseList: "${i.name}" needs a line`);
    const tone = i.tone ?? 'blue';
    if (!CASE_TONES.includes(tone)) throw new Error(`caseList: unknown tone "${String(tone)}": use one of ${CASE_TONES.join(', ')}`);
    const meta = i.when?.trim() || i.status?.trim()
      ? `<span class="toon-case-meta">${i.when?.trim() ? `<span class="toon-case-when">${esc(i.when.trim())}</span>` : ''}${i.status?.trim() ? `<span class="toon-case-chip">${esc(i.status.trim())}</span>` : ''}</span>`
      : '';
    const detail = (i.detail ?? []).map((d) => {
      if (!d.term?.trim()) throw new Error(`caseList: "${i.name}" has a detail with no term`);
      if (!Array.isArray(d.points) || !d.points.length || d.points.some((p) => !p?.trim())) throw new Error(`caseList: detail "${d.term}" needs at least one non-blank point`);
      const dd = d.points.length === 1 ? esc(d.points[0]!.trim()) : `<ul>${d.points.map((p) => `<li>${esc(p.trim())}</li>`).join('')}</ul>`;
      return `<dt${d.flag ? ' class="toon-kv-flag"' : ''}>${esc(d.term.trim())}</dt><dd>${dd}</dd>`;
    }).join('');
    return `<li class="toon-case"><details${i.open ? ' open' : ''}><summary class="toon-case-sum toon-case-${tone}"><span class="toon-case-name">${esc(i.name.trim())}</span><span class="toon-case-score">${esc(i.score.trim())}</span><span class="toon-chev" aria-hidden="true"></span>${meta}<span class="toon-case-line">${esc(i.line.trim())}</span></summary>${detail ? `<dl class="toon-kv toon-case-detail">${detail}</dl>` : ''}</details></li>`;
  }).join('');
  return `<ul class="toon-case-list" aria-label="${esc(o.label.trim())}">${rows}</ul>`;
};

export interface ToggleOptions {
  /** The accessible name, which says what "on" means, such as "Authentik: run on cloud". Required. */
  label: string;
  checked: boolean;
  /** The visible word on the unchecked side. Required. */
  off: string;
  /** The visible word on the checked side. Required. */
  on: string;
  /** Sets `aria-disabled`. The control keeps focus, and the kit script drops its click. Point `describedBy` at the visible reason. */
  disabled?: boolean;
  /** The id of the text that explains the state. */
  describedBy?: string;
  id?: string;
  /** `data-*` attributes for your handler. */
  attrs?: Record<string, string>;
}

/**
 * A two-state switch: a `role="switch"` button between two visible words. The side that is on is bold and underlined, and
 * the thumb sits next to it, so the state is never colour alone. The kit attaches no handler and does not flip the state:
 * you set `checked` when the change has happened.
 */
export const toggle = (o: ToggleOptions): string => {
  if (!o.label?.trim() || !o.off?.trim() || !o.on?.trim()) throw new Error('toggle: label, off and on are required');
  if (o.id !== undefined && !ID_RE.test(o.id)) throw new Error(`toggle: id "${o.id}" is not a valid id`);
  if (o.describedBy !== undefined && !ID_RE.test(o.describedBy)) throw new Error(`toggle: describedBy "${o.describedBy}" is not a valid id`);
  const attrs = Object.entries(o.attrs ?? {}).map(([k, v]) => {
    if (!/^data-[a-z0-9-]+$/.test(k)) throw new Error(`toggle: attribute "${k}" is not a data-* attribute`);
    return ` ${k}="${esc(v)}"`;
  }).join('');
  const side = (text: string, on: boolean) => `<span class="toon-toggle-side${on ? ' toon-toggle-side-on' : ''}" aria-hidden="true">${esc(text.trim())}</span>`;
  return `<span class="toon-toggle-row">${side(o.off, !o.checked)}<button type="button" role="switch" class="toon-toggle"${o.id ? ` id="${o.id}"` : ''} aria-checked="${o.checked ? 'true' : 'false'}" aria-label="${esc(o.label.trim())}"` +
    `${o.disabled ? ' aria-disabled="true"' : ''}${o.describedBy ? ` aria-describedby="${o.describedBy}"` : ''}${attrs}><span class="toon-toggle-thumb" aria-hidden="true"></span></button>${side(o.on, o.checked)}</span>`;
};

export interface VerdictOptions {
  /** `ok`, `warn`, `down` or `unknown`. A glyph and a word say it, and the fill backs them up. */
  state: TileState;
  /** The answer, in one short sentence. Required. */
  title: string;
  /** One or two sentences under the answer: why, or what to do next. */
  body?: string;
  /** Words for the state line in place of "Ok", "Warning", "Down" or "Unknown", such as "Needs you". */
  stateText?: string;
  /** Makes the title a heading of this level. */
  heading?: 2 | 3 | 4 | 5 | 6;
  id?: string;
  cls?: string;
}

/**
 * The answer a view leads with: a state line (a glyph and a word), the answer in one sentence, and an optional line under it.
 * Put it first, the evidence after it and a `readout()` last. `unknown` is dashed and never reads as ok.
 */
export const verdict = (o: VerdictOptions): string => {
  if (!Object.hasOwn(TILE_WORD, o.state)) throw new Error(`verdict: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.title?.trim()) throw new Error('verdict: title is required');
  if (o.heading !== undefined && ![2, 3, 4, 5, 6].includes(o.heading)) throw new Error('verdict: heading is a level from 2 to 6');
  if (o.id !== undefined && !ID_RE.test(o.id)) throw new Error(`verdict: id "${o.id}" is not a valid id`);
  const tag = o.heading ? `h${o.heading}` : 'p';
  return `<div class="toon-verdict toon-verdict-${o.state}${o.cls ? ' ' + esc(o.cls) : ''}"${o.id ? ` id="${o.id}"` : ''}><p class="toon-verdict-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</p>` +
    `<${tag} class="toon-verdict-title">${esc(o.title.trim())}</${tag}>${o.body?.trim() ? `<p class="toon-verdict-body">${esc(o.body.trim())}</p>` : ''}</div>`;
};

export interface ReadoutOptions {
  /** The small label above the text. Default "What was read". */
  label?: string;
  /** Set it inside a paper surface: the label and rule turn ink. The default is for the teal ground. */
  onPaper?: boolean;
  cls?: string;
}

/**
 * Says what a view read: counts, the age of the read and the source. It is the quiet last line of a section, and it stays
 * readable: full-strength text at 15 px under a mono label, never a dimmed or shrunken line.
 */
export const readout = (text: string, o: ReadoutOptions = {}): string => {
  if (!text?.trim()) throw new Error('readout: text is required');
  return `<p class="toon-readout${o.onPaper ? ' toon-readout-paper' : ''}${o.cls ? ' ' + esc(o.cls) : ''}"><span class="toon-readout-label">${esc(o.label?.trim() || 'What was read')}</span> <span class="toon-readout-text">${esc(text.trim())}</span></p>`;
};

export interface BuildBadgeOptions {
  /** The build environment, such as `staging`. Empty, missing, `production` or `prod` draws nothing, so a production build carries no badge. */
  env?: string;
  /** The commit hash. Hex, 7 to 40 characters. The helper shows the first 7. A malformed hash throws, so a build never ships a badge with a wrong name. */
  sha?: string;
}

/**
 * A quiet line that names the build: the environment and the short commit hash. It draws only when `env` names a
 * non-production environment, so a page passes `process.env.BUILD_ENV` and `process.env.BUILD_SHA` at build time and
 * production ships nothing. Put it last in the body. It is in the flow, so it never covers a control.
 */
export const buildBadge = (o: BuildBadgeOptions = {}): string => {
  const env = o.env?.trim().toLowerCase() ?? '';
  if (!env || env === 'production' || env === 'prod') return '';
  if (!/^[a-z][a-z0-9_-]{0,31}$/.test(env)) throw new Error(`buildBadge: env "${o.env}" must be a short word of letters, digits, - or _`);
  const sha = o.sha?.trim() ?? '';
  if (sha && !/^[0-9a-f]{7,40}$/i.test(sha)) throw new Error('buildBadge: sha must be 7 to 40 hex characters');
  const text = sha ? `${esc(env)} build <code>${esc(sha.slice(0, 7).toLowerCase())}</code>` : `${esc(env)} build, commit not named`;
  return `<aside class="toon-build" aria-label="Build" data-toon-build="${esc(env)}">${text}</aside>`;
};

/** The key for `bars()`: one entry per tone, in words. A `hatch` entry draws the same hatch as its segment. */
export const barsKey = (items: { label: string; tone: Tone | 'hatch' }[], o: { label?: string } = {}): string => {
  if (!items.length) throw new Error('barsKey: at least one entry is required');
  const li = items.map((s) => {
    if (!s.label?.trim()) throw new Error('barsKey: every entry needs a label');
    if (s.tone !== 'hatch') toneOf(s.tone);
    return `<li><i${s.tone === 'hatch' ? ' class="toon-bars-key-hatch"' : ` style="--toon-dot:var(--color-toon-${s.tone})"`} aria-hidden="true"></i>${esc(s.label.trim())}</li>`;
  }).join('');
  return `<ul class="toon-bars-key" role="list" aria-label="${esc(o.label?.trim() || 'Chart key')}">${li}</ul>`;
};

export interface ChartTableOptions {
  /** Names the table. It is the caption, and the toggle reads "Show <caption> as a table". Required. */
  caption: string;
  /** The column headings. The first one heads the row labels. */
  head: string[];
  /** One array per row. The first cell is the row's heading. */
  rows: string[][];
  /** The toggle's text, in place of "Show <caption> as a table". */
  summary?: string;
}

/**
 * The numbers behind a chart, in a `<details>` the reader opens: the text equivalent `bars()` needs. The table sits in a
 * `toon-table-wrap` a keyboard can scroll, and the toggle is 44 px tall.
 */
export const chartTable = (o: ChartTableOptions): string => {
  if (!o.caption?.trim()) throw new Error('chartTable: caption is required');
  if (!o.head.length) throw new Error('chartTable: head is required');
  for (const r of o.rows) if (r.length !== o.head.length) throw new Error(`chartTable: a row has ${r.length} cells and the head has ${o.head.length}`);
  const head = `<tr>${o.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr>`;
  const rows = o.rows.map((r) => `<tr><th scope="row">${esc(r[0]!)}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  const cap = o.caption.trim();
  return `<details class="toon-chart-table"><summary>${esc(o.summary?.trim() || `Show ${cap} as a table`)}</summary><div class="toon-table-wrap" tabindex="0" role="region" aria-label="${esc(cap)}"><table class="toon-table"><caption class="toon-chart-cap">${esc(cap)}</caption><thead>${head}</thead><tbody>${rows}</tbody></table></div></details>`;
};

export interface MastheadOptions {
  /** The page title. It is the `h1`: the lettering is decoration and an `sr-only` span carries the text. Required. */
  title: string;
  accent?: Accent;
  /** A caption box above the title, such as the owner's name. */
  eyebrow?: string;
  /** One line under the title that says what the page is for. */
  lede?: string;
  cls?: string;
}

/** The header of an app page: a caption box, the title in comic lettering and one line that says what the page is for. */
export const masthead = (o: MastheadOptions): string => {
  if (!o.title?.trim()) throw new Error('masthead: title is required');
  const title = o.title.trim();
  return `<header class="toon-masthead${o.cls ? ' ' + esc(o.cls) : ''}">${o.eyebrow?.trim() ? `<p class="toon-masthead-eyebrow"><span class="toon-caption">${esc(o.eyebrow.trim())}</span></p>` : ''}` +
    `<h1 class="toon-masthead-title"><span class="toon-masthead-sr">${esc(title)}</span><span aria-hidden="true">${letters(title, o.accent ?? 'yellow', { live: true })}</span></h1>` +
    `${o.lede?.trim() ? `<p class="toon-masthead-lede">${esc(o.lede.trim())}</p>` : ''}</header>`;
};

export interface SwitchCardOptions {
  /** The service name. Required. */
  name: string;
  /** Which side serves traffic now. */
  active: Place;
  labState: UptimeState;
  cloudState: UptimeState;
  /** Whether a switch to the other side is allowed now. When it is not, `reason` is required. */
  canSwitch: boolean;
  /** One short sentence: why a switch is refused, or what it waits for. The idle side's button points to it. */
  reason?: string;
  /** A chip beside the name, such as "replicated". */
  dataClass?: string;
  /** Adds a "Pinned" badge. */
  pinned?: boolean;
  /** The words for each side. Default "Lab" and "Cloud". */
  labels?: { lab?: string; cloud?: string };
  /** The id prefix. Default is generated. */
  id?: string;
}

/**
 * A service that runs on one of two sides, as two buttons. The side that serves is pressed and filled: green when it is up,
 * red when it is down. The other side is a raised button that asks for the switch, or a dashed flat one with a reason when
 * a switch is refused. Each button says its side and its state with a glyph and a word. The kit attaches no handler: listen
 * for a click on `[data-toon-switch-to]`, and ignore the pressed one.
 */
export const switchCard = (o: SwitchCardOptions): string => {
  if (!o.name?.trim()) throw new Error('switchCard: name is required');
  if (o.active !== 'lab' && o.active !== 'cloud') throw new Error(`switchCard: unknown active "${String(o.active)}": use lab or cloud`);
  stateOf('switchCard: labState', o.labState);
  stateOf('switchCard: cloudState', o.cloudState);
  if (!o.canSwitch && !o.reason?.trim()) throw new Error('switchCard: reason is required when canSwitch is false');
  if (o.id !== undefined && !ID_RE.test(o.id)) throw new Error(`switchCard: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-switch-card-${++uid}`;
  const word: Record<Place, string> = { lab: o.labels?.lab?.trim() || 'Lab', cloud: o.labels?.cloud?.trim() || 'Cloud' };
  const why = o.reason?.trim() ? ` aria-describedby="${id}-reason"` : '';
  const side = (pl: Place, state: UptimeState) => {
    const on = o.active === pl;
    return `<button type="button" class="toon-switch-card-side toon-switch-card-${state}" id="${id}-${pl}" aria-pressed="${on ? 'true' : 'false'}" data-toon-switch="${esc(o.name)}"${on ? '' : ` data-toon-switch-to="${pl}"`}${on ? '' : `${o.canSwitch ? '' : ' aria-disabled="true"'}${why}`}>` +
      `<span class="toon-switch-card-where">${esc(word[pl])}</span><span class="toon-switch-card-state"><span aria-hidden="true">${STATE_GLYPH[state]}</span> ${state === 'ok' ? 'Up' : state === 'down' ? 'Down' : 'Unknown'}</span>` +
      `${on ? '<span class="toon-switch-card-serving">Serving</span>' : ''}</button>`;
  };
  const tags = `${o.dataClass?.trim() ? chip(o.dataClass.trim()) : ''}${o.pinned ? ' <span class="toon-badge toon-badge-violet">Pinned</span>' : ''}`;
  return `<div class="toon-switch-card" role="group" aria-labelledby="${id}-name"><div class="toon-switch-card-head"><b class="toon-switch-card-name" id="${id}-name">${esc(o.name)}</b>${tags ? `<span class="toon-switch-card-tags">${tags}</span>` : ''}</div>` +
    `<div class="toon-switch-card-sides">${side('lab', o.labState)}${side('cloud', o.cloudState)}</div>${o.reason?.trim() ? `<p class="toon-switch-card-reason" id="${id}-reason">${esc(o.reason.trim())}</p>` : ''}</div>`;
};

// ---- Settings: two meshing gears and the menu they open. ---------------------------------------------------------------

const gearPath = (cx: number, cy: number, rOut: number, rIn: number, teeth: number, hole: number): string => {
  const step = (Math.PI * 2) / teeth;
  const pt = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i === 0 ? 'M' : 'L'}${pt(a - step * 0.28, rIn)}L${pt(a - step * 0.16, rOut)}L${pt(a + step * 0.16, rOut)}L${pt(a + step * 0.28, rIn)}`;
  }
  return `${d}ZM${(cx + hole).toFixed(2)} ${cy}a${hole} ${hole} 0 1 0 ${-hole * 2} 0a${hole} ${hole} 0 1 0 ${hole * 2} 0Z`;
};

export interface GearsOptions {
  /** `active` (the default) turns the gears while an ancestor `.toon-settings` is hovered, focused or open. `always` turns them all the time. */
  spin?: 'active' | 'always';
  cls?: string;
}

/**
 * A double-layered settings icon: a large gear and a small one that meshes with it, drawn in ink with a hard shadow. The
 * gears turn in opposite directions. It is `aria-hidden`, so name the control that holds it. The system's reduced-motion
 * preference stops the turning, as it stops every kit animation.
 */
export const gears = (o: GearsOptions = {}): string => {
  if (o.spin !== undefined && o.spin !== 'active' && o.spin !== 'always') throw new Error(`gears: unknown spin "${String(o.spin)}": use active or always`);
  const cls = `toon-gears${o.spin === 'always' ? ' toon-gears-always' : ''}${o.cls ? ` ${esc(o.cls)}` : ''}`;
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">` +
    `<path class="toon-gear toon-gear-big" fill-rule="evenodd" d="${gearPath(15, 25, 13, 10, 8, 4)}"/>` +
    `<path class="toon-gear toon-gear-small" fill-rule="evenodd" d="${gearPath(30, 11, 9, 6.8, 6, 2.8)}"/></svg>`;
};

export interface SettingsItem {
  label: string;
  /** A link target. Use a `#hash` to stay on the page. */
  href: string;
  /** Marks the item for the current page. */
  current?: boolean;
}

export interface SettingsMenuOptions {
  /** The control's accessible name. Default "Settings". */
  label?: string;
  /** One link per setting area. At least one. */
  items: SettingsItem[];
  id: string;
  /** Passed to `gears()`. */
  spin?: 'active' | 'always';
  cls?: string;
}

/**
 * The settings control: a button of two gears that opens a short list of links. It is a `<details>`, so it opens and closes
 * without script. The script adds closing on `Escape`, on a tap outside and on choosing an item. Put it in a header.
 */
export const settingsMenu = (o: SettingsMenuOptions): string => {
  if (!ID_RE.test(o.id)) throw new Error(`settingsMenu: id "${o.id}" is not a valid id`);
  if (!Array.isArray(o.items) || o.items.length === 0) throw new Error('settingsMenu: pass at least one item');
  const label = esc((o.label ?? 'Settings').trim() || 'Settings');
  const items = o.items.map((it) => {
    if (!it.label?.trim() || !it.href?.trim()) throw new Error('settingsMenu: each item needs a label and an href');
    // Browsers drop tabs, newlines and leading control characters from a URL, so test the href the way they read it.
    // Only a page-relative link, a hash, a query, or an http(s), mailto or tel link passes.
    if (!/^(#|\/|\?|\.\.?\/|https?:|mailto:|tel:)/i.test(it.href.replace(/[\u0000-\u0020]/g, ''))) throw new Error('settingsMenu: an href must be a hash, a path, a query, or an http(s), mailto or tel link');
    return `<li><a class="toon-settings-item" href="${esc(it.href.trim())}"${it.current ? ' aria-current="page"' : ''}>${esc(it.label.trim())}</a></li>`;
  }).join('');
  return `<details class="toon-settings${o.cls ? ` ${esc(o.cls)}` : ''}" id="${o.id}"><summary class="toon-settings-btn" aria-label="${label}">${gears({ spin: o.spin })}</summary>` +
    `<nav class="toon-settings-panel" aria-label="${label}"><ul>${items}</ul></nav></details>`;
};

/** The four strip palettes. Each reads the `--toon-palette-<name>-*` tokens. */
export type Palette = 'ink' | 'paper' | 'violet' | 'blue';
const PALETTES: readonly Palette[] = ['ink', 'paper', 'violet', 'blue'];

export interface AppbarOptions {
  /** The page title. It is the page's `h1`. Required. */
  title: string;
  /** One mono line under the title, such as "Read 60 s ago". */
  sub?: string;
  /** One to three letters on the logo tile. Default "PD". It is decoration. */
  mark?: string;
  /** A pill at the end of the bar that says the state in words, such as "4 need you". */
  state?: { text: string; tone: TileState };
  /** The level of the title. Default 1, because the bar leads the page. Pass 2 when the page already has an `h1`. */
  heading?: 1 | 2 | 3;
  cls?: string;
}

/**
 * The top bar of an app view: a logo tile, the title, one quiet line and a state pill. It is a `<header>`, and the title is the
 * page's `h1`. The pill's glyph is decoration and its words say the state.
 */
export const appbar = (o: AppbarOptions): string => {
  if (!o.title?.trim()) throw new Error('appbar: title is required');
  const mark = (o.mark ?? 'PD').trim();
  if (!/^[A-Za-z0-9]{1,3}$/.test(mark)) throw new Error('appbar: mark is one to three letters or digits');
  const level = o.heading ?? 1;
  if (![1, 2, 3].includes(level)) throw new Error('appbar: heading is a level from 1 to 3');
  if (o.state !== undefined) {
    if (!Object.hasOwn(TILE_WORD, o.state.tone)) throw new Error(`appbar: unknown state tone "${String(o.state.tone)}": use ok, warn, down or unknown`);
    if (!o.state.text?.trim()) throw new Error('appbar: state text is required');
  }
  const state = o.state ? `<p class="toon-appbar-state toon-appbar-state-${o.state.tone}"><span aria-hidden="true">${TILE_GLYPH[o.state.tone]}</span> ${esc(o.state.text.trim())}</p>` : '';
  return `<header class="toon-appbar${o.cls ? ' ' + esc(o.cls) : ''}"><span class="toon-appbar-mark" aria-hidden="true">${esc(mark)}</span>` +
    `<div class="toon-appbar-text"><h${level} class="toon-appbar-title">${esc(o.title.trim())}</h${level}>${o.sub?.trim() ? `<p class="toon-appbar-sub">${esc(o.sub.trim())}</p>` : ''}</div>${state}</header>`;
};

export interface BriefOptions {
  state: TileState;
  /** The answer, in one short sentence. Required. */
  title: string;
  /** One line under the answer. */
  body?: string;
  /** Words for the state line in place of "Ok", "Warning", "Down" or "Unknown", such as "Needs you". */
  stateText?: string;
  /** A short figure in comic lettering at the end of the strip, such as "4!". It is decoration: the title says the number. */
  count?: string;
  /** Default `ink`. */
  palette?: Palette;
  id?: string;
  cls?: string;
}

/**
 * A slim verdict: a state line, the answer in one sentence, a line under it, and an optional comic count. It answers the same
 * question as `verdict()` in less height, and takes a palette. `unknown` is dashed and never reads as ok.
 */
export const brief = (o: BriefOptions): string => {
  if (!Object.hasOwn(TILE_WORD, o.state)) throw new Error(`brief: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.title?.trim()) throw new Error('brief: title is required');
  const palette = o.palette ?? 'ink';
  if (!PALETTES.includes(palette)) throw new Error(`brief: unknown palette "${String(palette)}": use ${PALETTES.join(', ')}`);
  if (o.id !== undefined && !ID_RE.test(o.id)) throw new Error(`brief: id "${o.id}" is not a valid id`);
  if (o.count !== undefined && !/^.{1,4}$/u.test(o.count.trim())) throw new Error('brief: count is one to four characters');
  const count = o.count?.trim() ? `<span class="toon-brief-count" aria-hidden="true">${esc(o.count.trim())}</span>` : '';
  return `<div class="toon-brief toon-brief-${palette} toon-brief-${o.state}${o.cls ? ' ' + esc(o.cls) : ''}"${o.id ? ` id="${o.id}"` : ''}>` +
    `<p class="toon-brief-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</p>` +
    `<p class="toon-brief-title">${esc(o.title.trim())}</p>${o.body?.trim() ? `<p class="toon-brief-body">${esc(o.body.trim())}</p>` : ''}${count}</div>`;
};

export interface StatusRowOptions {
  state: TileState;
  /** The system, such as "Backups". Required. */
  lead: string;
  /** Words for the state in place of "Ok", "Warning", "Down" or "Unknown", such as "1 failed". */
  stateText?: string;
  /** The finding in one line. Required. */
  title: string;
  /** Why, or what to do. */
  sub?: string;
  /** An inline `<svg>` for the icon tile, about 28 px. Decoration. */
  icon?: string;
  /** The tile colour behind the icon. Default `blue`. */
  iconTone?: Tone;
  /** A button from `button()`. The row then is not a link. */
  action?: string;
  /** Markup you trust for a small picture at the end of the row, such as `cells()` or `cycle()`. */
  visual?: string;
  /** One fact at the end of the row, such as "4 of 5 good". */
  fact?: string;
  /** Makes the whole row one link. Not with `action`. */
  href?: string;
}

/**
 * A row for `list()` that reports one system: a state rail on the left edge, an icon tile, a lead and state word, the finding,
 * an optional button, a small picture and one fact. The rail repeats the state the word already says, so colour is never the only cue.
 */
export const statusRow = (o: StatusRowOptions): string => {
  if (!Object.hasOwn(TILE_WORD, o.state)) throw new Error(`statusRow: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.lead?.trim()) throw new Error('statusRow: lead is required');
  if (!o.title?.trim()) throw new Error('statusRow: title is required');
  if (o.href && o.action) throw new Error('statusRow: a row with an action is not a link: pass href or action, not both');
  // Browsers drop tabs, newlines and leading control characters inside a URL, so judge the href with them removed. Allow a fragment, a query,
  // one slash, an http(s) link, or a relative path with no scheme. Everything else (javascript:, data:, vbscript:, //host) is refused.
  if (o.href !== undefined && !/^(?:#|\?|\/(?!\/)|https?:\/\/|[^:/?#]+(?:[/?#]|$))/i.test(o.href.replace(/[\u0000-\u0020]/g, ''))) throw new Error('statusRow: href must be a fragment, a path, a relative link or an http(s) link');
  const tone = o.iconTone ?? 'blue';
  const icon = o.icon ? `<span class="toon-srow-icon toon-srow-icon-${toneOf(tone)}" aria-hidden="true">${iconMarkup(o.icon)}</span>` : '';
  const state = `<span class="toon-srow-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</span>`;
  const body = `<span class="toon-srow-lead">${esc(o.lead.trim())} ${state}</span><b class="toon-srow-title">${esc(o.title.trim())}</b>` +
    `${o.sub?.trim() ? `<small class="toon-srow-sub">${esc(o.sub.trim())}</small>` : ''}${o.action ? `<span class="toon-srow-go">${o.action}</span>` : ''}` +
    `${o.visual ? `<span class="toon-srow-visual">${o.visual}</span>` : ''}${o.fact?.trim() ? `<span class="toon-srow-fact">${esc(o.fact.trim())}</span>` : ''}`;
  const inner = `${icon}${body}`;
  const cls = `toon-srow toon-srow-${o.state}${o.icon ? '' : ' toon-srow-plain'}`;
  return o.href ? `<div class="${cls}" role="listitem"><a class="toon-srow-link" href="${esc(o.href.trim())}">${inner}</a></div>` : `<div class="${cls}" role="listitem"><div class="toon-srow-inner">${inner}</div></div>`;
};

export interface CellsOptions {
  /** Names the picture for a screen reader, such as "Backups". Required. */
  label: string;
  /** One cell each, oldest first. */
  cells: UptimeState[];
}

/**
 * A small run of cells, one per reading, for the end of a `statusRow()`. It is `role="img"` and says the counts. A down cell is hatched and an unknown
 * cell is short and dashed, so no state rests on colour alone. For a full strip with times, use `uptime()`.
 */
export const cells = (o: CellsOptions): string => {
  if (!o.label?.trim()) throw new Error('cells: label is required');
  if (!o.cells.length) throw new Error('cells: at least one cell is required');
  if (o.cells.length > 60) throw new Error('cells: at most 60 cells: group the readings into longer intervals');
  const n: Record<UptimeState, number> = { ok: 0, down: 0, unknown: 0 };
  for (const c of o.cells) {
    if (!Object.hasOwn(n, c)) throw new Error(`cells: unknown state "${String(c)}": use ok, down or unknown`);
    n[c]++;
  }
  const said = [`${n.ok} of ${o.cells.length} ok`, n.down ? `${n.down} down` : '', n.unknown ? `${n.unknown} unknown` : ''].filter(Boolean).join(', ');
  return `<span class="toon-cells" role="img" aria-label="${esc(`${o.label.trim()}: ${said}`)}">${o.cells.map((c) => `<i class="toon-cells-${c}"></i>`).join('')}</span>`;
};

export interface CycleOptions {
  /** Names the bar, such as "Cycle 12". Required. */
  label: string;
  /** Work items done. */
  done: number;
  /** Work items in the cycle. */
  total: number;
  /** The day of the cycle, counted from 1. */
  day: number;
  /** The length of the cycle in days. */
  days: number;
  /** The start and end dates as printed, such as "Nov 16" and "Nov 22". */
  from: string;
  to: string;
}

/**
 * A cycle's progress: a bar of done over total, a dashed marker for today, and the dates at each end. It says "on pace" when done is at or above
 * the share of the cycle already gone, and "behind" when it is not. The words are in the meter's spoken value, so the marker is not the only cue.
 */
export const cycle = (o: CycleOptions): string => {
  if (!o.label?.trim()) throw new Error('cycle: label is required');
  for (const [k, v] of [['done', o.done], ['total', o.total], ['day', o.day], ['days', o.days]] as const) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`cycle: ${k} must be a number of 0 or more, got ${String(v)}`);
  }
  if (o.total <= 0 || o.days <= 0) throw new Error('cycle: total and days must be above 0');
  if (o.done > o.total) throw new Error(`cycle: done (${o.done}) is above total (${o.total})`);
  if (o.day < 1 || o.day > o.days) throw new Error(`cycle: day must be from 1 to ${o.days}, got ${o.day}`);
  if (!o.from?.trim() || !o.to?.trim()) throw new Error('cycle: from and to dates are required');
  const pace = o.done / o.total >= o.day / o.days ? 'on pace' : 'behind';
  const text = `${o.done} of ${o.total} done, day ${o.day} of ${o.days}, ${pace}`;
  return `<span class="toon-cycle"><span class="toon-cycle-bar" role="meter" aria-label="${esc(o.label.trim())}" aria-valuemin="0" aria-valuenow="${o.done}" aria-valuemax="${o.total}" aria-valuetext="${esc(text)}">` +
    `${o.done > 0 ? `<span class="toon-cycle-fill" style="--w:${num((o.done / o.total) * 100)}"></span>` : ''}<span class="toon-cycle-today" style="--at:${num((o.day / o.days) * 100)}"></span></span>` +
    `<span class="toon-cycle-ends" aria-hidden="true"><span>${esc(o.from.trim())}</span><span>${esc(o.to.trim())}</span></span></span>`;
};

/** How a connector is drawn and spoken: a solid line, a dashed line or a dotted line. The kind is also text, so a line style is never the only cue. */
export type DiagramKind = 'request' | 'redirect' | 'secret';
const DIAGRAM_KIND: Record<DiagramKind, { word: string }> = {
  request: { word: 'request' },
  redirect: { word: 'redirect' },
  secret: { word: 'secret read' },
};
export interface DiagramNode {
  /** The name written in the box. */
  title: string;
  /** A second line in muted mono. */
  sub?: string;
  /** Left, top, width and height in the diagram's own units. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** `box` is a rounded rectangle, `actor` is a pill for a person or agent, `store` has a heavier base for data. */
  shape?: 'box' | 'actor' | 'store';
  /** An icon name, drawn at the left of the box. */
  icon?: IconName;
}
export interface DiagramZone {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** A solid edge says you trust what is inside. A dashed edge, the default, says you do not. */
  trusted?: boolean;
}
export interface DiagramEdge {
  /** Two or more `[x, y]` points. The arrowhead is at the last one. */
  points: [number, number][];
  kind?: DiagramKind;
  /** The step number in the badge. It matches the order of `steps`. */
  n: number;
  /** A short word drawn beside the badge. */
  label?: string;
  /** Where the badge sits. It defaults to the middle of the first segment. */
  at?: [number, number];
}
export interface DiagramOptions {
  /** What the diagram shows. Required, because it is the picture's accessible name. */
  label: string;
  /** The drawing's own units. Keep the width at 300 or less: a 390 px phone leaves about 300 px for a diagram in a panel, and text is drawn in these units, so a wider drawing shrinks below 12 px. */
  width: number;
  height: number;
  zones?: DiagramZone[];
  nodes: DiagramNode[];
  edges?: DiagramEdge[];
  /** The same flow in words, in order. Required: the picture is not the only carrier of the meaning. */
  steps: string[];
  /** Draw a legend of the line kinds the edges use. Defaults to true. */
  legend?: boolean;
  cls?: string;
}
const dnum = (v: unknown, what: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`diagram: ${what} must be a finite number`);
  return Math.round(v * 100) / 100;
};
/**
 * A diagram of nodes, zones and numbered connectors, as one inline `<svg>` plus an ordered list that says the same thing in words.
 * You place each shape: the helper draws, escapes and labels, and does not lay out. Colour is not the only cue: the line style,
 * the number and the words carry the meaning.
 */
export const diagram = (o: DiagramOptions): string => {
  if (!o.label?.trim()) throw new Error('diagram: label is required');
  if (!Array.isArray(o.steps) || o.steps.length === 0 || o.steps.some((s) => !s?.trim())) throw new Error('diagram: steps are required, one non-blank sentence each');
  if (!Array.isArray(o.nodes) || o.nodes.length === 0) throw new Error('diagram: pass at least one node');
  const W = dnum(o.width, 'width'), H = dnum(o.height, 'height');
  const zones = (o.zones ?? []).map((z) => {
    if (!z.label?.trim()) throw new Error('diagram: each zone needs a label');
    const x = dnum(z.x, 'zone x'), y = dnum(z.y, 'zone y'), w = dnum(z.w, 'zone w'), h = dnum(z.h, 'zone h');
    const tw = Math.round(z.label.length * 7.4 + 20);
    return `<g class="toon-diagram-zone${z.trusted ? ' toon-diagram-zone-trusted' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><rect class="toon-diagram-zone-tag" x="${x + 12}" y="${y - 10}" width="${tw}" height="20" rx="4"/><text class="toon-diagram-zone-label" x="${x + 12 + tw / 2}" y="${y + 4}" text-anchor="middle">${esc(z.label.toUpperCase())}</text></g>`;
  }).join('');
  const nodes = o.nodes.map((n) => {
    if (!n.title?.trim()) throw new Error('diagram: each node needs a title');
    const x = dnum(n.x, 'node x'), y = dnum(n.y, 'node y'), w = dnum(n.w, 'node w'), h = dnum(n.h, 'node h');
    const shape = n.shape ?? 'box';
    if (!['box', 'actor', 'store'].includes(shape)) throw new Error(`diagram: unknown node shape ${JSON.stringify(String(shape))}`);
    const rx = shape === 'actor' ? h / 2 : 8;
    const ic = n.icon ? drawIcon(n.icon, {}).replace('<svg class="toon-icon"', `<svg class="toon-icon" x="${x + 12}" y="${y + h / 2 - 12}" width="24" height="24"`) : '';
    const tx = n.icon ? x + 46 : x + w / 2;
    const anchor = n.icon ? 'start' : 'middle';
    const mid = n.sub ? y + h / 2 - 3 : y + h / 2 + 5;
    return `<g class="toon-diagram-node toon-diagram-node-${shape}"><rect class="toon-diagram-node-shadow" x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${rx}"/><rect class="toon-diagram-node-face" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>${ic}<text class="toon-diagram-node-title" x="${tx}" y="${mid}" text-anchor="${anchor}">${esc(n.title)}</text>${n.sub ? `<text class="toon-diagram-node-sub" x="${tx}" y="${mid + 16}" text-anchor="${anchor}">${esc(n.sub)}</text>` : ''}</g>`;
  }).join('');
  const kinds = new Set<DiagramKind>();
  const edges = (o.edges ?? []).map((e) => {
    if (!Array.isArray(e.points) || e.points.length < 2) throw new Error('diagram: an edge needs two or more points');
    const kind = e.kind ?? 'request';
    if (!Object.hasOwn(DIAGRAM_KIND, kind)) throw new Error(`diagram: unknown edge kind ${JSON.stringify(String(kind))}`);
    kinds.add(kind);
    if (!Number.isInteger(e.n) || e.n < 1 || e.n > o.steps.length) throw new Error(`diagram: edge n must be a whole number from 1 to ${o.steps.length}, the number of steps`);
    const pts = e.points.map(([px, py]) => [dnum(px, 'point x'), dnum(py, 'point y')] as const);
    const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join('');
    // The arrowhead is a polygon on the last segment, not an SVG marker: a marker inside a hidden diagram does not draw in some browsers.
    const [bx, by] = pts[pts.length - 2]!, [tx, ty] = pts[pts.length - 1]!;
    const len = Math.hypot(tx - bx, ty - by) || 1;
    const ux = (tx - bx) / len, uy = (ty - by) / len;
    const head = `${tx},${ty} ${Math.round((tx - ux * 10 - uy * 6) * 100) / 100},${Math.round((ty - uy * 10 + ux * 6) * 100) / 100} ${Math.round((tx - ux * 10 + uy * 6) * 100) / 100},${Math.round((ty - uy * 10 - ux * 6) * 100) / 100}`;
    const [px0, py0] = pts[0]!, [px1, py1] = pts[1]!;
    const [ax, ay] = e.at ? [dnum(e.at[0], 'at x'), dnum(e.at[1], 'at y')] : [(px0 + px1) / 2, (py0 + py1) / 2];
    return `<g class="toon-diagram-edge toon-diagram-edge-${kind}"><path d="${d}"/><polygon points="${head}"/></g><g class="toon-diagram-badge"><circle cx="${ax}" cy="${ay}" r="14"/><text x="${ax}" y="${ay + 5}" text-anchor="middle">${e.n}</text></g>${e.label ? `<text class="toon-diagram-edge-label" x="${ax + 20}" y="${ay + 5}">${esc(e.label)}</text>` : ''}`;
  }).join('');
  const legend = o.legend === false || kinds.size === 0 ? '' : `<ul class="toon-diagram-legend" aria-label="Line kinds">${[...kinds].map((k) => `<li><svg viewBox="0 0 56 6" width="56" height="6" aria-hidden="true" focusable="false"><path class="toon-diagram-edge-${k}" d="M2 3H54"/></svg>${esc(DIAGRAM_KIND[k].word)}</li>`).join('')}</ul>`;
  const list = `<ol class="toon-diagram-steps" aria-label="${esc(o.label.trim())}, in words">${o.steps.map((s) => `<li>${esc(s.trim())}</li>`).join('')}</ol>`;
  return `<figure class="toon-diagram${o.cls ? ' ' + esc(o.cls) : ''}"><svg class="toon-diagram-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label.trim())}. The steps are listed below the picture." focusable="false">${zones}${edges}${nodes}</svg>${legend}${list}</figure>`;
};

export interface FlowStep {
  /** Who starts the step. */
  from: string;
  /** Who receives it. Pass more than one to show a chain. */
  to: string | string[];
  /** What happens, in a sentence. */
  text: string;
  /** The line kind. It sets the arrow glyph and is written as a word. */
  kind?: DiagramKind | 'login';
}
export interface FlowStepsOptions {
  /** What the flow is. Required: it names the list. */
  label: string;
  cls?: string;
}
const FLOW_ARROW: Record<string, string> = { request: '→', login: '→', redirect: '⇢', secret: '⋯→' };
/**
 * A flow as numbered step cards: who talks to whom, then what is said. It is plain HTML, so it works in any browser and reads aloud
 * in order. The number is decoration because the list gives the order, and the kind is a word.
 */
export const flowSteps = (steps: FlowStep[], o: FlowStepsOptions): string => {
  if (!o.label?.trim()) throw new Error('flowSteps: label is required');
  if (!Array.isArray(steps) || steps.length === 0) throw new Error('flowSteps: pass at least one step');
  const items = steps.map((s, i) => {
    const to = Array.isArray(s.to) ? s.to : [s.to];
    if (!s.from?.trim() || to.length === 0 || to.some((t) => !t?.trim()) || !s.text?.trim()) throw new Error('flowSteps: each step needs from, to and text');
    const kind = s.kind ?? 'request';
    if (!Object.hasOwn(FLOW_ARROW, kind)) throw new Error(`flowSteps: unknown kind ${JSON.stringify(String(kind))}`);
    const route = [s.from, ...to].map((n) => `<b>${esc(n)}</b>`).join(`<span class="toon-flow-arrow"><span aria-hidden="true">${FLOW_ARROW[kind]}</span><span class="toon-flow-to"> to </span></span>`);
    return `<li class="toon-flow-step"><span class="toon-flow-n" aria-hidden="true">${i + 1}</span><div><div class="toon-flow-route">${route}</div><p>${esc(s.text)} <span class="toon-flow-kind">${esc(kind === 'secret' ? 'secret read' : kind)}</span></p></div></li>`;
  }).join('');
  return `<ol class="toon-flow${o.cls ? ' ' + esc(o.cls) : ''}" role="list" aria-label="${esc(o.label.trim())}">${items}</ol>`;
};

/** The colour of a ring, a glance figure or a timeline mark: `ok` is green, and green only ever says healthy. */
export type GlanceTone = 'red' | 'blue' | 'violet' | 'ok';
const GLANCE_TONES: GlanceTone[] = ['red', 'blue', 'violet', 'ok'];
const glanceTone = (who: string, t: string): GlanceTone => {
  if (!GLANCE_TONES.includes(t as GlanceTone)) throw new Error(`${who}: unknown tone "${t}": use ${GLANCE_TONES.join(', ')}`);
  return t as GlanceTone;
};

export interface RingOptions {
  /** Names the ring for a screen reader, such as "Applications today". Required. */
  label: string;
  /** The part done. */
  value: number;
  /** The whole. The ring is full when `value` equals it. */
  total: number;
  /** One to four characters for the middle of the ring. The default is `value`. */
  text?: string;
  /** `sm` is 40 px, `md` is 64 px and `lg` is 96 px. The default is `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** The colour of the arc. The default is `blue`. */
  tone?: GlanceTone;
}

/**
 * A progress ring: an arc of `value` over `total` with a short figure in the middle. It is `role="meter"` and says "2 of 5", so the arc is not
 * the only carrier of the number. Put the words for the figure beside it as text.
 */
export const ring = (o: RingOptions): string => {
  if (!o.label?.trim()) throw new Error('ring: label is required');
  for (const [k, v] of [['value', o.value], ['total', o.total]] as const) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`ring: ${k} must be a number of 0 or more, got ${String(v)}`);
  }
  if (o.total <= 0) throw new Error('ring: total must be above 0');
  if (o.value > o.total) throw new Error(`ring: value (${o.value}) is above total (${o.total})`);
  const size = o.size ?? 'md';
  if (!['sm', 'md', 'lg'].includes(size)) throw new Error(`ring: unknown size "${String(size)}": use sm, md or lg`);
  const tone = glanceTone('ring', o.tone ?? 'blue');
  const text = (o.text ?? String(o.value)).trim();
  if (!text || text.length > 4) throw new Error('ring: text must be one to four characters');
  const arc = num((o.value / o.total) * 100);
  return `<span class="toon-ring toon-ring-${size} toon-ring-${tone}" role="meter" aria-label="${esc(o.label.trim())}" aria-valuemin="0" aria-valuenow="${o.value}" aria-valuemax="${o.total}" aria-valuetext="${esc(`${o.value} of ${o.total}`)}">` +
    `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="toon-ring-track" cx="20" cy="20" r="16"/>` +
    `${o.value > 0 ? `<circle class="toon-ring-arc" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${arc} 100" transform="rotate(-90 20 20)"/>` : ''}</svg>` +
    `<span class="toon-ring-text" aria-hidden="true">${esc(text)}</span></span>`;
};

/** What happened at one moment. `down` and `warn` need you, `ok` is good news and `info` is a plain note. */
export type TimelineState = 'down' | 'warn' | 'ok' | 'info';
const TIMELINE: Record<TimelineState, { glyph: string; word: string }> = {
  down: { glyph: '✕', word: 'Down' },
  warn: { glyph: '!', word: 'Needs you' },
  ok: { glyph: '✓', word: 'Ok' },
  info: { glyph: '•', word: 'Note' },
};
export interface TimelineEvent {
  /** The time as printed, such as "9:48 PM" or "in 28 min". Required. */
  at: string;
  /** What happened, in one line. Required. */
  text: string;
  /** The default is `info`. */
  state?: TimelineState;
  /** An ISO 8601 time for the `<time>` element's `datetime`. Leave it out for a relative time. */
  datetime?: string;
}
export interface TimelineOptions {
  /** Names the list, such as "Today". Required. */
  label: string;
  /** One to twelve events, in the order you want them read. */
  events: TimelineEvent[];
}

/**
 * A short list of timed events from more than one source, such as today's alerts, approvals and backups. It is an `<ol>`, each event has a
 * `<time>`, and each mark is a glyph with a spoken word, so a state never rests on colour.
 */
export const timeline = (o: TimelineOptions): string => {
  if (!o.label?.trim()) throw new Error('timeline: label is required');
  if (!o.events.length) throw new Error('timeline: at least one event is required');
  if (o.events.length > 12) throw new Error('timeline: at most 12 events: show the newest and link to the rest');
  const items = o.events.map((e) => {
    if (!e.at?.trim()) throw new Error('timeline: at is required');
    if (!e.text?.trim()) throw new Error('timeline: text is required');
    const state = e.state ?? 'info';
    if (!Object.hasOwn(TIMELINE, state)) throw new Error(`timeline: unknown state "${String(state)}": use down, warn, ok or info`);
    const t = TIMELINE[state];
    const dt = e.datetime?.trim() ? ` datetime="${esc(e.datetime.trim())}"` : '';
    return `<li class="toon-timeline-item toon-timeline-${state}"><time class="toon-timeline-at"${dt}>${esc(e.at.trim())}</time>` +
      `<span class="toon-timeline-mark" aria-hidden="true">${t.glyph}</span><span class="toon-timeline-text"><span class="toon-timeline-word">${t.word}: </span>${esc(e.text.trim())}</span></li>`;
  });
  return `<ol class="toon-timeline" role="list" aria-label="${esc(o.label.trim())}">${items.join('')}</ol>`;
};

export interface GlanceOptions {
  /** The small heading of the tile, such as "Needs you". It also names the group. Required. */
  label: string;
  /** The big figure or word, such as "3" or "1 down". */
  value?: string;
  /** The colour of the figure. The default is the tile's text colour. */
  tone?: GlanceTone;
  /** One line under the figure. */
  detail?: string;
  /** Markup you trust, such as a `ring()`, a `cells()` or a `timeline()`. It is not escaped. */
  body?: string;
  /** `sm` is a square, `md` is a wide tile and `lg` is a tall one, in the proportions of a phone's home screen widgets. The default is `sm`. */
  size?: 'sm' | 'md' | 'lg';
  /** `paper` is the day tile and `ink` is the night tile. `auto` follows the device's light or dark setting. The default is `paper`. */
  palette?: 'paper' | 'ink' | 'auto';
  /** An extra class on the tile. */
  cls?: string;
}

/**
 * A glance tile: one answer in the shape of a phone widget, with a label, a big figure, one line and room for a small picture. The `ink` palette is
 * its night mode, and the parts inside it switch to colours that read on ink. Put tiles in `<div class="toon-glances">`.
 */
export const glance = (o: GlanceOptions): string => {
  if (!o.label?.trim()) throw new Error('glance: label is required');
  const size = o.size ?? 'sm';
  if (!['sm', 'md', 'lg'].includes(size)) throw new Error(`glance: unknown size "${String(size)}": use sm, md or lg`);
  const palette = o.palette ?? 'paper';
  if (!['paper', 'ink', 'auto'].includes(palette)) throw new Error(`glance: unknown palette "${String(palette)}": use paper, ink or auto`);
  if (!o.value?.trim() && !o.body?.trim()) throw new Error('glance: pass a value, a body or both');
  const tone = o.tone ? ` toon-glance-value-${glanceTone('glance', o.tone)}` : '';
  const value = o.value?.trim() ? `<p class="toon-glance-value${tone}">${esc(o.value.trim())}</p>` : '';
  const detail = o.detail?.trim() ? `<p class="toon-glance-detail">${esc(o.detail.trim())}</p>` : '';
  const body = o.body?.trim() ? `<div class="toon-glance-body">${o.body}</div>` : '';
  const cls = o.cls?.trim() ? ` ${esc(o.cls.trim())}` : '';
  return `<div class="toon-glance toon-glance-${size} toon-glance-${palette}${cls}" role="group" aria-label="${esc(o.label.trim())}">` +
    `<p class="toon-glance-label" aria-hidden="true">${esc(o.label.trim())}</p>${value}${detail}${body}</div>`;
};

export interface Viewer3dOptions {
  /** Names the viewer for a screen reader and shows as its caption, such as "The lab, from above". Required. */
  label: string;
  /** The URL of the model, a `.glb` or `.gltf` file. The script fetches it only after you start the view. Required. */
  model: string;
  /** The URL of a still render of the same model. It shows first and stays when 3D cannot run. Required. */
  still: string;
  /** What the still shows, as text. Required. */
  alt: string;
  /** A text version of the model: what it holds and how its parts relate. Always in the page, so 3D is never the only way to read it. Required. */
  summary: string;
  /** The still's width in pixels. With `height` it reserves the space, so the page does not shift. Required. */
  width: number;
  /** The still's height in pixels. Required. */
  height: number;
  /** `tap` waits for the reader to press the button. `visible` also starts when the viewer scrolls into view, unless the device asks to reduce motion or save data. The default is `tap`. */
  start?: 'tap' | 'visible';
  /** The most frames a second the scene draws. 15 to 60. The default is 30. */
  fps?: number;
  /** Extra classes for the figure. */
  cls?: string;
}

/**
 * A 3D model viewer, phone first. It is markup only: a still image, a text version and three buttons, with the buttons hidden until `initToonish`
 * finds a device that can run WebGL. The model and the three.js engine load only after the reader starts the view, so the page stays light and
 * the still is the fallback when WebGL, the network or the model fails. Register an engine with `registerViewer3d`; `toonish-ui/viewer3d-three`
 * is one that uses three.js. The scene pauses off screen, in a hidden tab and on the Pause button, and it never spins for a reader who asked for reduced motion.
 */
export const viewer3d = (o: Viewer3dOptions): string => {
  for (const k of ['label', 'model', 'still', 'alt', 'summary'] as const) if (!o[k]?.trim()) throw new Error(`viewer3d: ${k} is required`);
  for (const k of ['width', 'height'] as const) {
    if (!Number.isInteger(o[k]) || o[k] <= 0) throw new Error(`viewer3d: ${k} must be a whole number above 0, got ${String(o[k])}`);
  }
  const start = o.start ?? 'tap';
  if (start !== 'tap' && start !== 'visible') throw new Error(`viewer3d: unknown start "${String(start)}": use tap or visible`);
  const fps = o.fps ?? 30;
  if (!Number.isInteger(fps) || fps < 15 || fps > 60) throw new Error(`viewer3d: fps must be a whole number from 15 to 60, got ${String(fps)}`);
  const label = esc(o.label.trim());
  return `<figure class="toon-viewer3d${o.cls ? ' ' + esc(o.cls) : ''}" data-toon-viewer3d="${start}" data-model="${esc(o.model.trim())}" data-fps="${fps}">` +
    `<div class="toon-viewer3d-stage" style="aspect-ratio:${o.width} / ${o.height}">` +
    `<img class="toon-viewer3d-still" src="${esc(o.still.trim())}" alt="${esc(o.alt.trim())}" width="${o.width}" height="${o.height}" decoding="async">` +
    `<canvas class="toon-viewer3d-canvas" hidden></canvas></div>` +
    `<div class="toon-viewer3d-bar" role="group" aria-label="3D controls for ${label}">` +
    `<button type="button" class="toon-btn toon-viewer3d-go" data-toon-viewer3d-go hidden>Explore in 3D</button>` +
    `<button type="button" class="toon-btn toon-btn-paper toon-viewer3d-pause" data-toon-viewer3d-pause aria-pressed="false" hidden>Pause</button>` +
    `<button type="button" class="toon-btn toon-btn-paper toon-viewer3d-reset" data-toon-viewer3d-reset hidden>Reset view</button></div>` +
    `<p class="toon-viewer3d-status" role="status"></p>` +
    `<figcaption class="toon-viewer3d-caption">${label}</figcaption>` +
    `<details class="toon-viewer3d-text"><summary>Read it as text</summary><p>${esc(o.summary.trim())}</p></details></figure>`;
};
