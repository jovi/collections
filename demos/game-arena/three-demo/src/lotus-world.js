import * as T from 'three';
import {mesh} from './world.js';
import * as jade from './jade-world.js';
import layout from '../../godot-demo/assets/lotus-layout.json';

export {mesh, layout};
export const spawn = new T.Vector3(layout.spawn[0], 0, layout.spawn[1]);
export const LAND_LIMIT = 8;
export const sceneScale = .56;

function contains(x,z,[left,near,right,far]) {
  return x >= left && x <= right && z >= near && z <= far;
}

export function canWalk(x,z) {
  return contains(x,z,layout.bridge) || layout.walkways.some(rect=>contains(x,z,rect));
}

export function height(x,z) {
  if (contains(x,z,layout.bridge) && z >= 4.02) {
    const t = T.MathUtils.clamp((7.22-z)/3.55,0,1);
    return .22+.36*Math.sin(Math.PI*t);
  }
  if (Math.abs(x) < 1.06) {
    if (z < -1.40) return .865;
    if (z < -.28) return .43+.1*T.MathUtils.clamp(Math.floor((-.28-z)/.188),0,4);
  }
  return .358-.045*Math.cos(x*1.5)*Math.sin(z*1.4);
}

export const ground = (x,z) => new T.Vector3(x,height(x,z),z);

function site(item,x,z) {
  item.root.position.copy(ground(x,z));
  item.root.scale.setScalar(sceneScale);
  return item;
}

export const crystal = (scene,x,z) => site(jade.crystal(scene,x,z),x,z);

export function target(scene,x,z,kind) {
  const item = site(jade.target(scene,x,z,kind),x,z);
  if (kind === 'range') item.root.position.y = .08;
  return item;
}

export function sword(parent,luminous) {
  const model = new T.Group();
  model.scale.setScalar(sceneScale);
  parent.add(model);
  jade.sword(model,luminous);
}

function setWaterMaterial(material, time, waterfall) {
  material.roughness = waterfall ? 0.22 : 0.14;
  material.metalness = 0.02;
  if (!waterfall) {
    material.envMapIntensity = 1.15;
  }
  material.onBeforeCompile = shader=>{
    shader.uniforms.courtTime = time;
    shader.vertexShader = 'varying vec3 waterPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nwaterPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = 'uniform float courtTime;\nvarying vec3 waterPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ${waterfall
        ? `vec2 p = vec2(waterPoint.x * 4.2, -waterPoint.y * 2.5);
           float flow1 = sin(p.x * 6.5 + p.y * 7.2 - courtTime * 8.5 + sin(p.y * 3.0) * 0.7);
           float flow2 = sin(p.x * 13.0 - p.y * 4.5 - courtTime * 12.0);
           float streak = smoothstep(0.42, 0.96, flow1 * 0.65 + flow2 * 0.35);
           diffuseColor.rgb = mix(diffuseColor.rgb * 0.95, vec3(0.92, 0.99, 1.0), streak * 0.68);`
        : `vec2 p = waterPoint.xz;
           vec2 c1p = p * 3.6 + vec2(courtTime * 0.42, -courtTime * 0.34);
           vec2 c2p = p * 5.0 - vec2(courtTime * 0.28, courtTime * 0.48);
           float c1 = sin(c1p.x + sin(c1p.y * 1.4)) * cos(c1p.y + cos(c1p.x * 1.3));
           float c2 = sin(c2p.x - cos(c2p.y * 1.2)) * cos(c2p.y + sin(c2p.x * 1.5));
           float caustics = smoothstep(0.38, 0.92, 0.5 + 0.25 * (c1 + c2));
           float ripple = sin(p.x * 7.0 + p.y * 7.8 + sin(p.x * 2.4 - p.y * 1.7) - courtTime * 1.6);
           float crest = smoothstep(0.84, 1.0, ripple) * smoothstep(0.20, 0.90, sin(p.x * 12.0 - p.y * 5.0));
           diffuseColor.rgb *= 0.92 + 0.14 * sin(p.x * 1.0 - p.y * 1.2 + courtTime * 0.7);
           diffuseColor.rgb += caustics * vec3(0.08, 0.16, 0.15) + crest * vec3(0.18, 0.24, 0.23);`
      }
    `);
  };
  material.customProgramCacheKey = () => waterfall ? 'court-fall-v2' : 'court-water-v2';
}

function createBlossomPetals(scene) {
  const count = 34;
  const geom = new T.PlaneGeometry(0.075, 0.048);
  const mat = new T.MeshStandardMaterial({
    color: 0xffb8cc,
    emissive: 0xffc6d6,
    emissiveIntensity: 0.4,
    roughness: 0.5,
    side: T.DoubleSide,
  });
  const inst = new T.InstancedMesh(geom, mat, count);
  inst.castShadow = false;
  inst.receiveShadow = false;
  scene.add(inst);
  const seeds = Array.from({length: count}, (_, i) => ({
    x: -5.2 + ((i * 1.73) % 10.4),
    y: 0.6 + ((i * 0.97) % 3.6),
    z: -3.2 + ((i * 1.41) % 7.4),
    speed: 0.24 + (i % 5) * 0.06,
    phase: i * 1.13,
  }));
  const dummy = new T.Object3D();
  return elapsed => {
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const t = (elapsed * s.speed + s.phase) % 4.0;
      dummy.position.set(
        s.x + Math.sin(elapsed * 0.8 + s.phase) * 0.55 + t * 0.32,
        4.2 - t * 0.92,
        s.z + Math.cos(elapsed * 0.65 + s.phase) * 0.42 + t * 0.18
      );
      dummy.rotation.set(elapsed * 1.4 + s.phase, elapsed * 1.1, Math.sin(elapsed + s.phase));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
}

export async function loadCourt(scene) {
  const [{GLTFLoader},{default:worldURL},{default:playerURL}] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('../../godot-demo/assets/lotus-court.glb?url'),
    import('../../godot-demo/assets/lotus-disciple.glb?url'),
  ]);
  const loader = new GLTFLoader();
  const [land, actor] = await Promise.all([loader.loadAsync(worldURL),loader.loadAsync(playerURL)]);
  const time = {value:0};
  const waterMaterials = new Set();
  const enhancedMaterials = new Set();
  land.scene.traverse(node=>{
    if (!node.isMesh) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    let allWater = true;
    for (const material of materials) {
      if (!material) continue;
      const waterfall = material.name.startsWith('瀑布水纹');
      const water = waterfall || material.name === '浅海·青碧' || material.name === '荷塘·碧玉';
      if (!water && !material.name.startsWith('水沫')) allWater = false;
      if (water && !waterMaterials.has(material)) {
        setWaterMaterial(material,time,waterfall);
        waterMaterials.add(material);
      } else if (!enhancedMaterials.has(material)) {
        enhancedMaterials.add(material);
        if (material.name.startsWith('灯纸暖光')) {
          material.emissive = new T.Color(0xffcf82);
          material.emissiveIntensity = 2.6;
        } else if (material.name.startsWith('琉璃瓦')) {
          material.roughness = Math.min(material.roughness ?? 0.4, 0.34);
          material.envMapIntensity = 1.05;
        } else if (material.name.startsWith('亮金') || material.name.startsWith('古铜金')) {
          material.envMapIntensity = 1.35;
        }
      }
    }
    node.castShadow = !allWater;
    node.receiveShadow = true;
  });
  scene.add(land.scene);

  // Warm miniature lantern point lights
  for (const [x, y, z, color, intensity, dist] of [
    [0.0, 2.05, -2.35, 0xffcf86, 3.2, 4.2],
    [-3.35, 1.48, 0.78, 0xffd28e, 2.0, 3.0],
    [2.95, 1.55, -0.55, 0xffd494, 1.6, 2.8],
    [2.45, 0.72, 1.35, 0xffcb7d, 1.9, 2.6],
  ]) {
    const light = new T.PointLight(color, intensity, dist, 1.6);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const animatePetals = createBlossomPetals(scene);

  const shrine = new T.Group();
  shrine.position.copy(ground(...layout.altar));
  scene.add(shrine);
  const core = mesh(shrine,new T.OctahedronGeometry(.115),new T.MeshStandardMaterial({
    color:0x98ffdd, emissive:0x39b890, emissiveIntensity:1.5, roughness:.22,
  }),0,.50,.24);

  actor.scene.traverse(node=>{
    if (node.isMesh) node.castShadow = node.receiveShadow = true;
  });
  const root = new T.Group();
  scene.add(root);
  root.add(actor.scene);
  const find = name=>actor.scene.getObjectByName(name);
  const player = {root,model:find('Body'),arm:find('SwordArm'),legs:[find('LeftFoot'),find('RightFoot')],scarf:find('Scarf')};
  return [{shrine,core,animate:elapsed=>{time.value=elapsed; animatePetals(elapsed);}},player];
}
