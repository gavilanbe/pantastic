// La escena es el único pase que necesita profundidad y antialiasing de geometría.
// El resto del revelado trabaja con texturas sencillas a resolución de pantalla.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export class DioramaPass extends Pass {
  constructor(scene, camera) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1),
    });
    // Dentro de cada capa opaca, agrupar materiales que comparten programa.
    // Se mantienen los desempates de Three y el orden normal de la interfaz.
    this.sortOpaque = (a,b) => {
      const order = a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder;
      if (order) return order;
      if (a.material !== b.material) {
        const pa = this.properties.get(a.material).currentProgram;
        const pb = this.properties.get(b.material).currentProgram;
        return (pa?.id ?? -1)-(pb?.id ?? -1) || a.material.id-b.material.id;
      }
      return a.materialVariant-b.materialVariant || a.z-b.z || a.id-b.id;
    };
    this.lite = false;
    this.shader = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: {
        colorMap: { value: this.target.texture }, depthMap: { value: this.target.depthTexture },
        lens: { value: new THREE.Vector4() },
      },
      vertexShader: `varying vec2 coord;
        void main(){ coord = uv; gl_Position = vec4(position.xy,0.,1.); }`,
      fragmentShader: `
        uniform sampler2D colorMap, depthMap;
        uniform vec4 lens;
        varying vec2 coord;
        float depth(vec2 p) {
          float d = texture2D(depthMap, p).x;
          return lens.z * lens.w / (lens.w - d * (lens.w - lens.z));
        }
        // Las pendientes opuestas se cancelan en una superficie plana.
        // Las discontinuidades lejanas no deben ensuciar las siluetas.
        float slope(vec2 p, float z, float r) {
          float dz = z - depth(p);
          return dz * inversesqrt(dz*dz + r*r) * (1.-smoothstep(.16,.54,abs(dz)));
        }
        void main() {
          float z = depth(coord);
          vec3 c = texture2D(colorMap, coord).rgb;
          float contact = 0.;
          vec2 dir = vec2(.91,.42);
          for (int i = 0; i < 8; i++) {
            float r = .035 + .032 * float(i);
            vec2 v = dir * (r/z) * lens.xy;
            float a = slope(coord + v, z, r), b = slope(coord - v, z, r);
            contact += clamp(a+b-.04,0.,1.) * (1.-float(i)*.07);
            dir = mat2(.362,.932,-.932,.362) * dir;
          }
          c *= 1. - vec3(.092,.112,.128) * contact;
          // Un solo punto sin valor se comería la pantalla entera al difuminar el halo.
          gl_FragColor = vec4(clamp(c,0.,64.),1.);
        }`,
    });
    this.screen = new FullScreenQuad(this.shader);
  }
  setSize(w,h) { if (!this.lite) this.target.setSize(w,h); }
  quality(lite) {
    this.lite = lite;
    this.needsSwap = !lite;
    if (lite) this.target.setSize(1,1);
  }
  render(renderer, write, read) {
    renderer.setRenderTarget(this.lite ? read : this.target);
    this.properties = renderer.properties;
    renderer.setOpaqueSort(this.sortOpaque);
    try {
      renderer.render(this.scene, this.camera);
    } catch (error) {
      // Si falla el dibujo, Three no llega a devolver las piezas a su estado.
      this.scene.onAfterRender(renderer, this.scene, this.camera);
      throw error;
    } finally {
      renderer.setOpaqueSort(null);
    }
    if (this.lite) return;
    const c = this.camera, p = c.projectionMatrix.elements;
    this.shader.uniforms.lens.value.set(p[0]/2, p[5]/2, c.near, c.far);
    renderer.setRenderTarget(write);
    this.screen.render(renderer);
  }
}
