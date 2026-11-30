import * as T from 'three';
import {mesh} from './world.js';
import {sword, crystal, target} from './jade-world.js';

export {mesh, sword, crystal, target};
export const spawn = new T.Vector3(0,0,10);
export const LAND_LIMIT = 12;
export const height = () => 0;
export const ground = (x,z) => new T.Vector3(x,0,z);

const mint = new T.MeshStandardMaterial({color:0x8bffd7,roughness:.24,emissive:0x174d3e});

function group(parent,x=0,y=0,z=0) {
  const node = new T.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

// Props block traversal without changing the controls or the altar's interaction radius.
export function canWalk(x,z) {
  const pool = ((x+7.25)/2.16)**2 + ((z-2.15)/1.83)**2 < 1;
  const shrine = Math.abs(x)<2.53 && z<-9.35;
  const terraces = Math.abs(Math.abs(x)-6.9)<2.98 && z<-8.87;
  const onGrass = (Math.abs(x)/14.1)**3.2 + (Math.abs(z)/14.1)**3.2 < .98;
  return onGrass && !pool && !shrine && !terraces;
}

export async function loadIsland(scene) {
  const [{GLTFLoader}, {default: worldURL}, {default: playerURL}] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('../../godot-demo/assets/miniature-island.glb?url'),
    import('../../godot-demo/assets/island-disciple.glb?url'),
  ]);
  const loader = new GLTFLoader();
  const [land, actor] = await Promise.all([loader.loadAsync(worldURL),loader.loadAsync(playerURL)]);
  const time = {value:0};
  land.scene.traverse(node=>{
    if (!node.isMesh) return;
    node.castShadow = !node.name.includes('water');
    node.receiveShadow = true;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!(mat.name==='Deep jade sea' || mat.name==='Turquoise shallows') || mat.userData.ripples) continue;
      mat.userData.ripples = true;
      mat.onBeforeCompile = shader=>{
        shader.uniforms.islandTime = time;
        shader.vertexShader = 'varying vec3 islandPosition;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nislandPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = 'uniform float islandTime;\nvarying vec3 islandPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec2 p = islandPosition.xz;
          float flow = sin(p.x * 3.7 + p.y * 5.8 + sin(p.y * 1.9 + islandTime * 0.4) - islandTime * 1.5);
          float crest = smoothstep(0.78, 1.0, flow) * smoothstep(0.45, 0.95, sin(p.x * 2.2 - p.y * 1.7));
          diffuseColor.rgb += crest * vec3(0.035, 0.082, 0.075);
          diffuseColor.rgb *= 1.0 + 0.10 * sin(p.x * 0.8 - p.y * 0.95 + islandTime * 0.6);
        `);
      };
    }
  });
  scene.add(land.scene);
  const shrine = group(scene,0,0,-10.5);
  const core = mesh(shrine,new T.OctahedronGeometry(.32),mint,0,1.24,.82);
  actor.scene.traverse(node=>{
    if (!node.isMesh) return;
    node.castShadow = node.receiveShadow = true;
  });
  const root = group(scene,spawn.x,0,spawn.z);
  root.add(actor.scene);
  const find = name => actor.scene.getObjectByName(name);
  const player = {root,model:find('Body'),arm:find('SwordArm'),legs:[find('LeftFoot'),find('RightFoot')],scarf:find('Scarf')};
  return [{shrine,core,animate:elapsed=>{time.value=elapsed;}}, player];
}
