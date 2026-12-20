// The three.js engine for the 3D viewer shell. `three` is an optional peer dependency and is never bundled: this module imports it only
// when `mount` runs, so a page that never starts a view downloads no three.js. Register it with
// `registerViewer3d(() => import('toonish-ui/viewer3d-three').then((m) => m.threeEngine))`.
//
// Phone first: the pixel ratio is capped at 2, drawing is capped at `fps`, nothing draws while stopped, there is no shadow map, and a one-finger drag
// orbits while a vertical swipe still scrolls the page (the canvas sets `touch-action: pan-y`, and OrbitControls takes only horizontal drags there).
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
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(o.model);
    scene.add(gltf.scene);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z, 0.001);
    grid.position.y = box.min.y;
    const home = { pos: new THREE.Vector3(centre.x + radius * 1.1, centre.y + radius * 0.9, centre.z + radius * 1.6), target: centre.clone() };

    const controls = new OrbitControls(camera, o.canvas);
    controls.enableDamping = !o.reducedMotion;
    controls.enablePan = false;
    controls.autoRotate = !o.reducedMotion;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = radius * 0.6;
    controls.maxDistance = radius * 4;
    controls.maxPolarAngle = Math.PI * 0.49;
    const reset = () => { camera.position.copy(home.pos); controls.target.copy(home.target); controls.update(); dirty = true; };

    o.canvas.tabIndex = 0;
    o.canvas.setAttribute('role', 'img');
    o.canvas.setAttribute('aria-label', '3D model. Arrow keys turn it, plus and minus zoom, 0 resets. The text version below describes the same model.');
    const onKey = (e: KeyboardEvent) => {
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
    };
    o.canvas.addEventListener('keydown', onKey);

    const resize = () => {
      const w = o.canvas.clientWidth || 1;
      const h = o.canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(o.canvas);

    let dirty = true;
    let raf = 0;
    let last = 0;
    let running = false;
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
