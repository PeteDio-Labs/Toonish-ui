// The contract between the kit's 3D viewer shell (viewer3d() in markup.ts, initViewer3d in behaviour.ts) and a 3D engine.
// The kit holds no 3D code of its own: an engine loads on demand, so a page that never starts a view never downloads one.

/** What the shell gives an engine when the reader starts a view. */
export interface Viewer3dMount {
  /** The canvas to draw on. The shell shows it and hides the still. */
  canvas: HTMLCanvasElement;
  /** The URL of the model, from the figure's `data-model`. */
  model: string;
  /** The most frames a second to draw. */
  fps: number;
  /** True when the reader asked for reduced motion. The engine must not spin or ease the camera by itself, and draws only when the reader moves it. */
  reducedMotion: boolean;
  /** The colours to draw with, read from the page's tokens: the stage floor, its grid and the accent and state hues. */
  colours: Viewer3dColours;
}

export interface Viewer3dColours {
  floor: string;
  grid: string;
  blue: string;
  red: string;
  yellow: string;
  violet: string;
  green: string;
}

/** A running view. Every method may be called more than once, in any order. */
export interface Viewer3dHandle {
  /** Start drawing. Called when the viewer is on screen, the tab is visible and the reader has not paused it. */
  start(): void;
  /** Stop drawing and cancel every pending frame. Called off screen, in a hidden tab and on Pause. */
  stop(): void;
  /** Return the camera to where it began. */
  reset(): void;
  /** Free the renderer, the geometry and the listeners. */
  dispose(): void;
  /** Optional. The reader's motion preference changed while the view was open: stop or allow automatic motion. */
  setReducedMotion?(on: boolean): void;
}

/** A 3D engine. `mount` resolves when the model has loaded and rejects when the engine or the model fails. */
export interface Viewer3dEngine {
  mount(opts: Viewer3dMount): Promise<Viewer3dHandle>;
}

// The loader lives on globalThis, so `dist/toonish.js` and an import of `toonish-ui` on the same page share one registration.
const KEY = Symbol.for('toonish.viewer3d');
type Slot = { [KEY]?: () => Promise<Viewer3dEngine> };

/**
 * Registers the engine the viewers on this page use. Pass a function that imports the engine, so the engine loads only when a reader starts a view:
 * `registerViewer3d(() => import('toonish-ui/viewer3d-three').then((m) => m.threeEngine))`. Call it before the reader presses the button.
 */
export function registerViewer3d(load: () => Promise<Viewer3dEngine>): void {
  (globalThis as Slot)[KEY] = load;
}

/** The registered loader, or undefined. The shell reads it. */
export const viewer3dLoader = (): (() => Promise<Viewer3dEngine>) | undefined => (globalThis as Slot)[KEY];
