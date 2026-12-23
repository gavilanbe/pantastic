// Los caminos de los alrededores. Se construyen junto a su maqueta y se agrupan con el terreno.
import {THREE,mesh,mat,basic,G,canvasTex,rnd} from './gfx.js';
import {PI,cream,honey,dark,cedar,oak,red,sea,sage,ink,place,block,ball,pot,rim,rod,panel,paint,dot,label,petals,plant,lantern,pennants,wellBasket,paintCloth} from './still.js';
import {tuft} from './country.js';
const pine='#377452',leaf='#68a44d', lime='#a4c858',marigold='#ffbe30', cloud='#fff5d8';

function shrubs(H,x,z,r=1,flowers=true){
  for(let i=0;i<5;i++){
    const t=i*2.39, a=x+Math.sin(t)*r*.463, b=z+Math.cos(t)*r*.427,s=r*(.33+i*.03);
    ball(H,a,s*.62,b,s,s*.84,s,[pine,leaf,'#489054','#79b855',lime][i]);
    if(flowers&&i%2===0)petals(H,a,s*1.38,b+s*.313,.12*r,i===2?'#ff8b67':cream);
  }
  tuft(H,x+.4*r,z+.61*r,r*1.31);
}
function way(H,start,end,count,y=.042){
  for(let i=0;i<count;i++){
    const z=start+(end-start)*i/count;
    for(const dir of [-1,1]){
      const x=dir*.36+.063*Math.sin(i*2.98);
      const stone=pot(H,x,y,z,.31,.334,.049,['#ffdda9','#deb484','#f1cb9b'][(i+dir+1)%3],8,[0,(i%3)*.035,0],false);
      stone.scale.set(1.13,1,.69);
    }
    if(i%2===0)tuft(H,i%4?.94:-.94,z,.975,y);
  }
}
function barrel(p,x,z,s=1){
  const b=place(p,x,0,z,0,s);
  pot(b,0,.252,0,.391,.324,.504,cedar);
  pot(b,0,.728,0,.327,.392,.47,oak);
  pot(b,0,.967,0,.292,.292,.024,cedar);
  for(const [y,r] of [[.11,.353],[.51,.399],[.877,.348]])pot(b,0,y,0,r,r,.062,ink);
  for(let i=0;i<12;i++){
    const t=i*PI/6;
    rod(b,[.34*Math.sin(t),.133,.34*Math.cos(t)],[.39*Math.sin(t),.498,.39*Math.cos(t)],.01,dark,false);
    rod(b,[.39*Math.sin(t),.498,.39*Math.cos(t)],[.34*Math.sin(t),.863,.34*Math.cos(t)],.01,cedar,false);
  }
}
function spikes(H,x,z,h,s=.8){
  const k=place(H,x,h,z,0,s);
  for(let j=-5;j<=5;j++){
    const d=j*.023;
    rod(k,[0,0,0],[d*2,.815+Math.cos(j)*.048,(j%3)*.08],.019,'#cd8432',false);
    ball(k,d*2,.79+Math.cos(j)*.048,(j%3)*.08,.063,.193,.06,j%2?marigold:'#ffda66',[0,0,-.077*j],false);
  }
  pot(k,0,.25,0,.141,.201,.5,oak);
  rim(k,0,.365,0,.169,.034,red);
}

export function millYard(H){
  const mill=place(H,0,0,-4.2);
  for(let j=0;j<3;j++)for(let i=-6;i<6;i++){
    const t=(i+(j%2)*.5)*.229;
    if(Math.abs(t)<.28)continue;
    const r=2.502-j*.051;
    block(mill,Math.sin(t)*r,.146+j*.243,Math.cos(t)*r,.524,.227,.157,['#c58160','#e0a57b','#e6bd91'][(i+j+6)%3],.019,[0,t,0]);
  }
  for(const y of [.812,.933,3.55,3.664,5.04]){
    const r=2.437-y*.118;
    pot(mill,0,y,0,r,r+.025,.097,y===.812||y===3.55?cedar:oak,32);
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)block(H,s*.576,.208+i*.414,-1.69,.211,.392,.232,i%2?cedar:oak);
    block(H,.997*s,1.228,-1.931,.32,.54,.173,dark,.034,[0,s*.394,0]);
    lantern(H,s*1.028,1.011,-1.789,.877);
    const pane=place(mill,Math.sin(.675*s)*2.172,2.218,Math.cos(.675*s)*2.172,.675*s);
    block(pane,0,0,0,.756,.945,.149,cedar);
    block(pane,0,.016,.096,.622,.757,.069,'#72bfc5');
    block(pane,0,0,.143,.061,.762,.058,cream);
    block(pane,0,0,.143,.654,.064,.053,cream);
    block(pane,0,-.415,.082,.831,.137,.299,sea);
    spikes(H,s*1.686,-2.116,0,1.243);
    shrubs(H,s*2.94,-2.366,1.13);
    for(let j=0;j<7;j++){
      const z=-2.56+j*.9;
      block(H,s*5.6,.284,z,.066,.094,.932,oak,0);
      block(H,s*5.6,.781,z-.437,.164,.1,.161,red);
      if(j%3!==0)shrubs(H,s*5.707,z,.762,j%2===1);
    }
    for(let j=0;j<4;j++)shrubs(H,s*(2.191+j),4.422+.64*Math.sin(j),.709+.106*j);
    for(let j=0;j<7;j++)tuft(H,s*(1.179+.374*j),2.04+.72*Math.sin(j*2.355+s),.67+.157*(j%4));
  }
  for(let j=-3;j<=3;j++)block(H,j*.154,.807,-1.667,.144,1.578,.069,sea,.01);
  block(H,0,1.593,-1.603,1.111,.143,.073,cedar);
  block(H,0,.18,-1.592,1.113,.124,.091,cedar);
  block(H,0,.839,-1.592,1.638,.114,.078,oak,.016,[0,0,.922]);
  ball(H,.358,.802,-1.511,.086,.084,.085,honey);
  label(H,0,2.886,-1.976,1.637,.416,'Molino de Tejo');
  // Carretilla, sacos de cereal y rueda de madera junto a la piedra.
  const cart=place(H,-4.386,0,-1.747,-.227);
  for(let j=0;j<3;j++)block(cart,0,.72+j*.178,0,1.593,.156,.827,j%2?cedar:oak,.016);
  for(const d of [-1,1]){
    block(cart,d*.677,.856,.443,.078,.678,.061,dark);
    spikes(cart,d*.359,.057,1.085,.911);
  }
  rim(cart,0,.564,.493,.528,.078,dark,true);rim(cart,0,.564,.5,.477,.039,oak,true);
  for(let i=0;i<6;i++)block(cart,0,.564,.49,.966,.047,.061,oak,0,[0,0,PI*i/6]);
  pot(cart,0,.564,.549,.122,.151,.22,honey,12,[PI/2,0,0]);
  barrel(H,4.732,-1.152,1.105);barrel(H,4.106,-.654,.739);
  spikes(H,4.763,-1.152,1.073,.85);
  pot(H,2.983,.961,.927,.191,.132,.284,sea);
  ball(H,2.975,1.104,.927,.179,.104,.167,cloud);
  block(H,3.4,.606,1.293,1.398,.258,.054,cedar);
  label(H,3.4,.619,1.341,1.131,.246,'Harina');
  for(const d of [-1,1]){
    for(let j=0;j<6;j++){
      const z=1.285+j*.892;
      ball(H,d*(1.044+.117*Math.cos(j)),.025,z,.194,.058,.137,'#c79c71',null,false);
      tuft(H,d*(1.249+.096*Math.cos(j)),z,1.125);
    }
    spikes(H,d*1.909,5.275,0,1.479);
  }
}

function skiff(H){
  const b=place(H,3.702,.064,-3.338,-.31);
  // Secciones del casco con borda, línea de flotación y tablones interiores.
  const points=[[-1.442,.035,.561],[-1.097,.41,.38],[-.512,.584,.321],[.666,.553,.316],[1.271,.359,.421]];
  for(let i=1;i<points.length;i++){
    const [x0,z0,y0]=points[i-1],[x1,z1,y1]=points[i];
    for(const d of [-1,1]){
      const strip=place(b,(x0+x1)/2,0,d*(z0+z1)/2,-d*Math.atan2(z1-z0,x1-x0));
      const w=Math.hypot(x1-x0,z1-z0)+.032;
      block(strip,0,(y1+y0)/4,0,w,.41,.087,sea,.022,[0,0,(y1-y0)/w]);
      block(strip,0,(y1+y0)/2,0,w,.109,.114,cream,.014,[0,0,(y1-y0)/w]);
      block(strip,0,(y1+y0)/2-.101,0,w,.063,.104,red,.01,[0,0,(y1-y0)/w]);
    }
    block(b,(x0+x1)/2,.063,0,x1-x0,.151,z0+z1,cedar);
  }
  block(b,1.271,.219,0,.09,.394,.791,sea);
  for(const x of [-.559,.502])block(b,x,.324,0,.25,.078,1.044,oak);
  rod(b,[-1.221,.367,0],[.952,.642,-.478],.033,dark);
  block(b,.921,.633,-.47,.556,.071,.168,oak,.026,[0,.233,.132]);
  rim(b,.253,.393,.615,.252,.071,red,true);
  for(let i=0;i<4;i++)pot(b,.253+.251*Math.sin(i*PI/2),.393+.251*Math.cos(i*PI/2),.615,.078,.078,.146,cloud,8,[0,0,PI/2-i*PI/2]);
  pot(b,-1.145,.891,0,.021,.036,1.399,dark);
  block(b,-.901,1.407,0,.496,.299,.044,red,.01,[0,0,.041]);
  block(b,-.906,1.408,.043,.125,.125,.03,cream,0,[0,0,.786]);
  ball(b,-1.145,1.611,0,.056,.056,.056,honey);
  lantern(b,.943,.192,.086,.71);
  return b;
}

export function riverbank(W,H){
  W.boat=skiff(H);
  rod(H,[.681,.723,-2.8],[1.589,.239,-3.414],.022,'#c99559');
  rod(H,[1.589,.239,-3.414],[2.537,.49,-3.686],.022,'#c99559');
  for(const d of [-1,1]){
    for(let j=0;j<6;j++)pot(H,d*.583,.306,-.486-j*.501,.024,.026,.008,ink,8,null,false);
    for(let j=0;j<7;j++)tuft(H,d*(1+j*.926),-1.602-j%2*.151,1.762,.061,pine);
    for(let j=0;j<6;j++)shrubs(H,d*(2.216+j*1.236),5.583+.69*Math.cos(j),.661+j*.114);
    for(let j=0;j<5;j++)shrubs(H,d*(.996+1.835*j),-10.767,.985);
  }
  // Puente de madera sobre el meandro.
  const bridge=place(H,-6.425,0,-6.03,-.21);
  const height=z=>1.083-.0328*z*z;
  for(let i=-11;i<=11;i++){
    const z=i*.441;
    block(bridge,0,height(z),z,1.628,.145,.427,i%2?oak:cedar,.014,[.065*z,0,0]);
    for(const d of [-1,1]){
      if(i%3===0){
        pot(bridge,d*.759,height(z)+.407,z,.059,.069,1.016,red);
        ball(bridge,d*.759,height(z)+.939,z,.093,.092,.093,honey);
      }
      block(bridge,d*.759,height(z)+.818,z,.107,.079,.487,red,.014,[.065*z,0,0]);
    }
  }
  for(const [x,z,r] of [[-5.216,.177,.966],[-6.037,1.348,1.096],[-5.018,3.27,1.256],[5.455,1.796,1.19],[5.01,.621,.866],[4.32,3.921,.872],[-2.755,.343,.601]])shrubs(H,x,z,r);
  way(H,.222,5.919,10);
  // Merienda a la sombra en la orilla.
  const picnic=place(H,-3.158,.032,2.415,.273);
  panel(picnic,0,0,0,2.089,1.503,paintCloth(red),true);
  wellBasket(picnic,-.541,.056,-.287,.97,red);
  pot(picnic,.275,.051,.172,.258,.224,.042,cream,18);
  for(let i=0;i<3;i++)ball(picnic,.145+i*.123,.124,.177,.087,.07,.131,honey,[0,.32,0]);
  pot(picnic,.677,.206,-.214,.113,.144,.404,sea);
  pot(picnic,.675,.462,-.214,.067,.067,.131,cream);
  for(const s of [-1,1])block(H,3.6+s*.64,.689,1.158,.082,.535,.08,dark);
  for(let j=0;j<2;j++)block(H,3.6,.744+j*.159,1.143,1.544,.142,.08,oak);
  block(H,1.3,.32,.5,.534,.069,.389,sea);
  block(H,1.3,.281,.691,.097,.097,.043,honey);
  const post=place(H,1.849,0,-.873,-.202);
  pot(post,0,.616,0,.071,.089,1.221,cedar);
  label(post,0,1.024,.118,1.081,.311,'Pesca');
  lantern(post,0,1.22,0,.773);
  barrel(H,-1.666,-.711,.842);
  rod(H,[-1.752,.828,-.72],[-2.446,1.983,-1.893],.026,oak);
  rod(H,[-2.446,1.983,-1.893],[-2.446,1.242,-1.893],.008,cream);
  ball(H,-2.446,1.246,-1.893,.073,.118,.074,red);
  for(let i=0;i<3;i++)rim(H,-1.662,.857+i*.043,-.707,.178,.028,cream);
}


function sunflower(p,x,z,h){
  const k=place(p,x,0,z,Math.sin(x+z)*.61,h);
  rod(k,[0,0,0],[.041,1,0],.025,pine);
  for(const s of [-1,1])ball(k,s*.104,.566+s*.093,0,.172,.074,.061,leaf,[0,0,.713*s]);
  for(let i=0;i<9;i++){
    const a=PI*i/4.5;
    ball(k,.04+.162*Math.sin(a),1+.163*Math.cos(a),0,.072,.118,.043,i%2?marigold:'#ffdf52',[0,0,-a],false);
  }
  ball(k,.04,1,.028,.143,.143,.065,'#863920');
  for(let i=0;i<6;i++)ball(k,.04+.073*Math.sin(i*1.047),1+.073*Math.cos(i*1.047),.093,.015,.015,.009,honey,null,false);
}
export function growGarden(W,H){
  // Los surcos usan el propio material del bancal, se oscurecen con el riego.
  const furrows=canvasTex(256,256,g=>{
    const r=rnd(255);paint(g,'#fffae9',0,0,256,256);
    for(let i=0;i<6;i++){
      const v=12+i*42;
      paint(g,'#d7c7b3',5,v,246,22,10);paint(g,'#bba08a',11,v+6,234,12,6);
      for(let j=0;j<20;j++)dot(g,j%2?'#ffffff':'#dac8a6',r()*254,v+r()*36,1.8+r()*4,2+r()*2);
    }
  });
  for(const {g,bed} of W.plots){
    bed.map=furrows;bed.needsUpdate=true;
    for(const dir of [-1,1]){
      block(g,0,.181,dir*.589,1.386,.079,.089,'#e8a85e',0);
      block(g,dir*.651,.181,0,.093,.074,1.177,cedar,0);
      for(const d of [-1,1]){
        block(g,dir*.658,.141,d*.591,.127,.258,.139,cedar,0);
        block(g,dir*.658,.271,d*.591,.094,.016,.097,cream,0);
      }
    }
  }
  for(const d of [-1,1]){
    for(let j=0;j<10;j++){
      const z=-4.92+j*1.1;
      shrubs(H,d*7.366,z,.872+j%3*.154,j%4===0);
      if(j%2===0)sunflower(H,d*(6.863+j%3*.165),z,1.346+j%3*.281);
    }
    for(let j=0;j<5;j++){
      shrubs(H,d*(2.312+j),5.78,.626+(j%3)*.153);
      shrubs(H,d*(.512+j*1.351),-5.692,1.171+.18*Math.cos(j));
      if(j%2===0)sunflower(H,d*(2.833+j*.71),-5.271,1.478+.28*j);
    }
    // Dos medios arcos con rosales dejan a Pan visible en la entrada.
    const gate=place(H,d*1.622,0,5.878);
    for(const a of [-1,1])block(gate,a*.19,.944,0,.079,1.926,.098,sea,0);
    for(let j=0;j<5;j++)block(gate,0,.24+j*.384,0,.415,.066,.059,sea,0);
    block(gate,0,1.958,0,.976,.145,.384,oak);
    lantern(gate,0,2.025,0,.736);
    for(let j=0;j<14;j++){
      const x=Math.sin(j*1.82)*.193,y=j*.146+.096;
      ball(gate,x,y,.083,.176,.171,.144,j%2?pine:leaf);
      if(j%3===0)petals(gate,x,y+.049,.19,.147,j%2?red:'#ff9c8b');
    }
    wellBasket(H,d*2.129,0,4.474,.965,d>0?red:marigold);
    for(let j=0;j<6;j++)tuft(H,d*(.872+.673*j),2.921,.956);
    for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      const x=(i-2.5)*.705+d*2.642,y=i%2===0?1.433:1.524;
      if(j===0)block(H,x,y*.5,-4.915,.067,y,.079,cedar,0);
      const bush=place(H,x,j*.441+.602,-4.92);
      for(let k=0;k<4;k++)ball(bush,.201*Math.sin(k*1.619),Math.cos(k*1.619)*.169,0,.219,.172,.15,k%2?pine:leaf,null,false);
      ball(bush,0,0,.148,.098,.101,.091,j%2?marigold:red);
    }
  }
  way(H,2.985,6.071,6,.034);
  const c=place(H,5.3,0,1.2,-.5);
  for(const d of [-1,1]){
    ball(c,d*.14,1.821,.207,.048,.025,.02,'#db8267');
    pot(c,d*.649,1.465,0,.105,.109,.115,honey,8,[0,0,PI/2]);
  }
  for(let j=0;j<3;j++)ball(c,0,1.034+j*.162,.163,.035,.038,.03,cream);
  pot(c,0,2.121,0,.213,.252,.093,red);
  petals(c,.184,2.14,.176,.099,cream,.376);
  for(let j=-2;j<=2;j++)ball(c,j*.029,1.759+j*j*.008,.236,.012,.013,.012,dark,null,false);
  const well=place(H,-5.4,0,1.3);
  plant(well,-.628,.009,.459,.872,sea,cream);
  pot(well,.771,.156,.286,.203,.172,.294,cedar);
  rim(well,.771,.29,.286,.201,.021,ink);
  const shed=place(H,-5.3,0,-3.5);
  label(shed,0,1.535,.694,1.107,.249,'Semillas');
  for(const d of [-1,1]){
    block(shed,d*.808,.79,.661,.143,1.575,.136,cedar);
    plant(shed,d*.903,0,.792,.969,sea,d===1?marigold:cream);
  }
  block(shed,-.332,.633,.701,.691,.1,.047,oak,0,[0,0,.953]);
  barrel(H,-5.951,-1.62,.779);
  wellBasket(H,5.664,0,-1.182,1.078,marigold);
}

