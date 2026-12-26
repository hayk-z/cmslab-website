import {
  DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCrystal } from './model';
import type { Mode, Structure } from './data';

export async function mount(viewer: HTMLElement) {
  const canvas = viewer.querySelector('canvas')!;
  const selector = viewer.querySelector('select')!;
  const configurations = [...viewer.querySelectorAll<HTMLButtonElement>('[data-configuration]')];
  const tool = (name: string) => viewer.querySelector<HTMLButtonElement>(`[data-action="${name}"]`)!;
  const abort = new AbortController();
  const { signal } = abort;
  const fallback = () => {
    viewer.classList.add('unavailable');
    viewer.querySelector<HTMLElement>('.crystal-fallback')!.hidden = false;
    abort.abort();
  };

  // Keep a page restored from the back-forward cache usable.
  window.addEventListener('pagehide', e => { if (!e.persisted) abort.abort(); }, { signal });
  canvas.addEventListener('webglcontextlost', fallback, { signal });

  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return fallback();

    const structures = await Promise.all(configurations.map(async button => {
      const response = await fetch(button.value, { signal });
      if (!response.ok) throw new Error(`Structure request failed: ${response.status}`);
      const data: Structure = await response.json();
      if (data.configuration !== button.dataset.configuration) throw new Error('Configuration mismatch');
      return data;
    }));
    if (signal.aborted) return;

    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 90);
    camera.position.set(8, 11, 17.3);
    const scene = new Scene();
    const key = new DirectionalLight(0xfffaff, 2.25);
    key.position.set(-4, 7, 6);
    const rim = new DirectionalLight(0xe4efff, 1.3);
    rim.position.set(4, 2, -5);
    scene.add(new HemisphereLight(0xffffff, 0xb4c7ed, 1.5), key, rim);

    const orbit = new OrbitControls(camera, canvas);
    // OrbitControls defaults to "none". Leave vertical gestures for page scrolling.
    canvas.style.touchAction = 'pan-y';
    orbit.enablePan = false;
    orbit.rotateSpeed = 0.65;
    orbit.autoRotateSpeed = 0.48;
    orbit.minZoom = 0.65;
    orbit.maxZoom = 2.25;
    orbit.saveState();

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !motion.matches;
    let interacting = false;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let model: ReturnType<typeof createCrystal>;

    function schedule() {
      if (visible && !document.hidden && !frame && !signal.aborted) {
        frame = requestAnimationFrame(draw);
      }
    }

    function draw(now: number) {
      const rotating = playing && !interacting && visible && !document.hidden;
      if (rotating) {
        orbit.autoRotate = true;
        orbit.update(previous ? Math.min((now - previous) / 1000, 0.05) : 0);
        orbit.autoRotate = false;
      }
      previous = rotating ? now : 0;
      if (visible && !document.hidden) renderer.render(scene, camera);
      frame = 0;
      if (rotating) schedule();
    }

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const span = selector.value === 'space' ? 16.8 : 14.3;
      const scale = span / (2 * Math.min(width, height));
      camera.left = -width * scale;
      camera.right = width * scale;
      camera.top = height * scale;
      camera.bottom = -height * scale;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      schedule();
    }

    const sizes = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      orbit.dispose();
      model?.dispose();
      renderer.dispose();
    });
    sizes.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener('visibilitychange', schedule, { signal });
    orbit.addEventListener('change', schedule);
    function endInteraction() {
      interacting = false;
      schedule();
    }
    orbit.addEventListener('start', () => { interacting = true; });
    orbit.addEventListener('end', endInteraction);

    function setRotation(value: boolean) {
      playing = value;
      viewer.classList.toggle('paused', !playing);
      const button = tool('rotation');
      button.title = (playing ? viewer.dataset.pause : viewer.dataset.play)!;
      button.setAttribute('aria-label', button.title);
      schedule();
    }

    function changeMode() {
      model.setMode(selector.value as Mode);
      resize();
    }

    function selectConfiguration(index: number) {
      model?.dispose();
      model = createCrystal(structures[index]);
      model.outline.visible = tool('cell').ariaPressed === 'true';
      scene.add(model.root);
      configurations.forEach((button, i) => { button.ariaPressed = String(index === i); });
      changeMode();
    }

    function zoom(factor: number) {
      camera.zoom = Math.min(orbit.maxZoom, Math.max(orbit.minZoom, camera.zoom * factor));
      camera.updateProjectionMatrix();
      schedule();
    }

    const actions: Record<string, () => void> = {
      rotation: () => setRotation(!playing),
      reset: () => orbit.reset(),
      zoomIn: () => zoom(1.16),
      zoomOut: () => zoom(1 / 1.16),
      cell: () => {
        model.outline.visible = !model.outline.visible;
        tool('cell').ariaPressed = String(model.outline.visible);
        schedule();
      },
    };
    const keys: Record<string, () => void> = {
      ArrowLeft: () => orbit.rotateLeft(0.14), ArrowRight: () => orbit.rotateLeft(-0.14),
      ArrowUp: () => orbit.rotateUp(0.14), ArrowDown: () => orbit.rotateUp(-0.14),
      '+': actions.zoomIn, '=': actions.zoomIn, '-': actions.zoomOut,
      Home: actions.reset, ' ': actions.rotation,
    };
    canvas.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      if (event.key !== ' ') interacting = true;
      keys[event.key]();
    }, { signal });
    canvas.addEventListener('keyup', endInteraction, { signal });
    canvas.addEventListener('blur', endInteraction, { signal });
    for (const [name, action] of Object.entries(actions)) {
      tool(name).addEventListener('click', action, { signal });
    }
    configurations.forEach((button, i) => {
      button.addEventListener('click', () => selectConfiguration(i), { signal });
    });
    selector.addEventListener('change', changeMode, { signal });
    motion.addEventListener('change', () => setRotation(!motion.matches), { signal });
    selectConfiguration(0);
    setRotation(playing);
    viewer.querySelectorAll<HTMLButtonElement | HTMLSelectElement>('button,select')
      .forEach(control => { control.disabled = false; });
  } catch (error) {
    if (signal.aborted) return;
    console.error('Crystal viewer unavailable', error);
    fallback();
  }
}
