// Entry for dist/toonish.js: run the behaviour as soon as the DOM is ready.
import { initToonish } from './behaviour.ts';
import { registerViewer3d } from './viewer3d.ts';

// A page that loads this script with <script src> has no import to reach `registerViewer3d` through, so the script offers it here.
(globalThis as { toonish?: { registerViewer3d: typeof registerViewer3d } }).toonish = { registerViewer3d };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initToonish());
else initToonish();
