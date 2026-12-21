// The three.js engine for the 3D viewer shell. `three` is an optional peer dependency and is never bundled: this module imports it only
// when `mount` runs, so a page that never starts a view downloads no three.js. Register it with
// `registerViewer3d(() => import('toonish-ui/viewer3d-three').then((m) => m.threeEngine))`.
//
// Phone first: the pixel ratio is capped at 2, drawing is capped at `fps`, nothing draws while stopped, there is no shadow map, and a one-finger drag
// orbits while a vertical swipe still scrolls the page: OrbitControls sets `touch-action: none` on its canvas, so this engine sets `pan-y` back after it connects.
// The wheel and pinch do not zoom, so a wheel over the canvas cannot trap a page scroll: zoom is the plus and minus keys.
import type { Viewer3dEngine, Viewer3dHandle, Viewer3dMount } from './viewer3d.ts';

const KEY_STEP = 0.12; // radians per arrow key press
const ZOOM_STEP = 0.9;

export const threeEngine: Viewer3dEngine = {
  async mount(o: Viewer3dMount): Promise<Viewer3dHandle> {
    const [THREE, { GLTFLoader }, { OrbitControls }, { MeshoptDecoder }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('three/examples/jsm/controls/OrbitControls.js'),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    ]);

    // Load the model first: a failed load then leaves no renderer or GL context behind.
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(o.model);

    const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(o.colours.floor);
    scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(o.colours.grid), 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(3, 6, 4);
    scene.add(sun);
    const grid = new THREE.GridHelper(20, 20, new THREE.Color(o.colours.grid), new THREE.Color(o.colours.grid));
    scene.add(grid);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    scene.add(gltf.scene);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z, 0.001);
    grid.position.y = box.min.y;
    const home = { pos: new THREE.Vector3(centre.x + radius * 1.1, centre.y + radius * 0.9, centre.z + radius * 1.6), target: centre.clone() };

    let dirty = true;
    let raf = 0;
    let last = 0;
    let running = false;
    const controls = new OrbitControls(camera, o.canvas);
    controls.enableDamping = !o.reducedMotion;
    controls.enablePan = false;
    controls.enableZoom = false;
    o.canvas.style.touchAction = 'pan-y'; // OrbitControls set none on connect; restore the page scroll
    controls.autoRotate = !o.reducedMotion;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = radius * 0.6;
    controls.maxDistance = radius * 4;
    controls.maxPolarAngle = Math.PI * 0.49;
    // The home view fits the whole model in the frame at the frame's own shape. A tall stack in a wide frame needs a closer
    // camera than a fixed multiple of the model's size gives, so find the nearest distance that keeps every corner of the box
    // inside 90% of the frame.
    const corners = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => new THREE.Vector3(x ? box.max.x : box.min.x, y ? box.max.y : box.min.y, z ? box.max.z : box.min.z))));
    const fitHome = () => {
      const dir = home.pos.clone().sub(home.target).normalize();
      const probe = camera.clone();
      const inside = (t: number) => {
        probe.position.copy(home.target).addScaledVector(dir, t);
        probe.lookAt(home.target);
        probe.updateMatrixWorld(true);
        probe.updateProjectionMatrix();
        return corners.every((c) => { const p = c.clone().project(probe); return Math.abs(p.x) <= 0.9 && Math.abs(p.y) <= 0.9 && p.z < 1; });
      };
      let lo = radius * 0.3;
      let hi = radius * 4;
      if (!inside(hi)) return;
      for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inside(mid)) hi = mid; else lo = mid; }
      home.pos.copy(home.target).addScaledVector(dir, hi);
    };
    const reset = () => { fitHome(); camera.position.copy(home.pos); controls.target.copy(home.target); controls.update(); dirty = true; drawOnce(); };
    // A paused or off-screen view still answers a key press with one frame.
    const drawOnce = () => { if (!running && dirty) { renderer.render(scene, camera); dirty = false; } };

    o.canvas.tabIndex = 0;
    o.canvas.setAttribute('role', 'img');
    o.canvas.setAttribute('aria-label', '3D model. Arrow keys turn it, plus and minus zoom, 0 resets. The text version below describes the same model.');
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || (e.ctrlKey && !e.getModifierState('AltGraph')) || (e.altKey && !e.getModifierState('AltGraph'))) return; // keep the browser's own zoom keys; AltGr types + and =
      const k = e.key;
      const off = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      if (k === 'ArrowLeft') sph.theta -= KEY_STEP;
      else if (k === 'ArrowRight') sph.theta += KEY_STEP;
      else if (k === 'ArrowUp') sph.phi = Math.max(0.1, sph.phi - KEY_STEP);
      else if (k === 'ArrowDown') sph.phi = Math.min(controls.maxPolarAngle, sph.phi + KEY_STEP);
      else if (k === '+' || k === '=') sph.radius = Math.max(controls.minDistance, sph.radius * ZOOM_STEP);
      else if (k === '-') sph.radius = Math.min(controls.maxDistance, sph.radius / ZOOM_STEP);
      else if (k === '0') { reset(); e.preventDefault(); return; }
      else return;
      e.preventDefault();
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph));
      controls.update();
      dirty = true;
      drawOnce();
    };
    o.canvas.addEventListener('keydown', onKey);

    const resize = () => {
      const w = o.canvas.clientWidth || 1;
      const h = o.canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirty = true;
      drawOnce(); // setSize clears the buffer, so a paused view redraws once
    };
    const ro = new ResizeObserver(resize);
    ro.observe(o.canvas);

    const gap = 1000 / o.fps;
    controls.addEventListener('change', () => { dirty = true; });
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < gap) return;
      last = t;
      controls.update();
      // Reduced motion draws only after the reader moves the camera; otherwise the auto-rotate keeps it dirty.
      if (!dirty && !controls.autoRotate) return;
      renderer.render(scene, camera);
      dirty = false;
    };
    resize();
    reset();

    return {
      start() { if (running) return; running = true; dirty = true; raf = requestAnimationFrame(frame); },
      stop() { running = false; cancelAnimationFrame(raf); },
      reset,
      setReducedMotion(on: boolean) { controls.autoRotate = !on; controls.enableDamping = !on; dirty = true; },
      dispose() {
        running = false;
        cancelAnimationFrame(raf);
        ro.disconnect();
        o.canvas.removeEventListener('keydown', onKey);
        controls.dispose();
        scene.traverse((n) => {
          const m = n as import('three').Mesh;
          m.geometry?.dispose?.();
          const mat = m.material as import('three').Material | import('three').Material[] | undefined;
          (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
        });
        renderer.dispose();
      },
    };
  },
};
