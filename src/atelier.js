// Carpintería y esmaltes del obrador. Las superficies pintadas comparten
// una sola textura y se agrupan con el resto del escenario al construirlo.
import {G,group,mesh,mat,basic,canvasTex,rnd} from './gfx.js';
const dark='#68332a',wood='#a95730',maple='#e49653',honey='#fbc465',cream='#fff0c9';
const ink='#193e41',green='#23766c',mint='#72c7a6',red='#cb3928',rouge='#962631',gold='#ffb932';
const PI=Math.PI,up=[-PI/2,0,0],front=[PI/2,0,0],side=[0,0,PI/2];
const paint=color=>typeof color==='string'?mat(color):color;
const block=(parent,p,size,col,r)=>mesh(G.box(...size),paint(col),{parent,p,r,cast:false});
const bead=(parent,p,s,col,r)=>mesh(G.sph(1,8,5),paint(col),{parent,p,s,r,cast:false});
const pole=(parent,p,a,l,col,r,b=a)=>mesh(G.cyl(a,b,l,11),paint(col),{parent,p,r,cast:false});
const ring=(parent,p,r,h,col,rot)=>mesh(G.tor(r,h,5,16),paint(col),{parent,p,r:rot,cast:false});
const dot=(g,x,y,a,b,color,t=0)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,t,0,2*PI);g.fill();};
const rect=(g,x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
function bloom(g,x,y,r){
  for(let i=0;i<6;i++)dot(g,x+Math.cos(i*PI/3)*r*.58,y+Math.sin(i*PI/3)*r*.58,.49*r,.265*r,cream,i*PI/3);
  dot(g,x,y,.33*r,.33*r,gold);
}
function motif(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  dot(g,0,0,97,97,cream);dot(g,0,0,88,88,honey);dot(g,0,0,78,78,green);
  dot(g,0,7,67,48,dark);dot(g,0,1,65,46,'#db671e');dot(g,0,-8,61,36,'#ffb939');
  for(let k=-1;k<=1;k++)dot(g,k*23,-28+7*Math.abs(k),6,15,cream,.46);
  for(let k of [-1,1]){dot(g,k*25,6,6,9,dark);dot(g,k*43,18,10,6,'#ef5d36');}
  dot(g,0,17,11,9,dark);dot(g,0,13,13,7,'#ffb939');
  g.restore();
}
function textile(g,gr,r){
  rect(g,0,0,256,256,gr);
  for(const [a,w,col] of [[12,6,cream],[25,3,honey]]){
    g.strokeStyle=col;g.lineWidth=w;g.strokeRect(a,a,256-a*2,256-a*2);
  }
  for(const k of [-1,1]){
    for(let i=0;i<6;i++){
      const y=65+i*24;
      dot(g,128+k*79,y,5,12,'#ffc86b',k*(i%2?.54:-.54));
    }
    for(let j=-1;j<2;j++)bloom(g,128+j*48,128+k*84,j===0?16:9);
  }
  motif(g,128,128,.7);
  for(let i=0;i<6000;i++)rect(g,r()*256,r()*256,2,1.4,i%2?'#59242220':'#fff4bf30');
}
function prints(){
  const r=rnd(342);
  const a=canvasTex(1024,1024,g=>{
    for(let i=0;i<16;i++){
      g.save();g.translate(i%4*256,Math.floor(i/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip();
      const base=[red,green,cream,maple,ink,green,cream,rouge,green,cream,cream,ink,'#ffd9a1','#ffd9a1',cream,cream][i];
      rect(g,0,0,256,256,base);
      if(i<2)textile(g,base,r);
      if(i===2||i===6){
        const tint=i===2?'#d9443290':'#097c728a';
        for(let k=0;k<256;k+=34){rect(g,k,0,17,256,tint);rect(g,0,k,256,17,tint);}
        for(let k=0;k<256;k+=4){rect(g,k,0,1,256,'#fffada22');rect(g,0,k,256,1,'#651d1621');}
      }
      if(i===3||i===12||i===13){
        for(let j=0;j<320;j++)dot(g,r()*256,r()*256,5+64*r(),r()*1.7,j%2?'#fff5b92b':'#9d3e1a1f',.018);
        for(let j=0;j<5;j++)rect(g,0,j*64,256,2,'#763d232b');
        if(i===12){
          dot(g,122,136,97,92,'#ffeedeb5');
          for(let j=0;j<1700;j++){
            const t=r()*PI*2,d=Math.sqrt(r())*123;
            dot(g,126+Math.sin(t)*d,131+Math.cos(t)*d,1+r()*5,1+r()*4,'#fff8dfba');
          }
          for(let j=0;j<4;j++)dot(g,124+j*9,49-j*3,3,36,'#c1824a6b',.42);
        }
      }
      if([4,5,7].includes(i))motif(g,128,128,1.19);
      if(i===8){
        for(let n=0;n<4;n++){
          const x=n*64;dot(g,x+32,85,32,115,cream);
          dot(g,x+32,151,9,23,red);dot(g,x+32,97,5,13,honey);
        }
        rect(g,0,0,256,50,honey);
      }
      if(i===9||i===10){
        rect(g,11,10,234,236,i===9?red:green,18);rect(g,17,18,222,220,cream,16);
        if(i===9){
          for(let k=0;k<9;k++){
            const t=k*PI*2/9;
            dot(g,128+Math.cos(t)*55,128+Math.sin(t)*55,28,21,'#c32433');
          }
          dot(g,128,128,42,'#ed4e31');dot(g,155,63,45,11,green,-.5);
        }else for(let j=0;j<5;j++)for(const p of [-1,1])dot(g,128+p*24,53+j*37,16,30,'#ce7921',-.82*p);
      }
      if(i===11){
        for(let k=0;k<4;k++)bloom(g,32+k*64,128,29);
        for(let y of [27,221])rect(g,0,y,256,10,honey);
      }
      if(i===14){
        const tint=g.createLinearGradient(0,0,0,256);
        tint.addColorStop(0,'#462121');tint.addColorStop(.85,'#ae4324');tint.addColorStop(1,'#ffbe4a');
        rect(g,0,0,256,256,tint);
        for(let j=0;j<7;j++)for(let k=0;k<5;k++)rect(g,k*78-(j%2)*39,j*42,75,38,'#3d142568',6);
      }
      if(i===15){
        for(let k=0;k<7;k++)rect(g,15+35*k,0,3,256,'#6e3a2440');
        for(let k=0;k<6;k++)rect(g,26+37*k,28,13,200,'#ad5938ad',6);
        for(let y of [8,232])rect(g,0,y,256,16,red);
      }
      g.restore();
    }
  });
  const enamel=mat('#fff',{map:a,rough:.69});
  return (parent,i,p,w,h,r)=>{
    const shape=G.plane(w,h,1,Math.max(1,Math.ceil(h/.42))).clone(),uv=shape.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(i%4+.018+.964*uv.getX(k))*.25,(3-Math.floor(i/4)+.018+.964*uv.getY(k))*.25);
    return mesh(shape,enamel,{parent,p,r,cast:false});
  };
}
function floorShade(B){
  // Sombras de contacto bajo el mobiliario, sin mapas de sombra dinámicos.
  const a=canvasTex(1024,512,(g,w,h)=>{
    g.scale(w/13.5,h/6.9);g.translate(6.75,6.15);
    for(const [x,z,width,height] of [
      [-1.9,-2.95,.94,5.25],[-4.4,-5.75,3.8,.57],[-6.05,-5.5,.75,.72],[-6.05,.1,.7,.66],
      [-.92,-5.42,.61,.58],[.8,-5.08,2.3,1.05],[3,-5.45,1.45,1],[5.1,-4.94,2.54,2.46],
      [6.26,-2.25,.62,2.55],[5.88,-.43,.89,1.12],[-5.15,-.84,1.45,.64],
      [-6.6,-2.7,.28,6.8],[6.62,-2.7,.28,6.8],[0,-6.03,13.3,.34]
    ])for(let j=0;j<17;j++){
      const a=j*j*.0016;
      rect(g,x-width*.5-a,z-height*.5-a,width+2*a,height+2*a,'#5820200a',.06+a);
    }
  });
  mesh(G.plane(13.5,6.9,1,32),basic('#fff',{map:a,transparent:true,depthWrite:false}),{parent:B,p:[0,.106,-2.7],r:up,cast:false,recv:false});
}
export function tillTotal(W,amount){
  const g=W.regTex.userData.g;
  rect(g,0,0,256,96,'#173237');rect(g,5,4,246,88,ink,14);
  const number=String(amount).padStart(2,'0');
  for(let i=0;i<3;i++){
    const x=i*68+72;
    rect(g,x-30,9,60,78,cream,7);rect(g,x-29,9,58,14,'#e6c591',6);
    g.textAlign='center';g.fillStyle=ink;g.font='800 79px "Baloo 2", sans-serif';
    g.fillText(number.padStart(3,'0')[i],x,72,56);
    rect(g,x-30,47,60,2,'#53302a44');
  }
  W.regTex.needsUpdate=true;
}

function counter(W,C,reg,print){
  // Molduras de la barra y el emblema en el extremo que ve la cámara.
  for(const s of [-1,1]){
    block(C,[s*.47,.856,0],[.072,.076,5.32,.014],honey);
    block(C,[s*.445,.24,0],[.055,.084,5.22,.012],green);
    for(let i=0;i<6;i++)block(C,[s*.448,.545,-2.53+i*1.012],[.064,.66,.067,.016],maple);
  }
  block(C,[0,.506,2.618],[.87,.781,.1,.049],dark);
  block(C,[0,.51,2.665],[.79,.696,.08,.048],green);
  for(const x of [-.35,.35])block(C,[x,.504,2.704],[.028,.657,.024,.009],honey);
  print(C,5,[0,.52,2.708],.584,.584);
  for(const x of [-.34,.34])for(const y of [.23,.806])bead(C,[x,y,2.721],[.041,.041,.018],gold);
  block(C,[0,.929,2.702],[1.025,.082,.065,.018],maple);
  print(C,3,[0,.993,0],.99,5.34,up);
  // Caja de esmalte cereza, teclas de marfil, rollo de papel y cajón.
  reg.rotation.y=.51;reg.scale.setScalar(1.33);reg.position.set(-1.91,1.103,-1.057);
  block(reg,[0,.024,0],[.628,.063,.518,.026],dark);
  block(reg,[0,.187,0],[.608,.045,.484,.014],gold);
  block(reg,[0,.364,-.078],[.553,.086,.284,.032],rouge);
  block(reg,[0,.389,-.078],[.557,.018,.295,.009],honey);
  block(reg,[0,.466,-.082],[.477,.051,.23,.023],red);
  block(reg,[0,.567,-.076],[.517,.202,.089,.03],dark,[-.25,0,0]);
  for(const x of [-1,1]){
    block(reg,[.241*x,.564,-.075],[.028,.189,.1,.011],honey,[-.25,0,0]);
    block(reg,[.235*x,.238,.135],[.048,.09,.26,.02],red,[.56,0,0]);
    bead(reg,[.186*x,.34,.075],[.019,.019,.012],gold);
    block(reg,[.248*x,.274,-.084],[.034,.188,.23,.013],rouge);
    for(let i=0;i<3;i++)block(reg,[x*.267,.24+i*.04,-.093],[.012,.013,.139,.005],gold);
  }
  block(reg,[0,.364,.074],[.332,.079,.025,.009],ink);
  for(let i=0;i<5;i++)bead(reg,[i*.059-.118,.367,.09],[i===2?.029:.018,.014,.006],gold);
  pole(reg,[.117,.708,-.108],.07,.197,cream,side);
  pole(reg,[.117,.708,-.108],.034,.204,wood,side);
  const paper=W.receipt=group({parent:reg,p:[.112,.703,-.043],r:[.28,0,-.076]});
  block(paper,[0,.08,0],[.147,.162,.016,.006],cream);
  for(let i=0;i<4;i++)block(paper,[0,.04+.025*i,.01],[i%2?.089:.117,.008,.003,.001],wood);
  paper.scale.y=.35;
  ring(reg,[-.16,.692,-.107],.079,.012,gold,front);
  pole(reg,[-.16,.665,-.106],.026,.082,dark);
  block(W.regDrawer,[0,0,.225],[.53,.125,.043,.018],green);
  block(W.regDrawer,[0,0,.25],[.288,.057,.013,.006],ink);
  for(const s of [-1,1])pole(W.regDrawer,[s*.096,0,.27],.017,.053,gold,front);
  pole(W.regDrawer,[0,0,.3],.014,.23,honey,side);
  for(const x of [-.21,.21])bead(W.regDrawer,[x,0,.25],[.016,.016,.014],gold);
  for(let i=0;i<4;i++)for(let j=0;j<2+(i%2);j++)
    pole(W.regDrawer,[-.16+i*.104,.065+.014*j,.122],.036,.013,j%2?honey:gold);
  // Bote de propinas con lazada, esteras de mimbre y lino doblado.
  const jar=W.tipJar;
  jar.position.set(-2.154,1.102,-.54);
  for(let i=0;i<3;i++)ring(jar,[0,.271+i*.017,0],.14,.012,i===1?honey:green,front);
  for(let s of [-1,1])bead(jar,[.029+s*.049,.269,.153],[.056,.026,.015],red,[0,0,s*.52]);
  bead(jar,[.029,.274,.162],[.026,.026,.021],gold);
  pole(jar,[0,.01,0],.158,.02,dark);
  bead(jar,[-.089,.168,.111],[.012,.069,.012],cream);
  W.basketGroups.forEach(({g},i)=>{
    print(g,i%2?6:2,[0,.063,0],.709,.61,up);
    for(const s of [-1,1]){
      block(g,[.376*s,.184,0],[.067,.049,.731,.022],maple);
      block(g,[0,.184,s*.341],[.766,.05,.058,.022],maple);
      for(let j=0;j<3;j++)
        block(g,[.391*s,.194,j*.089-.089],[.068,.054,.03,.013],cream);
    }
    block(g,[.412,.141,0],[.024,.133,.3,.012],i%2?green:red);
    block(g,[.436,.146,0],[.027,.023,.274,.009],honey);
  });
}
function bench(W,M,pin,sc,print){
  // Encimera con tabla, enharinado, patas torneadas y paño de cuadros.
  block(M,[-.612,.936,.076],[.947,.035,.87,.067],maple);
  print(M,12,[-.612,.955,.076],.934,.84,up);
  for(const x of [-1,1])for(const z of [-.42,.42]){
    for(const y of [.088,.26,.568])pole(M,[x,y,z],.11,.056,y===.26?maple:wood);
    bead(M,[x,.498,z],[.114,.112,.114],maple);
  }
  for(const s of [-1,1]){
    block(M,[s*.516,.714,.535],[.972,.16,.069,.017],wood);
    block(M,[s*.516,.714,.575],[.926,.127,.026,.012],maple);
    bead(M,[s*.516,.714,.62],[.059,.047,.048],gold);
  }
  block(M,[.49,.424,.241],[.66,.35,.075,.022],dark);
  for(let j=0;j<3;j++)block(M,[.49,.311+j*.117,.294],[.642,.094,.032,.009],maple);
  block(M,[-.106,.717,.592],[.32,.414,.056,.025],cream);
  print(M,2,[-.106,.713,.623],.304,.383);
  block(M,[-.106,.542,.628],[.303,.028,.019,.007],rouge);
  // Escala circular de la balanza analógica.
  sc.position.set(.352,.926,.286);sc.scale.setScalar(1.19);sc.rotation.y=-.09;
  pole(sc,[0,.116,.114],.108,.066,red,front);
  pole(sc,[0,.116,.154],.079,.016,cream,front);
  ring(sc,[0,.116,.164],.08,.009,gold);
  for(let i=-3;i<=3;i++)bead(sc,[.058*Math.sin(i*.62),.116+.058*Math.cos(i*.62),.163],[.006,.007,.004],dark);
  block(sc,[.016,.127,.17],[.007,.085,.007,.001],red,[0,0,-.75]);
  ring(sc,[0,.224,0],.142,.012,honey,front);
  pin.position.set(-.706,1.024,-.419);pin.scale.setScalar(1.27);pin.rotation.y=.095;
  for(let s of [-1,1]){
    pole(pin,[s*.198,0,0],.057,.023,red,side);
    bead(pin,[s*.32,0,0],[.062,.039,.039],wood);
  }
  for(let i=0;i<2;i++)ring(M,[.2,1.01+i*.072,-.3],.221+i*.036,.013,i?honey:green,front);
  const mixer=W.mixer;
  mixer.position.set(.861,.925,.144);mixer.scale.setScalar(1.02);
  block(mixer,[0,.704,.019],[.266,.071,.491,.024],cream);
  block(mixer,[0,.716,.274],[.117,.049,.04,.019],green);
  ring(mixer,[0,.29,.12],.237,.015,cream,front);
  for(let i=0;i<2;i++)pole(mixer,[0,.61+i*.12,.252],.03,.026,i?gold:ink,front);
  ring(mixer,[0,.107,.116],.144,.017,ink,front);
}


function equipment(W,F,H,D,K,print){
  // Puerta esmaltada, termómetro y tirador. Los pilotos son los de cada balda.
  for(const s of [-1,1]){
    block(F,[s*.677,1,.459],[.072,1.98,.072,.022],ink);
    for(const y of [.122,1.92])bead(F,[s*.609,y,.496],[.033,.033,.021],honey);
  }
  block(F,[0,2.065,0],[1.435,.069,1.005,.034],ink);
  block(F,[0,2.109,0],[1.326,.047,.934,.023],green);
  block(F,[0,1.795,.49],[1.355,.045,.086,.016],gold);
  block(F,[0,.228,.483],[1.371,.033,.056,.011],honey);
  print(F,11,[0,2.136,.302],1.164,.242,up);
  for(let i=-5;i<=5;i++)block(F,[i*.085,.119,.486],[.037,.091,.032,.016],ink,[0,0,-.29]);
  for(let i=0;i<3;i++)ring(F,[-.12+i*.13,1.93,.516],.043,.009,wood);
  ring(F,[-.4,1.93,.512],.084,.013,ink);
  pole(F,[.445,1.928,.487],.079,.066,ink,front);
  block(F,[.449,1.93,.532],[.024,.105,.022,.006],honey,[0,0,.53]);
  const door=W.fermDoor;
  for(const s of [-1,1]){
    block(door,[-.66+.592*s,1.02,.045],[.033,1.421,.032,.011],green);
    block(door,[-.66,1.025+s*.699,.046],[1.22,.034,.038,.011],ink);
    block(door,[-1.222,1.024+s*.238,.092],[.133,.075,.103,.02],gold);
    pole(door,[-.031,1.025+s*.56,.045],.041,.18,honey);
  }
  pole(door,[-1.223,1.025,.148],.044,.472,ink);
  for(let i=0;i<3;i++)block(F,[0,.41+i*.5,.414],[1.133,.044,.072,.012],wood);
  // Solera, bandeja de cenizas y boquilla de la segunda cámara.
  for(let s of [-1,1]){
    block(H,[s*.716,.536,1.377],[.213,1.004,.074,.022],green);
    block(H,[s*.716,.243,1.424],[.222,.083,.05,.009],gold);
    block(H,[s*.716,.89,1.424],[.222,.067,.05,.009],honey);
    for(let n=0;n<3;n++)bead(H,[s*.716,.43+n*.13,1.42],[.041,.042,.029],cream);
    block(H,[s*.687,1.141,1.366],[.344,.097,.097,.019],green);
    for(let i=1;i<=4;i++){
      const a=i*PI/9;
      bead(H,[s*.678*Math.sin(a),1.41+.678*Math.cos(a),1.381],[.032,.032,.019],honey);
    }
    block(H,[s*1.126,.529,.918],[.327,.784,.168,.034],maple);
    print(H,15,[s*1.126,.529,1.006],.275,.72);
    block(H,[s*.599,.419,1.205],[.055,.758,.088,.022],dark);
  }
  block(H,[0,.102,1.275],[1.543,.083,.235,.025],dark);
  block(H,[0,1.041,1.445],[2.65,.116,.067,.025],green);
  block(H,[0,1.104,1.454],[2.72,.035,.086,.014],honey);
  pole(H,[0,2.102,1.401],.147,.075,ink,front);
  ring(H,[0,2.102,1.444],.135,.018,gold);
  bead(H,[0,2.102,1.447],[.104,.081,.052],maple);
  for(const s of [-1,1])bead(H,[s*.031,2.103,1.499],[.009,.013,.008],dark);
  for(const y of [2.26,2.44,2.91,3.8])pole(H,[0,y,-.55],.324,.07,y<2.4||y>3?green:wood);
  // Frascos llenos, precintos, cajas de especias y filetes de cada estante.
  for(let i=0;i<8;i++){
    const x=-.9+(i%4)*.6,y=.88+Math.floor(i/4)*.72;
    ring(D,[x,y+.343,.02],.159,.016,honey,front);
    print(D,i%2?9:10,[x,y+.161,.197],.191,.185);
    bead(D,[x-.113,y+.228,.153],[.018,.071,.016],cream);
    pole(D,[x,y+.418,.02],.047,.042,dark);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.75;
    block(D,[x,2.548,0],[.536,.069,.378,.02],wood);
    block(D,[x,2.584,0],[.49,.018,.35,.01],honey);
    print(D,i===1?10:9,[x,2.596,0],.246,.239,up);
    bead(D,[x,2.633,0],[.051,.045,.051],dark);
    block(D,[x,2.427,.173],[.174,.096,.018,.008],cream);
  }
  for(let i=0;i<4;i++)block(D,[0,.133+i*.72,.261],[2.4,.051,.041,.013],honey);
  // Carro verde, ruedas con neumáticos, asas de haya y bandejas extraíbles.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=.36*sx,z=.5*sz;
    pole(K,[x,1.013,z],.045,1.767,green);
    for(const y of [.25,1.813])pole(K,[x,y,z],.059,.08,gold);
    pole(K,[x,.115,z],.116,.081,ink,side);
    pole(K,[x+sx*.045,.115,z],.063,.033,honey,side);
    bead(K,[x,1.896,z],[.063,.067,.063],honey);
  }
  for(let i=0;i<3;i++){
    const y=.43+.5*i;
    block(K,[0,y-.042,0],[.699,.066,1.028,.018],wood);
    print(K,3,[0,y+.008,0],.639,.99,up);
    for(let k of [-1,1]){
      block(K,[k*.348,y,0],[.053,.091,1.08,.017],green);
      block(K,[0,y,k*.515],[.716,.125,.046,.017],green);
    }
    block(K,[0,y,.548],[.216,.061,.025,.009],honey);
  }
  for(const z of [-.5,.5])pole(K,[0,1.895,z],.045,.67,wood,side);
  pole(K,[.364,1.833,0],.034,.93,green,front);
  block(K,[.378,1.637,.145],[.051,.394,.387,.019],cream);
  print(K,2,[.354,1.64,.148],.359,.38,[0,-PI/2,0]);
}
function shop(B,sh,bd,ck,print,deco){
  // Aparador de listones, tarros de mermelada y encajes de los estantes.
  for(let k=0;k<16;k++)block(sh,[-1.685+.225*k,1.584,-.044],[.223,2.493,.051,.019],k%2?green:'#348376');
  block(sh,[0,.619,.13],[3.61,.746,.48,.036],wood);
  for(let i=-1;i<=1;i++){
    block(sh,[i*1.166,.651,.378],[1.114,.664,.065,.028],maple);
    block(sh,[i*1.166,.651,.419],[.98,.524,.033,.015],green);
    bead(sh,[i*1.166,.691,.483],[.069,.069,.059],gold);
  }
  for(let j=0;j<3;j++){
    const y=1.05+j*.72;
    block(sh,[0,y,.349],[3.771,.095,.082,.022],dark);
    block(sh,[0,y+.03,.389],[3.754,.044,.037,.014],honey);
    for(let i=0;i<7;i++)print(sh,8,[-1.5+i*.5,y-.053,.393],.502,.126);
    for(let i=-1;i<=1;i++)block(sh,[i*1.17,y-.032,.419],[.236,.091,.03,.015],green);
  }
  for(let i=0;i<4;i++){
    const x=-1.35+i*.9;
    ring(sh,[x,2.82,.1],.145,.021,honey,front);
    print(sh,i%2?10:9,[x,2.696,.246],.179,.191);
    pole(sh,[x,2.913,.1],.065,.044,wood);
    bead(sh,[x-.096,2.735,.204],[.019,.067,.015],cream);
  }
  for(const [,x,i] of deco){
    pole(sh,[x,1.1+i*.72,.133],.25,.025,cream,null,.211);
    ring(sh,[x,1.123+i*.72,.133],.225,.014,honey,front);
  }
  for(const x of [-1.84,1.84]){
    block(sh,[x,1.546,.355],[.122,2.754,.112,.024],wood);
    bead(sh,[x,2.984,.355],[.109,.117,.109],honey);
  }
  ring(ck,[0,0,.072],.368,.022,honey);
  pole(ck,[0,0,.115],.039,.044,red,front);
  for(const x of [-.662,.662])for(const y of [.348,1.359])bead(bd,[x,y,.043],[.027,.028,.017],gold);
  print(B,0,[-4.3,.132,-2.9],2.386,3.18,up);
  for(const s of [-1,1])for(let i=0;i<20;i++)
    block(B,[-5.427+i*.118,.117,-2.9+s*1.644],[.066,.018,.116,.007],i%2?cream:honey);
  // Quitamiedos de los laterales y zócalo de la tienda.
  for(const x of [-6.508,6.508]){
    for(let i=0;i<14;i++)block(B,[x,.623,-5.75+i*.463],[.085,.955,.062,.015],'#7a563d');
    block(B,[x,.219,-2.641],[.125,.162,6.592,.023],wood);
    block(B,[x,1.089,-2.641],[.13,.052,6.592,.02],maple);
  }
}
export function fitWorkshop(B,W,{C,reg,M,pin,sc,F,H,D,K,sh,front,ck,deco}){
  const print=prints();
  floorShade(B);counter(W,C,reg,print);bench(W,M,pin,sc,print);
  equipment(W,F,H,D,K,print);shop(B,sh,front,ck,print,deco);
}

