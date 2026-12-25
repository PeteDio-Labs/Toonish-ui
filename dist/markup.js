// src/markup.ts
var ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var esc = (s) => s.replace(/[&<>"']/g, (c) => ENT[c]);
var HEX = { blue: "#6fa6dc", red: "#e0834a", yellow: "#dca994", violet: "#a99ad0" };
var HEX_TEXT = { blue: "#2b6eb0", red: "#aa521d", yellow: "#a45538", violet: "#755db4" };
var PAIR = { blue: "yellow", red: "yellow", yellow: "blue", violet: "red" };
var BADGE = { blue: "toon-badge-blue", red: "", yellow: "toon-badge-yellow", violet: "toon-badge-violet" };
var accentOf = (accent) => {
  if (!Object.hasOwn(HEX, accent))
    throw new Error(`unknown accent "${accent}": use one of ${Object.keys(HEX).join(", ")}`);
  return accent;
};
var burst = (accent, cls = "") => {
  accentOf(accent);
  const pts = [];
  for (let i = 0;i < 24; i++) {
    const r = i % 2 ? 44 : 60;
    const a = i / 24 * Math.PI * 2;
    pts.push(`${(60 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<svg class="toon-burst ${esc(cls)}" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><polygon points="${pts.join(" ")}" fill="${HEX[accent]}" stroke="#061a20" stroke-width="5" stroke-linejoin="round"/></svg>`;
};
var speedLines = (cls = "") => `<svg class="toon-speed ${esc(cls)}" viewBox="0 0 200 120" aria-hidden="true" focusable="false" preserveAspectRatio="none"><g stroke="#dca994" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke">${[8, 26, 44, 62, 80, 98, 116].map((y, i) => `<line class="toon-speed-line" style="--i:${i}" x1="4" y1="${y}" x2="${120 + i % 3 * 30}" y2="${y}" pathLength="100" vector-effect="non-scaling-stroke"/>`).join("")}</g></svg>`;
var letters = (text, accent = "blue", opts = {}) => {
  accentOf(accent);
  return `<span class="toon-type${opts.live ? " toon-type-comic" : ""}${opts.flat ? " toon-type-flat" : ""} ${esc(opts.cls ?? "")}" style="--toon-fill:${(opts.onPaper ? HEX_TEXT : HEX)[accent]}; --toon-shade:${HEX[PAIR[accent]]}${opts.size !== undefined ? `; font-size:${Number(opts.size)}px` : ""}"><span class="toon-type-sr sr-only">${esc(text)}</span><span aria-hidden="true">${text.split(" ").map((word) => `<span class="toon-word">${[...word].map((c) => `<span>${esc(c)}</span>`).join("")}</span>`).join(" ")}</span></span>`;
};
var fitSize = (value, max, avail) => {
  const longest = Math.max(...value.split(" ").map((w) => w.length), 1);
  return Math.max(18, Math.min(max, Math.floor(avail / (longest * 0.6))));
};
var figure = (value, accent, max, avail) => letters(value, accent, { flat: true, onPaper: true, cls: "block max-w-full leading-none", size: fitSize(value, max, avail) });
var shot = (o) => {
  if (!o.alt.trim())
    throw new Error("shot: alt text is required");
  if (!Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width <= 0 || o.height <= 0)
    throw new Error("shot: width and height must be positive integers");
  const accent = accentOf(o.accent ?? "red");
  if (o.href !== undefined && !o.hrefLabel?.trim())
    throw new Error("shot: hrefLabel is required with href");
  const badge = o.badge ? `<span class="toon-badge ${BADGE[accent]} toon-shot-badge">${esc(o.badge)}</span>` : "";
  const corner = o.corner ? `<span class="toon-badge toon-badge-paper toon-shot-badge toon-shot-badge-end">${esc(o.corner)}</span>` : "";
  const hint = o.hint ? `<span class="toon-badge toon-badge-paper toon-shot-hint" aria-hidden="true">${esc(o.hint)}</span>` : "";
  const img0 = `<img src="${esc(o.src)}" alt="${esc(o.alt)}" width="${o.width}" height="${o.height}" decoding="async"${o.eager ? "" : ' loading="lazy"'}>`;
  const img = o.href !== undefined ? `<a class="toon-shot-link" href="${esc(o.href)}" target="_blank" rel="noopener" aria-label="${esc(o.hrefLabel)}">${img0}</a>` : img0;
  const cap = o.caption ? `<figcaption class="toon-shot-cap"><span class="toon-caption">${esc(o.caption)}</span></figcaption>` : "";
  const lines = (o.transcript ?? "").split(`
`).map((l) => l.trim()).filter(Boolean);
  const text = lines.length ? `<details class="toon-shot-text"${o.open ? " open" : ""}><summary>Transcript</summary>${lines.map((l) => `<p>${esc(l)}</p>`).join("")}</details>` : "";
  return `<figure class="toon-shot${o.cls ? " " + esc(o.cls) : ""}"><div class="toon-shot-panel">${img}${badge}${corner}${hint}</div>${cap}${text}</figure>`;
};
var TONE_CLASS = { ...BADGE, paper: "toon-badge-paper", mist: "toon-badge-mist" };
var toneOf = (tone) => {
  if (!Object.hasOwn(TONE_CLASS, tone))
    throw new Error(`unknown tone "${tone}": use one of ${Object.keys(TONE_CLASS).join(", ")}`);
  return tone;
};
var badge = (text, tone = "red", count) => `<span class="${["toon-badge", TONE_CLASS[toneOf(tone)]].filter(Boolean).join(" ")}">${esc(text)}${count === undefined ? "" : `<span class="toon-badge-count"> ${Number(count)}</span>`}</span>`;
var chip = (text) => `<span class="toon-chip">${esc(text)}</span>`;
var stat = (label, value, detail = "") => `<div class="toon-stat"><span class="toon-stat-label">${esc(label)}</span><span class="toon-stat-value">${esc(value)}</span>${detail ? `<span class="toon-stat-detail">${esc(detail)}</span>` : ""}</div>`;
var ICON_TAGS = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "defs", "lineargradient", "radialgradient", "stop", "title"]);
var iconMarkup = (svg) => {
  if (!/^<svg[\s>]/.test(svg) || !/<\/svg>\s*$/.test(svg))
    throw new Error("icon must be one <svg> element");
  for (const m of svg.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9-]*)/g))
    if (!ICON_TAGS.has(m[1].toLowerCase()))
      throw new Error(`icon must hold only drawing elements, not <${m[1]}>`);
  if (svg.indexOf("<svg", 1) !== -1 && (svg.match(/<svg[\s>]/gi) ?? []).length !== 1)
    throw new Error("icon must be one <svg> element");
  if (/&#|javascript:|[\s/"']on[a-z]+\s*=|\s(?:href|xlink:href|style)\s*=/i.test(svg))
    throw new Error("icon must not hold event attributes, links, styles or character references");
  return svg;
};
var row = (o) => {
  const dot = o.dot ? `<i style="--toon-dot:${TONE_HEX[toneOf(o.dot)]}"></i>` : "";
  const leadDot = o.leadTone ? ` style="--toon-lead-dot:${TONE_HEX[toneOf(o.leadTone)]}"` : "";
  const icon = o.icon ? `<span class="toon-row-icon" aria-hidden="true">${iconMarkup(o.icon)}</span>` : "";
  return `<div class="toon-row" role="listitem">${icon}${o.lead ? `<span class="toon-row-lead"${leadDot}>${esc(o.lead)}</span>` : ""}<span class="toon-row-body"><b>${esc(o.title)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span>${o.aside ? `<span class="toon-row-aside">${dot}${esc(o.aside)}</span>` : ""}</div>`;
};
var list = (rows, o) => {
  if (!o.label?.trim())
    throw new Error("list: label is required");
  if (!rows.length)
    throw new Error("list: at least one row is required");
  return `<div class="toon-list${o.cls ? " " + esc(o.cls) : ""}" role="list" aria-label="${esc(o.label)}">${rows.join("")}</div>`;
};
var BUTTON_KIND = { primary: "", secondary: " toon-btn-paper", accent: " toon-btn-yellow", danger: " toon-btn-red" };
var ICONS = {
  "arrow-left": ["ui", '<path d="M20 12H4M10 6l-6 6 6 6"/>'],
  "arrow-right": ["ui", '<path d="M4 12h16M14 6l6 6-6 6"/>'],
  plus: ["ui", '<path d="M12 4v16M4 12h16"/>'],
  check: ["ui", '<path d="M4 12.5l5 5L20 6.5"/>'],
  external: ["ui", '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>'],
  redirect: ["ui", '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>'],
  user: ["actor", '<circle cx="12" cy="8" r="4" %B/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" %B/>'],
  agent: ["actor", '<rect x="5" y="8" width="14" height="11" rx="3" %B/><path d="M12 8V5M3 12v4M21 12v4M9.5 16.5h5"/><circle cx="12" cy="3.7" r="1.4"/><circle cx="9" cy="13" r=".6"/><circle cx="15" cy="13" r=".6"/>'],
  browser: ["actor", '<rect x="3" y="4" width="18" height="16" rx="2" %B/><path d="M3 9h18M6.5 6.5h.1M9.5 6.5h.1"/>'],
  service: ["service", '<rect x="4" y="4" width="16" height="6" rx="1.5" %B/><rect x="4" y="14" width="16" height="6" rx="1.5" %B/><path d="M8 7h.1M8 17h.1M12 7h5M12 17h5"/>'],
  database: ["service", '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3z" %B/><path d="M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'],
  cloud: ["service", '<path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.7 1.2A3.4 3.4 0 0117 18z" %B/>'],
  lab: ["service", '<path d="M3 11l9-7 9 7v9H3z" %B/><path d="M9 20v-6h6v6"/>'],
  tunnel: ["service", '<path d="M3 20v-8a9 9 0 0118 0v8z" %B/><path d="M8 20v-8a4 4 0 018 0v8"/>'],
  identity: ["secure", '<rect x="3" y="5" width="18" height="14" rx="2" %B/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16.5c.6-2 2-2.8 3.5-2.8s2.9.8 3.5 2.8M15 10h4M15 14h3"/>'],
  vault: ["secure", '<rect x="3" y="4" width="18" height="16" rx="2" %B/><circle cx="12" cy="12" r="4"/><path d="M12 9.5V12l1.8 1M6 20v1.5M18 20v1.5"/>'],
  lock: ["secure", '<rect x="5" y="11" width="14" height="9" rx="2" %B/><path d="M8 11V8a4 4 0 018 0v3M12 15v2"/>'],
  key: ["secure", '<circle cx="8" cy="15" r="4" %B/><path d="M11 12.2L20 3.2M17 6.2l3 3M14 9.2l2.5 2.5"/>'],
  shield: ["secure", '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" %B/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
  alert: ["alert", '<path d="M12 3l10 18H2z" %B/><path d="M12 10v5M12 18h.1"/>']
};
var ICON_NAMES = Object.keys(ICONS);
var drawIcon = (name, o) => {
  if (!Object.hasOwn(ICONS, name))
    throw new Error(`icon: unknown icon ${JSON.stringify(String(name))}`);
  const [defaultTone, art] = ICONS[name];
  const tone = o.tone ?? defaultTone;
  if (!["ui", "actor", "service", "secure", "alert"].includes(tone))
    throw new Error(`icon: unknown tone ${JSON.stringify(String(tone))}`);
  const body = art.replaceAll("%B", 'class="toon-icon-body"');
  const a11y = o.label?.trim() ? `role="img" aria-label="${esc(o.label.trim())}"` : 'aria-hidden="true"';
  return `<svg class="toon-icon${o.cls ? " " + esc(o.cls) : ""}" data-icon="${name}" data-tone="${tone}" viewBox="0 0 24 24" ${a11y} focusable="false"><g class="toon-icon-shadow">${body}</g><g class="toon-icon-art">${body}</g></svg>`;
};
var icon = (name, o = {}) => drawIcon(name, o);
var button = (o) => {
  if (!o.label?.trim())
    throw new Error("button: label is required");
  const kind = o.kind ?? "primary";
  if (!Object.hasOwn(BUTTON_KIND, kind))
    throw new Error(`button: unknown kind "${kind}"`);
  let icon = o.icon;
  let pos = o.iconPosition ?? "start";
  if (o.direction) {
    if (o.direction !== "back" && o.direction !== "next")
      throw new Error("button: direction is back or next");
    icon = icon ?? (o.direction === "back" ? "arrow-left" : "arrow-right");
    pos = o.direction === "back" ? "start" : "end";
  }
  let svg = "";
  if (icon) {
    svg = `<span class="toon-btn-ico" aria-hidden="true">${Object.hasOwn(ICONS, icon) ? drawIcon(icon, {}) : iconMarkup(icon)}</span>`;
  }
  const extra = Object.entries(o.attrs ?? {}).map(([k, v]) => {
    if (!/^(?:data|aria)-[a-z0-9-]+$/.test(k))
      throw new Error(`button: attribute "${k}" is not allowed`);
    return ` ${k}="${esc(String(v))}"`;
  }).join("");
  const cls = `toon-btn${BUTTON_KIND[kind]}${svg ? " toon-btn-icon" : ""}${o.direction ? ` toon-btn-${o.direction}` : ""}${o.full ? " toon-btn-full" : ""}${o.cls ? " " + esc(o.cls) : ""}`;
  const inner = `${svg && pos === "start" ? svg : ""}<span class="toon-btn-label">${esc(o.label)}</span>${svg && pos === "end" ? svg : ""}`;
  if (o.href !== undefined) {
    if (!/^(\/(?!\/)|#|\?|https?:|mailto:)/i.test(o.href))
      throw new Error("button: href must start with /, #, ?, https:, http: or mailto:");
    return `<a class="${cls}" href="${esc(o.href)}"${extra}>${inner}</a>`;
  }
  return `<button type="${o.type ?? "button"}" class="${cls}"${extra}>${inner}</button>`;
};
var skipLink = (target = "main", text = "Skip to content") => {
  if (!/^[A-Za-z][\w-]*$/.test(target))
    throw new Error(`skipLink: target "${target}" is not a valid id`);
  return `<a class="toon-skip" href="#${target}">${esc(text)}</a>`;
};
var TONE_HEX = { ...HEX, paper: "#e9eeee", mist: "#b4cdd2" };
var SEG_CLASS = { blue: "", red: "toon-bar-seg-red", yellow: "toon-bar-seg-yellow", violet: "toon-bar-seg-violet", paper: "toon-bar-seg-paper", mist: "toon-bar-seg-mist", hatch: "toon-bar-seg-hatch" };
var bars = (o) => {
  if (!o.label.trim())
    throw new Error("bars: label is required");
  if (!o.columns.length)
    throw new Error("bars: at least one column is required");
  for (const c of o.columns)
    for (const g of c.segments) {
      if (!Number.isFinite(g.value) || g.value < 0)
        throw new Error(`bars: segment "${g.label}" needs a value of 0 or more`);
      if (g.tone !== "hatch")
        toneOf(g.tone);
    }
  const stack = (c) => Number(c.segments.reduce((a, g) => a + g.value, 0).toFixed(2));
  const max = o.max ?? Math.max(...o.columns.map(stack), o.target ?? 0);
  if (!(max > 0))
    throw new Error("bars: max must be above 0: every column is empty and no target is set");
  const pct = (v) => (v / max * 100).toFixed(2);
  const line = o.target === undefined ? "" : `<div class="toon-bars-target" style="--at:${pct(o.target)}" aria-hidden="true"></div>`;
  const cols = o.columns.map((c) => {
    const said = c.segments.filter((g) => g.value > 0).map((g) => `${g.label} ${Number(g.value.toFixed(2))}`).join(", ") || "none";
    const segs = c.segments.filter((g) => g.value > 0).map((g) => `<div class="toon-bar-seg ${SEG_CLASS[g.tone]}" style="--h:${pct(g.value)}"></div>`).join("");
    return `<div class="toon-bar" role="listitem" aria-label="${esc(`${c.label}${c.sub ? " " + c.sub : ""}: ${said}`)}"${c.current ? ' aria-current="date"' : ""}><span class="toon-bar-total">${stack(c) || ""}</span><div class="toon-bar-plot">${line}<div class="toon-bar-stack">${segs}</div></div><span class="toon-bar-label"><b>${esc(c.label)}</b>${c.sub ? esc(c.sub) : ""}</span></div>`;
  }).join("");
  return `<div class="toon-bars" role="list" aria-label="${esc(o.label)}" style="--toon-cols:${o.columns.length}">${cols}</div>`;
};
var kicker = (num, label, o = {}) => {
  if (!num.trim() || !label.trim())
    throw new Error("kicker: num and label are required");
  const link = o.link ? `<a class="toon-link toon-kicker-link${o.link.cls ? " " + esc(o.link.cls) : ""}" href="${esc(o.link.href)}">${esc(o.link.text)}</a>` : "";
  if (o.heading !== undefined && ![2, 3, 4, 5, 6].includes(o.heading))
    throw new Error("kicker: heading is a level from 2 to 6");
  const tag = o.heading ? `h${o.heading}` : "span";
  return `<div class="toon-kicker${o.cls ? " " + esc(o.cls) : ""}"><span class="toon-kicker-num"${o.heading ? ' aria-hidden="true"' : ""}>${esc(num)}</span><${tag} class="toon-kicker-label">${esc(label)}</${tag}><span class="toon-kicker-rule" aria-hidden="true"></span>${link}</div>`;
};
var strip = (cells, o = {}) => {
  if (!cells.length)
    throw new Error("strip: at least one cell is required");
  const items = cells.map((c) => {
    if (!c.value.trim() || !c.label.trim())
      throw new Error("strip: every cell needs a value and a label");
    const fill = c.accent ? ` style="--toon-fill:${HEX_TEXT[accentOf(c.accent)]}"` : "";
    const inner = `<span class="toon-strip-value"${fill}>${esc(c.value)}</span> <span class="toon-strip-label">${esc(c.label)}</span>`;
    return `<li class="toon-strip-cell">${c.href ? `<a class="toon-strip-item" href="${esc(c.href)}">${inner}</a>` : `<div class="toon-strip-item">${inner}</div>`}</li>`;
  }).join("");
  return `<ul class="toon-strip${o.cls ? " " + esc(o.cls) : ""}" role="list"${o.label ? ` aria-label="${esc(o.label)}"` : ""} style="--toon-cols:${cells.length}">${items}</ul>`;
};
var ARROW = '<span class="toon-step-arrow" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><path d="M2 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
var steps = (items, o = {}) => {
  if (!items.length)
    throw new Error("steps: at least one step is required");
  const lis = items.map((s, i) => {
    if (!s.title.trim() || !s.body.trim())
      throw new Error("steps: every step needs a title and a body");
    return `<li class="toon-step"><span class="toon-step-num" aria-hidden="true">${i + 1}</span><strong class="toon-step-title">${esc(s.title)}</strong><p class="toon-step-body">${esc(s.body)}</p>${i < items.length - 1 ? ARROW : ""}</li>`;
  }).join("");
  return `<ol class="toon-steps${o.cls ? " " + esc(o.cls) : ""}" role="list"${o.label ? ` aria-label="${esc(o.label)}"` : ""} style="--toon-cols:${items.length}">${lis}</ol>`;
};
var SFX_TURN = [-7, 4, -3, 8, -5, 2];
var SFX_RISE = [0, -0.08, 0.06, -0.04, 0.1, -0.02];
var SFX_SIZE = [1, 1.12, 0.92, 1.06, 0.96, 1.1];
var sfx = (text, accent = "red", opts = {}) => {
  accentOf(accent);
  if (!text.trim())
    throw new Error("sfx: text is required");
  if (opts.size !== undefined && opts.size !== "sm" && opts.size !== "lg")
    throw new Error(`unknown sfx size "${String(opts.size)}": use sm or lg`);
  const cls = ["toon-sfx", opts.size ? `toon-sfx-${opts.size}` : "", opts.ghost ? "toon-sfx-ghost" : "", opts.corner ? "toon-sfx-corner" : "", opts.cls ? esc(opts.cls) : ""].filter(Boolean).join(" ");
  const spans = [...text].map((c, i) => `<span style="--n:${i};--r:${SFX_TURN[i % 6]}deg;--y:${SFX_RISE[i * 5 % 6]}em;--s:${SFX_SIZE[i * 7 % 6]}">${esc(c)}</span>`).join("");
  return `<span class="${cls}" style="--toon-fill:${HEX[accent]}; --toon-shade:${HEX[PAIR[accent]]}" aria-hidden="true">${spans}</span>`;
};
var CHEVRON = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
var deck = (cards, o) => {
  if (!o.label?.trim())
    throw new Error("deck: label is required");
  if (!cards.length)
    throw new Error("deck: at least one card is required");
  const cols = o.cols ?? 3;
  if (!Number.isInteger(cols) || cols < 1 || cols > 6)
    throw new Error("deck: cols must be a whole number from 1 to 6");
  const items = cards.map((c, i) => `<div class="toon-deck-card" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${cards.length}">${c}</div>`).join("");
  const prev = o.prevLabel ?? "Previous";
  const next = o.nextLabel ?? "Next";
  const controls = `<div class="toon-deck-controls"><button type="button" class="toon-btn toon-btn-paper toon-deck-btn" data-toon-deck-prev>${CHEVRON("M10 3 5 8l5 5")}${esc(prev)}</button><span class="toon-deck-count" role="status" aria-live="polite" aria-atomic="true">1 / ${cards.length}</span><button type="button" class="toon-btn toon-btn-yellow toon-deck-btn" data-toon-deck-next>${esc(next)}${CHEVRON("m6 3 5 5-5 5")}</button></div>`;
  return `<div class="toon-deck${o.cls ? " " + esc(o.cls) : ""}" data-toon-deck="${o.always ? "always" : "phone"}" style="--toon-cols:${cols}"><div class="toon-deck-pile" role="group" aria-roledescription="carousel" aria-label="${esc(o.label)}">${items}</div>${controls}</div>`;
};
var BACKDROPS = { slate: { a: "#6d7281", b: "#383c49", dot: 0.22 }, paper: { a: "#f6f8fa", b: "#d0d9da", dot: 0.4 } };
var portrait = (o) => {
  if (!o.alt.trim())
    throw new Error("portrait: alt text is required");
  if (!Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width <= 0 || o.height <= 0)
    throw new Error("portrait: width and height must be positive integers");
  const tone = o.backdrop ?? "slate";
  if (!Object.hasOwn(BACKDROPS, tone))
    throw new Error(`unknown portrait backdrop "${String(o.backdrop)}": use slate or paper`);
  const bg = BACKDROPS[tone];
  const accent = accentOf(o.accent ?? "blue");
  const dots = [];
  for (let row = 0;row < 6; row++)
    for (let col = 0;col < 6 - row; col++) {
      dots.push(`<circle cx="${(94 - col * 8).toFixed(1)}" cy="${(6 + row * 8).toFixed(1)}" r="${(2.6 - row * 0.3).toFixed(2)}"/>`);
    }
  const id = `toon-portrait-${tone}`;
  const svg = `<svg class="toon-portrait-bg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` + `<defs><radialGradient id="${id}" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${bg.a}"/><stop offset="1" stop-color="${bg.b}"/></radialGradient></defs>` + `<rect width="100" height="100" fill="url(#${id})"/>` + `<circle cx="6" cy="96" r="30" fill="none" stroke="${HEX[accent]}" stroke-width="2.5" opacity="0.55"/>` + `<g fill="${HEX[accent]}" opacity="${bg.dot}">${dots.join("")}</g></svg>`;
  const img = `<img src="${esc(o.src)}" alt="${esc(o.alt)}" width="${o.width}" height="${o.height}" decoding="async"${o.eager ? "" : ' loading="lazy"'}>`;
  return `<div class="toon-portrait${o.cls ? " " + esc(o.cls) : ""}" data-backdrop="${tone}">${svg}${img}</div>`;
};
var pager = (o) => {
  if (!o.label?.trim())
    throw new Error("pager: label is required");
  if (!o.prev && !o.next)
    throw new Error("pager: pass prev, next or both");
  const link = (l, kind) => {
    const dir = l.dir ?? (kind === "prev" ? "Previous" : "Next");
    if (!l.href.trim() || !l.title.trim() || !dir.trim())
      throw new Error("pager: a link needs an href, a title and a direction");
    return `<a class="toon-pager-link toon-pager-${kind}" href="${esc(l.href)}"><span class="toon-pager-arrow" aria-hidden="true">${CHEVRON(kind === "prev" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5")}</span><span class="toon-pager-text"><span class="toon-pager-dir">${esc(dir)}<span class="toon-pager-sep">: </span></span><span class="toon-pager-title">${esc(l.title)}</span></span></a>`;
  };
  return `<nav class="toon-pager${o.cls ? " " + esc(o.cls) : ""}" aria-label="${esc(o.label)}">${o.prev ? link(o.prev, "prev") : ""}${o.next ? link(o.next, "next") : ""}</nav>`;
};
var INK = "#061a20";
var num = (n) => String(Number(n.toFixed(2)) + 0);
var bound = (who, what, v, lo, hi, clamp) => {
  if (typeof v !== "number" || !Number.isFinite(v))
    throw new Error(`${who}: ${what} must be a finite number, got ${String(v)}`);
  if (v >= lo && v <= hi)
    return v;
  if (!clamp)
    throw new Error(`${who}: ${what} ${v} is outside ${lo} to ${hi}; pass clamp: true to clamp it`);
  return Math.min(hi, Math.max(lo, v));
};
var ownerOf = (who, owner) => {
  if (owner !== "a" && owner !== "b")
    throw new Error(`${who}: unknown owner "${owner}": use a or b`);
  return owner;
};
var delta = (n, o = {}) => {
  if (typeof n !== "number" || !Number.isFinite(n))
    throw new Error(`delta: n must be a finite number, got ${String(n)}`);
  const dir = Number(n.toFixed(2)) > 0 ? "up" : Number(n.toFixed(2)) < 0 ? "down" : "flat";
  const unit = o.unit ?? "";
  const spoken = unit.trim() === "%" ? "percent" : unit.trim() || "points";
  const text = `${dir === "up" ? "▲" : dir === "down" ? "▼" : "·"} ${num(Math.abs(n))}${unit}`;
  const label = dir === "flat" ? "no change" : `${dir} ${num(Math.abs(n))} ${spoken}`;
  const cls = ["toon-delta", `toon-delta-${dir}`, o.invert ? "toon-delta-invert" : "", o.ground ? "toon-delta-ground" : ""].filter(Boolean).join(" ");
  return `<span class="${cls}" role="img" aria-label="${esc(label)}">${esc(text)}</span>`;
};
var scale = (o) => {
  if (!o.label?.trim())
    throw new Error("scale: label is required");
  const owner = ownerOf("scale", o.owner ?? "a");
  if (o.value === null)
    return `<span class="toon-scale toon-scale-empty" role="img" aria-label="${esc(o.label)}"></span>`;
  const value = bound("scale", "value", o.value, 0, 100, o.clamp);
  const history = (o.history ?? []).map((h, i) => bound("scale", `history[${i}]`, h, 0, 100, o.clamp));
  const prev = history.at(-1);
  const ticks = o.ticks === false ? "" : [25, 50, 75].map((t) => `<span class="toon-scale-tick" style="--at:${t}"></span>`).join("");
  const past = history.map((h) => `<span class="toon-scale-past" style="--at:${num(h)}"></span>`).join("");
  const move = prev === undefined || prev === value ? "" : `<span class="toon-scale-move toon-scale-move-${value > prev ? "up" : "down"}" style="--lo:${num(Math.min(prev, value))};--hi:${num(Math.max(prev, value))}"></span>`;
  return `<span class="toon-scale" role="img" aria-label="${esc(o.label)}" style="--v:${num(value)};--p:${num(prev ?? value)}">${ticks}${past}${move}<span class="toon-scale-mark toon-owner-${owner}"></span></span>`;
};
var scaleAxis = () => `<span class="toon-scale-axis" aria-hidden="true">${[0, 25, 50, 75, 100].map((t) => `<span style="--at:${t}">${t}</span>`).join("")}</span>`;
var METER_FILL = { blue: "", red: "toon-meter-fill-red", yellow: "toon-meter-fill-yellow", violet: "toon-meter-fill-violet", mist: "toon-meter-fill-mist", green: "toon-meter-fill-green" };
var uid = 0;
var meter = (o) => {
  if (!o.label?.trim())
    throw new Error("meter: label is required");
  const max = o.max ?? 100;
  if (typeof max !== "number" || !Number.isFinite(max) || max <= 0)
    throw new Error(`meter: max must be above 0, got ${String(max)}`);
  const value = bound("meter", "value", o.value, 0, max, o.clamp);
  const tone = o.tone ?? "blue";
  if (!Object.hasOwn(METER_FILL, tone))
    throw new Error(`unknown meter tone "${tone}": use one of ${Object.keys(METER_FILL).join(", ")}`);
  const size = o.size ?? "md";
  if (size !== "md" && size !== "lg")
    throw new Error(`unknown meter size "${String(size)}": use md or lg`);
  if (o.id !== undefined && !/^[A-Za-z][\w-]*$/.test(o.id))
    throw new Error(`meter: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-meter-${++uid}`;
  const vt = o.valueText?.trim() || undefined;
  const text = vt ?? num(value);
  const fill = value > 0 ? `<span class="toon-meter-fill${METER_FILL[tone] ? " " + METER_FILL[tone] : ""}" style="--w:${num(value / max * 100)}"></span>` : "";
  const sub = o.sub ? `<span class="toon-meter-sub" id="${id}-sub">${esc(o.sub)}</span>` : "";
  const labels = (o.scaleLabels ?? []).filter((l) => l.trim());
  const scaleRow = labels.length ? `<span class="toon-meter-scale">${labels.map((l) => `<span>${esc(l)}</span>`).join("")}</span>` : "";
  return `<div class="toon-meter${size === "lg" ? " toon-meter-lg" : ""}"><span class="toon-meter-name"><span class="toon-meter-label" id="${id}-label">${esc(o.label)}</span>${sub}</span>` + `<span class="toon-meter-bar" role="meter" aria-labelledby="${id}-label"${sub ? ` aria-describedby="${id}-sub"` : ""} aria-valuemin="0" aria-valuenow="${num(value)}" aria-valuemax="${num(max)}" aria-valuetext="${esc(vt ?? `${num(value)} of ${num(max)}`)}">${fill}</span>` + `<span class="toon-meter-value" aria-hidden="true">${esc(text)}</span>${scaleRow}</div>`;
};
var meters = (items, o) => {
  if (!o.label?.trim())
    throw new Error("meters: label is required");
  if (!items.length)
    throw new Error("meters: at least one meter is required");
  return `<div class="toon-meters${o.cls ? " " + esc(o.cls) : ""}" role="list" aria-label="${esc(o.label)}">${items.map((m) => `<div class="toon-meters-item" role="listitem">${typeof m === "string" ? m : meter(m)}</div>`).join("")}</div>`;
};
var ID_RE = /^[A-Za-z][\w-]*$/;
var tabbar = (tabs, o) => {
  if (!o.label?.trim())
    throw new Error("tabbar: label is required");
  if (tabs.length < 2 || tabs.length > 5)
    throw new Error(`tabbar: needs 2 to 5 tabs, got ${tabs.length}`);
  const ids = new Set;
  for (const t of tabs) {
    if (!ID_RE.test(t.id))
      throw new Error(`tabbar: tab id "${t.id}" is not a valid id`);
    if (!t.label.trim())
      throw new Error(`tabbar: tab "${t.id}" needs a label`);
    if (ids.has(t.id))
      throw new Error(`tabbar: tab id "${t.id}" is used twice`);
    ids.add(t.id);
  }
  const selected = o.selected ?? tabs[0].id;
  if (!ids.has(selected))
    throw new Error(`tabbar: selected tab "${selected}" is not one of the tabs`);
  const items = tabs.map((t) => `<a class="toon-tab" role="tab" id="${t.id}-tab" href="#${t.id}" aria-selected="${t.id === selected}" aria-controls="${t.id}">${t.icon ? `<span class="toon-tab-icon" aria-hidden="true">${t.icon}</span>` : ""}<span class="toon-tab-label">${esc(t.label)}</span></a>`).join("");
  return `<nav class="toon-tabbar${o.top ? " toon-tabbar-top" : ""}${o.cls ? " " + esc(o.cls) : ""}" aria-label="${esc(o.label)}" data-toon-tabs><div class="toon-tablist" role="tablist" aria-label="${esc(o.label)}">${items}</div></nav>`;
};
var tabpanel = (id, html, cls = "") => {
  if (!ID_RE.test(id))
    throw new Error(`tabpanel: id "${id}" is not a valid id`);
  return `<div class="toon-tabpanel${cls ? " " + esc(cls) : ""}" role="tabpanel" tabindex="0" id="${id}" aria-labelledby="${id}-tab">${html}</div>`;
};
var disclosure = (o) => {
  if (!ID_RE.test(o.id))
    throw new Error(`disclosure: id "${o.id}" is not a valid id`);
  if (!o.lead?.trim() || !o.title?.trim())
    throw new Error("disclosure: lead and title are required");
  const owner = ownerOf("disclosure", o.owner ?? "a");
  if (o.value !== undefined && o.note !== undefined)
    throw new Error("disclosure: pass value or note, not both");
  if (o.heading !== undefined && (o.native || ![2, 3, 4, 5, 6].includes(o.heading)))
    throw new Error("disclosure: heading is a level from 2 to 6, and not for native");
  const b = typeof o.badge === "string" ? { text: o.badge, tone: "yellow" } : o.badge ? { text: o.badge.text, tone: o.badge.tone ?? "yellow" } : undefined;
  const d = o.delta === undefined ? "" : typeof o.delta === "number" ? delta(o.delta) : delta(o.delta.value, o.delta);
  const inner = `<span class="toon-disclosure-lead toon-owner-${owner}"${o.tone ? ` style="--toon-lead-dot:${TONE_HEX[toneOf(o.tone)]}"` : ""}>${o.ownerLabel?.trim() ? `<span class="toon-disclosure-owner">Owner: ${esc(o.ownerLabel)}. </span>` : ""}${esc(o.lead)}</span>` + `<span class="toon-disclosure-title">${esc(o.title)}${b ? " " + badge(b.text, b.tone) : ""}</span>` + `${o.sub?.trim() ? `<span class="toon-disclosure-sub">${esc(o.sub.trim())}</span>` : ""}` + `${o.value === undefined ? "" : `<span class="toon-disclosure-value">${esc(String(o.value))}</span>`}${o.note?.trim() ? `<span class="toon-disclosure-value toon-disclosure-note">${esc(o.note.trim())}</span>` : ""}${d}` + `${o.below ? `<span class="toon-disclosure-below">${o.below}</span>` : ""}`;
  const panel = `<div class="toon-disclosure-panel" id="${o.id}"${o.native || o.open ? "" : " hidden"}>${o.panel}</div>`;
  if (o.native)
    return `<div class="toon-disclosure" role="listitem"><details class="toon-disclosure-details"${o.open ? " open" : ""}><summary class="toon-disclosure-btn" id="${o.id}-btn">${inner}</summary>${panel}</details></div>`;
  const btn = `<button type="button" class="toon-disclosure-btn" id="${o.id}-btn" aria-expanded="${o.open ? "true" : "false"}" aria-controls="${o.id}">${inner}</button>`;
  return `<div class="toon-disclosure" role="listitem">${o.heading ? `<h${o.heading} class="toon-disclosure-h">${btn}</h${o.heading}>` : btn}${panel}</div>`;
};
var SPARK_SIZE = { sm: { w: 64, h: 20 }, lg: { w: 120, h: 32 } };
var spark = (values, o) => {
  if (!o.label?.trim())
    throw new Error("spark: label is required");
  if (!Array.isArray(values) || values.length < 2)
    throw new Error("spark: at least 2 values are required");
  const min = o.min ?? 0;
  const max = o.max ?? 100;
  if (!Number.isFinite(min) || !Number.isFinite(max) || !(max > min))
    throw new Error(`spark: max must be above min, got ${min} and ${max}`);
  const accent = accentOf(o.accent ?? "blue");
  const size = o.size ?? "sm";
  if (!Object.hasOwn(SPARK_SIZE, size))
    throw new Error(`unknown spark size "${String(size)}": use sm or lg`);
  const vs = values.map((v, i) => bound("spark", `values[${i}]`, v, min, max, o.clamp));
  const { w, h } = SPARK_SIZE[size];
  const pad = 5;
  const x = (i) => pad + i / (vs.length - 1) * (w - pad * 2);
  const y = (v) => h - pad - (v - min) / (max - min) * (h - pad * 2);
  const pts = vs.map((v, i) => [x(i), y(v)]);
  const line = `<polyline points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ")}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dots = pts.slice(0, -1).map(([px, py]) => `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.5" fill="${INK}"/>`).join("");
  const [lx, ly] = pts.at(-1);
  const last = `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3" fill="${HEX[accent]}" stroke="${INK}" stroke-width="1.5"/>`;
  const ty = o.target === undefined ? undefined : y(bound("spark", "target", o.target, min, max, o.clamp)).toFixed(1);
  const base = ty === undefined ? "" : `<line class="toon-spark-target" x1="0" x2="${w}" y1="${ty}" y2="${ty}" stroke="#3f5a61" stroke-width="1" stroke-dasharray="3 3"/>`;
  const label = `${o.label}. Trend from ${num(vs[0])} to ${num(vs.at(-1))} over ${vs.length} readings`;
  return `<svg class="toon-spark toon-spark-${size}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" focusable="false">${base}${line}${dots}${last}</svg>`;
};
var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
var pad2 = (n) => String(n).padStart(2, "0");
var fmtAt = (x, part = "full") => {
  if (!ISO.test(x))
    return x;
  const d = new Date(x.length === 10 ? `${x}T00:00:00Z` : /(Z|[+-]\d{2}:?\d{2})$/.test(x) ? x : `${x}Z`);
  if (Number.isNaN(d.getTime()))
    return x;
  const day = `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
  const time = `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (part === "day" || x.length === 10)
    return day;
  return part === "time" ? time : `${day} ${time} UTC`;
};
var STATE_GLYPH = { ok: "✓", down: "✕", unknown: "?" };
var stateOf = (who, s) => {
  if (s !== "ok" && s !== "down" && s !== "unknown")
    throw new Error(`${who}: unknown state "${s}": use ok, down or unknown`);
  return s;
};
var uptime = (o) => {
  if (!o.label?.trim())
    throw new Error("uptime: label is required");
  if (!Array.isArray(o.cells) || !o.cells.length)
    throw new Error("uptime: at least one cell is required");
  if (o.cells.length > 150)
    throw new Error(`uptime: at most 150 cells fit a phone, got ${o.cells.length}; group the readings into longer intervals`);
  const n = { ok: 0, down: 0, unknown: 0 };
  const cells = o.cells.map((c, i) => {
    const s = stateOf(`uptime: cells[${i}]`, c.state);
    if (typeof c.at !== "string" || !c.at.trim())
      throw new Error(`uptime: cells[${i}].at is required`);
    n[s]++;
    const said = `${fmtAt(c.at)}: ${s}${c.detail?.trim() ? `. ${c.detail.trim()}` : ""}`;
    return `<span class="toon-uptime-cell toon-uptime-${s}" role="listitem" aria-label="${esc(said)}"></span>`;
  }).join("");
  const total = o.cells.length;
  const parts = [`${n.ok} of ${total} intervals ok`, ...n.down ? [`${n.down} down`] : [], ...n.unknown ? [`${n.unknown} unknown`] : []];
  const key = ["ok", "down", "unknown"].map((s) => `<span class="toon-uptime-key toon-uptime-key-${s}"><i aria-hidden="true"></i>${s === "ok" ? "Ok" : s === "down" ? "Down" : "Unknown"}</span>`).join("");
  const first = o.cells[0].at, last = o.cells.at(-1).at;
  return `<figure class="toon-uptime"><figcaption class="toon-chart-title">${esc(o.label)}${o.windowLabel ? `<span class="toon-chart-unit"> · ${esc(o.windowLabel)}</span>` : ""}</figcaption>` + `<div class="toon-uptime-cells" role="list" aria-label="${esc(o.label)}">${cells}</div>` + `<p class="toon-uptime-ends" aria-hidden="true"><span>${esc(fmtAt(first, "day"))}</span><span>${esc(fmtAt(last, "day"))}</span></p>` + `<p class="toon-uptime-summary"><span aria-hidden="true">${n.unknown || n.down ? "! " : "✓ "}</span>${esc(parts.join(", "))}</p><p class="toon-uptime-keys" aria-hidden="true">${key}</p></figure>`;
};
var LINE_TONES = ["blue", "red", "violet", "yellow"];
var DASH = ["", "7 3", "2 3", "8 3 2 3"];
var marker = (shape, x, y, c) => {
  const f = `fill="${c}" stroke="#fff" stroke-width="1"`;
  switch (shape % 4) {
    case 0:
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" ${f}/>`;
    case 1:
      return `<rect x="${(x - 3.5).toFixed(1)}" y="${(y - 3.5).toFixed(1)}" width="7" height="7" ${f}/>`;
    case 2:
      return `<polygon points="${x.toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + 4.5).toFixed(1)},${(y + 3.5).toFixed(1)} ${(x - 4.5).toFixed(1)},${(y + 3.5).toFixed(1)}" ${f}/>`;
    default:
      return `<polygon points="${x.toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + 4.5).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + 4.5).toFixed(1)} ${(x - 4.5).toFixed(1)},${y.toFixed(1)}" ${f}/>`;
  }
};
var niceMax = (v) => {
  if (v <= 0)
    return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= v) ?? 10 * p;
};
var line = (o) => {
  if (!o.label?.trim())
    throw new Error("line: label is required");
  if (!Array.isArray(o.series) || !o.series.length)
    throw new Error("line: at least one series is required");
  if (o.series.length > LINE_TONES.length)
    throw new Error(`line: at most ${LINE_TONES.length} series, got ${o.series.length}`);
  const min = o.min ?? 0;
  if (!Number.isFinite(min))
    throw new Error("line: min must be a finite number");
  const names = new Set;
  const data = o.series.map((s, i) => {
    if (!s.name?.trim())
      throw new Error(`line: series[${i}].name is required`);
    if (names.has(s.name))
      throw new Error(`line: two series are named "${s.name}"`);
    names.add(s.name);
    if (!Array.isArray(s.points) || !s.points.length)
      throw new Error(`line: series "${s.name}" needs at least one point`);
    const m = new Map;
    s.points.forEach((p, j) => {
      if (typeof p.x !== "string" || !p.x.trim())
        throw new Error(`line: series "${s.name}" points[${j}].x is required`);
      if (typeof p.y !== "number" || !Number.isFinite(p.y))
        throw new Error(`line: series "${s.name}" points[${j}].y must be a finite number, got ${String(p.y)}`);
      if (p.y < min)
        throw new Error(`line: series "${s.name}" points[${j}].y ${p.y} is below min ${min}; pass min`);
      if (m.has(p.x))
        throw new Error(`line: series "${s.name}" has two points at ${p.x}`);
      m.set(p.x, p.y);
    });
    return { name: s.name, m };
  });
  const seen = [...new Set(data.flatMap((s) => [...s.m.keys()]))];
  const ms = (x) => new Date(x.length === 10 ? `${x}T00:00:00Z` : /(Z|[+-]\d{2}:?\d{2})$/.test(x) ? x : `${x}Z`).getTime();
  const allIso = seen.every((x) => ISO.test(x) && !Number.isNaN(ms(x)));
  const xs = allIso ? [...seen].sort((a, b) => ms(a) - ms(b)) : seen;
  if (xs.length < 2)
    throw new Error("line: at least 2 distinct x values are required");
  if (o.target !== undefined && (!Number.isFinite(o.target) || o.target < min))
    throw new Error(`line: target must be a finite number of at least min ${min}, got ${String(o.target)}`);
  const top = Math.max(...data.flatMap((s) => [...s.m.values()]), o.target ?? min);
  const max = o.max ?? niceMax(top);
  if (!Number.isFinite(max) || !(max > min))
    throw new Error(`line: max must be above min, got ${min} and ${max}`);
  if (top > max)
    throw new Error(`line: a value ${top} is above max ${max}`);
  const W = 320, H = 172, L = 46, R = 10, T = 10, B = 28;
  const px = (i) => L + i / (xs.length - 1) * (W - L - R);
  const py = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const sameDay = allIso && xs.every((x) => x.length > 10 && new Date(ms(x)).toISOString().slice(0, 10) === new Date(ms(xs[0])).toISOString().slice(0, 10));
  const axis = (x) => fmtAt(x, sameDay ? "time" : "day");
  const grid = [0, 1, 2, 3, 4].map((k) => {
    const v = min + (max - min) * k / 4;
    const y = py(v).toFixed(1);
    return `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#c9cde0" stroke-width="1"/><text x="${L - 5}" y="${(py(v) + 4.5).toFixed(1)}" text-anchor="end" font-size="14" fill="${INK}">${num(v)}</text>`;
  }).join("");
  const ticks = [...new Set([0, Math.floor((xs.length - 1) / 2), xs.length - 1])];
  const xlabels = ticks.map((i) => `<text x="${px(i).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : i === xs.length - 1 ? "end" : "middle"}" font-size="14" fill="${INK}">${esc(axis(xs[i]))}</text>`).join("");
  const tgt = o.target === undefined ? "" : `<line x1="${L}" x2="${W - R}" y1="${py(o.target).toFixed(1)}" y2="${py(o.target).toFixed(1)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>`;
  const unit = o.yUnit?.trim() ? ` ${o.yUnit.trim()}` : "";
  const drawn = data.map((s, si) => {
    const colour = HEX_TEXT[LINE_TONES[si]];
    let d = "";
    let run = false;
    xs.forEach((x, i) => {
      const v = s.m.get(x);
      if (v === undefined) {
        run = false;
        return;
      }
      d += `${run ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`;
      run = true;
    });
    const showAll = xs.length <= 12;
    const lastX = [...xs].reverse().find((x) => s.m.has(x));
    const dots = xs.map((x, i) => s.m.has(x) && (showAll || x === lastX || !s.m.has(xs[i - 1]) && !s.m.has(xs[i + 1])) ? marker(si, px(i), py(s.m.get(x)), colour) : "").join("");
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${DASH[si] ? ` stroke-dasharray="${DASH[si]}"` : ""}/>${dots}`;
  }).join("");
  const end = (s) => {
    const lastX = [...xs].reverse().find((x) => s.m.has(x));
    return { x: lastX, v: s.m.get(lastX) };
  };
  const said = data.map((s) => {
    const f = xs.find((x) => s.m.has(x));
    const e = end(s);
    const vals = [...s.m.values()];
    return `${s.name}: ${num(s.m.get(f))} to ${num(e.v)}${unit}, from ${num(Math.min(...vals))} to ${num(Math.max(...vals))} over ${vals.length} readings`;
  }).join(". ");
  const key = data.map((s, si) => {
    const c = HEX_TEXT[LINE_TONES[si]];
    const e = end(s);
    const sw = `<svg class="toon-chart-swatch" viewBox="0 0 28 10" width="28" height="10" aria-hidden="true" focusable="false"><line x1="1" x2="27" y1="5" y2="5" stroke="${c}" stroke-width="2.5"${DASH[si] ? ` stroke-dasharray="${DASH[si]}"` : ""}/>${marker(si, 14, 5, c)}</svg>`;
    return `<li>${sw}<span class="toon-chart-name">${esc(s.name)}</span><b class="toon-chart-end">${num(e.v)}${esc(unit)}</b><span class="toon-chart-at">${esc(fmtAt(e.x))}</span></li>`;
  }).join("");
  const head = `<tr><th scope="col">Time</th>${data.map((s) => `<th scope="col">${esc(s.name)}${esc(unit ? ` (${unit.trim()})` : "")}</th>`).join("")}</tr>`;
  const rows = xs.map((x) => `<tr><th scope="row">${esc(fmtAt(x))}</th>${data.map((s) => `<td>${s.m.has(x) ? num(s.m.get(x)) : "–"}</td>`).join("")}</tr>`).join("");
  const foot = o.target === undefined ? "" : `<tfoot><tr><th scope="row">Target</th><td colspan="${data.length}">${num(o.target)}${esc(unit)}</td></tr></tfoot>`;
  const tgtSaid = o.target === undefined ? "" : `. Target ${num(o.target)}${unit}`;
  return `<figure class="toon-chart toon-line"><figcaption class="toon-chart-title">${esc(o.label)}${unit ? `<span class="toon-chart-unit"> · ${esc(unit.trim())}</span>` : ""}</figcaption>` + `<svg class="toon-line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${o.label}. ${said}${tgtSaid}`)}" focusable="false">${grid}${tgt}${drawn}${xlabels}</svg>` + `<ul class="toon-chart-key" role="list" aria-label="Latest values">${key}</ul>` + `<details class="toon-chart-table"><summary>${esc(o.tableLabel?.trim() || "Show as table")}</summary><div class="toon-table-wrap"><table class="toon-table"><caption class="toon-chart-cap">${esc(o.label)}</caption><thead>${head}</thead><tbody>${rows}</tbody>${foot}</table></div></details></figure>`;
};
var TILE_WORD = { ok: "Ok", warn: "Warning", down: "Down", unknown: "Unknown" };
var TILE_GLYPH = { ok: "✓", warn: "!", down: "✕", unknown: "?" };
var statusTile = (o) => {
  if (!o.label?.trim())
    throw new Error("statusTile: label is required");
  if (!Object.hasOwn(TILE_WORD, o.state))
    throw new Error(`statusTile: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  const has = typeof o.value === "string" && o.value.trim() !== "";
  if (!has && o.state !== "unknown")
    throw new Error(`statusTile: a ${o.state} tile needs a value; leave it out only when the state is unknown`);
  const when = o.readAtText?.trim() || (o.readAt?.trim() ? fmtAt(o.readAt) : "");
  const d = o.delta === undefined ? "" : ` ${delta(typeof o.delta === "number" ? o.delta : o.delta.value, typeof o.delta === "number" ? {} : { unit: o.delta.unit, invert: o.delta.invert })}`;
  const read = o.readAt?.trim() && !o.readAtText?.trim() ? `<time class="toon-tile-read" datetime="${esc(o.readAt.trim())}">Read ${esc(when)}</time>` : when ? `<span class="toon-tile-read">Read ${esc(when)}</span>` : "";
  const value = has ? `<span class="toon-tile-value">${esc(o.value)}</span>` : `<span class="toon-tile-value toon-tile-none"><span aria-hidden="true">—</span><span class="toon-tile-sr">no reading</span></span>`;
  return `<div class="toon-tile toon-tile-${o.state}"><span class="toon-tile-label">${esc(o.label)}</span>${value}` + `<span class="toon-tile-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${TILE_WORD[o.state]}${d}</span>` + `${o.detail ? `<span class="toon-tile-detail">${esc(o.detail)}</span>` : ""}${read}${o.extra ?? ""}</div>`;
};
var switchRow = (o) => {
  if (!o.name?.trim())
    throw new Error("switchRow: name is required");
  if (o.active !== "lab" && o.active !== "cloud")
    throw new Error(`switchRow: unknown active "${String(o.active)}": use lab or cloud`);
  stateOf("switchRow: labState", o.labState);
  stateOf("switchRow: cloudState", o.cloudState);
  if (!o.canSwitch && !o.reason?.trim())
    throw new Error("switchRow: reason is required when canSwitch is false");
  if (o.id !== undefined && !/^[A-Za-z][\w-]*$/.test(o.id))
    throw new Error(`switchRow: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-switch-${++uid}`;
  if (o.control !== undefined && o.control !== "button" && o.control !== "toggle")
    throw new Error(`switchRow: unknown control "${String(o.control)}": use button or toggle`);
  const other = o.active === "lab" ? "cloud" : "lab";
  const word = { lab: o.labels?.lab?.trim() || "Lab", cloud: o.labels?.cloud?.trim() || "Cloud" };
  const side = (p, state, age) => {
    const on = o.active === p;
    return `<div class="toon-switch-side${on ? " toon-switch-side-on" : ""}"><span class="toon-switch-where">${esc(word[p])}</span>` + `<span class="toon-switch-state toon-switch-${state}"><span aria-hidden="true">${STATE_GLYPH[state]}</span> ${state === "ok" ? "Up" : state === "down" ? "Down" : "Unknown"}</span>` + `${age ? `<span class="toon-switch-age">Read ${esc(age)}</span>` : ""}${on ? '<span class="toon-switch-serving"><span aria-hidden="true">●</span> Serving</span>' : ""}</div>`;
  };
  const why = o.reason?.trim() ? ` aria-describedby="${id}-reason"` : "";
  const reason = o.reason?.trim() ? `<p class="toon-switch-reason" id="${id}-reason">${esc(o.reason.trim())}</p>` : "";
  const label = o.buttonLabel?.trim() || (o.control === "toggle" ? `${o.name}: run on ${word.cloud.toLowerCase()}` : `Switch to ${word[other].toLowerCase()}`);
  const button = o.action ?? (o.control === "toggle" ? toggle({ label, checked: o.active === "cloud", off: word.lab, on: word.cloud, disabled: !o.canSwitch, describedBy: o.reason?.trim() ? `${id}-reason` : undefined, id: `${id}-toggle`, attrs: { "data-toon-switch": o.name, "data-toon-switch-to": other } }) : `<button type="button" class="toon-btn toon-btn-yellow toon-switch-btn" data-toon-switch="${esc(o.name)}" data-toon-switch-to="${other}"${o.canSwitch ? "" : ' aria-disabled="true"'}${why}>${esc(label)}</button>`);
  const tags = `${o.dataClass?.trim() ? chip(o.dataClass.trim()) : ""}${o.pinned ? ' <span class="toon-badge toon-badge-violet">Pinned</span>' : ""}`;
  return `<div class="toon-switch-row" role="group" aria-labelledby="${id}-name"><div class="toon-switch-head"><b class="toon-switch-name" id="${id}-name">${esc(o.name)}</b>${o.hostname ? `<span class="toon-switch-host">${esc(o.hostname)}</span>` : ""}${tags ? `<span class="toon-switch-tags">${tags}</span>` : ""}</div>` + `<div class="toon-switch-sides">${side("lab", o.labState, o.labAge)}${side("cloud", o.cloudState, o.cloudAge)}</div>${button}${reason}</div>`;
};
var segmented = (o) => {
  if (!o.label?.trim())
    throw new Error("segmented: label is required");
  if (!Array.isArray(o.items) || o.items.length < 2 || o.items.length > 5)
    throw new Error("segmented: pass two to five items");
  if (o.items.filter((i) => i.pressed).length !== 1)
    throw new Error("segmented: exactly one item must be pressed");
  const btns = o.items.map((i) => {
    if (!i.text?.trim() || !i.value?.trim())
      throw new Error("segmented: each item needs text and value");
    if (i.count !== undefined && (!Number.isInteger(i.count) || i.count < 0))
      throw new Error(`segmented: count must be a whole number from 0, got ${String(i.count)}`);
    return `<button type="button" class="toon-seg-btn" aria-pressed="${i.pressed ? "true" : "false"}" data-value="${esc(i.value.trim())}">${esc(i.text.trim())}${i.count === undefined ? "" : ` <span class="toon-seg-count">${i.count}</span>`}</button>`;
  }).join("");
  return `<div class="toon-seg${o.cls ? " " + esc(o.cls) : ""}" role="group" aria-label="${esc(o.label.trim())}">${btns}</div>`;
};
var CASE_TONES = ["blue", "red", "yellow", "violet", "mist"];
var caseList = (o) => {
  if (!o.label?.trim())
    throw new Error("caseList: label is required");
  if (!Array.isArray(o.items) || !o.items.length)
    throw new Error("caseList: at least one item is required");
  const rows = o.items.map((i) => {
    if (!i.name?.trim())
      throw new Error("caseList: each item needs a name");
    if (!i.score?.trim())
      throw new Error(`caseList: "${i.name}" needs a score`);
    if (!i.line?.trim())
      throw new Error(`caseList: "${i.name}" needs a line`);
    const tone = i.tone ?? "blue";
    if (!CASE_TONES.includes(tone))
      throw new Error(`caseList: unknown tone "${String(tone)}": use one of ${CASE_TONES.join(", ")}`);
    const meta = i.when?.trim() || i.status?.trim() ? `<span class="toon-case-meta">${i.when?.trim() ? `<span class="toon-case-when">${esc(i.when.trim())}</span>` : ""}${i.status?.trim() ? `<span class="toon-case-chip">${esc(i.status.trim())}</span>` : ""}</span>` : "";
    const detail = (i.detail ?? []).map((d) => {
      if (!d.term?.trim())
        throw new Error(`caseList: "${i.name}" has a detail with no term`);
      if (!Array.isArray(d.points) || !d.points.length || d.points.some((p) => !p?.trim()))
        throw new Error(`caseList: detail "${d.term}" needs at least one non-blank point`);
      const dd = d.points.length === 1 ? esc(d.points[0].trim()) : `<ul>${d.points.map((p) => `<li>${esc(p.trim())}</li>`).join("")}</ul>`;
      return `<dt${d.flag ? ' class="toon-kv-flag"' : ""}>${esc(d.term.trim())}</dt><dd>${dd}</dd>`;
    }).join("");
    return `<li class="toon-case"><details${i.open ? " open" : ""}><summary class="toon-case-sum toon-case-${tone}"><span class="toon-case-name">${esc(i.name.trim())}</span><span class="toon-case-score">${esc(i.score.trim())}</span><span class="toon-chev" aria-hidden="true"></span>${meta}<span class="toon-case-line">${esc(i.line.trim())}</span></summary>${detail ? `<dl class="toon-kv toon-case-detail">${detail}</dl>` : ""}</details></li>`;
  }).join("");
  return `<ul class="toon-case-list" aria-label="${esc(o.label.trim())}">${rows}</ul>`;
};
var toggle = (o) => {
  if (!o.label?.trim() || !o.off?.trim() || !o.on?.trim())
    throw new Error("toggle: label, off and on are required");
  if (o.id !== undefined && !ID_RE.test(o.id))
    throw new Error(`toggle: id "${o.id}" is not a valid id`);
  if (o.describedBy !== undefined && !ID_RE.test(o.describedBy))
    throw new Error(`toggle: describedBy "${o.describedBy}" is not a valid id`);
  const attrs = Object.entries(o.attrs ?? {}).map(([k, v]) => {
    if (!/^data-[a-z0-9-]+$/.test(k))
      throw new Error(`toggle: attribute "${k}" is not a data-* attribute`);
    return ` ${k}="${esc(v)}"`;
  }).join("");
  const side = (text, on) => `<span class="toon-toggle-side${on ? " toon-toggle-side-on" : ""}" aria-hidden="true">${esc(text.trim())}</span>`;
  return `<span class="toon-toggle-row">${side(o.off, !o.checked)}<button type="button" role="switch" class="toon-toggle"${o.id ? ` id="${o.id}"` : ""} aria-checked="${o.checked ? "true" : "false"}" aria-label="${esc(o.label.trim())}"` + `${o.disabled ? ' aria-disabled="true"' : ""}${o.describedBy ? ` aria-describedby="${o.describedBy}"` : ""}${attrs}><span class="toon-toggle-thumb" aria-hidden="true"></span></button>${side(o.on, o.checked)}</span>`;
};
var verdict = (o) => {
  if (!Object.hasOwn(TILE_WORD, o.state))
    throw new Error(`verdict: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.title?.trim())
    throw new Error("verdict: title is required");
  if (o.heading !== undefined && ![2, 3, 4, 5, 6].includes(o.heading))
    throw new Error("verdict: heading is a level from 2 to 6");
  if (o.id !== undefined && !ID_RE.test(o.id))
    throw new Error(`verdict: id "${o.id}" is not a valid id`);
  const tag = o.heading ? `h${o.heading}` : "p";
  return `<div class="toon-verdict toon-verdict-${o.state}${o.cls ? " " + esc(o.cls) : ""}"${o.id ? ` id="${o.id}"` : ""}><p class="toon-verdict-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</p>` + `<${tag} class="toon-verdict-title">${esc(o.title.trim())}</${tag}>${o.body?.trim() ? `<p class="toon-verdict-body">${esc(o.body.trim())}</p>` : ""}</div>`;
};
var readout = (text, o = {}) => {
  if (!text?.trim())
    throw new Error("readout: text is required");
  return `<p class="toon-readout${o.onPaper ? " toon-readout-paper" : ""}${o.cls ? " " + esc(o.cls) : ""}"><span class="toon-readout-label">${esc(o.label?.trim() || "What was read")}</span> <span class="toon-readout-text">${esc(text.trim())}</span></p>`;
};
var buildBadge = (o = {}) => {
  const env = o.env?.trim().toLowerCase() ?? "";
  if (!env || env === "production" || env === "prod")
    return "";
  if (!/^[a-z][a-z0-9_-]{0,31}$/.test(env))
    throw new Error(`buildBadge: env "${o.env}" must be a short word of letters, digits, - or _`);
  const sha = o.sha?.trim() ?? "";
  if (sha && !/^[0-9a-f]{7,40}$/i.test(sha))
    throw new Error("buildBadge: sha must be 7 to 40 hex characters");
  const text = sha ? `${esc(env)} build <code>${esc(sha.slice(0, 7).toLowerCase())}</code>` : `${esc(env)} build, commit not named`;
  return `<aside class="toon-build" aria-label="Build" data-toon-build="${esc(env)}">${text}</aside>`;
};
var barsKey = (items, o = {}) => {
  if (!items.length)
    throw new Error("barsKey: at least one entry is required");
  const li = items.map((s) => {
    if (!s.label?.trim())
      throw new Error("barsKey: every entry needs a label");
    if (s.tone !== "hatch")
      toneOf(s.tone);
    return `<li><i${s.tone === "hatch" ? ' class="toon-bars-key-hatch"' : ` style="--toon-dot:var(--color-toon-${s.tone})"`} aria-hidden="true"></i>${esc(s.label.trim())}</li>`;
  }).join("");
  return `<ul class="toon-bars-key" role="list" aria-label="${esc(o.label?.trim() || "Chart key")}">${li}</ul>`;
};
var chartTable = (o) => {
  if (!o.caption?.trim())
    throw new Error("chartTable: caption is required");
  if (!o.head.length)
    throw new Error("chartTable: head is required");
  for (const r of o.rows)
    if (r.length !== o.head.length)
      throw new Error(`chartTable: a row has ${r.length} cells and the head has ${o.head.length}`);
  const head = `<tr>${o.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr>`;
  const rows = o.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
  const cap = o.caption.trim();
  return `<details class="toon-chart-table"><summary>${esc(o.summary?.trim() || `Show ${cap} as a table`)}</summary><div class="toon-table-wrap" tabindex="0" role="region" aria-label="${esc(cap)}"><table class="toon-table"><caption class="toon-chart-cap">${esc(cap)}</caption><thead>${head}</thead><tbody>${rows}</tbody></table></div></details>`;
};
var masthead = (o) => {
  if (!o.title?.trim())
    throw new Error("masthead: title is required");
  const title = o.title.trim();
  return `<header class="toon-masthead${o.cls ? " " + esc(o.cls) : ""}">${o.eyebrow?.trim() ? `<p class="toon-masthead-eyebrow"><span class="toon-caption">${esc(o.eyebrow.trim())}</span></p>` : ""}` + `<h1 class="toon-masthead-title"><span class="toon-masthead-sr">${esc(title)}</span><span aria-hidden="true">${letters(title, o.accent ?? "yellow", { live: true })}</span></h1>` + `${o.lede?.trim() ? `<p class="toon-masthead-lede">${esc(o.lede.trim())}</p>` : ""}</header>`;
};
var switchCard = (o) => {
  if (!o.name?.trim())
    throw new Error("switchCard: name is required");
  if (o.active !== "lab" && o.active !== "cloud")
    throw new Error(`switchCard: unknown active "${String(o.active)}": use lab or cloud`);
  stateOf("switchCard: labState", o.labState);
  stateOf("switchCard: cloudState", o.cloudState);
  if (!o.canSwitch && !o.reason?.trim())
    throw new Error("switchCard: reason is required when canSwitch is false");
  if (o.id !== undefined && !ID_RE.test(o.id))
    throw new Error(`switchCard: id "${o.id}" is not a valid id`);
  const id = o.id ?? `toon-switch-card-${++uid}`;
  const word = { lab: o.labels?.lab?.trim() || "Lab", cloud: o.labels?.cloud?.trim() || "Cloud" };
  const why = o.reason?.trim() ? ` aria-describedby="${id}-reason"` : "";
  const side = (pl, state) => {
    const on = o.active === pl;
    return `<button type="button" class="toon-switch-card-side toon-switch-card-${state}" id="${id}-${pl}" aria-pressed="${on ? "true" : "false"}" data-toon-switch="${esc(o.name)}"${on ? "" : ` data-toon-switch-to="${pl}"`}${on ? "" : `${o.canSwitch ? "" : ' aria-disabled="true"'}${why}`}>` + `<span class="toon-switch-card-where">${esc(word[pl])}</span><span class="toon-switch-card-state"><span aria-hidden="true">${STATE_GLYPH[state]}</span> ${state === "ok" ? "Up" : state === "down" ? "Down" : "Unknown"}</span>` + `${on ? '<span class="toon-switch-card-serving">Serving</span>' : ""}</button>`;
  };
  const tags = `${o.dataClass?.trim() ? chip(o.dataClass.trim()) : ""}${o.pinned ? ' <span class="toon-badge toon-badge-violet">Pinned</span>' : ""}`;
  return `<div class="toon-switch-card" role="group" aria-labelledby="${id}-name"><div class="toon-switch-card-head"><b class="toon-switch-card-name" id="${id}-name">${esc(o.name)}</b>${tags ? `<span class="toon-switch-card-tags">${tags}</span>` : ""}</div>` + `<div class="toon-switch-card-sides">${side("lab", o.labState)}${side("cloud", o.cloudState)}</div>${o.reason?.trim() ? `<p class="toon-switch-card-reason" id="${id}-reason">${esc(o.reason.trim())}</p>` : ""}</div>`;
};
var gearPath = (cx, cy, rOut, rIn, teeth, hole) => {
  const step = Math.PI * 2 / teeth;
  const pt = (a, r) => `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
  let d = "";
  for (let i = 0;i < teeth; i++) {
    const a = i * step;
    d += `${i === 0 ? "M" : "L"}${pt(a - step * 0.28, rIn)}L${pt(a - step * 0.16, rOut)}L${pt(a + step * 0.16, rOut)}L${pt(a + step * 0.28, rIn)}`;
  }
  return `${d}ZM${(cx + hole).toFixed(2)} ${cy}a${hole} ${hole} 0 1 0 ${-hole * 2} 0a${hole} ${hole} 0 1 0 ${hole * 2} 0Z`;
};
var gears = (o = {}) => {
  if (o.spin !== undefined && o.spin !== "active" && o.spin !== "always")
    throw new Error(`gears: unknown spin "${String(o.spin)}": use active or always`);
  const cls = `toon-gears${o.spin === "always" ? " toon-gears-always" : ""}${o.cls ? ` ${esc(o.cls)}` : ""}`;
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">` + `<path class="toon-gear toon-gear-big" fill-rule="evenodd" d="${gearPath(15, 25, 13, 10, 8, 4)}"/>` + `<path class="toon-gear toon-gear-small" fill-rule="evenodd" d="${gearPath(30, 11, 9, 6.8, 6, 2.8)}"/></svg>`;
};
var settingsMenu = (o) => {
  if (!ID_RE.test(o.id))
    throw new Error(`settingsMenu: id "${o.id}" is not a valid id`);
  if (!Array.isArray(o.items) || o.items.length === 0)
    throw new Error("settingsMenu: pass at least one item");
  const label = esc((o.label ?? "Settings").trim() || "Settings");
  const items = o.items.map((it) => {
    if (!it.label?.trim() || !it.href?.trim())
      throw new Error("settingsMenu: each item needs a label and an href");
    if (!/^(#|\/|\?|\.\.?\/|https?:|mailto:|tel:)/i.test(it.href.replace(/[\u0000-\u0020]/g, "")))
      throw new Error("settingsMenu: an href must be a hash, a path, a query, or an http(s), mailto or tel link");
    return `<li><a class="toon-settings-item" href="${esc(it.href.trim())}"${it.current ? ' aria-current="page"' : ""}>${esc(it.label.trim())}</a></li>`;
  }).join("");
  return `<details class="toon-settings${o.cls ? ` ${esc(o.cls)}` : ""}" id="${o.id}"><summary class="toon-settings-btn" aria-label="${label}">${gears({ spin: o.spin })}</summary>` + `<nav class="toon-settings-panel" aria-label="${label}"><ul>${items}</ul></nav></details>`;
};
var PALETTES = ["ink", "paper", "violet", "blue"];
var appbar = (o) => {
  if (!o.title?.trim())
    throw new Error("appbar: title is required");
  const mark = (o.mark ?? "PD").trim();
  if (!/^[A-Za-z0-9]{1,3}$/.test(mark))
    throw new Error("appbar: mark is one to three letters or digits");
  const level = o.heading ?? 1;
  if (![1, 2, 3].includes(level))
    throw new Error("appbar: heading is a level from 1 to 3");
  if (o.state !== undefined) {
    if (!Object.hasOwn(TILE_WORD, o.state.tone))
      throw new Error(`appbar: unknown state tone "${String(o.state.tone)}": use ok, warn, down or unknown`);
    if (!o.state.text?.trim())
      throw new Error("appbar: state text is required");
  }
  const state = o.state ? `<p class="toon-appbar-state toon-appbar-state-${o.state.tone}"><span aria-hidden="true">${TILE_GLYPH[o.state.tone]}</span> ${esc(o.state.text.trim())}</p>` : "";
  return `<header class="toon-appbar${o.cls ? " " + esc(o.cls) : ""}"><span class="toon-appbar-mark" aria-hidden="true">${esc(mark)}</span>` + `<div class="toon-appbar-text"><h${level} class="toon-appbar-title">${esc(o.title.trim())}</h${level}>${o.sub?.trim() ? `<p class="toon-appbar-sub">${esc(o.sub.trim())}</p>` : ""}</div>${state}</header>`;
};
var brief = (o) => {
  if (!Object.hasOwn(TILE_WORD, o.state))
    throw new Error(`brief: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.title?.trim())
    throw new Error("brief: title is required");
  const palette = o.palette ?? "ink";
  if (!PALETTES.includes(palette))
    throw new Error(`brief: unknown palette "${String(palette)}": use ${PALETTES.join(", ")}`);
  if (o.id !== undefined && !ID_RE.test(o.id))
    throw new Error(`brief: id "${o.id}" is not a valid id`);
  if (o.count !== undefined && !/^.{1,4}$/u.test(o.count.trim()))
    throw new Error("brief: count is one to four characters");
  const count = o.count?.trim() ? `<span class="toon-brief-count" aria-hidden="true">${esc(o.count.trim())}</span>` : "";
  return `<div class="toon-brief toon-brief-${palette} toon-brief-${o.state}${o.cls ? " " + esc(o.cls) : ""}"${o.id ? ` id="${o.id}"` : ""}>` + `<p class="toon-brief-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</p>` + `<p class="toon-brief-title">${esc(o.title.trim())}</p>${o.body?.trim() ? `<p class="toon-brief-body">${esc(o.body.trim())}</p>` : ""}${count}</div>`;
};
var statusRow = (o) => {
  if (!Object.hasOwn(TILE_WORD, o.state))
    throw new Error(`statusRow: unknown state "${String(o.state)}": use ok, warn, down or unknown`);
  if (!o.lead?.trim())
    throw new Error("statusRow: lead is required");
  if (!o.title?.trim())
    throw new Error("statusRow: title is required");
  if (o.href && o.action)
    throw new Error("statusRow: a row with an action is not a link: pass href or action, not both");
  if (o.href !== undefined && !/^(?:#|\?|\/(?!\/)|https?:\/\/|[^:/?#]+(?:[/?#]|$))/i.test(o.href.replace(/[\u0000-\u0020]/g, "")))
    throw new Error("statusRow: href must be a fragment, a path, a relative link or an http(s) link");
  const tone = o.iconTone ?? "blue";
  const icon = o.icon ? `<span class="toon-srow-icon toon-srow-icon-${toneOf(tone)}" aria-hidden="true">${iconMarkup(o.icon)}</span>` : "";
  const state = `<span class="toon-srow-state"><span aria-hidden="true">${TILE_GLYPH[o.state]}</span> ${esc(o.stateText?.trim() || TILE_WORD[o.state])}</span>`;
  const body = `<span class="toon-srow-lead">${esc(o.lead.trim())} ${state}</span><b class="toon-srow-title">${esc(o.title.trim())}</b>` + `${o.sub?.trim() ? `<small class="toon-srow-sub">${esc(o.sub.trim())}</small>` : ""}${o.action ? `<span class="toon-srow-go">${o.action}</span>` : ""}` + `${o.visual ? `<span class="toon-srow-visual">${o.visual}</span>` : ""}${o.fact?.trim() ? `<span class="toon-srow-fact">${esc(o.fact.trim())}</span>` : ""}`;
  const inner = `${icon}${body}`;
  const cls = `toon-srow toon-srow-${o.state}${o.icon ? "" : " toon-srow-plain"}`;
  return o.href ? `<div class="${cls}" role="listitem"><a class="toon-srow-link" href="${esc(o.href.trim())}">${inner}</a></div>` : `<div class="${cls}" role="listitem"><div class="toon-srow-inner">${inner}</div></div>`;
};
var cells = (o) => {
  if (!o.label?.trim())
    throw new Error("cells: label is required");
  if (!o.cells.length)
    throw new Error("cells: at least one cell is required");
  if (o.cells.length > 60)
    throw new Error("cells: at most 60 cells: group the readings into longer intervals");
  const n = { ok: 0, down: 0, unknown: 0 };
  for (const c of o.cells) {
    if (!Object.hasOwn(n, c))
      throw new Error(`cells: unknown state "${String(c)}": use ok, down or unknown`);
    n[c]++;
  }
  const said = [`${n.ok} of ${o.cells.length} ok`, n.down ? `${n.down} down` : "", n.unknown ? `${n.unknown} unknown` : ""].filter(Boolean).join(", ");
  return `<span class="toon-cells" role="img" aria-label="${esc(`${o.label.trim()}: ${said}`)}">${o.cells.map((c) => `<i class="toon-cells-${c}"></i>`).join("")}</span>`;
};
var cycle = (o) => {
  if (!o.label?.trim())
    throw new Error("cycle: label is required");
  for (const [k, v] of [["done", o.done], ["total", o.total], ["day", o.day], ["days", o.days]]) {
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0)
      throw new Error(`cycle: ${k} must be a number of 0 or more, got ${String(v)}`);
  }
  if (o.total <= 0 || o.days <= 0)
    throw new Error("cycle: total and days must be above 0");
  if (o.done > o.total)
    throw new Error(`cycle: done (${o.done}) is above total (${o.total})`);
  if (o.day < 1 || o.day > o.days)
    throw new Error(`cycle: day must be from 1 to ${o.days}, got ${o.day}`);
  if (!o.from?.trim() || !o.to?.trim())
    throw new Error("cycle: from and to dates are required");
  const pace = o.done / o.total >= o.day / o.days ? "on pace" : "behind";
  const text = `${o.done} of ${o.total} done, day ${o.day} of ${o.days}, ${pace}`;
  return `<span class="toon-cycle"><span class="toon-cycle-bar" role="meter" aria-label="${esc(o.label.trim())}" aria-valuemin="0" aria-valuenow="${o.done}" aria-valuemax="${o.total}" aria-valuetext="${esc(text)}">` + `${o.done > 0 ? `<span class="toon-cycle-fill" style="--w:${num(o.done / o.total * 100)}"></span>` : ""}<span class="toon-cycle-today" style="--at:${num(o.day / o.days * 100)}"></span></span>` + `<span class="toon-cycle-ends" aria-hidden="true"><span>${esc(o.from.trim())}</span><span>${esc(o.to.trim())}</span></span></span>`;
};
var DIAGRAM_KIND = {
  request: { word: "request" },
  redirect: { word: "redirect" },
  secret: { word: "secret read" }
};
var dnum = (v, what) => {
  if (typeof v !== "number" || !Number.isFinite(v))
    throw new Error(`diagram: ${what} must be a finite number`);
  return Math.round(v * 100) / 100;
};
var diagram = (o) => {
  if (!o.label?.trim())
    throw new Error("diagram: label is required");
  if (!Array.isArray(o.steps) || o.steps.length === 0 || o.steps.some((s) => !s?.trim()))
    throw new Error("diagram: steps are required, one non-blank sentence each");
  if (!Array.isArray(o.nodes) || o.nodes.length === 0)
    throw new Error("diagram: pass at least one node");
  const W = dnum(o.width, "width"), H = dnum(o.height, "height");
  const zones = (o.zones ?? []).map((z) => {
    if (!z.label?.trim())
      throw new Error("diagram: each zone needs a label");
    const x = dnum(z.x, "zone x"), y = dnum(z.y, "zone y"), w = dnum(z.w, "zone w"), h = dnum(z.h, "zone h");
    const tw = Math.round(z.label.length * 7.4 + 20);
    return `<g class="toon-diagram-zone${z.trusted ? " toon-diagram-zone-trusted" : ""}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><rect class="toon-diagram-zone-tag" x="${x + 12}" y="${y - 10}" width="${tw}" height="20" rx="4"/><text class="toon-diagram-zone-label" x="${x + 12 + tw / 2}" y="${y + 4}" text-anchor="middle">${esc(z.label.toUpperCase())}</text></g>`;
  }).join("");
  const nodes = o.nodes.map((n) => {
    if (!n.title?.trim())
      throw new Error("diagram: each node needs a title");
    const x = dnum(n.x, "node x"), y = dnum(n.y, "node y"), w = dnum(n.w, "node w"), h = dnum(n.h, "node h");
    const shape = n.shape ?? "box";
    if (!["box", "actor", "store"].includes(shape))
      throw new Error(`diagram: unknown node shape ${JSON.stringify(String(shape))}`);
    const rx = shape === "actor" ? h / 2 : 8;
    const ic = n.icon ? drawIcon(n.icon, {}).replace('<svg class="toon-icon"', `<svg class="toon-icon" x="${x + 12}" y="${y + h / 2 - 12}" width="24" height="24"`) : "";
    const tx = n.icon ? x + 46 : x + w / 2;
    const anchor = n.icon ? "start" : "middle";
    const mid = n.sub ? y + h / 2 - 3 : y + h / 2 + 5;
    return `<g class="toon-diagram-node toon-diagram-node-${shape}"><rect class="toon-diagram-node-shadow" x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${rx}"/><rect class="toon-diagram-node-face" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>${ic}<text class="toon-diagram-node-title" x="${tx}" y="${mid}" text-anchor="${anchor}">${esc(n.title)}</text>${n.sub ? `<text class="toon-diagram-node-sub" x="${tx}" y="${mid + 16}" text-anchor="${anchor}">${esc(n.sub)}</text>` : ""}</g>`;
  }).join("");
  const kinds = new Set;
  const edges = (o.edges ?? []).map((e) => {
    if (!Array.isArray(e.points) || e.points.length < 2)
      throw new Error("diagram: an edge needs two or more points");
    const kind = e.kind ?? "request";
    if (!Object.hasOwn(DIAGRAM_KIND, kind))
      throw new Error(`diagram: unknown edge kind ${JSON.stringify(String(kind))}`);
    kinds.add(kind);
    if (!Number.isInteger(e.n) || e.n < 1 || e.n > o.steps.length)
      throw new Error(`diagram: edge n must be a whole number from 1 to ${o.steps.length}, the number of steps`);
    const pts = e.points.map(([px, py]) => [dnum(px, "point x"), dnum(py, "point y")]);
    const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px} ${py}`).join("");
    const [bx, by] = pts[pts.length - 2], [tx, ty] = pts[pts.length - 1];
    const len = Math.hypot(tx - bx, ty - by) || 1;
    const ux = (tx - bx) / len, uy = (ty - by) / len;
    const head = `${tx},${ty} ${Math.round((tx - ux * 10 - uy * 6) * 100) / 100},${Math.round((ty - uy * 10 + ux * 6) * 100) / 100} ${Math.round((tx - ux * 10 + uy * 6) * 100) / 100},${Math.round((ty - uy * 10 - ux * 6) * 100) / 100}`;
    const [px0, py0] = pts[0], [px1, py1] = pts[1];
    const [ax, ay] = e.at ? [dnum(e.at[0], "at x"), dnum(e.at[1], "at y")] : [(px0 + px1) / 2, (py0 + py1) / 2];
    return `<g class="toon-diagram-edge toon-diagram-edge-${kind}"><path d="${d}"/><polygon points="${head}"/></g><g class="toon-diagram-badge"><circle cx="${ax}" cy="${ay}" r="14"/><text x="${ax}" y="${ay + 5}" text-anchor="middle">${e.n}</text></g>${e.label ? `<text class="toon-diagram-edge-label" x="${ax + 20}" y="${ay + 5}">${esc(e.label)}</text>` : ""}`;
  }).join("");
  const legend = o.legend === false || kinds.size === 0 ? "" : `<ul class="toon-diagram-legend" aria-label="Line kinds">${[...kinds].map((k) => `<li><svg viewBox="0 0 56 6" width="56" height="6" aria-hidden="true" focusable="false"><path class="toon-diagram-edge-${k}" d="M2 3H54"/></svg>${esc(DIAGRAM_KIND[k].word)}</li>`).join("")}</ul>`;
  const list = `<ol class="toon-diagram-steps" aria-label="${esc(o.label.trim())}, in words">${o.steps.map((s) => `<li>${esc(s.trim())}</li>`).join("")}</ol>`;
  return `<figure class="toon-diagram${o.cls ? " " + esc(o.cls) : ""}"><svg class="toon-diagram-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label.trim())}. The steps are listed below the picture." focusable="false">${zones}${edges}${nodes}</svg>${legend}${list}</figure>`;
};
var FLOW_ARROW = { request: "→", login: "→", redirect: "⇢", secret: "⋯→" };
var flowSteps = (steps, o) => {
  if (!o.label?.trim())
    throw new Error("flowSteps: label is required");
  if (!Array.isArray(steps) || steps.length === 0)
    throw new Error("flowSteps: pass at least one step");
  const items = steps.map((s, i) => {
    const to = Array.isArray(s.to) ? s.to : [s.to];
    if (!s.from?.trim() || to.length === 0 || to.some((t) => !t?.trim()) || !s.text?.trim())
      throw new Error("flowSteps: each step needs from, to and text");
    const kind = s.kind ?? "request";
    if (!Object.hasOwn(FLOW_ARROW, kind))
      throw new Error(`flowSteps: unknown kind ${JSON.stringify(String(kind))}`);
    const route = [s.from, ...to].map((n) => `<b>${esc(n)}</b>`).join(`<span class="toon-flow-arrow"><span aria-hidden="true">${FLOW_ARROW[kind]}</span><span class="toon-flow-to"> to </span></span>`);
    return `<li class="toon-flow-step"><span class="toon-flow-n" aria-hidden="true">${i + 1}</span><div><div class="toon-flow-route">${route}</div><p>${esc(s.text)} <span class="toon-flow-kind">${esc(kind === "secret" ? "secret read" : kind)}</span></p></div></li>`;
  }).join("");
  return `<ol class="toon-flow${o.cls ? " " + esc(o.cls) : ""}" role="list" aria-label="${esc(o.label.trim())}">${items}</ol>`;
};
var GLANCE_TONES = ["red", "blue", "violet", "ok"];
var glanceTone = (who, t) => {
  if (!GLANCE_TONES.includes(t))
    throw new Error(`${who}: unknown tone "${t}": use ${GLANCE_TONES.join(", ")}`);
  return t;
};
var ring = (o) => {
  if (!o.label?.trim())
    throw new Error("ring: label is required");
  for (const [k, v] of [["value", o.value], ["total", o.total]]) {
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0)
      throw new Error(`ring: ${k} must be a number of 0 or more, got ${String(v)}`);
  }
  if (o.total <= 0)
    throw new Error("ring: total must be above 0");
  if (o.value > o.total)
    throw new Error(`ring: value (${o.value}) is above total (${o.total})`);
  const size = o.size ?? "md";
  if (!["sm", "md", "lg"].includes(size))
    throw new Error(`ring: unknown size "${String(size)}": use sm, md or lg`);
  const tone = glanceTone("ring", o.tone ?? "blue");
  const text = (o.text ?? String(o.value)).trim();
  if (!text || text.length > 4)
    throw new Error("ring: text must be one to four characters");
  const arc = num(o.value / o.total * 100);
  return `<span class="toon-ring toon-ring-${size} toon-ring-${tone}" role="meter" aria-label="${esc(o.label.trim())}" aria-valuemin="0" aria-valuenow="${o.value}" aria-valuemax="${o.total}" aria-valuetext="${esc(`${o.value} of ${o.total}`)}">` + `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="toon-ring-track" cx="20" cy="20" r="16"/>` + `${o.value > 0 ? `<circle class="toon-ring-arc" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${arc} 100" transform="rotate(-90 20 20)"/>` : ""}</svg>` + `<span class="toon-ring-text" aria-hidden="true">${esc(text)}</span></span>`;
};
var TIMELINE = {
  down: { glyph: "✕", word: "Down" },
  warn: { glyph: "!", word: "Needs you" },
  ok: { glyph: "✓", word: "Ok" },
  info: { glyph: "•", word: "Note" }
};
var timeline = (o) => {
  if (!o.label?.trim())
    throw new Error("timeline: label is required");
  if (!o.events.length)
    throw new Error("timeline: at least one event is required");
  if (o.events.length > 12)
    throw new Error("timeline: at most 12 events: show the newest and link to the rest");
  const items = o.events.map((e) => {
    if (!e.at?.trim())
      throw new Error("timeline: at is required");
    if (!e.text?.trim())
      throw new Error("timeline: text is required");
    const state = e.state ?? "info";
    if (!Object.hasOwn(TIMELINE, state))
      throw new Error(`timeline: unknown state "${String(state)}": use down, warn, ok or info`);
    const t = TIMELINE[state];
    const dt = e.datetime?.trim() ? ` datetime="${esc(e.datetime.trim())}"` : "";
    return `<li class="toon-timeline-item toon-timeline-${state}"><time class="toon-timeline-at"${dt}>${esc(e.at.trim())}</time>` + `<span class="toon-timeline-mark" aria-hidden="true">${t.glyph}</span><span class="toon-timeline-text"><span class="toon-timeline-word">${t.word}: </span>${esc(e.text.trim())}</span></li>`;
  });
  return `<ol class="toon-timeline" role="list" aria-label="${esc(o.label.trim())}">${items.join("")}</ol>`;
};
var glance = (o) => {
  if (!o.label?.trim())
    throw new Error("glance: label is required");
  const size = o.size ?? "sm";
  if (!["sm", "md", "lg"].includes(size))
    throw new Error(`glance: unknown size "${String(size)}": use sm, md or lg`);
  const palette = o.palette ?? "paper";
  if (!["paper", "ink", "auto"].includes(palette))
    throw new Error(`glance: unknown palette "${String(palette)}": use paper, ink or auto`);
  if (!o.value?.trim() && !o.body?.trim())
    throw new Error("glance: pass a value, a body or both");
  const tone = o.tone ? ` toon-glance-value-${glanceTone("glance", o.tone)}` : "";
  const value = o.value?.trim() ? `<p class="toon-glance-value${tone}">${esc(o.value.trim())}</p>` : "";
  const detail = o.detail?.trim() ? `<p class="toon-glance-detail">${esc(o.detail.trim())}</p>` : "";
  const body = o.body?.trim() ? `<div class="toon-glance-body">${o.body}</div>` : "";
  const cls = o.cls?.trim() ? ` ${esc(o.cls.trim())}` : "";
  return `<div class="toon-glance toon-glance-${size} toon-glance-${palette}${cls}" role="group" aria-label="${esc(o.label.trim())}">` + `<p class="toon-glance-label" aria-hidden="true">${esc(o.label.trim())}</p>${value}${detail}${body}</div>`;
};
var viewer3d = (o) => {
  for (const k of ["label", "model", "still", "alt", "summary"])
    if (!o[k]?.trim())
      throw new Error(`viewer3d: ${k} is required`);
  for (const k of ["width", "height"]) {
    if (!Number.isInteger(o[k]) || o[k] <= 0)
      throw new Error(`viewer3d: ${k} must be a whole number above 0, got ${String(o[k])}`);
  }
  const start = o.start ?? "tap";
  if (start !== "tap" && start !== "visible")
    throw new Error(`viewer3d: unknown start "${String(start)}": use tap or visible`);
  const fps = o.fps ?? 30;
  if (!Number.isInteger(fps) || fps < 15 || fps > 60)
    throw new Error(`viewer3d: fps must be a whole number from 15 to 60, got ${String(fps)}`);
  const label = esc(o.label.trim());
  return `<figure class="toon-viewer3d${o.cls ? " " + esc(o.cls) : ""}" data-toon-viewer3d="${start}" data-model="${esc(o.model.trim())}" data-fps="${fps}">` + `<div class="toon-viewer3d-stage" style="aspect-ratio:${o.width} / ${o.height}">` + `<img class="toon-viewer3d-still" src="${esc(o.still.trim())}" alt="${esc(o.alt.trim())}" width="${o.width}" height="${o.height}" decoding="async">` + `<canvas class="toon-viewer3d-canvas" hidden></canvas></div>` + `<div class="toon-viewer3d-bar" role="group" aria-label="3D controls for ${label}">` + `<button type="button" class="toon-btn toon-viewer3d-go" data-toon-viewer3d-go hidden>Explore in 3D</button>` + `<button type="button" class="toon-btn toon-btn-paper toon-viewer3d-pause" data-toon-viewer3d-pause aria-pressed="false" hidden>Pause</button>` + `<button type="button" class="toon-btn toon-btn-paper toon-viewer3d-reset" data-toon-viewer3d-reset hidden>Reset view</button></div>` + `<p class="toon-viewer3d-status" role="status"></p>` + `<figcaption class="toon-viewer3d-caption">${label}</figcaption>` + `<details class="toon-viewer3d-text"><summary>Read it as text</summary><p>${esc(o.summary.trim())}</p></details></figure>`;
};
export {
  BADGE,
  HEX,
  HEX_TEXT,
  ICON_NAMES,
  PAIR,
  appbar,
  badge,
  bars,
  barsKey,
  brief,
  buildBadge,
  burst,
  button,
  caseList,
  cells,
  chartTable,
  chip,
  cycle,
  deck,
  delta,
  diagram,
  disclosure,
  esc,
  figure,
  fitSize,
  flowSteps,
  gears,
  glance,
  icon,
  kicker,
  letters,
  line,
  list,
  masthead,
  meter,
  meters,
  pager,
  portrait,
  readout,
  ring,
  row,
  scale,
  scaleAxis,
  segmented,
  settingsMenu,
  sfx,
  shot,
  skipLink,
  spark,
  speedLines,
  stat,
  statusRow,
  statusTile,
  steps,
  strip,
  switchCard,
  switchRow,
  tabbar,
  tabpanel,
  timeline,
  toggle,
  uptime,
  verdict,
  viewer3d
};
