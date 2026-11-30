import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ground, height, LAND_LIMIT, spawn, mesh} from './world.js';

export {ground, height, LAND_LIMIT, spawn, mesh};

const material = (color, roughness=.76, glow=0) => new T.MeshStandardMaterial({
  color, roughness, emissive: color, emissiveIntensity: glow,
});
const navy = material(0x222c4c);
const hair = material(0x352641,.52);
const coat = material(0x1968ce,.58);
const blue = material(0x41a6ed,.64);
const cream = material(0xffe8b9);
const gold = material(0xffaf38,.42);
const skin = material(0xffb77d);
const peach = material(0xea775f);
const red = material(0xe6534f);
const darkRed = material(0x943a62);
const jade = material(0x53ffcd,.37,.23);
const ice = material(0xadf5ff,.40,.31);
const leaf = [0x188a70,0x28aa75,0x63c95e].map(c=>material(c));
const blossoms = [0xf47794,0xffa08e,0xffc1a0].map(c=>material(c));
const stone = [0x494f80,0x636f9e,0x788ab5].map(c=>material(c));
const sphere = new T.SphereGeometry(1,28,18);
const boxGeometry = new T.BoxGeometry(1,1,1);
function group(parent,x=0,y=0,z=0) {
  const result = new T.Group();
  result.position.set(x,y,z);
  parent.add(result);
  return result;
}
function ball(parent,mat,position,scale) {
  const part = mesh(parent,sphere,mat,...position);
  part.scale.set(...scale);
  return part;
}
function block(parent,mat,position,scale) {
  const part = mesh(parent,boxGeometry,mat,...position);
  part.scale.set(...scale);
  return part;
}
function cylinder(parent,mat,position,top,bottom,length) {
  return mesh(parent,new T.CylinderGeometry(top,bottom,length,32),mat,...position);
}
function band(parent,mat,radius,tube,y=0) {
  const ring = mesh(parent,new T.TorusGeometry(radius,tube,12,48),mat,0,y,0);
  ring.rotation.x = Math.PI/2;
  return ring;
}
function prism(parent,mat,position,radius,height=1) {
  const part = mesh(parent,new T.OctahedronGeometry(radius),mat,...position);
  part.scale.y = height;
  return part;
}
function bladeGeometry() {
  const shape = new T.Shape();
  shape.moveTo(-.14,.07);
  shape.lineTo(-.17,.96);
  shape.quadraticCurveTo(-.13,1.23,0,1.38);
  shape.quadraticCurveTo(.13,1.23,.17,.96);
  shape.lineTo(.14,.07);
  shape.closePath();
  const blade = new T.ExtrudeGeometry(shape,{depth:.06,curveSegments:12,bevelThickness:.035,bevelSize:.04,bevelSegments:3});
  blade.translate(0,0,-.03);
  return blade;
}
const blade = bladeGeometry();
const guard = new T.SphereGeometry(1,20,12).scale(.29,.095,.095).translate(0,.11,0);
const pommel = new T.SphereGeometry(1,16,10).scale(.09,.09,.09).translate(0,-.25,0);
const fittings = mergeGeometries([guard,pommel]);
const handle = new T.CylinderGeometry(.067,.078,.29,16).translate(0,-.075,0);
export function sword(parent,luminous=false) {
  mesh(parent,blade,luminous?jade:ice);
  mesh(parent,fittings,gold);
  mesh(parent,handle,navy);
  ball(parent,luminous?ice:coat,[0,.12,.075],[.09,.09,.04]);
}

export function createPlayer(scene, palette={}) {
  const {coat: coatPaint=coat, blue: bluePaint=blue, gold: goldPaint=gold, navy: navyPaint=navy, hair: hairPaint=hair} = palette;
  const root = group(scene,...ground(spawn.x,spawn.z).toArray());
  const model = group(root);
  ball(model,coatPaint,[0,.92,0],[.60,.68,.46]);
  ball(model,bluePaint,[0,1.37,0],[.52,.46,.39]);
  ball(model,cream,[0,1.38,.31],[.33,.30,.11]);
  ball(model,navyPaint,[0,.96,0],[.59,.125,.46]);
  ball(model,goldPaint,[0,.96,.425],[.145,.12,.065]);
  const head = group(model,0,1.99,.04);
  ball(head,skin,[0,0,.06],[.45,.43,.40]);
  ball(head,hairPaint,[0,.15,-.12],[.49,.42,.43]);
  ball(head,coatPaint,[0,.465,-.24],[.23,.072,.22]);
  ball(head,hairPaint,[0,.62,-.25],[.22,.20,.21]);
  ball(head,goldPaint,[0,.43,-.12],[.205,.056,.20]);
  ball(head,hairPaint,[-.19,.21,.25],[.27,.16,.19]).rotation.z=.42;
  ball(head,hairPaint,[.20,.28,.19],[.20,.13,.21]).rotation.z=-.34;
  for (const side of [-1,1]) {
    ball(head,skin,[side*.43,-.025,0],[.10,.135,.09]);
    ball(head,navyPaint,[side*.148,-.015,.424],[.045,.067,.023]);
    ball(head,hairPaint,[side*.153,.077,.420],[.078,.025,.025]).rotation.z=side*.14;
    ball(head,peach,[side*.27,-.104,.371],[.061,.038,.021]);
  }
  ball(head,skin,[0,-.082,.458],[.061,.045,.051]);
  ball(head,darkRed,[0,-.175,.414],[.075,.021,.015]);
  const legs = [-.25,.25].map(x=>{
    const leg = group(model,x,.50);
    ball(leg,navyPaint,[0,-.21,.055],[.23,.25,.30]);
    ball(leg,bluePaint,[0,-.14,-.025],[.211,.11,.24]);
    return leg;
  });
  const arm = group(model,.48,1.47,.06);
  ball(arm,coatPaint,[.08,-.19,0],[.23,.36,.24]).rotation.z=.38;
  ball(arm,goldPaint,[.10,-.025,0],[.24,.15,.25]);
  ball(arm,skin,[.21,-.43,.08],[.17,.16,.155]);
  const grip=group(arm,.21,-.43,.076);
  grip.rotation.set(1.18,.12,-.54);
  sword(grip);
  ball(model,coatPaint,[-.52,1.27,.05],[.23,.37,.24]).rotation.z=-.36;
  ball(model,goldPaint,[-.55,1.44,.06],[.24,.15,.25]);
  ball(model,skin,[-.67,1.03,.14],[.16,.15,.15]);
  const scarf=ball(model,red,[.07,1.44,-.49],[.14,.09,.41]);
  scarf.rotation.y=-.3;
  return {root,model,arm,legs,scarf};
}

function tree(scene,x,z,size,palette) {
  const root=group(scene,x,height(x,z),z);
  root.scale.setScalar(size);
  cylinder(root,darkRed,[0,.92,0],.16,.32,1.82).rotation.z=.12;
  ball(root,darkRed,[.26,1.38,-.03],[.105,.52,.13]).rotation.z=-.64;
  ball(root,palette[0],[0,1.73,0],[1.13,.78,.92]);
  ball(root,palette[1],[-.61,1.91,.16],[.81,.64,.75]);
  ball(root,palette[1],[.57,2.03,.06],[.79,.72,.75]);
  ball(root,palette[2],[-.16,2.43,-.06],[.84,.65,.79]);
  if (palette===blossoms) for (const [dx,dy,dz] of [[-.70,1.8,.81],[.62,2.01,.73],[.09,2.57,.65]]) {
    ball(root,red,[dx,dy,dz],[.17,.17,.15]);
    ball(root,cream,[dx+.043,dy+.06,dz+.108],[.045,.04,.029]);
  }
}
function gateRoof(parent) {
  const profile = new T.Shape();
  profile.moveTo(-2.65,0);
  profile.quadraticCurveTo(-2.18,.0,-1.60,.31);
  profile.lineTo(0,1.08);
  profile.lineTo(1.60,.31);
  profile.quadraticCurveTo(2.18,0,2.65,0);
  profile.lineTo(2.59,-.22);
  profile.quadraticCurveTo(1.80,-.15,0,.65);
  profile.quadraticCurveTo(-1.80,-.15,-2.59,-.22);
  profile.closePath();
  const roof = new T.ExtrudeGeometry(profile,{depth:1.63,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:3});
  mesh(parent,roof,navy,0,0,-.81);
  for (const side of [-1,1]) {
    const trim = ball(parent,blue,[side*1.25,.49,0],[1.52,.089,.91]);
    trim.rotation.z=side*-.39;
    ball(parent,gold,[side*2.49,.04,.02],[.21,.16,.89]);
  }
}
export function createWorld(scene) {
  const terrain = new T.PlaneGeometry(52,52,84,84).rotateX(-Math.PI/2);
  const data = terrain.getAttribute('position');
  const colors = [];
  const grass = new T.Color(0x6acb56);
  const shade = new T.Color(0x2fa96e);
  const path = new T.Color(0xf8c77a);
  for(let i=0;i<data.count;i++) {
    const x=data.getX(i), z=data.getZ(i);
    data.setY(i,height(x,z));
    const color=grass.clone().lerp(shade,(1+Math.sin(x*.36+z*.2))*.25);
    const pathCenter=Math.sin(z*.23)*.7;
    const edge=T.MathUtils.smoothstep(Math.abs(x-pathCenter),1.55,2.56);
    color.lerp(path,1-edge);
    colors.push(color.r,color.g,color.b);
  }
  terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  terrain.computeVertexNormals();
  mesh(scene,terrain,new T.MeshStandardMaterial({vertexColors:true,roughness:1})).castShadow=false;
  const cloud=material(0xf0fafb,1,.12);
  const cliff=material(0x778cb9,1);
  for (let i=0;i<14;i++) {
    const angle=i*Math.PI*2/14;
    const x=Math.cos(angle)*(32+i%3*4);
    const z=Math.sin(angle)*(32+i%3*4);
    ball(scene,cliff,[x,1.5,z],[5+i%4,7+i%4*1.5,5]);
    ball(scene,stone[2],[x+2.5,.8,z-2],[4.5,5.3,4]);
    for (let j=0;j<3;j++) {
      ball(scene,cloud,[x+j*2.5,6+i%3*2+j%2,z-4],[3.8,1.1+j%2*.6,2.1]).castShadow=false;
    }
  }
  const trees=[[-8,9,1.35], [8,6,1.25],[-7,-7,1.24],[7,-10,1.33],[-6,-14,1.08],[8,-2,.95],
    [-13,-10,1.5],[13,-13,1.54],[-13,3,1.25],[13,11,1.34],[-14,13,1.41],[12,-5,1.40],
    [17,-8,1.5],[-16,-15,1.4],[-4,-19,1.35],[5,-19,1.46]];
  trees.forEach(([x,z,size],i)=>tree(scene,x,z,size,i<6?blossoms:leaf));
  for (let i=0;i<38;i++) {
    const x=Math.sin(i*2.39996)*(5.75+i%9*1.55);
    const z=Math.cos(i*2.39996)*(4.5+i%10*1.6);
    if(Math.abs(x)<5.3) continue;
    const root=group(scene,x,height(x,z),z);
    if(i%4===0) {
      ball(root,stone[i%3],[0,.23,0],[.64+i%5*.1,.46,.46]);
      ball(root,stone[(i+1)%3],[.48,.18,.31],[.45,.31,.38]);
    } else {
      ball(root,leaf[i%3],[0,.14,0],[.43,.31,.31]);
      ball(root,leaf[(i+1)%3],[.32,.12,.1],[.25,.22,.24]);
      if(i%3===0) {
        ball(root,cream,[.08,.39,.13],[.095,.059,.095]);
        ball(root,gold,[.08,.43,.13],[.035,.039,.035]);
      }
    }
  }

  const shrine=group(scene,0,height(0,-11),-11);
  cylinder(shrine,stone[0],[0,.13,0],2.52,2.68,.35);
  cylinder(shrine,stone[2],[0,.35,0],2.32,2.44,.23);
  band(shrine,gold,2.35,.055,.47);
  for (const side of [-1,1]) {
    const x=side*1.76;
    cylinder(shrine,red,[x,1.67,0],.24,.32,2.75);
    cylinder(shrine,gold,[x,.57,0],.35,.38,.22);
    cylinder(shrine,gold,[x,2.78,0],.31,.32,.17);
    ball(shrine,red,[x,2.56,.70],[.27,.35,.27]);
    band(group(shrine,x,2.56,.70),gold,.255,.032);
  }
  gateRoof(group(shrine,0,3.09,0));
  block(shrine,darkRed,[0,2.82,.94],[1.06,.54,.14]);
  prism(shrine,gold,[0,2.81,1.039],.18,.88);
  cylinder(shrine,navy,[0,.70,0],.54,.73,.48);
  const core=prism(shrine,jade,[0,1.44,0],.48,1.25);
  band(shrine,jade,.71,.042,1.24);
  return {shrine,core};
}
export function crystal(scene,x,z) {
  const root=group(scene,x,height(x,z),z);
  cylinder(root,navy,[0,.13,0],.54,.65,.26);
  band(root,jade,.62,.055,.17);
  const gem=prism(root,jade,[0,.92,0],.41,1.35);
  ball(root,ice,[.48,.51,.11],[.10,.16,.10]);
  return {root,gem,collected:false};
}
export function target(scene,x,z,kind) {
  const root=group(scene,x,height(x,z),z);
  const ranged=kind==='range';
  const pigment=ranged?coat:red;
  const accent=ranged?ice:gold;
  cylinder(root,navy,[0,.18,0],.76,.91,.35);
  band(root,accent,.80,.055,.20);
  cylinder(root,pigment,[0,.82,0],.22,.32,1.15);
  const orb=group(root,0,1.56,0);
  ball(orb,pigment,[0,0,0],[.51,.51,.51]);
  band(orb,accent,.47,.085,0);
  ball(orb,cream,[0,.06,.473],[.31,.14,.085]);
  for (const x of [-.11,.11]) ball(orb,navy,[x,.06,.544],[.043,.057,.025]);
  const ring=band(root,accent,.66,.038,1.57);
  return {root,orb,ring,kind,hp:2};
}
