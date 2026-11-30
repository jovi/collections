import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as qinglan from './world.js';
import * as jade from './jade-world.js';
import * as islandWorld from './island-world.js';
import * as lotusWorld from './lotus-world.js';
import {createFlyingSword} from './flying-sword.js';
import './style.css';

const lotus = document.body.classList.contains('lotus');
const island = document.body.classList.contains('island') && !lotus;
const miniature = island || lotus;
const cartoon = document.body.classList.contains('jade');
const stage = lotus ? lotusWorld : island ? islandWorld : cartoon ? jade : qinglan;
const {crystal, ground, height, LAND_LIMIT, mesh, spawn, target} = stage;
const scale = lotus ? lotusWorld.sceneScale : 1;
const legacyWorld = cartoon ? jade : qinglan;
const trialName = lotus ? '莲庭听瀑' : island ? '浮翠灵屿' : cartoon ? '云桃剑门' : '青岚';
const game = document.querySelector('#game');
const notice = document.querySelector('#notice');
const prompt = document.querySelector('#prompt');
const objectives = document.querySelector('#objectives');
const cooldown = document.querySelector('#cooldown');
const scene = new T.Scene();
scene.background = new T.Color(cartoon ? 0x9bd9ef : lotus ? 0x2aa8b0 : miniature ? 0x98d5db : 0xa6c4b2);
scene.fog = new T.FogExp2(scene.background,lotus ? .0010 : miniature ? .008 : cartoon ? .014 : .023);
const camera = lotus
  ? new T.PerspectiveCamera(24,1,.5,120)
  : miniature
    ? new T.OrthographicCamera(-15,15,10,-10,.1,95)
    : new T.PerspectiveCamera(48,1,.1,125);
const renderer = new T.WebGLRenderer({antialias:!lotus,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,lotus ? 2 : 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = lotus ? T.AgXToneMapping : T.ACESFilmicToneMapping;
renderer.toneMappingExposure = lotus ? 1.06 : island ? 1.03 : cartoon ? 1.05 : 1.22;
game.prepend(renderer.domElement);

if (lotus) {
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();
}

scene.add(new T.HemisphereLight(lotus ? 0xffe8c2 : 0xffedcb,lotus ? 0x5c9ea6 : miniature ? 0x96aa6c : cartoon ? 0x7188c8 : 0x47796a,lotus ? 1.15 : cartoon ? 1.75 : 2.2));
const sun = new T.DirectionalLight(lotus ? 0xffdfb0 : 0xffdcab,lotus ? 2.65 : island ? 2.55 : cartoon ? 2.2 : 2.7);
sun.position.set(lotus ? -14 : -12, lotus ? 21 : 22, lotus ? 10 : 9);
sun.castShadow = true;
const shadowSize = lotus ? 9.5 : 21;
Object.assign(sun.shadow.camera,{left:-shadowSize,right:shadowSize,top:shadowSize,bottom:-shadowSize,near:2,far:60});
sun.shadow.mapSize.setScalar(miniature ? 2048 : 1024);
sun.shadow.radius = lotus ? 2.8 : miniature ? 2.5 : 1;
sun.shadow.bias = lotus ? -.0005 : 0;
sun.shadow.normalBias = lotus ? .022 : .035;
scene.add(sun,sun.target);

if (lotus) {
  // Studio warm golden rim backlight + cool water bounce fill (matches lotus-court.blend)
  const rim = new T.DirectionalLight(0xffd591, 0.95);
  rim.position.set(14, 15, -13);
  scene.add(rim);
  const waterFill = new T.DirectionalLight(0x88d8ea, 0.52);
  waterFill.position.set(-10, 6, -12);
  scene.add(waterFill);
}

const TiltShiftBokehShader = {
  uniforms: {
    tDiffuse: {value: null},
    uResolution: {value: new T.Vector2(1280, 800)},
    uFocusY: {value: 0.49},
    uBandHalf: {value: 0.19},
    uMaxRadius: {value: 4.8},
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uFocusY;
    uniform float uBandHalf;
    uniform float uMaxRadius;
    varying vec2 vUv;

    void main() {
      float dist = abs(vUv.y - uFocusY);
      float blur = smoothstep(uBandHalf, 0.52, dist);
      float radius = blur * blur * uMaxRadius;
      vec2 texel = 1.0 / uResolution;

      if (radius < 0.25) {
        vec4 base = texture2D(tDiffuse, vUv);
        float vig = smoothstep(0.96, 0.36, length((vUv - 0.5) * vec2(1.12, 1.0)));
        gl_FragColor = vec4(base.rgb * mix(0.88, 1.0, vig), base.a);
        return;
      }

      // 16-tap Golden-Angle disc bokeh with luminance weighting so lanterns/glints form creamy bokeh discs
      vec3 acc = vec3(0.0);
      float totalW = 0.0;
      const float GOLDEN = 2.39996323;
      for (int i = 0; i < 16; i++) {
        float fi = float(i);
        float r = sqrt((fi + 0.5) / 16.0) * radius;
        float a = fi * GOLDEN;
        vec2 off = vec2(cos(a), sin(a)) * r * texel;
        vec3 s = texture2D(tDiffuse, clamp(vUv + off, vec2(0.001), vec2(0.999))).rgb;
        float lum = dot(s, vec3(0.2126, 0.7152, 0.0722));
        float w = 1.0 + smoothstep(0.85, 2.2, lum) * 2.2 * blur;
        acc += s * w;
        totalW += w;
      }
      vec3 col = acc / totalW;
      float vig = smoothstep(0.96, 0.36, length((vUv - 0.5) * vec2(1.12, 1.0)));
      col *= mix(0.87, 1.0, vig);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

let composer = null;
let gtaoPass = null;
let bloomPass = null;
let tiltShiftPass = null;
if (lotus) {
  const renderTarget = new T.WebGLRenderTarget(innerWidth, innerHeight, {
    type: T.HalfFloatType,
    samples: 4,
  });
  composer = new EffectComposer(renderer, renderTarget);
  composer.addPass(new RenderPass(scene, camera));

  gtaoPass = new GTAOPass(scene, camera, innerWidth, innerHeight);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.blendIntensity = 0.78;
  gtaoPass.updateGtaoMaterial({radius: 0.42, distanceExponent: 1.6, thickness: 0.85, scale: 1.15, samples: 12});
  gtaoPass.updatePdMaterial({lumaPhi: 8, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 8});
  composer.addPass(gtaoPass);

  bloomPass = new UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), 0.26, 0.48, 1.06);
  composer.addPass(bloomPass);

  tiltShiftPass = new ShaderPass(TiltShiftBokehShader);
  composer.addPass(tiltShiftPass);

  composer.addPass(new OutputPass());
}

async function loadWorld() {
  if (!miniature) return [legacyWorld.createWorld(scene), legacyWorld.createPlayer(scene)];
  notice.textContent = '正在载入岛屿模型…';
  try {
    return await (lotus ? lotusWorld.loadCourt(scene) : islandWorld.loadIsland(scene));
  } catch (error) {
    notice.textContent = '岛屿模型载入失败，请刷新页面重试。';
    throw error;
  }
}
const [world, player] = await loadWorld();
const crystalSites = lotus ? lotusWorld.layout.crystals : island ? [[-3.8,7],[4.4,1],[-4.6,-5.3]] : cartoon ? [[-4.3,6.5],[4.8,-.8],[-5.2,-6.2]] : [[-3.2,5.8],[3.8,.6],[-4.6,-5.5]];
const gems = crystalSites.map(([x,z])=>crystal(scene,x,z));
const dummy = target(scene,...(lotus ? lotusWorld.layout.dummy : island ? [1.7,5] : cartoon ? [1.8,3.8] : [1.3,4]),'melee');
const ward = target(scene,...(lotus ? lotusWorld.layout.ward : island ? [3,-5.2] : cartoon ? [3,-6.7] : [2.3,-5.8]),'range');
const targets = [dummy,ward];
const rangeLimit = lotus ? 7 : 16;
const minRange = lotus ? 1.85 : 3.1;
const movement = new T.Vector3();
const forward = new T.Vector3(0,0,-1);
const courtFocus = new T.Vector3(.30,1.17,.52);
const cameraOffset = lotus ? new T.Vector3(.11,11.45,20.75) : island ? new T.Vector3(0,15.2,15.6) : new T.Vector3(0,cartoon ? 9.5 : 8.7,cartoon ? 12.5 : 13);
const cameraLook = new T.Vector3();
const projected = new T.Vector3();
const keys = new Set();
const markers = [];
const effects = [];
const slashGeometry = new T.RingGeometry(.93,1.67,32,1,-.47,Math.PI+.94).rotateX(-Math.PI/2).rotateY(Math.PI);
const sparkGeometry = new T.OctahedronGeometry(.13);
const lineGeometry = new T.CylinderGeometry(.022,.12,1.28,6);
const flashMaterial = new T.MeshBasicMaterial({color:0xffe8ad,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false});
const rangeMaterial = new T.MeshBasicMaterial({color:0xb4fff2});
const {sword:shot,time:swordTime} = createFlyingSword();
shot.scale.setScalar(scale);
const trail = mesh(shot,lineGeometry,rangeMaterial,0,-.74,0);
trail.castShadow = false;
trail.receiveShadow = false;
let meleeTimer = 0;
let castTimer = 0;
let noticeTimer = 0;
let elapsed = 0;
let completed = false;
let activeProjectile = null;

function marker(object,label,kind,y) {
  const node = document.createElement('span');
  node.className = 'marker';
  node.dataset.kind = kind;
  document.querySelector('#markers').append(node);
  markers.push({object,label,node,y});
}
gems.forEach(gem => marker(gem.root,()=> '灵晶','crystal',1.64*scale));
marker(dummy.root,()=> dummy.hp ? '剑桩 '+dummy.hp+'/2' : '', 'melee',2.35*scale);
marker(ward.root,()=> ward.hp ? '远端剑阵 '+ward.hp+'/2' : '', 'range',2.35*scale);
marker(world.shrine,()=> completed ? '试炼完成' : '聚灵坛','shrine',lotus ? 1.28 : 4.12);

function objectivesUpdate() {
  const collected = gems.filter(gem=>gem.collected).length;
  const tasks = [
    ['采集灵晶 '+collected+'/3',collected===3],
    ['挥剑击破剑桩',dummy.hp===0],
    ['御剑击破远端剑阵',ward.hp===0],
    ['将灵晶归还聚灵坛',completed],
  ];
  objectives.replaceChildren(...tasks.map(([label,done])=>{
    const row = document.createElement('li');
    row.textContent = label;
    row.classList.toggle('done',done);
    return row;
  }));
}

function show(message,seconds=2.4) {
  notice.textContent = message;
  noticeTimer = seconds;
}

function distance(object) {
  return Math.hypot(object.position.x-player.root.position.x,object.position.z-player.root.position.z);
}

function interactable() {
  const gem = gems.find(item=>!item.collected && distance(item.root)<1.8*scale);
  if (gem) return gem;
  return distance(world.shrine)<3.1*scale ? world.shrine : null;
}

function interact() {
  const item = interactable();
  if (!item) {
    show('靠近灵晶或聚灵坛后按 E。');
    return;
  }
  if (item === world.shrine) {
    if (completed) return;
    if (gems.some(gem=>!gem.collected) || targets.some(target=>target.hp)) {
      show('集齐三枚灵晶，并完成两项试剑。');
      return;
    }
    completed = true;
    world.core.scale.setScalar(1.75);
    show(trialName+'试炼完成 · 灵晶归坛',8);
    burst(world.core.getWorldPosition(new T.Vector3()),0xffd787);
  } else {
    burst(item.gem.getWorldPosition(new T.Vector3()),0x9fffe0);
    item.collected = true;
    item.root.visible = false;
    show('已采集灵晶');
  }
  objectivesUpdate();
}

function face(object) {
  const pos = player.root.position;
  forward.set(object.position.x-pos.x,0,object.position.z-pos.z).normalize();
  if (forward.lengthSq() < .1) forward.set(0,0,-1);
}

function hit(target) {
  target.hp--;
  burst(target.orb.getWorldPosition(new T.Vector3()),target===dummy?0xffc481:0xa3e8ff);
  target.orb.scale.setScalar(target.hp ? .69 : .25);
  target.ring.visible = target.hp>0;
  target.orb.visible = target.hp>0;
  show(target.hp ? '命中 · 再击一次' : target===dummy ? '剑桩已破' : '远端剑阵已破');
  objectivesUpdate();
}

function burst(position,color) {
  const material = new T.MeshBasicMaterial({color,transparent:true});
  const group = new T.Group();
  group.position.copy(position);
  scene.add(group);
  const shards = Array.from({length:11},(_,i)=>{
    const part = mesh(group,sparkGeometry,material);
    const angle = i*2.39996;
    return {part,direction:new T.Vector3(Math.cos(angle),.18+(i%4)*.24,Math.sin(angle))};
  });
  effects.push({group,material,life:.48,time:0,shards});
}

function melee() {
  if (meleeTimer>0) return;
  const inRange = dummy.hp && distance(dummy.root)<2.65*scale;
  if (inRange) face(dummy.root);
  meleeTimer = .44;
  const group = new T.Group();
  group.position.copy(player.root.position).add(new T.Vector3(0,1.03*scale,0));
  group.scale.setScalar(scale);
  group.rotation.y = Math.atan2(forward.x,forward.z);
  if (cartoon) group.scale.set(1.2,1,1.2);
  const material = flashMaterial.clone();
  mesh(group,slashGeometry,material);
  scene.add(group);
  effects.push({group,material,life:.31,time:0});
  if (inRange) hit(dummy);
}

function cast() {
  if (castTimer>0) return;
  const range = distance(ward.root);
  const locked = ward.hp>0 && range>=minRange && range<=rangeLimit;
  if (locked) face(ward.root);
  castTimer = 1.1;
  scene.add(shot);
  const start = player.root.position.clone().add(new T.Vector3(0,1.35*scale,0));
  const end = locked ? ward.orb.getWorldPosition(new T.Vector3()) : start.clone().addScaledVector(forward,rangeLimit);
  shot.position.copy(start);
  shot.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.clone().sub(start).normalize());
  swordTime.value = 0;
  activeProjectile = {start,end,locked,time:0,life:Math.max(.12,start.distanceTo(end)/24)};
  if (ward.hp && !locked) show(range<minRange ? '退开一些，再对剑阵施放御剑。' : '远端剑阵超出御剑范围，向前靠近。');
}

function reset() {
  completed = false;
  player.root.position.copy(ground(spawn.x,spawn.z));
  forward.set(0,0,-1);
  player.model.rotation.y = Math.PI;
  camera.position.copy(lotus ? courtFocus : island ? new T.Vector3(0,0,3.8) : player.root.position).add(cameraOffset);
  world.core.scale.setScalar(1);
  for (const gem of gems) {
    gem.collected = false;
    gem.root.visible = true;
  }
  for (const target of targets) {
    target.hp = 2;
    target.orb.visible = target.ring.visible = true;
    target.orb.scale.set(1,1.27,1);
  }
  if (activeProjectile) removeProjectile();
  for (const effect of effects) {
    effect.group.removeFromParent();
    effect.material.dispose();
  }
  effects.length = 0;
  meleeTimer = castTimer = 0;
  objectivesUpdate();
  show(lotus ? '过桥进入莲庭，靠近灵晶按 E 采集。' : '沿山径前行。靠近灵晶按 E 采集。',4);
}

function removeProjectile() {
  shot.removeFromParent();
  activeProjectile = null;
}

function resize() {
  renderer.setSize(innerWidth,innerHeight);
  if (lotus) {
    camera.aspect = innerWidth/innerHeight;
    if (composer) {
      composer.setSize(innerWidth, innerHeight);
      composer.setPixelRatio(renderer.getPixelRatio());
      gtaoPass?.setSize(innerWidth, innerHeight);
      bloomPass?.setSize(innerWidth, innerHeight);
      tiltShiftPass?.uniforms.uResolution.value.set(
        innerWidth * renderer.getPixelRatio(),
        innerHeight * renderer.getPixelRatio()
      );
    }
  } else if (miniature) {
    const aspect = innerWidth/innerHeight;
    const h = Math.max(10.2,14.65/aspect);
    camera.top = h;
    camera.bottom = -h;
    camera.right = h*innerWidth/innerHeight;
    camera.left = -camera.right;
  } else {
    camera.aspect = innerWidth/innerHeight;
  }
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('keydown',event=>{
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  keys.add(event.code);
  if (event.repeat) return;
  if (event.code==='KeyE') interact();
  if (event.code==='KeyJ') melee();
  if (event.code==='KeyQ') cast();
  if (event.code==='KeyR') reset();
});
window.addEventListener('keyup',event=>keys.delete(event.code));

function update(delta) {
  elapsed += delta;
  meleeTimer = Math.max(0,meleeTimer-delta);
  castTimer = Math.max(0,castTimer-delta);
  noticeTimer = Math.max(0,noticeTimer-delta);
  if (!noticeTimer && notice.textContent) notice.textContent = '';
  cooldown.textContent = castTimer>0 ? castTimer.toFixed(1)+'s' : '';
  movement.set(Number(keys.has('KeyD'))-Number(keys.has('KeyA')),0,Number(keys.has('KeyS'))-Number(keys.has('KeyW')));
  const moving = movement.lengthSq()>0;
  if (moving) {
    movement.normalize();
    const pos = player.root.position;
    const speed = lotus ? 2.75 : 5.65;
    const nextX = T.MathUtils.clamp(pos.x + movement.x*speed*delta,-LAND_LIMIT,LAND_LIMIT);
    const nextZ = T.MathUtils.clamp(pos.z + movement.z*speed*delta,-LAND_LIMIT,LAND_LIMIT);
    if (!miniature || stage.canWalk(nextX,pos.z)) pos.x = nextX;
    if (!miniature || stage.canWalk(pos.x,nextZ)) pos.z = nextZ;
    pos.y = height(pos.x,pos.z);
    if (!meleeTimer) forward.copy(movement);
  }
  player.model.rotation.y = Math.atan2(forward.x,forward.z);
  player.model.position.y = moving ? Math.abs(Math.sin(elapsed*13))*.055*scale : 0;
  player.legs.forEach((leg,i)=>leg.rotation.x=moving ? Math.sin(elapsed*13+i*Math.PI)*.52 : 0);
  player.arm.rotation.z = meleeTimer ? Math.sin((1-meleeTimer/.44)*Math.PI)*1.9 : .07;
  player.arm.rotation.y = meleeTimer ? 1.2-meleeTimer*5.5 : 0;
  player.scarf.rotation.x = Math.sin(elapsed*6)*.16;
  const focus = player.root.position.clone();
  if (lotus) {
    focus.copy(courtFocus);
  } else if (island) {
    focus.x *= .62;
    focus.z = T.MathUtils.clamp(focus.z,-6,3.8);
  }
  camera.position.lerp(focus.add(cameraOffset),1-Math.exp(-7*delta));
  cameraLook.copy(camera.position).sub(cameraOffset);
  if (!lotus) cameraLook.add(new T.Vector3(0,.82,island ? -2.65 : -2.4));
  camera.lookAt(cameraLook);
  camera.updateMatrixWorld();

  for (const gem of gems) {
    gem.gem.position.y = .91+Math.sin(elapsed*2.7+gem.root.position.x)*.13;
    gem.gem.rotation.y = elapsed*1.25;
  }
  world.core.rotation.y = elapsed*.68;
  world.animate?.(elapsed);
  for (const target of targets) {
    target.orb.rotation.y = elapsed*1.45;
    target.ring.rotation.set(elapsed*.6,elapsed,0);
  }
  for (let i=effects.length-1;i>=0;i--) {
    const effect = effects[i];
    effect.time += delta;
    const t = effect.time/effect.life;
    if (t>=1) {
      effect.group.removeFromParent();
      effect.material.dispose();
      effects.splice(i,1);
      continue;
    }
    effect.material.opacity = 1-t;
    for (const shard of effect.shards ?? []) {
      shard.part.position.copy(shard.direction).multiplyScalar(t*1.6);
      shard.part.scale.setScalar(1-t*.65);
    }
  }
  if (activeProjectile) {
    const projectile = activeProjectile;
    projectile.time += delta;
    swordTime.value = projectile.time;
    shot.position.lerpVectors(projectile.start,projectile.end,Math.min(1,projectile.time/projectile.life));
    if (projectile.time>=projectile.life) {
      if (projectile.locked && ward.hp) hit(ward);
      removeProjectile();
    }
  }
  const item = interactable();
  prompt.hidden = !item || (item===world.shrine && completed);
  if (!prompt.hidden) prompt.textContent = item===world.shrine ? 'E · 归还灵晶' : 'E · 采集灵晶';
  for (const {object,label,node,y} of markers) {
    projected.copy(object.position);
    projected.y += y;
    projected.project(camera);
    const title = label();
    node.hidden = !object.visible || !title || projected.z>1 || projected.z< -1 || Math.abs(projected.x)>.95 || Math.abs(projected.y)>.94;
    if (!node.hidden) {
      node.textContent = title;
      node.style.left = ((projected.x+1)*50)+'%';
      node.style.top = ((1-projected.y)*50)+'%';
    }
  }
}
resize();
reset();
let last = performance.now();
renderer.setAnimationLoop(now=>{
  const delta = Math.min(.05,(now-last)/1000);
  last = now;
  update(delta);
  if (composer) {
    if (tiltShiftPass) {
      const p = player.root.position.clone().project(camera);
      const playerY = T.MathUtils.clamp((p.y + 1) * 0.5, 0.34, 0.64);
      tiltShiftPass.uniforms.uFocusY.value = T.MathUtils.lerp(0.50, playerY, 0.35);
    }
    composer.render();
  } else {
    renderer.render(scene,camera);
  }
});
