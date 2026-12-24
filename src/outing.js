// Los caminos de los alrededores. Se construyen junto a su maqueta y se agrupan con el terreno.
import {pieza} from './pueblo.js';
import {PI,cream,honey,dark,cedar,oak,red,sea,ink,place,block,ball,pot,rim,rod,panel,label,petals,lantern,wellBasket,paintCloth} from './still.js';
import {tuft} from './country.js';
const pine='#377452',marigold='#ffbe30', cloud='#fff5d8';

function shrubs(H,x,z,r=1,flowers=true){
  const g=x*3.1+z*1.7,c=Math.cos(g),s=Math.sin(g);
  pieza('mata',{parent:H,p:[x,0,z],r:g,s:[r*1.52,r*1.22,r*1.42]});
  pieza('mata',{parent:H,p:[x+c*r*.52,0,z+s*r*.34],r:g+2.1,s:r*.98});
  if(flowers)for(let i=0;i<3;i++){const t=g+i*2.39;petals(H,x+Math.cos(t)*r*.36,r*(.70+.07*Math.sin(i*2+g)),z+.10*r+Math.abs(Math.sin(t))*r*.34,.105*r,i===1?'#ff8b67':cream,.1);}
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


