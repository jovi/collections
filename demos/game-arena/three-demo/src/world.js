import * as T from 'three';

export const LAND_LIMIT = 23;
export const spawn = new T.Vector3(0, 0, 10);
export function height(x, z) {
  const bank = Math.max(0, Math.abs(x) - 2);
  return .22 * Math.sin(z * .32) + .10 * Math.cos(x * .65 + z * .19)
    + Math.min(1.9, bank * .13) * (.65 + .35 * Math.sin(z * .19 + x * .22));
}
export const ground = (x, z) => new T.Vector3(x, height(x, z), z);
const material = color => new T.MeshStandardMaterial({ color, flatShading: true, roughness: .84 });
const ink = material(0x252e35);
const wood = material(0x673d34);
const gold = material(0xe9b66e);
const robe = material(0x376a7f);
const silk = material(0xe3eee0);
const jade = material(0x89ffe3);
jade.emissive.setHex(0x36ac9c);
jade.emissiveIntensity = .75;

export function mesh(parent, geo, mat, x=0, y=0, z=0) {
  const part = new T.Mesh(geo, mat);
  part.position.set(x,y,z);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}
export const box = (p,m,w,h,d,x,y,z) => mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
export const cylinder = (p,m,r1,r2,h,s,x,y,z) => mesh(p,new T.CylinderGeometry(r1,r2,h,s),m,x,y,z);
export function halo(parent, radius, color, y=.06) {
  const ring = mesh(parent,new T.TorusGeometry(radius,.025,5,48),new T.MeshBasicMaterial({color}),0,y,0);
  ring.rotation.x = -Math.PI/2;
  return ring;
}
export function sword(parent, luminous=false) {
  const blade = new T.Shape();
  blade.moveTo(-.09,.12); blade.lineTo(.09,.12); blade.lineTo(.067,1.03);
  blade.lineTo(0,1.26); blade.lineTo(-.067,1.03); blade.closePath();
  mesh(parent,new T.ExtrudeGeometry(blade,{depth:.035,bevelEnabled:false}),luminous ? jade : silk,0,0,-.017);
  box(parent,gold,.38,.07,.10,0,.1,0);
  box(parent,ink,.074,.24,.076,0,-.06,0);
  mesh(parent,new T.OctahedronGeometry(.075),gold,0,-.19,0);
}
export function createPlayer(scene) {
  const root = new T.Group();
  root.position.copy(ground(spawn.x, spawn.z));
  scene.add(root);
  const model = new T.Group();
  root.add(model);
  // Local forward is +Z.
  cylinder(model,robe,.33,.55,.95,8,0,.92,0).scale.z = .72;
  cylinder(model,silk,.26,.35,.49,8,0,1.53,0).scale.z = .74;
  cylinder(model,gold,.36,.37,.09,8,0,1.16,0).scale.z = .8;
  const face = material(0xe7ad86);
  mesh(model,new T.SphereGeometry(.24,10,6),face,0,1.97,0);
  mesh(model,new T.SphereGeometry(.25,10,6,0,Math.PI*2,0,Math.PI*.57),ink,0,2.04,-.025);
  mesh(model,new T.IcosahedronGeometry(.112),ink,0,2.28,-.10);
  box(model,gold,.34,.045,.06,0,2.19,-.02);
  const legs = [-.18,.18].map(x => {
    const leg = new T.Group();
    leg.position.set(x,.52,0);
    model.add(leg);
    box(leg,ink,.19,.47,.23,0,-.24,.045);
    return leg;
  });
  cylinder(model,robe,.15,.12,.57,7,-.39,1.37,.05).rotation.z = -.29;
  const arm = new T.Group();
  arm.position.set(.32,1.66,.04);
  model.add(arm);
  cylinder(arm,robe,.14,.13,.57,7,.10,-.25,.02).rotation.z = .28;
  mesh(arm,new T.IcosahedronGeometry(.12),face,.16,-.51,.04);
  const grip = new T.Group();
  grip.position.set(.16,-.51,.04);
  grip.rotation.set(1.45,0,-.3);
  arm.add(grip);
  sword(grip);
  const scarf = box(model,robe,.20,.065,.70,0,1.59,-.38);
  return {root,model,arm,legs,scarf};
}

export function createWorld(scene) {
  let seed = 1717;
  const random = () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  };
  const geometry = new T.PlaneGeometry(52,52,52,52).rotateX(-Math.PI/2).toNonIndexed();
  const pos = geometry.getAttribute('position');
  const colors = [];
  const grass = new T.Color(), trail = new T.Color(0xae9671);
  for (let i=0;i<pos.count;i+=3) {
    const x = (pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3;
    const z = pos.getZ(i);
    const pathX = Math.sin((z+3)*.20)*1.35;
    grass.setHSL(.39 + random()*.035,.23+random()*.09,.30+random()*.08);
    grass.lerp(trail, Math.max(0,1-Math.abs(x-pathX)/2.7)*.86);
    for (let j=i;j<i+3;j++) {
      pos.setY(j,height(pos.getX(j),pos.getZ(j)));
      colors.push(grass.r,grass.g,grass.b);
    }
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  mesh(scene,geometry,new T.MeshStandardMaterial({vertexColors:true,flatShading:true})).castShadow=false;

  const peakMat = [0x537873,0x668b83,0x789993,0x436a66].map(material);
  for (let i=0;i<28;i++) {
    const a = i*Math.PI*2/28;
    const distance = 32 + random()*18;
    const h = 7 + random()*18;
    const peak = cylinder(scene,peakMat[i%4],.2+random()*2,3+random()*7,h,5,Math.cos(a)*distance,h/2-4,Math.sin(a)*distance);
    peak.rotation.z = (random()-.5)*.38;
  }
  const pine = [0x214e43,0x2c6351,0x47785c].map(material);
  const stone = material(0x677a74);
  const trunk = material(0x574737);
  for (let i=0;i<103;i++) {
    const x=(random()-.5)*49, z=(random()-.5)*49;
    if (Math.abs(x)<11 && z>-15 && z<14) continue;
    const y=height(x,z);
    if (i%3===0) {
      const rock = mesh(scene,new T.DodecahedronGeometry(.55+random()),stone,x,y+.15,z);
      rock.scale.set(1.15,.55,.85);
      rock.rotation.y = random()*6;
      continue;
    }
    const size=.63+random()*1.12;
    cylinder(scene,trunk,.13*size,.24*size,2.4*size,6,x,y+1.2*size,z);
    for (let j=0;j<3;j++) {
      cylinder(scene,pine[j],.08,(1.28-j*.26)*size,1.33*size,6,x+.14*j,y+(1.65+j*.67)*size,z).rotation.y=j*.45;
    }
  }
  const foliage = material(0xd58378);
  for (const [x,z] of [[-5,-11],[5,-12],[-8,8],[8,5]]) {
    const y=height(x,z);
    cylinder(scene,wood,.16,.30,2.5,7,x,y+1.2,z).rotation.z=.16;
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      const crown=mesh(scene,new T.IcosahedronGeometry(.72+random()*.40,1),foliage,x+Math.cos(a)*.86,y+2.3+random()*.9,z+Math.sin(a)*.72);
      crown.scale.y=.68;
    }
  }

  const shrine = new T.Group();
  shrine.position.copy(ground(0,-11));
  scene.add(shrine);
  const roof = material(0x2c5454);
  cylinder(shrine,stone,2.3,2.55,.30,8,0,.09,0);
  cylinder(shrine,stone,2.02,2.18,.24,8,0,.30,0);
  for (const x of [-1.35,1.35]) for (const z of [-1.12,1.12]) {
    cylinder(shrine,wood,.12,.16,2.42,8,x,1.58,z);
    cylinder(shrine,gold,.16,.17,.12,8,x,2.52,z);
  }
  for (const [y,width] of [[2.85,2.7],[3.50,1.75]]) {
    const tile = cylinder(shrine,roof,width*.40,width, .67,4,0,y,0);
    tile.rotation.y=Math.PI/4;
    const rim = cylinder(shrine,gold,width,width,.065,4,0,y-.32,0);
    rim.rotation.y=tile.rotation.y;
  }
  cylinder(shrine,ink,.64,.81,.54,8,0,.67,0);
  const core = mesh(shrine,new T.OctahedronGeometry(.40),jade,0,1.34,0);
  halo(shrine,2.73,0xf1c483,.09);
  for (const x of [-3.1,3.1]) {
    const y=height(x,-8);
    cylinder(scene,wood,.07,.12,1.63,6,x,y+.79,-8);
    box(scene,gold,.43,.47,.43,x,y+1.55,-8);
    cylinder(scene,roof,.02,.4,.26,4,x,y+1.88,-8).rotation.y=Math.PI/4;
  }
  return {shrine,core};
}

export function crystal(scene,x,z) {
  const root=new T.Group();
  root.position.copy(ground(x,z));
  scene.add(root);
  cylinder(root,ink,.49,.64,.21,6,0,.1,0);
  halo(root,.69,0x8cf2d7);
  const gem=mesh(root,new T.OctahedronGeometry(.40),jade,0,.9,0);
  gem.scale.set(.74,1.32,.74);
  return {root,gem,collected:false};
}
export function target(scene,x,z,kind) {
  const root=new T.Group();
  root.position.copy(ground(x,z));
  scene.add(root);
  const ranged=kind==='range';
  const color=ranged?0x7bd9ff:0xffbe77;
  const glow=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.55,flatShading:true});
  cylinder(root,ink,.73,.91,.27,8,0,.15,0);
  cylinder(root,wood,.15,.23,1.05,7,0,.71,0);
  const orb=mesh(root,new T.OctahedronGeometry(.51),glow,0,1.45,0);
  orb.scale.y=1.27;
  const ring=mesh(root,new T.TorusGeometry(.63,.044,6,32),glow,0,1.45,0);
  halo(root,.95,color);
  return {root,orb,ring,kind,hp:2};
}
