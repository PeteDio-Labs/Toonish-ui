// src/viewer3d-three.ts
var KEY_STEP = 0.12;
var ZOOM_STEP = 0.9;
var threeEngine = {
  async mount(o) {
    const [THREE, { GLTFLoader }, { OrbitControls }, { MeshoptDecoder }] = await Promise.all([
      import("three"),
      import("three/examples/jsm/loaders/GLTFLoader.js"),
      import("three/examples/jsm/controls/OrbitControls.js"),
      import("three/examples/jsm/libs/meshopt_decoder.module.js")
    ]);
    const loader = new GLTFLoader;
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(o.model);
    const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene;
    scene.background = new THREE.Color(o.colours.floor);
    scene.add(new THREE.HemisphereLight(16777215, new THREE.Color(o.colours.grid), 1.6));
    const sun = new THREE.DirectionalLight(16777215, 1.4);
    sun.position.set(3, 6, 4);
    scene.add(sun);
    const grid = new THREE.GridHelper(20, 20, new THREE.Color(o.colours.grid), new THREE.Color(o.colours.grid));
    scene.add(grid);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    scene.add(gltf.scene);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3);
    const centre = box.getCenter(new THREE.Vector3);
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
    o.canvas.style.touchAction = "pan-y";
    controls.autoRotate = !o.reducedMotion;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = radius * 0.6;
    controls.maxDistance = radius * 4;
    controls.maxPolarAngle = Math.PI * 0.49;
    const corners = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => new THREE.Vector3(x ? box.max.x : box.min.x, y ? box.max.y : box.min.y, z ? box.max.z : box.min.z))));
    const fitHome = () => {
      const dir = home.pos.clone().sub(home.target).normalize();
      const probe = camera.clone();
      const inside = (t) => {
        probe.position.copy(home.target).addScaledVector(dir, t);
        probe.lookAt(home.target);
        probe.updateMatrixWorld(true);
        probe.updateProjectionMatrix();
        return corners.every((c) => {
          const p = c.clone().project(probe);
          return Math.abs(p.x) <= 0.9 && Math.abs(p.y) <= 0.9 && p.z < 1;
        });
      };
      let lo = radius * 0.3;
      let hi = radius * 4;
      if (!inside(hi))
        return;
      for (let i = 0;i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (inside(mid))
          hi = mid;
        else
          lo = mid;
      }
      home.pos.copy(home.target).addScaledVector(dir, hi);
    };
    const reset = () => {
      fitHome();
      camera.position.copy(home.pos);
      controls.target.copy(home.target);
      controls.update();
      dirty = true;
      drawOnce();
    };
    const drawOnce = () => {
      if (!running && dirty) {
        renderer.render(scene, camera);
        dirty = false;
      }
    };
    o.canvas.tabIndex = 0;
    o.canvas.setAttribute("role", "img");
    o.canvas.setAttribute("aria-label", "3D model. Arrow keys turn it, plus and minus zoom, 0 resets. The text version below describes the same model.");
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey && !e.getModifierState("AltGraph") || e.altKey && !e.getModifierState("AltGraph"))
        return;
      const k = e.key;
      const off = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(off);
      if (k === "ArrowLeft")
        sph.theta -= KEY_STEP;
      else if (k === "ArrowRight")
        sph.theta += KEY_STEP;
      else if (k === "ArrowUp")
        sph.phi = Math.max(0.1, sph.phi - KEY_STEP);
      else if (k === "ArrowDown")
        sph.phi = Math.min(controls.maxPolarAngle, sph.phi + KEY_STEP);
      else if (k === "+" || k === "=")
        sph.radius = Math.max(controls.minDistance, sph.radius * ZOOM_STEP);
      else if (k === "-")
        sph.radius = Math.min(controls.maxDistance, sph.radius / ZOOM_STEP);
      else if (k === "0") {
        reset();
        e.preventDefault();
        return;
      } else
        return;
      e.preventDefault();
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph));
      controls.update();
      dirty = true;
      drawOnce();
    };
    o.canvas.addEventListener("keydown", onKey);
    const resize = () => {
      const w = o.canvas.clientWidth || 1;
      const h = o.canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirty = true;
      drawOnce();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(o.canvas);
    const gap = 1000 / o.fps;
    controls.addEventListener("change", () => {
      dirty = true;
    });
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      if (t - last < gap)
        return;
      last = t;
      controls.update();
      if (!dirty && !controls.autoRotate)
        return;
      renderer.render(scene, camera);
      dirty = false;
    };
    resize();
    reset();
    return {
      start() {
        if (running)
          return;
        running = true;
        dirty = true;
        raf = requestAnimationFrame(frame);
      },
      stop() {
        running = false;
        cancelAnimationFrame(raf);
      },
      reset,
      setReducedMotion(on) {
        controls.autoRotate = !on;
        controls.enableDamping = !on;
        dirty = true;
      },
      dispose() {
        running = false;
        cancelAnimationFrame(raf);
        ro.disconnect();
        o.canvas.removeEventListener("keydown", onKey);
        controls.dispose();
        scene.traverse((n) => {
          const m = n;
          m.geometry?.dispose?.();
          const mat = m.material;
          (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
        });
        renderer.dispose();
      }
    };
  }
};
export {
  threeEngine
};
