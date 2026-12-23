// La esfera y las semillas conservan su geometría de reposo en la GPU.
// Los gestos cambian unos pocos uniformes, nunca los buffers de vértices.
import * as T from 'three';
const deformation=`
uniform vec4 pull;    // dirección normalizada y desplazamiento
uniform vec4 shape;   // ancho, alto, grosor, giro
uniform vec4 finish;  // pétalos, profundidad, rodillo, presión
uniform vec3 pits[4];
uniform int pitCount;
mat2 turn(float a){
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}
vec3 surfacePoint(vec3 p){
  float rad=dot(p.xy,p.xy);
  float theta=rad<.000001?0.:atan(p.y,p.x);
  float edge=.016*sin(theta*5.+.9)+.013*sin(theta*7.)+finish.y*sin(finish.x*theta);
  vec2 r=turn(shape.w*(.7+rad*.4))*p.xy*(1.+edge*rad);
  float t=max(0.,dot(r,pull.xy)*.51+.49);
  vec2 q=r*shape.xy+pull.zw*t*t*(1.35-.35*t);
  float z=p.z*shape.z+.016*sin(8.*p.x+4.*p.y)*cos(8.*p.y-2.*p.x);
  if(p.z>0.){
    float fold=r.y+.13*sin(r.x*4.)+.41;
    z-=.052*exp(-fold*fold*140.)*p.z;
    float dx=q.x-finish.z;
    z-=finish.w*exp(-dx*dx*9.);
    for(int i=0;i<4;i++){
      if(i>=pitCount)break;
      vec2 d=q-pits[i].xy;
      z+=pits[i].z*exp(-dot(d,d)*28.);
    }
  }
  return vec3(q,max(-.222,z));
}
`;
const normal=`
vec3 base=surfacePoint(position);
vec3 axis=abs(position.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.);
vec3 u=normalize(cross(axis,position));
vec3 v=cross(position,u);
vec3 a=surfacePoint(normalize(position+u*.013))-surfacePoint(normalize(position-u*.013));
vec3 b=surfacePoint(normalize(position+v*.013))-surfacePoint(normalize(position-v*.013));
vec3 n=cross(a,b);
vec3 objectNormal=dot(n,n)>1e-14?normalize(n):normal;
`;
const seed=`
vec3 center=surfacePoint(instanceMatrix[3].xyz);
vec3 localSeed=mat3(instanceMatrix)*transformed;
localSeed.xy=turn(shape.w)*localSeed.xy;
vec4 mvPosition=modelViewMatrix*vec4(center+localSeed+vec3(0.,0.,.29),1.);
gl_Position=projectionMatrix*mvPosition;
`;

export function doughSurface(ball,flecks){
  const u={
    pull:{value:new T.Vector4()},shape:{value:new T.Vector4()},finish:{value:new T.Vector4()},
    pits:{value:Array.from({length:4},()=>new T.Vector3())},pitCount:{value:0},
  };
  for(const body of [ball,flecks]){
    body.frustumCulled=false;
    const isBall=body===ball;
    body.material.customProgramCacheKey=()=>isBall?'masa':'semillas';
    body.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,u);
      const source=deformation+shader.vertexShader;
      shader.vertexShader=isBall?source.replace('#include <beginnormal_vertex>',normal)
        .replace('#include <begin_vertex>','vec3 transformed=base;'):
        source.replace('#include <project_vertex>',seed);
    };
  }
  return function update(k,sx,sy,sz,petals,depth){
    const len=Math.hypot(k.x,k.y)||1;
    u.pull.value.set(k.x/len,k.y/len,k.x*.91,k.y*.91);
    u.shape.value.set(sx,sy,sz,k.spin);
    u.finish.value.set(petals,depth,k.pin,k.stage==='roll'?.23:0);
    u.pitCount.value=k.holes.length;
    k.holes.forEach(({x,y,depth},i)=>u.pits.value[i].set(x,y,depth));
  };
}
