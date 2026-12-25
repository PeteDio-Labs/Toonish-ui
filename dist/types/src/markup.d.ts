export type Accent = 'blue' | 'red' | 'yellow' | 'violet';
export declare const esc: (s: string) => string;
export declare const HEX: Record<Accent, string>;
/** The accent at a depth that reads on paper: 3:1 or better for large text. The fills in HEX are 1.4 to 2.7:1 on paper. */
export declare const HEX_TEXT: Record<Accent, string>;
/** Shadow paired with each accent: never a complementary clash, never the fill's own colour. */
export declare const PAIR: Record<Accent, Accent>;
/** The badge class for an accent. Red is the base badge and has no modifier. */
export declare const BADGE: Record<Accent, string>;
/** A comic starburst, drawn once per accent: the shape behind a hero word or a figure. */
export declare const burst: (accent: Accent, cls?: string) => string;
/** Speed lines: a fan of yellow strokes behind a panel. Ink would vanish on the teal ground. */
export declare const speedLines: (cls?: string) => string;
export interface LettersOptions {
    live?: boolean;
    flat?: boolean; /** Use the deeper accent, which reads on paper. Default is the fill for the teal ground. */
    onPaper?: boolean;
    cls?: string;
    size?: number;
}
/**
 * Display type: a heavy sans in the accent colour. With `live`, the comic face with an ink outline and a short shadow in
 * the paired colour, for the logo and the hero. Each letter is its own span, so the kit's CSS can tilt them in turn.
 * The letters are hidden from assistive technology, because a browser reads a span per letter as separate letters.
 * A visually hidden span carries the text as written, so a screen reader and search get words.
 */
export declare const letters: (text: string, accent?: Accent, opts?: LettersOptions) => string;
/**
 * The largest font size, in px and at most `max`, at which the longest word of `value` fits in `avail` px.
 * Words wrap between spaces, so the longest word sets the width. The display face runs about 0.6em per character.
 */
export declare const fitSize: (value: string, max: number, avail: number) => number;
/** A figure on a paper card: the display type, flat and heavy. It shrinks as the value gets longer, so it stays inside the card. */
export declare const figure: (value: string, accent: Accent, max: number, avail: number) => string;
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
export declare const shot: (o: ShotOptions) => string;
/** A badge colour: an accent, or `paper` or `mist` for a neutral. */
export type Tone = Accent | 'paper' | 'mist';
/** A badge with an optional count, such as a status and how many items have it. */
export declare const badge: (text: string, tone?: Tone, count?: number) => string;
/** A small tag. */
export declare const chip: (text: string) => string;
/** A figure tile: label, value and an optional line of detail. Put tiles inside `<div class="toon-stats">`. */
export declare const stat: (label: string, value: string, detail?: string) => string;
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
/** A row for `list()`. It is a `listitem`, so the container must be `role="list"`. */
export declare const row: (o: RowOptions) => string;
export interface ListOptions {
    /** Names the list for a screen reader. Required. */
    label: string;
    cls?: string;
}
/** A panel of rows. A `div` with grid layout loses its list semantics in some readers, so the helper sets `role="list"`. Pass rows from `row()`. */
export declare const list: (rows: string[], o: ListOptions) => string;
export type ButtonKind = 'primary' | 'secondary' | 'accent' | 'danger';
/** Which accent a comic-theme icon fills with. It groups icons by what they are, so a diagram reads by kind. */
export type IconTone = 'ui' | 'actor' | 'service' | 'secure' | 'alert';
declare const ICONS: {
    readonly 'arrow-left': readonly ["ui", "<path d=\"M20 12H4M10 6l-6 6 6 6\"/>"];
    readonly 'arrow-right': readonly ["ui", "<path d=\"M4 12h16M14 6l6 6-6 6\"/>"];
    readonly plus: readonly ["ui", "<path d=\"M12 4v16M4 12h16\"/>"];
    readonly check: readonly ["ui", "<path d=\"M4 12.5l5 5L20 6.5\"/>"];
    readonly external: readonly ["ui", "<path d=\"M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9\"/>"];
    readonly redirect: readonly ["ui", "<path d=\"M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4\"/>"];
    readonly user: readonly ["actor", "<circle cx=\"12\" cy=\"8\" r=\"4\" %B/><path d=\"M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z\" %B/>"];
    readonly agent: readonly ["actor", "<rect x=\"5\" y=\"8\" width=\"14\" height=\"11\" rx=\"3\" %B/><path d=\"M12 8V5M3 12v4M21 12v4M9.5 16.5h5\"/><circle cx=\"12\" cy=\"3.7\" r=\"1.4\"/><circle cx=\"9\" cy=\"13\" r=\".6\"/><circle cx=\"15\" cy=\"13\" r=\".6\"/>"];
    readonly browser: readonly ["actor", "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\" %B/><path d=\"M3 9h18M6.5 6.5h.1M9.5 6.5h.1\"/>"];
    readonly service: readonly ["service", "<rect x=\"4\" y=\"4\" width=\"16\" height=\"6\" rx=\"1.5\" %B/><rect x=\"4\" y=\"14\" width=\"16\" height=\"6\" rx=\"1.5\" %B/><path d=\"M8 7h.1M8 17h.1M12 7h5M12 17h5\"/>"];
    readonly database: readonly ["service", "<path d=\"M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3z\" %B/><path d=\"M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3\"/>"];
    readonly cloud: readonly ["service", "<path d=\"M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.7 1.2A3.4 3.4 0 0117 18z\" %B/>"];
    readonly lab: readonly ["service", "<path d=\"M3 11l9-7 9 7v9H3z\" %B/><path d=\"M9 20v-6h6v6\"/>"];
    readonly tunnel: readonly ["service", "<path d=\"M3 20v-8a9 9 0 0118 0v8z\" %B/><path d=\"M8 20v-8a4 4 0 018 0v8\"/>"];
    readonly identity: readonly ["secure", "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\" %B/><circle cx=\"9\" cy=\"11\" r=\"2.2\"/><path d=\"M5.5 16.5c.6-2 2-2.8 3.5-2.8s2.9.8 3.5 2.8M15 10h4M15 14h3\"/>"];
    readonly vault: readonly ["secure", "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\" %B/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 9.5V12l1.8 1M6 20v1.5M18 20v1.5\"/>"];
    readonly lock: readonly ["secure", "<rect x=\"5\" y=\"11\" width=\"14\" height=\"9\" rx=\"2\" %B/><path d=\"M8 11V8a4 4 0 018 0v3M12 15v2\"/>"];
    readonly key: readonly ["secure", "<circle cx=\"8\" cy=\"15\" r=\"4\" %B/><path d=\"M11 12.2L20 3.2M17 6.2l3 3M14 9.2l2.5 2.5\"/>"];
    readonly shield: readonly ["secure", "<path d=\"M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z\" %B/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>"];
    readonly alert: readonly ["alert", "<path d=\"M12 3l10 18H2z\" %B/><path d=\"M12 10v5M12 18h.1\"/>"];
};
export type IconName = keyof typeof ICONS;
/** Every icon name, in drawing order. */
export declare const ICON_NAMES: IconName[];
export interface IconOptions {
    /** Which accent the comic theme fills the icon with. Defaults to the icon's own group. */
    tone?: IconTone;
    /** Gives the icon a role and a name. Leave it out for decoration, which is the usual case: the text beside the icon says it. */
    label?: string;
    /** Extra classes. */
    cls?: string;
}
export declare const icon: (name: IconName, o?: IconOptions) => string;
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
export declare const button: (o: ButtonOptions) => string;
/** A skip link: the first focusable element on the page, hidden until it takes focus. Point it at the id of `<main>`. */
export declare const skipLink: (target?: string, text?: string) => string;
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
/**
 * Stacked columns on one scale. Heights are percentages of `max`, so the CSS needs no script. Each column carries
 * an `aria-label` with its numbers, because the shapes alone do not say them.
 */
export declare const bars: (o: BarsOptions) => string;
export interface KickerOptions {
    /** A short link at the end of the row, such as "All case studies". */
    link?: {
        href: string;
        text: string;
        cls?: string;
    };
    /** Makes the label a heading of this level, so the section shows in the page outline. The number chip is then `aria-hidden`. */
    heading?: 2 | 3 | 4 | 5 | 6;
    cls?: string;
}
/** A section lead-in: a number chip, a short label, a rule to the right edge and an optional link. */
export declare const kicker: (num: string, label: string, o?: KickerOptions) => string;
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
export declare const strip: (cells: StripCell[], o?: StripOptions) => string;
export interface Step {
    title: string;
    body: string;
}
export interface StepsOptions {
    /** Names the list for a screen reader. */
    label?: string;
    cls?: string;
}
/** Numbered panels read in order, with a decorative arrow between them: right in a row, down when stacked. */
export declare const steps: (items: Step[], o?: StepsOptions) => string;
export interface SfxOptions {
    size?: 'sm' | 'lg';
    /** An outline only, low in contrast, for sitting behind content. */
    ghost?: boolean;
    /** A sticker on the top right corner of a `relative` parent, at every width. */
    corner?: boolean;
    cls?: string;
}
/**
 * A sound-effect word in the comic face, each letter turned, raised and sized by its index so it looks hand-lettered.
 * Decoration only: it is `aria-hidden`, so put real meaning in text elsewhere. Place it with `absolute` inside a `relative` parent.
 */
export declare const sfx: (text: string, accent?: Accent, opts?: SfxOptions) => string;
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
/**
 * A pile of cards you flip through on a phone, and a grid from `md` up. Pass each card as HTML: the helper wraps it and
 * does NOT escape it, because a card is markup you wrote, so escape any text you put in a card yourself. It does escape
 * `label` and every other string option. `initToonish` (dist/toonish.js) builds the pile; without script the cards
 * are a plain list and the controls stay hidden. Each card is a group labelled "1 of 3" and every card but the top one
 * is `inert` while the pile is on.
 */
export declare const deck: (cards: string[], o: DeckOptions) => string;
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
/**
 * A portrait on a themed vector backdrop. Pass any cut-out of a person (transparent PNG or WebP) and the kit draws a soft
 * radial gradient, a halftone corner and a ring behind it, so every portrait on a site shares one studio look.
 * The backdrop is SVG, so it stays sharp at any size and costs no image bytes. Size the figure with `cls` or its parent.
 */
export declare const portrait: (o: PortraitOptions) => string;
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
export declare const pager: (o: PagerOptions) => string;
/** Who owns an item. `a` is ink with a solid dot; `b` is violet with a ringed dot, so the shape changes as well as the colour. */
export type Owner = 'a' | 'b';
export interface DeltaOptions {
    /** Text after the number, such as "%". The spoken form says "points" when you give none. */
    unit?: string;
    /** Swap the colours for a measure where down is good. The glyph still says which way it moved. */
    invert?: boolean;
    /** Use the colours that read on the teal ground. The default reads on paper. */
    ground?: boolean;
}
/** A signed change such as "▲ 4", "▼ 32" or "· 0". The glyph is visible text, and `aria-label` says it aloud. Direction is never colour alone. */
export declare const delta: (n: number, o?: DeltaOptions) => string;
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
export declare const scale: (o: ScaleOptions) => string;
/** The axis row for a column of scales: 0, 25, 50, 75 and 100. It repeats what the page says, so it is hidden from a screen reader. */
export declare const scaleAxis: () => string;
export type MeterTone = 'blue' | 'red' | 'yellow' | 'violet' | 'mist' | 'green';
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
/** One value out of a maximum. The bar is `role="meter"`, named by the visible label. */
export declare const meter: (o: MeterOptions) => string;
export interface MetersOptions {
    /** Names the list for a screen reader. Required. */
    label: string;
    cls?: string;
}
/** A list of meters with ink dividers, for use inside a card. Pass options, or markup from `meter()`. */
export declare const meters: (items: (MeterOptions | string)[], o: MetersOptions) => string;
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
/**
 * A tab bar for a single-page app with up to five sections. `initToonish` wires it: a click switches panels, the arrow keys,
 * Home and End move between tabs, and the hash keeps the selected tab. Without script every panel shows and each tab is an in-page link.
 * Pair each tab with `tabpanel(id, html)`.
 */
export declare const tabbar: (tabs: TabSpec[], o: TabbarOptions) => string;
/** The panel for a tab made by `tabbar()`. It is labelled by that tab. `html` is markup you wrote and is not escaped. */
export declare const tabpanel: (id: string, html: string, cls?: string) => string;
export interface DisclosureOptions {
    /** Prefix for the ids. The panel takes it, and the button takes `<id>-btn`. Required. */
    id: string;
    /** A mono id for the row, such as "P-01". Required. */
    lead: string;
    title: string;
    /** A line of plain words under the title: what the row means, in muted type. It wraps, and a screen reader reads it with the row. */
    sub?: string;
    /** A badge after the title. Text, or text with a tone (default yellow). */
    badge?: string | {
        text: string;
        tone?: Tone;
    };
    /** A large figure at the end of the line. */
    value?: string | number;
    /** A short text at the end of the line, such as an age or a host. It is quieter than `value`, which is sized for a figure. Not with `value`. */
    note?: string;
    /** The signed change after the value. */
    delta?: number | (DeltaOptions & {
        value: number;
    });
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
export declare const disclosure: (o: DisclosureOptions) => string;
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
/** A small inline trend: an ink line, a dot per reading and a ringed last dot in the accent. Drawn for paper. */
export declare const spark: (values: number[], o: SparkOptions) => string;
export type UptimeState = 'ok' | 'down' | 'unknown';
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
export declare const uptime: (o: UptimeOptions) => string;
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
/**
 * A line chart for values over time, with a table of the same numbers. The key under the chart prints each series' latest
 * value, so the chart needs no hover. Points sit on an even category axis, one slot per distinct `x`, oldest first.
 */
export declare const line: (o: LineOptions) => string;
export type TileState = 'ok' | 'warn' | 'down' | 'unknown';
export interface StatusTileOptions {
    label: string;
    /** The reading. Leave it out, or pass `null`, when the state is `unknown`: the tile prints "no reading". */
    value?: string | null;
    /** The state: a glyph and a word as well as a colour. `unknown` is a state of its own and never reads as ok. */
    state: TileState;
    /** A change since the last reading. A number, or the options of `delta()`. */
    delta?: number | {
        value: number;
        unit?: string;
        invert?: boolean;
    };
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
export declare const statusTile: (o: StatusTileOptions) => string;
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
    labels?: {
        lab?: string;
        cloud?: string;
    };
    /** The id prefix. Default is generated. */
    id?: string;
}
/**
 * A service that runs in the lab or in the cloud: both sides next to each other, each with a state glyph and word and the age
 * of its reading, and a button to switch. The kit attaches no handler. The button carries `data-toon-switch` (the name) and
 * `data-toon-switch-to` (the side), and `aria-disabled` while `canSwitch` is false: the kit script drops a click on it.
 */
export declare const switchRow: (o: SwitchRowOptions) => string;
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
export declare const segmented: (o: SegmentedOptions) => string;
/** The tones of a case row's score and status chip. */
export type CaseTone = 'blue' | 'red' | 'yellow' | 'violet' | 'mist';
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
export declare const caseList: (o: CaseListOptions) => string;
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
export declare const toggle: (o: ToggleOptions) => string;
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
export declare const verdict: (o: VerdictOptions) => string;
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
export declare const readout: (text: string, o?: ReadoutOptions) => string;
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
export declare const buildBadge: (o?: BuildBadgeOptions) => string;
/** The key for `bars()`: one entry per tone, in words. A `hatch` entry draws the same hatch as its segment. */
export declare const barsKey: (items: {
    label: string;
    tone: Tone | 'hatch';
}[], o?: {
    label?: string;
}) => string;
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
export declare const chartTable: (o: ChartTableOptions) => string;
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
export declare const masthead: (o: MastheadOptions) => string;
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
    labels?: {
        lab?: string;
        cloud?: string;
    };
    /** The id prefix. Default is generated. */
    id?: string;
}
/**
 * A service that runs on one of two sides, as two buttons. The side that serves is pressed and filled: green when it is up,
 * red when it is down. The other side is a raised button that asks for the switch, or a dashed flat one with a reason when
 * a switch is refused. Each button says its side and its state with a glyph and a word. The kit attaches no handler: listen
 * for a click on `[data-toon-switch-to]`, and ignore the pressed one.
 */
export declare const switchCard: (o: SwitchCardOptions) => string;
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
export declare const gears: (o?: GearsOptions) => string;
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
export declare const settingsMenu: (o: SettingsMenuOptions) => string;
/** The four strip palettes. Each reads the `--toon-palette-<name>-*` tokens. */
export type Palette = 'ink' | 'paper' | 'violet' | 'blue';
export interface AppbarOptions {
    /** The page title. It is the page's `h1`. Required. */
    title: string;
    /** One mono line under the title, such as "Read 60 s ago". */
    sub?: string;
    /** One to three letters on the logo tile. Default "PD". It is decoration. */
    mark?: string;
    /** A pill at the end of the bar that says the state in words, such as "4 need you". */
    state?: {
        text: string;
        tone: TileState;
    };
    /** The level of the title. Default 1, because the bar leads the page. Pass 2 when the page already has an `h1`. */
    heading?: 1 | 2 | 3;
    cls?: string;
}
/**
 * The top bar of an app view: a logo tile, the title, one quiet line and a state pill. It is a `<header>`, and the title is the
 * page's `h1`. The pill's glyph is decoration and its words say the state.
 */
export declare const appbar: (o: AppbarOptions) => string;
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
export declare const brief: (o: BriefOptions) => string;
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
export declare const statusRow: (o: StatusRowOptions) => string;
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
export declare const cells: (o: CellsOptions) => string;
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
export declare const cycle: (o: CycleOptions) => string;
/** How a connector is drawn and spoken: a solid line, a dashed line or a dotted line. The kind is also text, so a line style is never the only cue. */
export type DiagramKind = 'request' | 'redirect' | 'secret';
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
/**
 * A diagram of nodes, zones and numbered connectors, as one inline `<svg>` plus an ordered list that says the same thing in words.
 * You place each shape: the helper draws, escapes and labels, and does not lay out. Colour is not the only cue: the line style,
 * the number and the words carry the meaning.
 */
export declare const diagram: (o: DiagramOptions) => string;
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
/**
 * A flow as numbered step cards: who talks to whom, then what is said. It is plain HTML, so it works in any browser and reads aloud
 * in order. The number is decoration because the list gives the order, and the kind is a word.
 */
export declare const flowSteps: (steps: FlowStep[], o: FlowStepsOptions) => string;
/** The colour of a ring, a glance figure or a timeline mark: `ok` is green, and green only ever says healthy. */
export type GlanceTone = 'red' | 'blue' | 'violet' | 'ok';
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
export declare const ring: (o: RingOptions) => string;
/** What happened at one moment. `down` and `warn` need you, `ok` is good news and `info` is a plain note. */
export type TimelineState = 'down' | 'warn' | 'ok' | 'info';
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
export declare const timeline: (o: TimelineOptions) => string;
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
export declare const glance: (o: GlanceOptions) => string;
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
export declare const viewer3d: (o: Viewer3dOptions) => string;
export {};
