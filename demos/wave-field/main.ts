import { BufferAttribute, BufferGeometry, Color, PerspectiveCamera, Points, PointsMaterial, Scene, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const stage = document.querySelector<HTMLElement>('#scene')!;
const amplitude = document.querySelector<HTMLInputElement>('#amplitude')!;
const play = document.querySelector<HTMLButtonElement>('#play')!;
const status = document.querySelector<HTMLElement>('#status')!;

function start() {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  stage.append(renderer.domElement);
  const scene = new Scene();
  scene.background = new Color('#102420');

  const camera = new PerspectiveCamera(42, 1, 0.1, 180);
  camera.position.set(16, 15, 23);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.minDistance = 5;
  orbit.maxDistance = 65;
  orbit.update();

  const side = 83;
  const positions = new Float32Array(side * side * 3);
  const colors = new Float32Array(positions.length);
  const geometry = new BufferGeometry();
  const coordinates = new BufferAttribute(positions, 3);
  const shades = new BufferAttribute(colors, 3);
  geometry.setAttribute('position', coordinates);
  geometry.setAttribute('color', shades);

  const field = new Points(geometry, new PointsMaterial({ size: 0.092, vertexColors: true }));
  field.frustumCulled = false;
  scene.add(field);
  const low = new Color('#286776');
  const high = new Color('#d5f4a1');
  const color = new Color();
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let previous = performance.now();
  let time = 0;
  play.textContent = paused ? 'Play' : 'Pause';
  play.addEventListener('click', () => {
    paused = !paused;
    play.textContent = paused ? 'Play' : 'Pause';
  });

  const resize = () => {
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  renderer.setAnimationLoop(now => {
    if (!paused) time += Math.min((now - previous) / 1000, 0.05);
    previous = now;
    for (let index = 0; index < coordinates.count; index++) {
      const x = (index % side - side / 2) * 0.3;
      const z = (Math.floor(index / side) - side / 2) * 0.3;
      const wave = 0.65 * Math.sin(x * 0.51 + z * 0.26 - time * 1.7)
        + 0.48 * Math.cos(z * 0.86 - x * 0.16 + time * 1.15);
      coordinates.setXYZ(index, x, wave * amplitude.valueAsNumber, z);
      color.copy(low).lerp(high, Math.min(1, Math.max(0, (wave + 1.13) / 2.26)));
      shades.setXYZ(index, color.r, color.g, color.b);
    }
    coordinates.needsUpdate = true;
    shades.needsUpdate = true;
    renderer.render(scene, camera);
  });
}

try {
  start();
} catch (error) {
  console.error(error);
  status.textContent = 'Wave Field requires a browser with WebGL enabled.';
  document.querySelector('.controls')?.remove();
}
