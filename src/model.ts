import { Box3, Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export async function mountModel(stage: HTMLElement, url: string) {
  const { scene: object } = await new GLTFLoader().loadAsync(url);
  const bounds = new Box3().setFromObject(object);
  if (bounds.isEmpty()) throw new Error('The model contains no visible geometry');
  const radius = Math.max(bounds.getSize(new Vector3()).length() / 2, 0.001);

  const scene = new Scene();
  scene.background = new Color('#e4e3df');
  object.position.sub(bounds.getCenter(new Vector3()));
  scene.add(object, new HemisphereLight('#fff8eb', '#56667a', 2.2));
  const key = new DirectionalLight('#fff8ee', 3);
  key.position.set(3, 5, 5);
  scene.add(key);

  const camera = new PerspectiveCamera(38, 1, radius / 100, radius * 100);
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  stage.append(renderer.domElement);
  stage.hidden = false;
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D model');
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = radius * 0.2;
  controls.maxDistance = radius * 20;

  const draw = () => renderer.render(scene, camera);
  const reset = () => {
    const verticalAngle = camera.fov * Math.PI / 360;
    const horizontalAngle = Math.atan(Math.tan(verticalAngle) * camera.aspect);
    const distance = radius / Math.sin(Math.min(verticalAngle, horizontalAngle));
    camera.position.set(0.2, 0.46, 1).normalize().multiplyScalar(distance);
    controls.target.set(0, 0, 0);
    controls.update();
    draw();
  };
  const resize = () => {
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw();
  };
  controls.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  reset();
  return { reset };
}
