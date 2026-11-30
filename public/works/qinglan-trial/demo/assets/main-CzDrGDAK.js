const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-twWC-GQY.js","./BufferGeometryUtils-LIbIVJ0i.js"])))=>i.map(i=>d[i]);
import{$ as e,At as t,Bt as n,C as r,D as i,E as a,Et as o,Ft as s,Ht as c,It as l,J as u,Lt as d,O as f,Pt as p,Q as m,Rt as h,T as g,Tt as _,X as v,Y as y,Z as b,_ as x,a as S,b as C,bt as w,ct as T,d as E,dt as D,ft as O,g as ee,h as te,i as ne,j as re,l as ie,lt as k,m as ae,p as A,r as oe,rt as se,st as ce,t as le,tt as j,ut as ue,v as de,vt as fe,w as pe,wt as me,x as he,xt as ge,y as _e,yt as ve,zt as M}from"./BufferGeometryUtils-LIbIVJ0i.js";var ye=Object.defineProperty,be=(e,t)=>{let n={};for(var r in e)ye(n,r,{get:e[r],enumerable:!0});return t||ye(n,Symbol.toStringTag,{value:`Module`}),n};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var xe=class extends me{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new ie;e.deleteAttribute(`uv`);let t=new j({side:1}),n=new j,r=new O(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new v(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new re(e,n,6),o=new ce;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new v(e,Se(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new v(e,Se(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new v(e,Se(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new v(e,Se(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new v(e,Se(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new v(e,Se(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Se(e){return new m({color:0,emissive:16777215,emissiveIntensity:e})}var Ce={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},N=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},we=new k(-1,1,1,-1,0,1),Te=new class extends E{constructor(){super(),this.setAttribute(`position`,new r([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new r([0,2,0,0,2,0],2))}},Ee=class{constructor(e){this._mesh=new v(Te,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,we)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},De=class extends N{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof _?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=l.clone(e.uniforms),this.material=new _({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ee(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Oe=class extends N{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ke=class extends N{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Ae=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new M);this._width=n.width,this._height=n.height,t=new c(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:a}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new De(Ce),this.copyPass.material.blending=0,this.timer=new p}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}Oe!==void 0&&(r instanceof Oe?n=!0:r instanceof ke&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new M);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},je=class extends N{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new A}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Me={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new M},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new y},cameraProjectionMatrixInverse:{value:new y},cameraWorldMatrix:{value:new y},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new n(-1,-1,-1)},sceneBoxMax:{value:new n(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Ne={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},Pe={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Fe(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),r=Ie(t),i=r.length,a=new Uint8Array(i*4);for(let e=0;e<i;++e){let t=r[e],o=2*Math.PI*t/i,s=new n(Math.cos(o),Math.sin(o),0).normalize();a[e*4]=(s.x*.5+.5)*255,a[e*4+1]=(s.y*.5+.5)*255,a[e*4+2]=127,a[e*4+3]=255}let o=new ee(a,t,t);return o.wrapS=w,o.wrapT=w,o.needsUpdate=!0,o}function Ie(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;){if(i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]!==0){a-=2,i++;continue}else r[i*t+a]=e++;a++,i--}return r}var Le={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Re(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new M},cameraProjectionMatrixInverse:{value:new y},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Re(e,t,n){let r=ze(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function ze(e,t,r){let i=[];for(let a=0;a<e;a++){let o=2*Math.PI*t*a/e,s=(a/(e-1))**r;i.push(new n(Math.cos(o),Math.sin(o),s))}return i}var Be=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,ee=_-C+2*d,te=v-w+2*d,ne=g-1+3*d,re=_-1+3*d,ie=v-1+3*d,k=c&255,ae=l&255,A=u&255,oe=this.perm[k+this.perm[ae+this.perm[A]]]%12,se=this.perm[k+y+this.perm[ae+b+this.perm[A+x]]]%12,ce=this.perm[k+S+this.perm[ae+C+this.perm[A+w]]]%12,le=this.perm[k+1+this.perm[ae+1+this.perm[A+1]]]%12,j=.6-g*g-_*_-v*v;j<0?r=0:(j*=j,r=j*j*this._dot3(this.grad3[oe],g,_,v));let ue=.6-T*T-E*E-D*D;ue<0?i=0:(ue*=ue,i=ue*ue*this._dot3(this.grad3[se],T,E,D));let de=.6-O*O-ee*ee-te*te;de<0?a=0:(de*=de,a=de*de*this._dot3(this.grad3[ce],O,ee,te));let fe=.6-ne*ne-re*re-ie*ie;return fe<0?o=0:(fe*=fe,o=fe*fe*this._dot3(this.grad3[le],ne,re,ie)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,ee=w>E?16:0,te=T>E?8:0,ne=w>D?4:0,re=T>D?2:0,ie=+(E>D),k=O+ee+te+ne+re+ie,ae=+(a[k][0]>=3),A=+(a[k][1]>=3),oe=+(a[k][2]>=3),se=+(a[k][3]>=3),ce=+(a[k][0]>=2),le=+(a[k][1]>=2),j=+(a[k][2]>=2),ue=+(a[k][3]>=2),de=+(a[k][0]>=1),fe=+(a[k][1]>=1),pe=+(a[k][2]>=1),me=+(a[k][3]>=1),he=w-ae+c,ge=T-A+c,_e=E-oe+c,ve=D-se+c,M=w-ce+2*c,ye=T-le+2*c,be=E-j+2*c,xe=D-ue+2*c,Se=w-de+3*c,Ce=T-fe+3*c,N=E-pe+3*c,we=D-me+3*c,Te=w-1+4*c,Ee=T-1+4*c,De=E-1+4*c,Oe=D-1+4*c,ke=h&255,Ae=g&255,je=_&255,Me=v&255,Ne=o[ke+o[Ae+o[je+o[Me]]]]%32,Pe=o[ke+ae+o[Ae+A+o[je+oe+o[Me+se]]]]%32,Fe=o[ke+ce+o[Ae+le+o[je+j+o[Me+ue]]]]%32,Ie=o[ke+de+o[Ae+fe+o[je+pe+o[Me+me]]]]%32,Le=o[ke+1+o[Ae+1+o[je+1+o[Me+1]]]]%32,Re=.6-w*w-T*T-E*E-D*D;Re<0?l=0:(Re*=Re,l=Re*Re*this._dot4(i[Ne],w,T,E,D));let ze=.6-he*he-ge*ge-_e*_e-ve*ve;ze<0?u=0:(ze*=ze,u=ze*ze*this._dot4(i[Pe],he,ge,_e,ve));let Be=.6-M*M-ye*ye-be*be-xe*xe;Be<0?d=0:(Be*=Be,d=Be*Be*this._dot4(i[Fe],M,ye,be,xe));let Ve=.6-Se*Se-Ce*Ce-N*N-we*we;Ve<0?f=0:(Ve*=Ve,f=Ve*Ve*this._dot4(i[Ie],Se,Ce,N,we));let He=.6-Te*Te-Ee*Ee-De*De-Oe*Oe;return He<0?p=0:(He*=He,p=He*He*this._dot4(i[Le],Te,Ee,De,Oe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Ve=class t extends N{constructor(t,n,r=512,i=512,o,s,u){super(),this.width=r,this.height=i,this.clear=!0,this.camera=n,this.scene=t,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Fe(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new c(this.width,this.height,{type:a,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new _({defines:Object.assign({},Me.defines),uniforms:l.clone(Me.uniforms),vertexShader:Me.vertexShader,fragmentShader:Me.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new e,this.normalMaterial.blending=0,this.pdMaterial=new _({defines:Object.assign({},Le.defines),uniforms:l.clone(Le.uniforms),vertexShader:Le.vertexShader,fragmentShader:Le.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new _({defines:Object.assign({},Ne.defines),uniforms:l.clone(Ne.uniforms),vertexShader:Ne.vertexShader,fragmentShader:Ne.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new _({uniforms:l.clone(Ce.uniforms),vertexShader:Ce.vertexShader,fragmentShader:Ce.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new _({uniforms:l.clone(Pe.uniforms),vertexShader:Pe.vertexShader,fragmentShader:Pe.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Ee(null),this._originalClearColor=new A,this.setGBuffer(o?o.depthTexture:void 0,o?o.normalTexture:void 0),s!==void 0&&this.updateGtaoMaterial(s),u!==void 0&&this.updatePdMaterial(u)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let e=new de;e.format=x,e.type=h,this.normalRenderTarget=new c(this.width,this.height,{minFilter:se,magFilter:se,type:a,depthTexture:e})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=+!!this.normalTexture;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Re(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case t.OUTPUT.Off:break;case t.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Be,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new ee(r,e,e,fe,d);return i.wrapS=w,i.wrapT=w,i.needsUpdate=!0,i}};Ve.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var He={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new A(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},Ue=class e extends N{constructor(e,t=1,r,i){super(),this.strength=t,this.radius=r,this.threshold=i,this.resolution=e===void 0?new M(256,256):new M(e.x,e.y),this.clearColor=new A(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);this.renderTargetBright=new c(o,s,{type:a,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new c(o,s,{type:a,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new c(o,s,{type:a,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),o=Math.round(o/2),s=Math.round(s/2)}let u=He;this.highPassUniforms=l.clone(u.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new _({uniforms:this.highPassUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader}),this.separableBlurMaterials=[];let d=[6,10,14,18,22];o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(d[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new M(1/o,1/s),o=Math.round(o/2),s=Math.round(s/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let f=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=f,this.bloomTintColors=[new n(1,1,1),new n(1,1,1),new n(1,1,1),new n(1,1,1),new n(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=l.clone(Ce.uniforms),this.blendMaterial=new _({uniforms:this.copyUniforms,vertexShader:Ce.vertexShader,fragmentShader:Ce.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new A,this._oldClearAlpha=1,this._basic=new b,this._fsQuad=new Ee(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new M(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new _({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new M(.5,.5)},direction:{value:new M(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new _({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Ue.BlurDirectionX=new M(1,0),Ue.BlurDirectionY=new M(0,1);var We={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Ge=class extends N{constructor(){super(),this.isOutputPass=!0,this.uniforms=l.clone(We.uniforms),this.material=new ve({name:We.name,uniforms:this.uniforms,vertexShader:We.vertexShader,fragmentShader:We.fragmentShader}),this._fsQuad=new Ee(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ae.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ke=be({LAND_LIMIT:()=>23,box:()=>tt,createPlayer:()=>it,createWorld:()=>at,crystal:()=>ot,cylinder:()=>L,ground:()=>Je,halo:()=>nt,height:()=>P,mesh:()=>I,spawn:()=>qe,sword:()=>rt,target:()=>st}),qe=new n(0,0,10);function P(e,t){let n=Math.max(0,Math.abs(e)-2);return .22*Math.sin(t*.32)+.1*Math.cos(e*.65+t*.19)+Math.min(1.9,n*.13)*(.65+.35*Math.sin(t*.19+e*.22))}var Je=(e,t)=>new n(e,P(e,t),t),F=e=>new j({color:e,flatShading:!0,roughness:.84}),Ye=F(2436661),Xe=F(6765876),Ze=F(15316590),Qe=F(3631743),$e=F(14937824),et=F(9043939);et.emissive.setHex(3583132),et.emissiveIntensity=.75;function I(e,t,n,r=0,i=0,a=0){let o=new v(t,n);return o.position.set(r,i,a),o.castShadow=!0,o.receiveShadow=!0,e.add(o),o}var tt=(e,t,n,r,i,a,o,s)=>I(e,new ie(n,r,i),t,a,o,s),L=(e,t,n,r,i,a,o,s,c)=>I(e,new te(n,r,i,a),t,o,s,c);function nt(e,t,n,r=.06){let i=I(e,new s(t,.025,5,48),new b({color:n}),0,r,0);return i.rotation.x=-Math.PI/2,i}function rt(e,t=!1){let n=new o;n.moveTo(-.09,.12),n.lineTo(.09,.12),n.lineTo(.067,1.03),n.lineTo(0,1.26),n.lineTo(-.067,1.03),n.closePath(),I(e,new he(n,{depth:.035,bevelEnabled:!1}),t?et:$e,0,0,-.017),tt(e,Ze,.38,.07,.1,0,.1,0),tt(e,Ye,.074,.24,.076,0,-.06,0),I(e,new T(.075),Ze,0,-.19,0)}function it(e){let n=new g;n.position.copy(Je(qe.x,qe.z)),e.add(n);let r=new g;n.add(r),L(r,Qe,.33,.55,.95,8,0,.92,0).scale.z=.72,L(r,$e,.26,.35,.49,8,0,1.53,0).scale.z=.74,L(r,Ze,.36,.37,.09,8,0,1.16,0).scale.z=.8;let i=F(15183238);I(r,new t(.24,10,6),i,0,1.97,0),I(r,new t(.25,10,6,0,Math.PI*2,0,Math.PI*.57),Ye,0,2.04,-.025),I(r,new f(.112),Ye,0,2.28,-.1),tt(r,Ze,.34,.045,.06,0,2.19,-.02);let a=[-.18,.18].map(e=>{let t=new g;return t.position.set(e,.52,0),r.add(t),tt(t,Ye,.19,.47,.23,0,-.24,.045),t});L(r,Qe,.15,.12,.57,7,-.39,1.37,.05).rotation.z=-.29;let o=new g;o.position.set(.32,1.66,.04),r.add(o),L(o,Qe,.14,.13,.57,7,.1,-.25,.02).rotation.z=.28,I(o,new f(.12),i,.16,-.51,.04);let s=new g;return s.position.set(.16,-.51,.04),s.rotation.set(1.45,0,-.3),o.add(s),rt(s),{root:n,model:r,arm:o,legs:a,scarf:tt(r,Qe,.2,.065,.7,0,1.59,-.38)}}function at(e){let t=1717,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new D(52,52,52,52).rotateX(-Math.PI/2).toNonIndexed(),a=i.getAttribute(`position`),o=[],s=new A,c=new A(11441777);for(let e=0;e<a.count;e+=3){let t=(a.getX(e)+a.getX(e+1)+a.getX(e+2))/3,r=a.getZ(e),i=Math.sin((r+3)*.2)*1.35;s.setHSL(.39+n()*.035,.23+n()*.09,.3+n()*.08),s.lerp(c,Math.max(0,1-Math.abs(t-i)/2.7)*.86);for(let t=e;t<e+3;t++)a.setY(t,P(a.getX(t),a.getZ(t))),o.push(s.r,s.g,s.b)}i.setAttribute(`color`,new r(o,3)),i.computeVertexNormals(),I(e,i,new j({vertexColors:!0,flatShading:!0})).castShadow=!1;let l=[5470323,6720387,7903635,4418150].map(F);for(let t=0;t<28;t++){let r=t*Math.PI*2/28,i=32+n()*18,a=7+n()*18,o=L(e,l[t%4],.2+n()*2,3+n()*7,a,5,Math.cos(r)*i,a/2-4,Math.sin(r)*i);o.rotation.z=(n()-.5)*.38}let u=[2182723,2909009,4683868].map(F),d=F(6781556),p=F(5719863);for(let t=0;t<103;t++){let r=(n()-.5)*49,i=(n()-.5)*49;if(Math.abs(r)<11&&i>-15&&i<14)continue;let a=P(r,i);if(t%3==0){let t=I(e,new C(.55+n()),d,r,a+.15,i);t.scale.set(1.15,.55,.85),t.rotation.y=n()*6;continue}let o=.63+n()*1.12;L(e,p,.13*o,.24*o,2.4*o,6,r,a+1.2*o,i);for(let t=0;t<3;t++)L(e,u[t],.08,(1.28-t*.26)*o,1.33*o,6,r+.14*t,a+(1.65+t*.67)*o,i).rotation.y=t*.45}let m=F(13992824);for(let[t,r]of[[-5,-11],[5,-12],[-8,8],[8,5]]){let i=P(t,r);L(e,Xe,.16,.3,2.5,7,t,i+1.2,r).rotation.z=.16;for(let a=0;a<6;a++){let o=a*Math.PI/3,s=I(e,new f(.72+n()*.4,1),m,t+Math.cos(o)*.86,i+2.3+n()*.9,r+Math.sin(o)*.72);s.scale.y=.68}}let h=new g;h.position.copy(Je(0,-11)),e.add(h);let _=F(2905172);L(h,d,2.3,2.55,.3,8,0,.09,0),L(h,d,2.02,2.18,.24,8,0,.3,0);for(let e of[-1.35,1.35])for(let t of[-1.12,1.12])L(h,Xe,.12,.16,2.42,8,e,1.58,t),L(h,Ze,.16,.17,.12,8,e,2.52,t);for(let[e,t]of[[2.85,2.7],[3.5,1.75]]){let n=L(h,_,t*.4,t,.67,4,0,e,0);n.rotation.y=Math.PI/4;let r=L(h,Ze,t,t,.065,4,0,e-.32,0);r.rotation.y=n.rotation.y}L(h,Ye,.64,.81,.54,8,0,.67,0);let v=I(h,new T(.4),et,0,1.34,0);nt(h,2.73,15844483,.09);for(let t of[-3.1,3.1]){let n=P(t,-8);L(e,Xe,.07,.12,1.63,6,t,n+.79,-8),tt(e,Ze,.43,.47,.43,t,n+1.55,-8),L(e,_,.02,.4,.26,4,t,n+1.88,-8).rotation.y=Math.PI/4}return{shrine:h,core:v}}function ot(e,t,n){let r=new g;r.position.copy(Je(t,n)),e.add(r),L(r,Ye,.49,.64,.21,6,0,.1,0),nt(r,.69,9237207);let i=I(r,new T(.4),et,0,.9,0);return i.scale.set(.74,1.32,.74),{root:r,gem:i,collected:!1}}function st(e,t,n,r){let i=new g;i.position.copy(Je(t,n)),e.add(i);let a=r===`range`?8116735:16760439,o=new j({color:a,emissive:a,emissiveIntensity:.55,flatShading:!0});L(i,Ye,.73,.91,.27,8,0,.15,0),L(i,Xe,.15,.23,1.05,7,0,.71,0);let c=I(i,new T(.51),o,0,1.45,0);c.scale.y=1.27;let l=I(i,new s(.63,.044,6,32),o,0,1.45,0);return nt(i,.95,a),{root:i,orb:c,ring:l,kind:r,hp:2}}var ct=be({LAND_LIMIT:()=>23,createPlayer:()=>Ft,createWorld:()=>Rt,crystal:()=>zt,ground:()=>Je,height:()=>P,mesh:()=>I,spawn:()=>qe,sword:()=>Pt,target:()=>Bt}),R=(e,t=.76,n=0)=>new j({color:e,roughness:t,emissive:e,emissiveIntensity:n}),lt=R(2239564),ut=R(3483201,.52),dt=R(1665230,.58),ft=R(4302573,.64),pt=R(16771257),mt=R(16756536,.42),ht=R(16758653),gt=R(15365983),_t=R(15094607),vt=R(9714274),yt=R(5504973,.37,.23),bt=R(11400703,.4,.31),xt=[1608304,2665077,6539614].map(e=>R(e)),St=[16021396,16752782,16761248].map(e=>R(e)),Ct=[4804480,6516638,7899829].map(e=>R(e)),wt=new t(1,28,18),Tt=new ie(1,1,1);function z(e,t=0,n=0,r=0){let i=new g;return i.position.set(t,n,r),e.add(i),i}function B(e,t,n,r){let i=I(e,wt,t,...n);return i.scale.set(...r),i}function Et(e,t,n,r){let i=I(e,Tt,t,...n);return i.scale.set(...r),i}function Dt(e,t,n,r,i,a){return I(e,new te(r,i,a,32),t,...n)}function Ot(e,t,n,r,i=0){let a=I(e,new s(n,r,12,48),t,0,i,0);return a.rotation.x=Math.PI/2,a}function kt(e,t,n,r,i=1){let a=I(e,new T(r),t,...n);return a.scale.y=i,a}function At(){let e=new o;e.moveTo(-.14,.07),e.lineTo(-.17,.96),e.quadraticCurveTo(-.13,1.23,0,1.38),e.quadraticCurveTo(.13,1.23,.17,.96),e.lineTo(.14,.07),e.closePath();let t=new he(e,{depth:.06,curveSegments:12,bevelThickness:.035,bevelSize:.04,bevelSegments:3});return t.translate(0,0,-.03),t}var jt=At(),Mt=le([new t(1,20,12).scale(.29,.095,.095).translate(0,.11,0),new t(1,16,10).scale(.09,.09,.09).translate(0,-.25,0)]),Nt=new te(.067,.078,.29,16).translate(0,-.075,0);function Pt(e,t=!1){I(e,jt,t?yt:bt),I(e,Mt,mt),I(e,Nt,lt),B(e,t?bt:dt,[0,.12,.075],[.09,.09,.04])}function Ft(e,t={}){let{coat:n=dt,blue:r=ft,gold:i=mt,navy:a=lt,hair:o=ut}=t,s=z(e,...Je(qe.x,qe.z).toArray()),c=z(s);B(c,n,[0,.92,0],[.6,.68,.46]),B(c,r,[0,1.37,0],[.52,.46,.39]),B(c,pt,[0,1.38,.31],[.33,.3,.11]),B(c,a,[0,.96,0],[.59,.125,.46]),B(c,i,[0,.96,.425],[.145,.12,.065]);let l=z(c,0,1.99,.04);B(l,ht,[0,0,.06],[.45,.43,.4]),B(l,o,[0,.15,-.12],[.49,.42,.43]),B(l,n,[0,.465,-.24],[.23,.072,.22]),B(l,o,[0,.62,-.25],[.22,.2,.21]),B(l,i,[0,.43,-.12],[.205,.056,.2]),B(l,o,[-.19,.21,.25],[.27,.16,.19]).rotation.z=.42,B(l,o,[.2,.28,.19],[.2,.13,.21]).rotation.z=-.34;for(let e of[-1,1])B(l,ht,[e*.43,-.025,0],[.1,.135,.09]),B(l,a,[e*.148,-.015,.424],[.045,.067,.023]),B(l,o,[e*.153,.077,.42],[.078,.025,.025]).rotation.z=e*.14,B(l,gt,[e*.27,-.104,.371],[.061,.038,.021]);B(l,ht,[0,-.082,.458],[.061,.045,.051]),B(l,vt,[0,-.175,.414],[.075,.021,.015]);let u=[-.25,.25].map(e=>{let t=z(c,e,.5);return B(t,a,[0,-.21,.055],[.23,.25,.3]),B(t,r,[0,-.14,-.025],[.211,.11,.24]),t}),d=z(c,.48,1.47,.06);B(d,n,[.08,-.19,0],[.23,.36,.24]).rotation.z=.38,B(d,i,[.1,-.025,0],[.24,.15,.25]),B(d,ht,[.21,-.43,.08],[.17,.16,.155]);let f=z(d,.21,-.43,.076);f.rotation.set(1.18,.12,-.54),Pt(f),B(c,n,[-.52,1.27,.05],[.23,.37,.24]).rotation.z=-.36,B(c,i,[-.55,1.44,.06],[.24,.15,.25]),B(c,ht,[-.67,1.03,.14],[.16,.15,.15]);let p=B(c,_t,[.07,1.44,-.49],[.14,.09,.41]);return p.rotation.y=-.3,{root:s,model:c,arm:d,legs:u,scarf:p}}function It(e,t,n,r,i){let a=z(e,t,P(t,n),n);if(a.scale.setScalar(r),Dt(a,vt,[0,.92,0],.16,.32,1.82).rotation.z=.12,B(a,vt,[.26,1.38,-.03],[.105,.52,.13]).rotation.z=-.64,B(a,i[0],[0,1.73,0],[1.13,.78,.92]),B(a,i[1],[-.61,1.91,.16],[.81,.64,.75]),B(a,i[1],[.57,2.03,.06],[.79,.72,.75]),B(a,i[2],[-.16,2.43,-.06],[.84,.65,.79]),i===St)for(let[e,t,n]of[[-.7,1.8,.81],[.62,2.01,.73],[.09,2.57,.65]])B(a,_t,[e,t,n],[.17,.17,.15]),B(a,pt,[e+.043,t+.06,n+.108],[.045,.04,.029])}function Lt(e){let t=new o;t.moveTo(-2.65,0),t.quadraticCurveTo(-2.18,0,-1.6,.31),t.lineTo(0,1.08),t.lineTo(1.6,.31),t.quadraticCurveTo(2.18,0,2.65,0),t.lineTo(2.59,-.22),t.quadraticCurveTo(1.8,-.15,0,.65),t.quadraticCurveTo(-1.8,-.15,-2.59,-.22),t.closePath(),I(e,new he(t,{depth:1.63,bevelEnabled:!0,bevelSize:.09,bevelThickness:.09,bevelSegments:3}),lt,0,0,-.81);for(let t of[-1,1]){let n=B(e,ft,[t*1.25,.49,0],[1.52,.089,.91]);n.rotation.z=t*-.39,B(e,mt,[t*2.49,.04,.02],[.21,.16,.89])}}function Rt(e){let t=new D(52,52,84,84).rotateX(-Math.PI/2),n=t.getAttribute(`position`),i=[],a=new A(6998870),o=new A(3123566),s=new A(16303994);for(let e=0;e<n.count;e++){let t=n.getX(e),r=n.getZ(e);n.setY(e,P(t,r));let c=a.clone().lerp(o,(1+Math.sin(t*.36+r*.2))*.25),l=Math.sin(r*.23)*.7,d=u.smoothstep(Math.abs(t-l),1.55,2.56);c.lerp(s,1-d),i.push(c.r,c.g,c.b)}t.setAttribute(`color`,new r(i,3)),t.computeVertexNormals(),I(e,t,new j({vertexColors:!0,roughness:1})).castShadow=!1;let c=R(15792891,1,.12),l=R(7834809,1);for(let t=0;t<14;t++){let n=t*Math.PI*2/14,r=Math.cos(n)*(32+t%3*4),i=Math.sin(n)*(32+t%3*4);B(e,l,[r,1.5,i],[5+t%4,7+t%4*1.5,5]),B(e,Ct[2],[r+2.5,.8,i-2],[4.5,5.3,4]);for(let n=0;n<3;n++)B(e,c,[r+n*2.5,6+t%3*2+n%2,i-4],[3.8,1.1+n%2*.6,2.1]).castShadow=!1}[[-8,9,1.35],[8,6,1.25],[-7,-7,1.24],[7,-10,1.33],[-6,-14,1.08],[8,-2,.95],[-13,-10,1.5],[13,-13,1.54],[-13,3,1.25],[13,11,1.34],[-14,13,1.41],[12,-5,1.4],[17,-8,1.5],[-16,-15,1.4],[-4,-19,1.35],[5,-19,1.46]].forEach(([t,n,r],i)=>It(e,t,n,r,i<6?St:xt));for(let t=0;t<38;t++){let n=Math.sin(t*2.39996)*(5.75+t%9*1.55),r=Math.cos(t*2.39996)*(4.5+t%10*1.6);if(Math.abs(n)<5.3)continue;let i=z(e,n,P(n,r),r);t%4==0?(B(i,Ct[t%3],[0,.23,0],[.64+t%5*.1,.46,.46]),B(i,Ct[(t+1)%3],[.48,.18,.31],[.45,.31,.38])):(B(i,xt[t%3],[0,.14,0],[.43,.31,.31]),B(i,xt[(t+1)%3],[.32,.12,.1],[.25,.22,.24]),t%3==0&&(B(i,pt,[.08,.39,.13],[.095,.059,.095]),B(i,mt,[.08,.43,.13],[.035,.039,.035])))}let d=z(e,0,P(0,-11),-11);Dt(d,Ct[0],[0,.13,0],2.52,2.68,.35),Dt(d,Ct[2],[0,.35,0],2.32,2.44,.23),Ot(d,mt,2.35,.055,.47);for(let e of[-1,1]){let t=e*1.76;Dt(d,_t,[t,1.67,0],.24,.32,2.75),Dt(d,mt,[t,.57,0],.35,.38,.22),Dt(d,mt,[t,2.78,0],.31,.32,.17),B(d,_t,[t,2.56,.7],[.27,.35,.27]),Ot(z(d,t,2.56,.7),mt,.255,.032)}Lt(z(d,0,3.09,0)),Et(d,vt,[0,2.82,.94],[1.06,.54,.14]),kt(d,mt,[0,2.81,1.039],.18,.88),Dt(d,lt,[0,.7,0],.54,.73,.48);let f=kt(d,yt,[0,1.44,0],.48,1.25);return Ot(d,yt,.71,.042,1.24),{shrine:d,core:f}}function zt(e,t,n){let r=z(e,t,P(t,n),n);Dt(r,lt,[0,.13,0],.54,.65,.26),Ot(r,yt,.62,.055,.17);let i=kt(r,yt,[0,.92,0],.41,1.35);return B(r,bt,[.48,.51,.11],[.1,.16,.1]),{root:r,gem:i,collected:!1}}function Bt(e,t,n,r){let i=z(e,t,P(t,n),n),a=r===`range`,o=a?dt:_t,s=a?bt:mt;Dt(i,lt,[0,.18,0],.76,.91,.35),Ot(i,s,.8,.055,.2),Dt(i,o,[0,.82,0],.22,.32,1.15);let c=z(i,0,1.56,0);B(c,o,[0,0,0],[.51,.51,.51]),Ot(c,s,.47,.085,0),B(c,pt,[0,.06,.473],[.31,.14,.085]);for(let e of[-.11,.11])B(c,lt,[e,.06,.544],[.043,.057,.025]);return{root:i,orb:c,ring:Ot(i,s,.66,.038,1.57),kind:r,hp:2}}var Vt=`modulepreload`,Ht=function(e,t){return new URL(e,t).href},Ut={},Wt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e=document.getElementsByTagName(`link`),i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}r=o(t.map(t=>{if(t=Ht(t,n),t in Ut)return;Ut[t]=!0;let r=t.endsWith(`.css`),i=r?`[rel="stylesheet"]`:``;if(n)for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.href===t&&(!r||i.rel===`stylesheet`))return}else if(document.querySelector(`link[href="${t}"]${i}`))return;let o=document.createElement(`link`);if(o.rel=r?`stylesheet`:Vt,r||(o.as=`script`),o.crossOrigin=``,o.href=t,a&&o.setAttribute(`nonce`,a),document.head.appendChild(o),r)return new Promise((e,n)=>{o.addEventListener(`load`,e),o.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${t}`)))})}))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Gt=be({LAND_LIMIT:()=>12,canWalk:()=>Zt,crystal:()=>zt,ground:()=>Jt,height:()=>qt,loadIsland:()=>Qt,mesh:()=>I,spawn:()=>Kt,sword:()=>Pt,target:()=>Bt}),Kt=new n(0,0,10),qt=()=>0,Jt=(e,t)=>new n(e,0,t),Yt=new j({color:9174999,roughness:.24,emissive:1527102});function Xt(e,t=0,n=0,r=0){let i=new g;return i.position.set(t,n,r),e.add(i),i}function Zt(e,t){let n=((e+7.25)/2.16)**2+((t-2.15)/1.83)**2<1,r=Math.abs(e)<2.53&&t<-9.35,i=Math.abs(Math.abs(e)-6.9)<2.98&&t<-8.87;return(Math.abs(e)/14.1)**3.2+(Math.abs(t)/14.1)**3.2<.98&&!n&&!r&&!i}async function Qt(e){let[{GLTFLoader:t},{default:n},{default:r}]=await Promise.all([Wt(()=>import(`./GLTFLoader-twWC-GQY.js`),__vite__mapDeps([0,1]),import.meta.url),Wt(()=>import(`./miniature-island-CI9Bh6fS.js`),[],import.meta.url),Wt(()=>import(`./island-disciple-D5fNnqmQ.js`),[],import.meta.url)]),i=new t,[a,o]=await Promise.all([i.loadAsync(n),i.loadAsync(r)]),s={value:0};a.scene.traverse(e=>{if(!e.isMesh)return;e.castShadow=!e.name.includes(`water`),e.receiveShadow=!0;let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)!(e.name===`Deep jade sea`||e.name===`Turquoise shallows`)||e.userData.ripples||(e.userData.ripples=!0,e.onBeforeCompile=e=>{e.uniforms.islandTime=s,e.vertexShader=`varying vec3 islandPosition;
`+e.vertexShader.replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
islandPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform float islandTime;
varying vec3 islandPosition;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
          vec2 p = islandPosition.xz;
          float flow = sin(p.x * 3.7 + p.y * 5.8 + sin(p.y * 1.9 + islandTime * 0.4) - islandTime * 1.5);
          float crest = smoothstep(0.78, 1.0, flow) * smoothstep(0.45, 0.95, sin(p.x * 2.2 - p.y * 1.7));
          diffuseColor.rgb += crest * vec3(0.035, 0.082, 0.075);
          diffuseColor.rgb *= 1.0 + 0.10 * sin(p.x * 0.8 - p.y * 0.95 + islandTime * 0.6);
        `)})}),e.add(a.scene);let c=Xt(e,0,0,-10.5),l=I(c,new T(.32),Yt,0,1.24,.82);o.scene.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0)});let u=Xt(e,Kt.x,0,Kt.z);u.add(o.scene);let d=e=>o.scene.getObjectByName(e),f={root:u,model:d(`Body`),arm:d(`SwordArm`),legs:[d(`LeftFoot`),d(`RightFoot`)],scarf:d(`Scarf`)};return[{shrine:c,core:l,animate:e=>{s.value=e}},f]}var $t={spawn:[0,6.43],altar:[0,-2.25],crystals:[[-1.1,3.68],[-3.05,1.39],[1.02,.36]],dummy:[-1.36,1.75],ward:[4.05,1.16],bridge:[-.6,3.92,.6,7.19],walkways:[[-1.1,-.76,.96,4.11],[-1.02,-1.59,1.02,-.76],[-1.04,-2.36,1.04,-1.48],[-3.74,.86,-.84,2.03],[-3.5,1.81,-.85,2.76],[-1.48,2.66,-.84,3.93],[.79,-.46,1.39,1.58],[.83,2.65,1.33,3.95]]},en=be({LAND_LIMIT:()=>8,canWalk:()=>an,crystal:()=>ln,ground:()=>sn,height:()=>on,layout:()=>$t,loadCourt:()=>mn,mesh:()=>I,sceneScale:()=>nn,spawn:()=>tn,sword:()=>dn,target:()=>un}),tn=new n($t.spawn[0],0,$t.spawn[1]),nn=.56;function rn(e,t,[n,r,i,a]){return e>=n&&e<=i&&t>=r&&t<=a}function an(e,t){return rn(e,t,$t.bridge)||$t.walkways.some(n=>rn(e,t,n))}function on(e,t){if(rn(e,t,$t.bridge)&&t>=4.02){let e=u.clamp((7.22-t)/3.55,0,1);return .22+.36*Math.sin(Math.PI*e)}if(Math.abs(e)<1.06){if(t<-1.4)return .865;if(t<-.28)return .43+.1*u.clamp(Math.floor((-.28-t)/.188),0,4)}return .358-.045*Math.cos(e*1.5)*Math.sin(t*1.4)}var sn=(e,t)=>new n(e,on(e,t),t);function cn(e,t,n){return e.root.position.copy(sn(t,n)),e.root.scale.setScalar(nn),e}var ln=(e,t,n)=>cn(zt(e,t,n),t,n);function un(e,t,n,r){let i=cn(Bt(e,t,n,r),t,n);return r===`range`&&(i.root.position.y=.08),i}function dn(e,t){let n=new g;n.scale.setScalar(nn),e.add(n),Pt(n,t)}function fn(e,t,n){e.roughness=n?.22:.14,e.metalness=.02,n||(e.envMapIntensity=1.15),e.onBeforeCompile=e=>{e.uniforms.courtTime=t,e.vertexShader=`varying vec3 waterPoint;
`+e.vertexShader.replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
waterPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform float courtTime;
varying vec3 waterPoint;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      ${n?`vec2 p = vec2(waterPoint.x * 4.2, -waterPoint.y * 2.5);
           float flow1 = sin(p.x * 6.5 + p.y * 7.2 - courtTime * 8.5 + sin(p.y * 3.0) * 0.7);
           float flow2 = sin(p.x * 13.0 - p.y * 4.5 - courtTime * 12.0);
           float streak = smoothstep(0.42, 0.96, flow1 * 0.65 + flow2 * 0.35);
           diffuseColor.rgb = mix(diffuseColor.rgb * 0.95, vec3(0.92, 0.99, 1.0), streak * 0.68);`:`vec2 p = waterPoint.xz;
           vec2 c1p = p * 3.6 + vec2(courtTime * 0.42, -courtTime * 0.34);
           vec2 c2p = p * 5.0 - vec2(courtTime * 0.28, courtTime * 0.48);
           float c1 = sin(c1p.x + sin(c1p.y * 1.4)) * cos(c1p.y + cos(c1p.x * 1.3));
           float c2 = sin(c2p.x - cos(c2p.y * 1.2)) * cos(c2p.y + sin(c2p.x * 1.5));
           float caustics = smoothstep(0.38, 0.92, 0.5 + 0.25 * (c1 + c2));
           float ripple = sin(p.x * 7.0 + p.y * 7.8 + sin(p.x * 2.4 - p.y * 1.7) - courtTime * 1.6);
           float crest = smoothstep(0.84, 1.0, ripple) * smoothstep(0.20, 0.90, sin(p.x * 12.0 - p.y * 5.0));
           diffuseColor.rgb *= 0.92 + 0.14 * sin(p.x * 1.0 - p.y * 1.2 + courtTime * 0.7);
           diffuseColor.rgb += caustics * vec3(0.08, 0.16, 0.15) + crest * vec3(0.18, 0.24, 0.23);`}
    `)},e.customProgramCacheKey=()=>n?`court-fall-v2`:`court-water-v2`}function pn(e){let t=new re(new D(.075,.048),new j({color:16758988,emissive:16762582,emissiveIntensity:.4,roughness:.5,side:2}),34);t.castShadow=!1,t.receiveShadow=!1,e.add(t);let n=Array.from({length:34},(e,t)=>({x:-5.2+t*1.73%10.4,y:.6+t*.97%3.6,z:-3.2+t*1.41%7.4,speed:.24+t%5*.06,phase:t*1.13})),r=new ce;return e=>{for(let i=0;i<34;i++){let a=n[i],o=(e*a.speed+a.phase)%4;r.position.set(a.x+Math.sin(e*.8+a.phase)*.55+o*.32,4.2-o*.92,a.z+Math.cos(e*.65+a.phase)*.42+o*.18),r.rotation.set(e*1.4+a.phase,e*1.1,Math.sin(e+a.phase)),r.updateMatrix(),t.setMatrixAt(i,r.matrix)}t.instanceMatrix.needsUpdate=!0}}async function mn(e){let[{GLTFLoader:t},{default:n},{default:r}]=await Promise.all([Wt(()=>import(`./GLTFLoader-twWC-GQY.js`),__vite__mapDeps([0,1]),import.meta.url),Wt(()=>import(`./lotus-court-kDBoLzt6.js`),[],import.meta.url),Wt(()=>import(`./lotus-disciple-CJlbUKGw.js`),[],import.meta.url)]),i=new t,[a,o]=await Promise.all([i.loadAsync(n),i.loadAsync(r)]),s={value:0},c=new Set,l=new Set;a.scene.traverse(e=>{if(!e.isMesh)return;let t=Array.isArray(e.material)?e.material:[e.material],n=!0;for(let e of t){if(!e)continue;let t=e.name.startsWith(`瀑布水纹`),r=t||e.name===`浅海·青碧`||e.name===`荷塘·碧玉`;!r&&!e.name.startsWith(`水沫`)&&(n=!1),r&&!c.has(e)?(fn(e,s,t),c.add(e)):l.has(e)||(l.add(e),e.name.startsWith(`灯纸暖光`)?(e.emissive=new A(16764802),e.emissiveIntensity=2.6):e.name.startsWith(`琉璃瓦`)?(e.roughness=Math.min(e.roughness??.4,.34),e.envMapIntensity=1.05):(e.name.startsWith(`亮金`)||e.name.startsWith(`古铜金`))&&(e.envMapIntensity=1.35))}e.castShadow=!n,e.receiveShadow=!0}),e.add(a.scene);for(let[t,n,r,i,a,o]of[[0,2.05,-2.35,16764806,3.2,4.2],[-3.35,1.48,.78,16765582,2,3],[2.95,1.55,-.55,16766100,1.6,2.8],[2.45,.72,1.35,16763773,1.9,2.6]]){let s=new O(i,a,o,1.6);s.position.set(t,n,r),e.add(s)}let u=pn(e),d=new g;d.position.copy(sn(...$t.altar)),e.add(d);let f=I(d,new T(.115),new j({color:10026973,emissive:3782800,emissiveIntensity:1.5,roughness:.22}),0,.5,.24);o.scene.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0)});let p=new g;e.add(p),p.add(o.scene);let m=e=>o.scene.getObjectByName(e),h={root:p,model:m(`Body`),arm:m(`SwordArm`),legs:[m(`LeftFoot`),m(`RightFoot`)],scarf:m(`Scarf`)};return[{shrine:d,core:f,animate:e=>{s.value=e,u(e)}},h]}var hn=new o;hn.moveTo(-.12,.14),hn.lineTo(-.17,.34),hn.lineTo(-.11,1.15),hn.lineTo(0,1.5),hn.lineTo(.11,1.15),hn.lineTo(.17,.34),hn.lineTo(.12,.14),hn.closePath();var gn=new he(hn,{depth:.04,bevelThickness:.025,bevelSize:.035,bevelSegments:3}).translate(0,0,-.02),_n=new t(1,16,10).scale(.28,.074,.088),vn=new te(.048,.053,.24,10),yn=new T(.076),bn=new j({color:14129475,metalness:.52,roughness:.34}),xn=new j({color:1521464,roughness:.8});function Sn(){let e=new _({uniforms:{...l.clone(ne.fog),uTime:{value:0},uCyan:{value:new A(1436127)},uGold:{value:new A(16759878)}},fog:!0,vertexShader:`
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
    `,fragmentShader:`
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
    `}),t=new g;t.name=`FlyingSword`;let n=new v(gn,e),r=new v(_n,bn),i=new v(vn,xn),a=new v(yn,bn);return r.position.y=.14,a.position.y=-.16,t.add(n,r,i,a),{sword:t,time:e.uniforms.uTime}}var V=document.body.classList.contains(`lotus`),H=document.body.classList.contains(`island`)&&!V,Cn=H||V,U=document.body.classList.contains(`jade`),wn=V?en:H?Gt:U?ct:Ke,{crystal:Tn,ground:En,height:Dn,LAND_LIMIT:On,mesh:kn,spawn:An,target:jn}=wn,W=V?nn:1,Mn=U?ct:Ke,Nn=V?`莲庭听瀑`:H?`浮翠灵屿`:U?`云桃剑门`:`青岚`,Pn=document.querySelector(`#game`),Fn=document.querySelector(`#notice`),In=document.querySelector(`#prompt`),Ln=document.querySelector(`#objectives`),Rn=document.querySelector(`#cooldown`),G=new me;G.background=new A(U?10213871:V?2795696:Cn?10016219:10929330),G.fog=new pe(G.background,V?.001:Cn?.008:U?.014:.023);var K=V?new ue(24,1,.5,120):Cn?new k(-15,15,10,-10,.1,95):new ue(48,1,.1,125),q=new S({antialias:!V,powerPreference:`high-performance`});if(q.setPixelRatio(Math.min(devicePixelRatio,V?2:1.75)),q.shadowMap.enabled=!0,q.shadowMap.type=2,q.toneMapping=V?6:4,q.toneMappingExposure=V?1.06:H?1.03:U?1.05:1.22,Pn.prepend(q.domElement),V){let e=new oe(q);G.environment=e.fromScene(new xe,.04).texture,G.environmentIntensity=.68,e.dispose()}G.add(new i(V?16771266:16772555,V?6069926:Cn?9874028:U?7440584:4684138,V?1.15:U?1.75:2.2));var zn=new _e(V?16768944:16768171,V?2.65:H?2.55:U?2.2:2.7);zn.position.set(V?-14:-12,V?21:22,V?10:9),zn.castShadow=!0;var Bn=V?9.5:21;if(Object.assign(zn.shadow.camera,{left:-Bn,right:Bn,top:Bn,bottom:-Bn,near:2,far:60}),zn.shadow.mapSize.setScalar(Cn?2048:1024),zn.shadow.radius=V?2.8:Cn?2.5:1,zn.shadow.bias=V?-5e-4:0,zn.shadow.normalBias=V?.022:.035,G.add(zn,zn.target),V){let e=new _e(16766353,.95);e.position.set(14,15,-13),G.add(e);let t=new _e(8968426,.52);t.position.set(-10,6,-12),G.add(t)}var Vn={uniforms:{tDiffuse:{value:null},uResolution:{value:new M(1280,800)},uFocusY:{value:.49},uBandHalf:{value:.19},uMaxRadius:{value:4.8}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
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
  `},J=null,Hn=null,Un=null,Wn=null;V&&(J=new Ae(q,new c(innerWidth,innerHeight,{type:a,samples:4})),J.addPass(new je(G,K)),Hn=new Ve(G,K,innerWidth,innerHeight),Hn.output=Ve.OUTPUT.Default,Hn.blendIntensity=.78,Hn.updateGtaoMaterial({radius:.42,distanceExponent:1.6,thickness:.85,scale:1.15,samples:12}),Hn.updatePdMaterial({lumaPhi:8,depthPhi:2,normalPhi:3,radius:4,rings:2,samples:8}),J.addPass(Hn),Un=new Ue(new M(innerWidth,innerHeight),.26,.48,1.06),J.addPass(Un),Wn=new De(Vn),J.addPass(Wn),J.addPass(new Ge));async function Gn(){if(!Cn)return[Mn.createWorld(G),Mn.createPlayer(G)];Fn.textContent=`正在载入岛屿模型…`;try{return await(V?mn(G):Qt(G))}catch(e){throw Fn.textContent=`岛屿模型载入失败，请刷新页面重试。`,e}}var[Y,X]=await Gn(),Kn=(V?$t.crystals:H?[[-3.8,7],[4.4,1],[-4.6,-5.3]]:U?[[-4.3,6.5],[4.8,-.8],[-5.2,-6.2]]:[[-3.2,5.8],[3.8,.6],[-4.6,-5.5]]).map(([e,t])=>Tn(G,e,t)),Z=jn(G,...V?$t.dummy:H?[1.7,5]:U?[1.8,3.8]:[1.3,4],`melee`),Q=jn(G,...V?$t.ward:H?[3,-5.2]:U?[3,-6.7]:[2.3,-5.8],`range`),qn=[Z,Q],Jn=V?7:16,Yn=V?1.85:3.1,Xn=new n,Zn=new n(0,0,-1),Qn=new n(.3,1.17,.52),$n=V?new n(.11,11.45,20.75):H?new n(0,15.2,15.6):new n(0,U?9.5:8.7,U?12.5:13),er=new n,tr=new n,nr=new Set,rr=[],ir=[],ar=new ge(.93,1.67,32,1,-.47,Math.PI+.94).rotateX(-Math.PI/2).rotateY(Math.PI),or=new T(.13),sr=new te(.022,.12,1.28,6),cr=new b({color:16771245,side:2,transparent:!0,opacity:.85,depthWrite:!1}),lr=new b({color:11862002}),{sword:ur,time:dr}=Sn();ur.scale.setScalar(W);var fr=kn(ur,sr,lr,0,-.74,0);fr.castShadow=!1,fr.receiveShadow=!1;var pr=0,mr=0,hr=0,$=0,gr=!1,_r=null;function vr(e,t,n,r){let i=document.createElement(`span`);i.className=`marker`,i.dataset.kind=n,document.querySelector(`#markers`).append(i),rr.push({object:e,label:t,node:i,y:r})}Kn.forEach(e=>vr(e.root,()=>`灵晶`,`crystal`,1.64*W)),vr(Z.root,()=>Z.hp?`剑桩 `+Z.hp+`/2`:``,`melee`,2.35*W),vr(Q.root,()=>Q.hp?`远端剑阵 `+Q.hp+`/2`:``,`range`,2.35*W),vr(Y.shrine,()=>gr?`试炼完成`:`聚灵坛`,`shrine`,V?1.28:4.12);function yr(){let e=Kn.filter(e=>e.collected).length,t=[[`采集灵晶 `+e+`/3`,e===3],[`挥剑击破剑桩`,Z.hp===0],[`御剑击破远端剑阵`,Q.hp===0],[`将灵晶归还聚灵坛`,gr]];Ln.replaceChildren(...t.map(([e,t])=>{let n=document.createElement(`li`);return n.textContent=e,n.classList.toggle(`done`,t),n}))}function br(e,t=2.4){Fn.textContent=e,hr=t}function xr(e){return Math.hypot(e.position.x-X.root.position.x,e.position.z-X.root.position.z)}function Sr(){return Kn.find(e=>!e.collected&&xr(e.root)<1.8*W)||(xr(Y.shrine)<3.1*W?Y.shrine:null)}function Cr(){let e=Sr();if(!e){br(`靠近灵晶或聚灵坛后按 E。`);return}if(e===Y.shrine){if(gr)return;if(Kn.some(e=>!e.collected)||qn.some(e=>e.hp)){br(`集齐三枚灵晶，并完成两项试剑。`);return}gr=!0,Y.core.scale.setScalar(1.75),br(Nn+`试炼完成 · 灵晶归坛`,8),Er(Y.core.getWorldPosition(new n),16766855)}else Er(e.gem.getWorldPosition(new n),10485728),e.collected=!0,e.root.visible=!1,br(`已采集灵晶`);yr()}function wr(e){let t=X.root.position;Zn.set(e.position.x-t.x,0,e.position.z-t.z).normalize(),Zn.lengthSq()<.1&&Zn.set(0,0,-1)}function Tr(e){e.hp--,Er(e.orb.getWorldPosition(new n),e===Z?16761985:10742015),e.orb.scale.setScalar(e.hp?.69:.25),e.ring.visible=e.hp>0,e.orb.visible=e.hp>0,br(e.hp?`命中 · 再击一次`:e===Z?`剑桩已破`:`远端剑阵已破`),yr()}function Er(e,t){let r=new b({color:t,transparent:!0}),i=new g;i.position.copy(e),G.add(i);let a=Array.from({length:11},(e,t)=>{let a=kn(i,or,r),o=t*2.39996;return{part:a,direction:new n(Math.cos(o),.18+t%4*.24,Math.sin(o))}});ir.push({group:i,material:r,life:.48,time:0,shards:a})}function Dr(){if(pr>0)return;let e=Z.hp&&xr(Z.root)<2.65*W;e&&wr(Z.root),pr=.44;let t=new g;t.position.copy(X.root.position).add(new n(0,1.03*W,0)),t.scale.setScalar(W),t.rotation.y=Math.atan2(Zn.x,Zn.z),U&&t.scale.set(1.2,1,1.2);let r=cr.clone();kn(t,ar,r),G.add(t),ir.push({group:t,material:r,life:.31,time:0}),e&&Tr(Z)}function Or(){if(mr>0)return;let e=xr(Q.root),t=Q.hp>0&&e>=Yn&&e<=Jn;t&&wr(Q.root),mr=1.1,G.add(ur);let r=X.root.position.clone().add(new n(0,1.35*W,0)),i=t?Q.orb.getWorldPosition(new n):r.clone().addScaledVector(Zn,Jn);ur.position.copy(r),ur.quaternion.setFromUnitVectors(new n(0,1,0),i.clone().sub(r).normalize()),dr.value=0,_r={start:r,end:i,locked:t,time:0,life:Math.max(.12,r.distanceTo(i)/24)},Q.hp&&!t&&br(e<Yn?`退开一些，再对剑阵施放御剑。`:`远端剑阵超出御剑范围，向前靠近。`)}function kr(){gr=!1,X.root.position.copy(En(An.x,An.z)),Zn.set(0,0,-1),X.model.rotation.y=Math.PI,K.position.copy(V?Qn:H?new n(0,0,3.8):X.root.position).add($n),Y.core.scale.setScalar(1);for(let e of Kn)e.collected=!1,e.root.visible=!0;for(let e of qn)e.hp=2,e.orb.visible=e.ring.visible=!0,e.orb.scale.set(1,1.27,1);_r&&Ar();for(let e of ir)e.group.removeFromParent(),e.material.dispose();ir.length=0,pr=mr=0,yr(),br(V?`过桥进入莲庭，靠近灵晶按 E 采集。`:`沿山径前行。靠近灵晶按 E 采集。`,4)}function Ar(){ur.removeFromParent(),_r=null}function jr(){if(q.setSize(innerWidth,innerHeight),V)K.aspect=innerWidth/innerHeight,J&&(J.setSize(innerWidth,innerHeight),J.setPixelRatio(q.getPixelRatio()),Hn?.setSize(innerWidth,innerHeight),Un?.setSize(innerWidth,innerHeight),Wn?.uniforms.uResolution.value.set(innerWidth*q.getPixelRatio(),innerHeight*q.getPixelRatio()));else if(Cn){let e=innerWidth/innerHeight,t=Math.max(10.2,14.65/e);K.top=t,K.bottom=-t,K.right=t*innerWidth/innerHeight,K.left=-K.right}else K.aspect=innerWidth/innerHeight;K.updateProjectionMatrix()}window.addEventListener(`resize`,jr),window.addEventListener(`blur`,()=>nr.clear()),window.addEventListener(`keydown`,e=>{e.metaKey||e.ctrlKey||e.altKey||(nr.add(e.code),!e.repeat&&(e.code===`KeyE`&&Cr(),e.code===`KeyJ`&&Dr(),e.code===`KeyQ`&&Or(),e.code===`KeyR`&&kr()))}),window.addEventListener(`keyup`,e=>nr.delete(e.code));function Mr(e){$+=e,pr=Math.max(0,pr-e),mr=Math.max(0,mr-e),hr=Math.max(0,hr-e),!hr&&Fn.textContent&&(Fn.textContent=``),Rn.textContent=mr>0?mr.toFixed(1)+`s`:``,Xn.set(Number(nr.has(`KeyD`))-Number(nr.has(`KeyA`)),0,Number(nr.has(`KeyS`))-Number(nr.has(`KeyW`)));let t=Xn.lengthSq()>0;if(t){Xn.normalize();let t=X.root.position,n=V?2.75:5.65,r=u.clamp(t.x+Xn.x*n*e,-On,On),i=u.clamp(t.z+Xn.z*n*e,-On,On);(!Cn||wn.canWalk(r,t.z))&&(t.x=r),(!Cn||wn.canWalk(t.x,i))&&(t.z=i),t.y=Dn(t.x,t.z),pr||Zn.copy(Xn)}X.model.rotation.y=Math.atan2(Zn.x,Zn.z),X.model.position.y=t?Math.abs(Math.sin($*13))*.055*W:0,X.legs.forEach((e,n)=>e.rotation.x=t?Math.sin($*13+n*Math.PI)*.52:0),X.arm.rotation.z=pr?Math.sin((1-pr/.44)*Math.PI)*1.9:.07,X.arm.rotation.y=pr?1.2-pr*5.5:0,X.scarf.rotation.x=Math.sin($*6)*.16;let r=X.root.position.clone();V?r.copy(Qn):H&&(r.x*=.62,r.z=u.clamp(r.z,-6,3.8)),K.position.lerp(r.add($n),1-Math.exp(-7*e)),er.copy(K.position).sub($n),V||er.add(new n(0,.82,H?-2.65:-2.4)),K.lookAt(er),K.updateMatrixWorld();for(let e of Kn)e.gem.position.y=.91+Math.sin($*2.7+e.root.position.x)*.13,e.gem.rotation.y=$*1.25;Y.core.rotation.y=$*.68,Y.animate?.($);for(let e of qn)e.orb.rotation.y=$*1.45,e.ring.rotation.set($*.6,$,0);for(let t=ir.length-1;t>=0;t--){let n=ir[t];n.time+=e;let r=n.time/n.life;if(r>=1){n.group.removeFromParent(),n.material.dispose(),ir.splice(t,1);continue}n.material.opacity=1-r;for(let e of n.shards??[])e.part.position.copy(e.direction).multiplyScalar(r*1.6),e.part.scale.setScalar(1-r*.65)}if(_r){let t=_r;t.time+=e,dr.value=t.time,ur.position.lerpVectors(t.start,t.end,Math.min(1,t.time/t.life)),t.time>=t.life&&(t.locked&&Q.hp&&Tr(Q),Ar())}let i=Sr();In.hidden=!i||i===Y.shrine&&gr,In.hidden||(In.textContent=i===Y.shrine?`E · 归还灵晶`:`E · 采集灵晶`);for(let{object:e,label:t,node:n,y:r}of rr){tr.copy(e.position),tr.y+=r,tr.project(K);let i=t();n.hidden=!e.visible||!i||tr.z>1||tr.z<-1||Math.abs(tr.x)>.95||Math.abs(tr.y)>.94,n.hidden||(n.textContent=i,n.style.left=(tr.x+1)*50+`%`,n.style.top=(1-tr.y)*50+`%`)}}jr(),kr();var Nr=performance.now();q.setAnimationLoop(e=>{let t=Math.min(.05,(e-Nr)/1e3);if(Nr=e,Mr(t),J){if(Wn){let e=X.root.position.clone().project(K),t=u.clamp((e.y+1)*.5,.34,.64);Wn.uniforms.uFocusY.value=u.lerp(.5,t,.35)}J.render()}else q.render(G,K)});