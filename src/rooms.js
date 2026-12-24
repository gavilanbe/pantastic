// Interiores del pueblo. La luz de las ventanas queda pintada sobre el entarimado.
import {THREE,mesh,mat,basic,G,canvasTex,rnd} from './gfx.js';
import {tours,patchCanvas} from './trails.js';
import {retrato} from './fotos.js';
import {PI,cream,honey,dark,cedar,oak,red,sea,sage,ink,place,block,ball,pot,rim,rod,panel,paint,dot,label,petals,plant,lantern,pennants,wellBasket,paintCloth,windowScene} from './still.js';

const linen='#fff3d4', walnut='#78432b',clay='#c75b3c',turquoise='#478a80';
function flower(g,x,y,s,c){
  for(let i=0;i<6;i++)dot(g,c,x+Math.cos(i*PI/3)*s*.64,y+Math.sin(i*PI/3)*s*.64,.41*s);
  dot(g,'#f3b346',x,y,s*.35);
}
function wall(pub){
  return canvasTex(768,320,g=>{
    paint(g,pub?'#f6d794':'#ffe6b7',0,0,768,320);
    for(let i=0;i<24;i++){
      paint(g,'#fff9d442',i*32,0,16,320);
      for(let j=0;j<5;j++){
        const x=i*32+15,y=j*54+(i%2)*26;
        if(!pub)flower(g,x,y,6,'#d89065a6');
        else {g.fillStyle='#be713c52';g.beginPath();g.moveTo(x,y-8);g.lineTo(x+5,y);g.lineTo(x,y+8);g.lineTo(x-5,y);g.fill();}
        dot(g,'#6e995b7d',x+5,y+9,4,2);dot(g,'#6e995b7d',x-4,y+11,4,2);
      }
    }
    for(let i=0;i<20;i++){
      paint(g,pub?'#256657':'#438277',i*39,216,39,104);
      paint(g,pub?'#43856c':'#64a18c',i*39,218,36,101);
      paint(g,'#fff6b833',i*39+1,218,3,101);
    }
    paint(g,cedar,0,210,768,10);paint(g,cream,0,210,768,3);
  });
}
function roomBase(H,back,width,pub=false){
  const edge=width+.04;
  // Paño oscuro bajo la maqueta. En una pantalla vertical se ve también detrás de la pared.
  const felt=canvasTex(256,256,g=>{
    paint(g,pub?'#2e3736':'#543337',0,0,256,256);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=8+i*32,y=8+j*32;
      dot(g,'#fff6bb15',x,y,1.3);
      if((i+j)%3===0)dot(g,'#fff6bb0e',x+14,y+16,3,1.4);
    }
  },{repeat:[6,5]});
  const cloth=basic('#fff',{map:felt});
  panel(H,0,-.123,0,36,30,cloth,true);
  panel(H,0,8.935,-5,36,18,cloth);
  block(H,0,-.005,0,width*2+.66,.161,pub?6.981:6.617,'#693326',.055);
  block(H,0,-.042,0,width*2+.84,.081,pub?7.147:6.766,oak,.037);
  panel(H,0,1.81,back,2*width,3.52,wall(pub));
  for(const [y,h,c] of [[.23,.23,walnut],[.35,.055,oak],[1.22,.11,cedar],[1.30,.05,cream],[3.32,.19,walnut],[3.2,.066,oak]]){
    block(H,0,y,back+.04,2*width,h,.105,c);
  }
  for(const d of [-1,1]){
    block(H,width*d,1.77,back+.055,.16,3.6,.18,cedar);
    block(H,edge*d,1.75,-.87,.22,3.54,.18,cedar);
    block(H,edge*d,1.19,1.1,.22,.11,4,oak);
    block(H,edge*d,.64,1.1,.19,1.05,4,pub?'#397768':'#518c7f');
    block(H,(edge-.12)*d,.2,1.08,.08,.2,4,walnut);
    for(let i=0;i<6;i++)block(H,(edge-.113)*d,.67,-.7+i*.69,.06,.91,.064,'#78ae8e',.01);
    block(H,edge*d,.67,3.055,.33,1.34,.235,cedar);
    block(H,edge*d,1.35,3.055,.39,.09,.3,honey);
    block(H,d*(width/2+.49),.04,pub?3.29:3.09,width-.94,.18,.12,walnut,.02);
    block(H,d*(width/2+.49),.125,pub?3.29:3.09,width-.94,.045,.12,oak,.016);
  }
}
function windowFrame(W,p,x,y,z,w,h,color){
  const frame=place(p,x,y,z);
  block(frame,0,0,0,w+.2,h+.2,.08,walnut);
  stainedGlass(W,frame,w,h);
  block(frame,0,0,.062,w,.052,.04,linen);block(frame,0,0,.07,.058,h,.035,linen);
  block(frame,0,-h/2-.05,.06,w+.35,.1,.3,oak);
  rod(frame,[-w*.5-.24,h/2+.17,.11],[w*.5+.24,h/2+.17,.11],.03,cedar);
  for(const d of [-1,1]){
    ball(frame,d*(w/2+.24),h/2+.17,.11,.064,.067,.067,honey);
    for(let j=0;j<4;j++){
      const tx=d*(w/2-.18+j*.09);
      ball(frame,tx,.24,.14,.12,h*.43,.08,j%2?color:'#e88961',[0,0,d*.15]);
      pot(frame,tx+.04*d,-h*.35,.14,.043,.115,h*.46,color,8);
    }
    block(frame,d*(w/2+.005),-h*.17,.18,.38,.085,.19,honey,.042);
  }
  plant(frame,-w*.31,-h/2,.08,.55,sea,red);
}
function wheelRug(){
  return canvasTex(512,512,g=>{
    for(const [s,c] of [[264,'#753620'],[250,'#c64731'],[244,'#ffe3a2'],[236,'#c65c3b'],[209,'#fff0c8'],[199,'#398776'],[160,'#ffe4a3'],[150,'#d47743'],[139,'#f7be5b'],[108,'#fff0c2'],[96,'#297466']])dot(g,c,256,256,s);
    for(let i=0;i<40;i++){
      const a=i*PI/20;
      dot(g,linen,256+Math.cos(a)*222,256+Math.sin(a)*222,5);
      if(!(i%2))flower(g,256+Math.cos(a)*180,256+Math.sin(a)*180,15,cream);
      if(!(i%4))flower(g,256+Math.cos(a)*124,256+Math.sin(a)*124,12,clay);
    }
    flower(g,256,256,72,cream);
  });
}
const portrait=new Image();
portrait.src=retrato('abuela-pan');
export const portraitReady=portrait.decode().catch(()=>{});
export function familyPortrait(){
  const tx=canvasTex(320,352,g=>paint(g,'#ffdea2',0,0,320,352));
  function draw(){
    if(!portrait.naturalWidth)return;
    tx.userData.g.drawImage(portrait,40,0,440,484,0,0,320,352);tx.needsUpdate=true;
  }
  if(portrait.complete)draw();else portraitReady.then(draw);
  return tx;
}
/** La foto de la última Hornada, encima de la cama. Sin foto, se queda el paisaje. */
export function cuelgaFoto(W,url){
  const H=W.home;if(!url){if(H.foto)H.foto.visible=false;return;}
  if(!H.foto){
    const g=H.foto=place(H.g,2.74,2.23,-2.925,0);g.rotation.z=-.045;block(g,0,-.03,0,1.42,1.06,.022,'#fff6e2',.02);
    H.fotoT=canvasTex(768,480,c=>paint(c,'#e8b78a',0,0,768,480));panel(g,0,.045,.013,1.28,.80,H.fotoT);
    panel(g,0,-.455,.014,1.1,.15,canvasTex(512,70,c=>{paint(c,'#fff6e2',0,0,512,70);c.fillStyle='#6a4330';c.font='700 56px Caveat,"Patrick Hand",cursive';c.textAlign='center';c.textBaseline='middle';c.fillText('La Hornada',256,37);}));
    for(const x of [-.5,.5]){block(g,x,.50,.03,.055,.17,.05,oak,.012);}
  }
  H.foto.visible=true;if(H.fotoU===url)return;H.fotoU=url;const im=new Image();im.onload=()=>{H.fotoT.userData.g.drawImage(im,0,0,768,480);H.fotoT.needsUpdate=true;};im.src=url;
}
export function furnishHome(W,H,B,F,V,Ar){
  roomBase(H,-3.065,4);
  roomLights(W,H);
  windowFrame(W,H,-2.91,2.18,-2.994,1.58,1.27,clay);
  const carpet=canvasTex(512,432,g=>{
    paint(g,'#d18b53',0,0,512,432);
    const r=rnd(43);
    for(let j=0;j<19;j++){
      for(let i=-1;i<4;i++){
        const x=171*i+((j*3)%5)*34,y=j*24;
        paint(g,['#dd995c','#d49257','#e4a462','#dfa469'][Math.floor(r()*4)],x+.7,y+1,169.8,23,1.5);
        paint(g,'#ffdf9561',x+1,y+1,168,1);
        for(let l=0;l<11;l++)paint(g,'#91583326',x+r()*125,y+r()*22+1,r()*46+3,.6);
      }
    }
    const shade=g.createRadialGradient(256,210,128,256,210,340);
    shade.addColorStop(0,'#ffecd100');shade.addColorStop(1,'#551c106b');paint(g,shade,0,0,512,432);
    for(const [x,y,w,h] of [[90,170,135,86],[373,302,78,59],[159,58,102,40],[427,146,91,85],[61,60,55,43]]){
      const gr=g.createRadialGradient(x,y,0,x,y,w);gr.addColorStop(0,'#57190a42');gr.addColorStop(1,'#57251b00');dot(g,gr,x,y,w,h);
    }
    g.save();g.transform(1,0,.48,1,39,115);
    for(let i=0;i<4;i++)paint(g,'#fff2ad4a',i%2*56,Math.floor(i/2)*63,52,59,3);g.restore();
  });
  panel(H,0,.106,0,8.12,6.16,carpet,true);
  const runner=paintCloth('#b14636',cream,true);
  panel(H,0,.113,.28,2.14,2.01,runner,true);
  for(const d of [-1,1])for(let i=0;i<14;i++)block(H,-.98+i*.15,.115,.28+d*1.05,.076,.018,.104,cream,0,undefined,false);
  panel(H,0,.145,2.75,1.4,.69,paintCloth('#337568'),true);
  for(let i=0;i<2;i++)for(const d of [-1,1])block(H,.1*d,.16,2.56+i*.2,.265,.022,.06,cream,.008,[0,d*.52,0],false);
  // Cabecero con talla de sol y edredón cosido, con caída a ambos lados.
  block(B,0,1.14,-1.15,1.89,.36,.15,cedar,.07);
  block(B,0,1.36,-1.215,2.02,.105,.23,dark,.048);
  for(const d of [-1,1]){
    for(const [z,h] of [[-1.21,1.49],[1.19,.69]]){
      block(B,.88*d,h/2,z,.165,h,.17,walnut,.038);
      ball(B,.88*d,h,z,.112,.12,.112,honey);
    }
    block(B,d*.38,.86,-.77,.76,.19,.54,linen,.09,[-.27,0,-d*.06]);
    block(B,d*.38,.95,-.81,.61,.038,.39,'#fff9ed',.018,[-.27,0,-d*.06]);
    block(B,.864*d,.56,.45,.11,.43,1.5,clay,.05);
    block(B,.925*d,.39,.45,.025,.051,1.44,cream);
  }
  petals(B,0,1.2,-1.035,.162,honey,.75);
  const quilt=canvasTex(512,448,g=>{
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const c=[clay,'#fff1c4',turquoise,'#f0aa3c','#f69d7d'][(i*3+j)%5],x=i*103,y=j*90;
      paint(g,c,x,y,104,91);
      flower(g,x+51,y+45,27,c==='#fff1c4'?red:linen);
      g.strokeStyle='#fffbdaaa';g.setLineDash([6,5]);g.lineWidth=2;g.strokeRect(x+5,y+4,93,82);
    }
  });
  panel(B,0,.74,.412,1.72,1.48,quilt,true);
  block(B,0,.75,-.371,1.83,.135,.21,linen,.055);
  block(B,0,.8,-.292,1.83,.04,.055,turquoise,.014);
  block(B,0,.42,1.203,1.74,.23,.115,cedar,.035);
  block(B,0,.52,1.23,1.78,.045,.135,oak);
  // Horno en miniatura bordado en el almohadón.
  const roll=place(B,.11,1,-.632,.1);
  ball(roll,0,0,0,.285,.212,.139,'#e28b38');
  for(let i=-1;i<2;i++)ball(roll,i*.111,.102,.107,.026,.067,.018,cream,[0,0,-.52]);
  for(const i of [-1,1])ball(roll,i*.079,-.04,.138,.016,.026,.013,ink);
  const framed=place(H,2.74,2.24,-3.01);
  block(framed,0,0,0,1.49,.89,.075,walnut);block(framed,0,0,.04,1.39,.8,.034,cream);
  panel(framed,0,0,.064,1.26,.68,windowScene());
  pennants(H,2.18,3.13,-2.73,3.3,11,.283,true);
  plant(H,3.75,1.09,-2.68,.74,sea,null);
  // Lomo del armario, herrajes y equipaje.
  block(Ar,0,2.33,0,.86,.127,1.66,walnut);block(Ar,0,.14,0,.79,.162,1.55,walnut);
  block(Ar,0,1.17,.77,.56,1.8,.062,'#7f4430');block(Ar,0,1.17,.813,.45,1.66,.04,'#b7673c');
  for(const j of [0,1])block(Ar,0,.54+j*1.24,.836,.42,.048,.03,honey,.012);
  block(Ar,0,2.54,.15,.57,.27,.87,'#277268',.05);
  for(const i of [-1,1])block(Ar,0,2.54,.15+i*.272,.589,.295,.052,cream);
  plant(Ar,0,2.382,-.49,.65,red,null);
  // Baldas y pequeños objetos dejan sitio a los panes de maestría.
  block(V,0,1.35,-.087,2.22,2.37,.024,'#95553b',0);
  for(let i=0;i<4;i++){
    block(V,0,.294+i*.72,.246,2.46,.1,.076,walnut);
    block(V,0,.321+i*.72,.288,2.4,.03,.02,honey,0);
  }
  block(V,0,2.62,0,2.56,.158,.58,cedar,.025);
  block(V,0,.135,.026,2.39,.213,.48,cedar);
  for(let i=0;i<3;i++){
    const x=-.77+i*.77;
    block(V,x,.15,.27,.71,.18,.04,oak);
    ball(V,x,.154,.318,.04,.04,.04,honey);
  }
  const fill=W.home.fillers={2:place(V,0,0,0),3:place(V,0,0,0),6:place(V,0,0,0)};
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
    const side=i?-1:1;
    const h=.29+(j*7%5)*.032;
    block(fill[i?6:2],(.95-j*.092)*side,.352+i*1.435+h/2,.043,.08,h,.235,[sea,red,honey,ink,cream,clay][j],.01,[0,0,j===5?.13:0]);
  }
  for(let i=0;i<3;i++){
    const x=-.95+i*.203;
    pot(fill[3],x,1.194,.047,.092,.102,.255,[sea,cream,'#f0794c'][i]);pot(fill[3],x,1.34,.047,.092,.096,.043,oak);
  }
  W.home.badges={};
  for(const [i,key] of tours.entries()){
    const t=new THREE.CanvasTexture(patchCanvas(key));t.colorSpace=THREE.SRGBColorSpace;
    const m=basic('#fff',{map:t,transparent:true});
    const badge=panel(V,(i-2)*.438,2.52,.307,.33,.33,m);
    badge.visible=false;W.home.badges[key]=badge;
  }
  const mobile=W.home.mobile=place(H,-2.36,3.126,-2.607);
  rod(mobile,[0,0,0],[0,-.496,0],.013,honey);
  for(let i=0;i<10;i++){
    const t=i*.6283;
    ball(mobile,.198*Math.sin(t),-.588+.198*Math.cos(t),0,.044,.103,.038,honey,[0,0,-t]);
  }
  ball(mobile,0,-.587,0,.179,.18,.074,'#ffcb41');
  for(const d of [-1,1])ball(mobile,d*.064,-.583,.071,.016,.027,.014,dark);
  for(let j=0;j<3;j++){
    const x=(j-1)*.142;
    rod(mobile,[x,-.76,0],[x,-.997-(j%2)*.144,0],.009,honey);
    ball(mobile,x,-.997-(j%2)*.144,0,.033,.071,.043,red);
  }
  mobile.visible=false;
  plant(V,-.88,2.692,-.02,.86,cream,null);
  lantern(V,.881,2.692,0,.78);
  label(V,0,2.694,.143,1.21,.287,'Mi vitrina');
  for(const i of [-1,1]){
    rod(H,[i*3.79,3.42,-.997],[i*3.79,2.63,-.997],.016,ink);
    pot(H,i*3.79,2.5,-.997,.113,.289,.222,clay);
    ball(H,i*3.79,2.365,-.997,.112,.105,.112,mat('#fff6c1',{emissive:'#ffbc48',ei:1}));
  }
  // Camilla con un catálogo abierto.
  const table=place(H,3.2,.835,1.5,.3);
  rim(table,0,0,0,.504,.023,cream);
  block(table,0,.034,.02,.59,.056,.442,red);
  for(const d of [-1,1]){
    block(table,.132*d,.081,.02,.26,.04,.39,linen,.018,[0,0,.12*d]);
    for(let i=0;i<4;i++)block(table,d*.13,.11,.025+i*.046,.187,.007,.013,oak,0,[0,0,d*.12],false);
  }
  petals(table,.118,.123,-.094,.069,red,-.8);
  plant(table,-.32,.025,-.235,.46,sea);
  // Remates de las nueve piezas del catálogo.
  const rug=F.alfombra.children[0];
  rug.material=mat('#fff',{map:wheelRug(),rough:1});rug.scale.setScalar(1.05);rug.position.y=.024;
  block(F.sillon,.1,.71,-.187,.526,.382,.181,'#f5b337',.086,[-.22,.17,.22]);
  petals(F.sillon,.1,.718,-.07,.103,cream,.68);
  for(const d of [-1,1])for(let i=0;i<2;i++)ball(F.sillon,.34*d,.152,i?.35:-.33,.071,.138,.072,dark);
  plant(F.libros,-.36,1.72,0,.63,sea,null);
  for(const i of [-1,1])block(F.libros,i*.62,.84,.186,.08,1.73,.062,cedar);
  block(F.baul,0,.407,.321,.16,.17,.034,honey);ball(F.baul,0,.409,.346,.031,.042,.022,ink);
  rim(F.tetera,.148,.71,.009,.094,.023,cream,true);
  rim(F.planta,0,.433,0,.327,.023,sea);rim(F.planta,0,.33,0,.306,.02,red);
  rim(F.lampara,0,1.492,0,.352,.019,cream);
  block(F.gramola,0,.34,.28,.59,.4,.06,walnut);block(F.gramola,0,.332,.329,.32,.115,.028,honey);
  for(const d of [-1,1])block(F.cuadro,0,2.12+.55*d,.031,1.03,.046,.086,walnut);
}


// El comedor de Charca. Se comparten manteles y vajilla, no las plazas de los comensales.
export function dressInn(W,H){
  roomBase(H,-3.26,4.52,true);
  roomLights(W,H,true);
  windowFrame(W,H,3.456,2.19,-3.145,1.37,1.32,'#d69d34');
  plant(H,3.52,1.45,-2.974,.52,cream,red);
  block(H,.438,1.87,-3.12,.154,3.54,.236,walnut);
  for(const s of [-1,1]){
    rod(H,[s*3.86,3.32,-1.23],[s*3.86,2.69,-1.23],.021,dark);
    pot(H,3.86*s,2.6,-1.23,.113,.32,.249,sea);
    rim(H,s*3.86,2.47,-1.23,.32,.022,honey);
    ball(H,s*3.86,2.442,-1.23,.119,.133,.119,mat('#fff2bd',{emissive:'#ffbc48',ei:.9}));
    plant(H,s*4.11,.1,2.59,1.13,cedar,null);
  }
  block(H,-2.1,2.319,-2.88,4.28,.116,.08,walnut);
  label(H,-2.13,2.94,-3.113,2.02,.428,'Casa Charca',sea);
  plant(H,-.193,2.34,-3,.74,cream,null);
  for(let i=0;i<6;i++){
    const x=-3.85+.658*i;
    pot(H,x,2.616,-3.124,.049,.119,.138,walnut);
    pot(H,x,2.674,-3.124,.045,.045,.092,honey);
    if(i===2||i===3)continue;
    rod(H,[x,2.27,-2.947],[x,2.05,-2.947],.024,dark);
    pot(H,x,1.864,-2.953,.189,.2,.11,i%2?cedar:oak,18,[PI/2,0,0]);
    rim(H,x,1.864,-2.88,.184,.023,honey,true);
    pot(H,x,1.864,-2.887,.12,.12,.04,'#b2562e',16,[PI/2,0,0]);
  }
  block(H,-2.103,.609,-1.282,4.14,.877,.052,'#205c54');
  for(let i=0;i<5;i++){
    const x=-3.742+i*.823;
    block(H,x,.611,-1.246,.733,.69,.052,'#579284');
    block(H,x,.611,-1.212,.642,.594,.03,'#337466');
    block(H,x,.611,-1.185,.177,.177,.05,honey,.01,[0,0,.785]);
  }
  block(H,-2.1,.246,-1.191,4.205,.07,.07,oak);
  block(H,-2.1,1.064,-1.197,4.321,.052,.066,honey);
  wellBasket(H,-.259,1.204,-1.81,.71,honey);
  for(let i=0;i<4;i++)pot(H,-2.612,1.216+i*.052,-1.532,.196,.14,.054,cream,14);
  for(const i of [-1,1])block(H,-3.3+i*.333,1.428,-1.7,.165,.082,.119,walnut);
  rim(H,-3.3,1.531,-1.7,.29,.034,cedar);
  for(let j=0;j<8;j++)ball(H,-3.3+Math.sin(j*4)*.163,1.519,-1.7+Math.cos(j*4)*.149,.048,.03,.046,[red,cream,sage][j%3]);
  lantern(H,-3.932,1.2,-1.72,.87);
  for(const [x,z,c] of [[1.9,-.9,red],[2.9,1.4,'#db8733'],[-2.4,1.5,sea]]){
    const t=place(H,x,.855,z);
    pot(t,0,.002,0,.677,.681,.019,mat('#fff',{map:paintCloth(c)}),32);
    rim(t,0,.008,0,.661,.015,cream);
    plant(t,0,.016,-.382,.45,cream,c);
    pot(t,-.284,.092,.271,.086,.073,.154,linen);
    pot(t,-.284,.171,.271,.069,.069,.005,walnut);
    rim(t,-.369,.106,.271,.042,.013,linen,true);
    for(const d of [-1,1]){
      pot(t,d,-.298,0,.242,.234,.073,c,16);
      block(t,d*1.221,.009,0,.088,.232,.497,cedar,.04);
      block(t,d*1.222,.107,0,.099,.063,.522,oak,.02);
    }
  }
  panel(H,0,.148,2.943,1.58,.683,paintCloth(sea),true);
}

let panes,glowTexture;
function stainedGlass(W,p,w,h){
  if(!panes){
    const day=windowScene();
    const night=canvasTex(512,320,g=>{
      const r=rnd(361);
      g.drawImage(day.image,0,0);
      paint(g,'#142444b7',0,0,512,320);
      const grad=g.createLinearGradient(0,0,0,168);
      grad.addColorStop(0,'#1b2b58');grad.addColorStop(1,'#674c7c00');
      paint(g,grad,0,0,512,171);
      dot(g,'#fff2bf',164,63,33);dot(g,'#404872',179,52,29);
      for(let i=0;i<38;i++){
        const x=35+r()*410,y=16+r()*108;
        if(Math.hypot(x-164,y-63)>39)dot(g,'#ffecaf',x,y,r()*2.9+.71);
      }
      for(let i=0;i<27;i++){
        const x=r()*451+22,y=r()*81+198;
        dot(g,'#ffbd5763',x,y,7,5);dot(g,'#ffdf76',x,y,3.54,3.12);
      }
    });
    const rain=canvasTex(512,320,g=>{
      g.drawImage(day.image,0,0);paint(g,'#6282a593',0,0,512,320);
      const r=rnd(98);g.lineWidth=3.3;g.lineCap='round';g.strokeStyle='#e7fbff91';
      for(let i=0;i<88;i++){
        const x=r()*512,y=r()*320;
        g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+7+r()*19);g.stroke();
      }
    });
    panes={day,night,rain};
  }
  W.panes??=[];
  const pane=panel(p,0,0,.048,w,h,panes.day,false,true);
  W.panes.push(pane.material);
}
function halo(parent,x,y,z,s){
  if(!glowTexture)glowTexture=canvasTex(128,128,g=>{
    const radial=g.createRadialGradient(64,64,0,64,64,64);
    for(const [d,c] of [[0,'#ffed91'],[.13,'#ffca65b3'],[.4,'#ff943754'],[1,'#f5782300']])radial.addColorStop(d,c);
    paint(g,radial,0,0,128,128);
  });
  const mat=basic('#fff',{map:glowTexture,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending});
  const m=panel(parent,x,y,z,s,s,mat);m.rotation.x=-.643;
  return m;
}
function roomLights(W,H,pub=false){
  const lights=W.glows??=[];
  const a=pub?3.86:3.79;
  for(const d of [-1,1])lights.push(halo(H,a*d,pub?2.54:2.465,pub?-1.056:-.84,1.416));
  lights.push(pub?halo(H,-3.93,1.566,-1.56,1.231):halo(H,.281,3.131,-2.61,1.212));
  if(!pub)lights.push(halo(W.home.fur.lampara,0,1.72,.321,1.839));
}
export function updateRooms(W,o,t,n){
  if(!W.panes)return;
  if(o.zone==='home'||o.zone==='fonda'){
    const sky=n>.33?panes.night:o.rain?panes.rain:panes.day;
    for(const m of W.panes)if(m.map!==sky)m.map=sky;
    for(const glow of W.glows)glow.material.opacity=.17+n*.57;
    if(o.zone==='home'&&W.home.mobile.visible)W.home.mobile.rotation.z=o.gentle?0:.141*Math.sin(1.622*t);
  }
}
