import { type IconTheme } from './icon-themes.ts';
/** The icon theme in force on an element: its own or its nearest ancestor's `data-icon-theme`, else the default. */
export declare function iconTheme(el?: Element): IconTheme;
/**
 * Switches the icon theme for a page, or for one subtree when you pass an element. A name that is not in `ICON_THEMES` throws.
 * On the page root the choice is kept in `localStorage`, and `initToonish` restores it. Storage can be blocked, so a failure to save is not an error.
 */
export declare function setIconTheme(theme: IconTheme, el?: Element): void;
export declare function initToonish(root?: Document): void;
