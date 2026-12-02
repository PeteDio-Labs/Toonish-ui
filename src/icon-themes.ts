// The icon themes the kit ships. A theme is a name here and one CSS block in src/components.css that sets the
// `--toon-icon-*` variables. To add a theme, such as a manga or golden-age set, add its name here, add its CSS block
// and a case in test/fixture.ts. See "Icons" in docs/components.md.
export const ICON_THEMES = ['line', 'comic'] as const;
export type IconTheme = (typeof ICON_THEMES)[number];
/** The theme a page gets when no ancestor sets `data-icon-theme`. */
export const DEFAULT_ICON_THEME: IconTheme = 'line';
/** The attribute a theme is set with, on `<html>` or on any ancestor that should have its own look. */
export const ICON_THEME_ATTR = 'data-icon-theme';
