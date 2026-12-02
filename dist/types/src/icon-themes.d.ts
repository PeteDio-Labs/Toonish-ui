export declare const ICON_THEMES: readonly ['line', 'comic'];
export type IconTheme = (typeof ICON_THEMES)[number];
/** The theme a page gets when no ancestor sets `data-icon-theme`. */
export declare const DEFAULT_ICON_THEME: IconTheme;
/** The attribute a theme is set with, on `<html>` or on any ancestor that should have its own look. */
export declare const ICON_THEME_ATTR = "data-icon-theme";
