import * as T from 'three';

const outline = new T.Shape();
outline.moveTo(-.12,.14);
outline.lineTo(-.17,.34);
outline.lineTo(-.11,1.15);
outline.lineTo(0,1.50);
outline.lineTo(.11,1.15);
outline.lineTo(.17,.34);
outline.lineTo(.12,.14);
outline.closePath();

const bladeGeometry = new T.ExtrudeGeometry(outline,{
  depth:.04, bevelThickness:.025, bevelSize:.035, bevelSegments:3,
}).translate(0,0,-.02);
const guardGeometry = new T.SphereGeometry(1,16,10).scale(.28,.074,.088);
const gripGeometry = new T.CylinderGeometry(.048,.053,.24,10);
const pommelGeometry = new T.OctahedronGeometry(.076);
const goldMetal = new T.MeshStandardMaterial({color:0xd79943,metalness:.52,roughness:.34});
const gripMaterial = new T.MeshStandardMaterial({color:0x173738,roughness:.8});

export function createFlyingSword() {
  const material = new T.ShaderMaterial({
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      uTime:{value:0},
      uCyan:{value:new T.Color(0x15e9df)},
      uGold:{value:new T.Color(0xffbc46)},
    },
    fog:true,
    vertexShader:`
      varying vec3 vBladePosition;
      varying vec3 vViewPosition;
      varying vec3 vViewNormal;
      #include <fog_pars_vertex>

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vBladePosition = position;
        vViewPosition = mvPosition.xyz;
        vViewNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform vec3 uCyan;
      uniform vec3 uGold;
      varying vec3 vBladePosition;
      varying vec3 vViewPosition;
      varying vec3 vViewNormal;
      #include <fog_pars_fragment>

      float hash(vec2 cell) {
        return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec3 viewDir = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-vViewPosition);
        float facing = clamp(dot(normalize(vViewNormal), viewDir), 0.0, 1.0);
        float fresnel = pow(1.0 - facing, 2.7);

        // Local +Y points toward the tip, so the pattern follows the flying mesh.
        float alongBlade = smoothstep(0.14, 1.50, vBladePosition.y);
        vec3 bladeColor = mix(uCyan, uGold, alongBlade);
        float crossBlade = vBladePosition.x + vBladePosition.z * 0.65;
        vec2 flow = vec2(crossBlade * 18.0, vBladePosition.y * 16.0 - uTime * 15.0);
        vec2 cell = floor(flow);
        float seed = hash(cell);
        vec2 center = mix(vec2(0.28), vec2(0.72), vec2(seed, hash(cell + 13.0)));
        vec2 offset = (fract(flow) - center) * vec2(1.25, 0.8);
        float mote = (1.0 - smoothstep(0.05, 0.22, length(offset))) * smoothstep(0.28, 0.8, seed);

        vec3 color = bladeColor * (0.39 + 1.40 * fresnel);
        color += mix(bladeColor, vec3(1.0, 0.87, 0.56), 0.45) * mote * 2.7;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  const sword = new T.Group();
  sword.name = 'FlyingSword';
  const blade = new T.Mesh(bladeGeometry,material);
  const guard = new T.Mesh(guardGeometry,goldMetal);
  const grip = new T.Mesh(gripGeometry,gripMaterial);
  const pommel = new T.Mesh(pommelGeometry,goldMetal);
  guard.position.y = .14;
  pommel.position.y = -.16;
  sword.add(blade,guard,grip,pommel);
  return {sword,time:material.uniforms.uTime};
}
