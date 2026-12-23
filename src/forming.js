// Material del remate sobre la tabla. El taller y las geometrías se reutilizan.
import * as T from 'three';
export function makeFinishes(scene,ball,shade){
  const root=new T.Group();scene.add(root);
  const braid=new T.Group(),swirl=new T.Group(),flower=new T.Group();
  root.add(braid,swirl,flower);
  const surface=ball.material.map;
  const matte=color=>new T.MeshStandardMaterial({color,map:surface,roughness:.87});
  const chocolate=new T.MeshStandardMaterial({color:'#652c1b',roughness:.36});
  const caramel=new T.MeshStandardMaterial({color:'#bc5621',roughness:.45});
  const cream=matte('#ffe4a0'),toast=matte('#edb562');
  const sphere=new T.SphereGeometry(1,32,18);
  const lump=(parent,x,y,z,material,w,h,d)=>{
    const m=new T.Mesh(sphere,material);
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  };
  const tones=[matte('#cd7741'),matte('#ffd999'),matte('#9b4e31')];
  const strands=[];
  // Cinco topologías estáticas. Solo se crean cuando se llega al gesto.
  function weave(step){
    if(strands[step])return strands[step];
    const g=strands[step]=new T.Group();braid.add(g);
    const paths=tones.map(()=>[]),order=[0,1,2],radius=.19;
    for(let i=0;i<4;i++){
      const left=i%2===0,side=left?0:2,cross=step>i;
      for(let j=0;j<=8;j++){
        if(j===0&&i!==0)continue;
        const t=j/8,f=.5-.5*Math.cos(t*Math.PI);
        for(let lane=0;lane<3;lane++){
          const to=cross?(lane===side?1:lane===1?side:lane):lane;
          const over=lane===side?1:lane===1?-1:0;
          const y=1.1-.55*(i+t);
          const x=((lane-1)*(1-f)+(to-1)*f)*.377*(.99-.22*Math.pow(y,6));
          paths[order[lane]].push(new T.Vector3(x,y,.4+(cross?.195*over*Math.sin(t*Math.PI):0)));
        }
      }
      if(cross)[order[side],order[1]]=[order[1],order[side]];
    }
    paths.forEach((points,i)=>{
      const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points),64,radius,15,false);
      g.add(new T.Mesh(geo,tones[i]));
      for(const p of [points[0],points.at(-1)])lump(g,p.x,p.y,p.z,tones[i],radius,radius,radius);
    });
    return g;
  }
  shade(.04,-.09,1.52,3.06,.02,braid);
  const twist=[];
  for(let i=0;i<=96;i++){
    const t=i/96,a=4.3*Math.PI*t, r=.048+.69*t;
    twist.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),.97-.21*t*t));
  }
  const syrup=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(twist),96,.055,10,false),chocolate);swirl.add(syrup);
  const drops=[];
  for(let i=0;i<4;i++){
    const g=new T.Group();swirl.add(g);drops.push(g);
    lump(g,0,0,0,chocolate,.165,.153,.104);
    for(let j=0;j<4;j++)lump(g,.12*Math.sin(j*3),.115*Math.cos(j*2.7),.074,cream,.041,.028,.018).rotation.z=j;
  }
  const petals=[];
  for(let j=0;j<6;j++){
    const g=new T.Group();flower.add(g);petals.push(g);
    lump(g,0,.49,.33,toast,.295,.58,.23);
    lump(g,0,.59,.395,cream,.26,.46,.184);
    for(let k=0;k<6;k++){
      const z=lump(g,k%2?.052:-.052,.41+k*.077,.569,.5<k?caramel:toast,.032,.066,.023);
      z.rotation.z=k%2?.68:-.68;
    }
  }
  lump(flower,0,0,.54,toast,.316,.316,.227);
  for(let i=0;i<14;i++){
    const a=2.4*i,r=Math.sqrt(i)*.068;
    lump(flower,r*Math.cos(a),r*Math.sin(a),.77-r*r*1.2,i%3?chocolate:cream,.043,.05,.024).rotation.z=a;
  }
  shade(.06,-.12,2.52,2.54,.02,flower);
  return function update(k,dough){
    const type=k.stage==='finished'?k.formed:k.stage;
    const steps=k.folds||0;
    braid.visible=type==='braid';swirl.visible=type==='swirl';flower.visible=type==='bloom';
    root.visible=braid.visible||swirl.visible||flower.visible;
    dough.visible=!braid.visible&&!flower.visible;
    if(!root.visible)return;
    const bounce=k.squish*.52;
    if(braid.visible){
      const shape=weave(steps);
      for(const part of strands)if(part)part.visible=part===shape;
      braid.scale.set((k.finish==='fine'?.86:1.13)+bounce,1-bounce,1);
    }else if(swirl.visible){
      syrup.material=k.id==='caracola'?chocolate:caramel;
      syrup.geometry.setDrawRange(0,Math.round((steps+1)*.2*96)*60);
      syrup.scale.setScalar(1+bounce*.12);
      drops.forEach((g,i)=>{
        const a=-i*Math.PI/2,r=k.finish==='heart'?.212:.588;
        g.visible=i<steps;g.position.set(r*Math.cos(a),r*Math.sin(a),.942-.2*r*r);
        g.scale.setScalar(1+bounce);g.children[0].material=syrup.material;
      });
    }else{
      const n=k.id==='estrella'?5:6;
      petals.forEach((g,i)=>{
        g.visible=i<n;g.rotation.z=-i*2*Math.PI/n;
        const open=i<Math.ceil(n*steps/4);
        g.scale.y=(open?(k.finish==='petals'?1.09:.86):.58)-bounce;
        g.scale.x=(open?1.03:.78)+bounce;
      });
    }
  };
}

