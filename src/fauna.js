// Rasgos del pueblo. La malla conserva las UV de la esfera para cambiar
// la expresión sin cambiar la silueta, las orejas ni los accesorios.
import { G, group, mat, mesh, blob, rnd } from './gfx.js';

const skulls=new Map();
const cheeks={tejon:.104, zorro:.088, liebre:.07, raton:.087, erizo:.096, oveja:.053, buho:.03, rana:.015};
const half={tejon:[.445,.383],zorro:[.436,.366],liebre:[.423,.369],raton:[.411,.36],erizo:[.397,.354],oveja:[.423,.38],buho:[.463,.405],rana:[.479,.343]};
const sq=x=>x*x;
export function animalSkull(sp){
  if(!skulls.has(sp)){
    const [w,h]=half[sp];
    skulls.set(sp,blob((x,y,z,v)=>{
      const front=Math.max(z,0), muzzle=Math.exp(-sq(x/.39)-sq((y+.22)/.34));
      const cheek=Math.exp(-sq((y+.25)/.43)), pad=Math.exp(-sq((Math.abs(x)-.54)/.25));
      const taper=sp==='zorro'?1-.15*sq(Math.min(y,0)):1;
      return v.set(w*x*(1+.092*cheek-.036*y)*taper,h*y,
        z*.397+front*(cheeks[sp]*muzzle+.043*cheek*pad));
    },{ws:44,hs:30}));
  }
  return skulls.get(sp);
}
const eyes={lana:'#884253',pipa:'#178576',miga:'#965061',brasa:'#cb5931',ulular:'#ce7525',tejo:'#507758',lenador:'#a85030',zarza:'#257a82',chispa:'#ab582a',brinco:'#167881',pua:'#995236',espino:'#597d92',trasto:'#9b62a0',leva:'#914e30'};
const coal='#38242a', ivory='#fff9e6';
export function paintAnimal(g,L,ex,look){
  const {sp,fur,skin,persona:id}=L;
  const owl=sp==='buho',stripe=sp==='tejon',frog=sp==='rana',lamb=sp==='oveja',
    mouse=sp==='raton',hare=sp==='liebre',fox=sp==='zorro',hedge=sp==='erizo';
  const happy=ex==='happy',blink=ex==='blink',wow=ex==='wow',sad=ex==='sad',talk=ex==='talk';
  const iris=eyes[id]||L.iris||(owl?'#af6820':'#914e35');
  const oval=(x,y,w,h,f,r=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fillStyle=f;g.fill();
  };
  const path=(d,c,w=0)=>{
    if(!w){g.fillStyle=c;g.fill(new Path2D(d));}
    else {g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d));}
  };
  function tint(x,y,w,h,c){
    g.save();g.translate(x,y);g.scale(w,h);
    const a=g.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,c);a.addColorStop(.55,c.slice(0,7)+'73');a.addColorStop(1,c.slice(0,7)+'00');
    oval(0,0,1,1,a);g.restore();
  }
  function sides(fn){
    for(const s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore();}
  }
  g.lineJoin=g.lineCap='round';g.fillStyle=fur;g.fillRect(0,0,512,256);
  g.translate(128,0);
  const dx=owl?43:stripe?42:40,ey=owl?120:117;
  if(stripe){
    path('M-16 0 Q-10 115 -106 162 Q-132 209 -109 256 H109 Q132 209 106 162 Q10 115 16 0Z',skin);
    sides(()=>{
      path('M24 33 Q44 83 92 126 L83 124 L91 134 Q40 176 25 136 Q14 113 24 33Z',id==='lenador'?'#573733':'#403a45');
      path('M30 54 Q51 99 72 106 L67 99 L80 113 Q38 104 30 54','#ffffff17');
    });
  }else if(owl){
    sides(()=>{
      oval(43,119,45,50,'#794636');oval(43,119,42,47,skin);
      oval(43,118,36,39,ivory);
      for(let j=0;j<3;j++)oval(8+j*14,53+j%2*10,4,10,'#ffdea2',.36);
      for(let j=0;j<3;j++)oval(22+j*11,172+j%2*7,3.8,7,'#ffebc5',-.2);
    });
    path('M-115 187Q-73 205 -44 192Q-23 181 0 193Q23 181 44 192Q73 205 115 187V256H-115Z',skin);
  }else if(lamb){
    oval(0,139,112,112,skin);
  }else if(hedge){
    oval(0,164,101,89,skin);
    sides(()=>oval(43,126,56,60,skin));
  }else if(frog){
    oval(0,238,172,78,skin);
    sides(()=>{
      for(let j=0;j<4;j++)oval(78+j*12,84+j%2*16,6-j*.6,6-j*.5,'#345e4077');
      oval(10,113,2.4,3.5,'#335137',.38);oval(10,117,2.6,1.3,'#ffffcd99');
    });
  }else{
    sides(()=>{
      path(fox?'M0 131 Q45 105 112 127 L98 135 L118 133 Q155 195 122 256 H0Z'
        :'M0 128 Q19 117 37 135 Q76 119 111 152 L104 151 L118 159 Q144 207 124 256 H0Z',skin);
      oval(0,156,38,31,skin);
    });
  }
  // Trama de mechones. Semilla local para que no salte al parpadear.
  if(!frog){
    const r=rnd(937);
    for(let i=0;i<270;i++){
      const x=r()*512-128,y=44+r()*150;
      if(Math.abs(x)<74&&y>78&&y<180)continue;
      oval(x,y,.8+r(),1.7+r()*2,r()>.5?'#79413619':'#fffbd633',(x<0||x>256?.4:-.4)+r()*.2);
    }
  }
  const shade=g.createLinearGradient(0,0,0,256);
  shade.addColorStop(0,'#7c3d3765');shade.addColorStop(.34,'#fcd09900');
  shade.addColorStop(.68,'#ffa58800');shade.addColorStop(1,'#933d3566');
  g.fillStyle=shade;g.fillRect(-128,0,512,256);
  sides(()=>{
    const x=frog?66:dx+20,y=frog?133:ey+26;
    tint(x,y,31,17,happy?'#ff6762ff':'#fa7061cb');
    oval(x,y,14,7,'#fd756658',-.09);
    for(let j=-1;j<2;j++)oval(x+j*6,y,1.32,3.4,'#ffe9c3d6',.4);
    if(!owl&&!stripe&&!frog){
      for(const [u,v] of [[-8,1],[0,-3],[7,2]])oval(x+u,y-9+v,1.75,1.75,'#ad583fab');
    }
  });
  if(!frog)for(const s of [-1,1]){
    const x=s*dx,y=ey+(sad?2:0),shut=blink||happy||(ex==='wink'&&s>0);
    const r=(owl?18:stripe?12:13)*(wow?1.14:1),h=(owl?22:stripe?15:17)*(wow?1.14:1);
    const heavy=stripe||id==='espino'||id==='ulular',brow=heavy||fox||hare||mouse;
    g.save();g.translate(x,y);g.rotate(s*(stripe?.19:owl?.147:.093));
    if(!shut){
      tint(0,-5,r+12,h+10,'#74382769');
      if(!owl)oval(0,1,r+(stripe?5:3),h+3,ivory);
      const shift=look*(owl?5:stripe?3.5:2.7);
      g.save();g.translate(shift,0);
      oval(0,0,r,h,coal);
      const color=g.createLinearGradient(0,-10,0,h);
      color.addColorStop(0,'#2b1d2b');color.addColorStop(.71,iris);color.addColorStop(1,'#ffbf68');
      oval(0,.4,r-1.6,h-1.6,color);oval(.3,-1.7,r*.67,h*.72,'#281720');
      oval(-r*.34,-h*.43,r*.36,h*.30,'#fff');
      oval(r*.43,h*.39,r*.18,h*.15,'#fffde6');
      oval(-r*.29,h*.65,r*.18,h*.07,'#ffdcacb3',.48);
      g.restore();
    }
    g.scale(s,1);
    if(shut)path(blink?'M-12 0Q0 10 12 0':'M-12 3Q0 -15 12 3',stripe?ivory:coal,5.3);
    else if(L.lash)path('M-7 -14Q1 -20 11 -10 Q18 -9 19 -15 M9 -12Q14 -13 14 -18',coal,3.7);
    if(!owl||sad||wow){
      g.translate(0,-h-(wow?12:7));
      const pigment=stripe||id==='espino'?ivory:brow&&!hedge?'#fff0c8':'#723b32';
      path(sad?'M-10 -7 Q-4 0 10 0':stripe&&!happy&&!wow?'M-10 4 Q3 -3 12 -5':'M-9 0 Q0 -5 9 -1',pigment,heavy?6.6:4.4);
    }
    g.restore();
  }
  if(owl)return;
  g.translate(0,frog?141:144);
  if(!frog){
    tint(0,-4,20,10,'#90453559');
    path('M0 0V9',coal,3.2);
    if(mouse||hare||fox)sides(()=>path('M24 -2L45 -7 M24 3L44 6','#875143ad',2.2));
  }
  if(wow){
    oval(0,15,9,10,coal);oval(0,20,5,3,'#ff8b89');
  }else if(sad){
    path(frog?'M-45 12 Q0 -7 45 12':'M-12 15 Q0 3 12 15',coal,3.6);
  }else if(talk||happy){
    const d=frog?'M-51 -1 Q0 12 51 -1 Q1 47 -51 -1Z':happy?'M-18 6 Q0 10 18 6 Q0 43 -18 6Z':'M-13 7 Q0 11 13 7 Q0 36 -13 7Z';
    path(d,'#762d39');g.save();g.clip(new Path2D(d));
    oval(0,frog?23:happy?24:21,frog?27:12,7,'#ff8e8d');
    if(hare||mouse)oval(0,9,6,4,ivory);g.restore();path(d,coal,2.5);
  }else if(frog)path('M-52 -1 Q0 21 52 -1','#31502e',4);
  else path('M-14 7Q-8 16 0 8Q8 16 14 7',coal,3.6);
}

const sides=[-1,1];
const ell=(parent,c,x,y,z,w,h,d,a=0,detail=10)=>mesh(G.sph(1,detail,Math.ceil(detail*.69)),mat(c),{parent,p:[x,y,z],s:[w,h,d],r:[0,0,a]});
const leaf=blob((x,y,z,v)=>v.set(x*(1-y*.68),y,z*(1-y*.7)),{ws:9,hs:7});
const tuft=(parent,c,x,y,z,w,h,d,a=0)=>mesh(leaf,mat(c),{parent,p:[x,y,z],s:[w,h,d],r:[0,0,a]});
const nose=blob((x,y,z,v)=>v.set(x*(1+y*.42),y,z),{ws:12,hs:9});
function ears(head,L,s){
  const {sp,fur,skin}=L;
  const pivot=(x,y,z,a=0)=>head.userData['ear'+s]=group({parent:head,p:[x*s,y,z],r:[0,0,-a*s]});
  if(sp==='liebre'){
    const e=pivot(.15,.295,-.04,.21);
    e.rotation.x=-.19;
    ell(e,fur,0,.263,0,.121,.354,.085,0,16);
    ell(e,skin,0,.279,.032,.099,.302,.065,0,14);
    ell(e,'#f08c83',0,.273,.05,.077,.279,.057,0,14);
    ell(e,'#ffb396',.007*s,.233,.084,.049,.218,.027,.02*s);
    tuft(e,ivory,-s*.038,.047,.063,.029,.084,.024,-.36*s);
  }else if(sp==='zorro'){
    const e=pivot(.245,.251,-.032,.39);
    tuft(e,fur,0,.072,0,.148,.257,.107);
    tuft(e,'#543236',0,.244,0,.064,.101,.054);
    tuft(e,'#9b4e3e',0,.117,.054,.107,.166,.064);
    tuft(e,'#ffb792',0,.12,.064,.089,.147,.061);
    for(let i=-1;i<2;i++)tuft(e,skin,i*.043,.082,.118,.04,.079,.03,-.39*i);
    for(let i=0;i<2;i++)tuft(head,skin,s*(.415-i*.031),-.078-i*.078,.09,.078,.152-i*.024,.077,-s*(1.28+i*.5));
  }else if(sp==='raton'){
    const e=pivot(.25,.22,-.055,.79);
    ell(e,fur,0,.138,0,.201,.221,.095,0,16);
    ell(e,skin,0,.145,.045,.163,.183,.062,0,16);
    ell(e,'#e98885',0,.148,.065,.148,.159,.05,0,14);
    ell(e,'#ffb69e',s*.015,.124,.084,.124,.124,.038,0,14);
    tuft(e,fur,-s*.034,.026,.107,.055,.091,.032,-s*.54);
  }else if(sp==='oveja'){
    const e=pivot(.394,.026,.055,2.02);
    ell(e,skin,0,.115,0,.08,.173,.089);
    ell(e,'#df8173',0,.124,.054,.057,.127,.046);
    ell(e,'#ffaf97',.009,.122,.066,.038,.103,.038);
    if(L.persona==='lana')ell(e,'#f9b539',s*.044,.234,.051,.035,.035,.029);
  }else if(sp==='tejon'||sp==='erizo'){
    const badger=sp==='tejon',x=badger?.338:.344;
    const e=pivot(x,badger?.244:.159,badger?-.025:.121,.67);
    const c=badger?(L.persona==='lenador'?'#573733':'#403a45'):fur;
    ell(e,c,0,.066,0,.111,.117,.078,0,14);
    ell(e,skin,0,.064,.039,.084,.088,.055);
    ell(e,badger?'#b7826a':'#e89283',0,.055,.067,.067,.069,.032);
    if(badger)for(let i=0;i<2;i++)tuft(head,fur,s*(.424-i*.019),-.032-i*.082,.025,.067,.088,.084,-s*(1.42+i*.55));
  }else if(sp==='buho'){
    const e=pivot(.273,.246,-.027,.61);
    for(let i=0;i<3;i++)tuft(e,i===0?'#754133':fur,s*(i-1)*.056,.058,.022*i,.087,.197-i*.035,.07,-s*i*.3);
    tuft(e,skin,s*.012,.086,.091,.045,.096,.03,-.28*s);
    for(let i=0;i<3;i++)tuft(head,i===1?skin:fur,s*(.41-i*.033),-.05-i*.064,.069,.053,.113,.07,-s*(1.6+i*.28));
  }else if(sp==='rana'){
    ell(head,fur,s*.217,.262,.111,.166,.181,.166,0,16);
    const eye=group({parent:head,p:[s*.217,.286,.232]});
    head.userData['pup'+s]=eye;
    ell(eye,'#486338',0,0,0,.135,.142,.075,0,16);
    ell(eye,ivory,0,0,.009,.128,.134,.083,0,16);
    const inner=group({parent:eye,p:[-s*.008,0,.063]});
    head.userData['iris'+s]=inner;
    ell(inner,coal,0,0,0,.092,.107,.046,0,14);
    ell(inner,'#b06932',0,-.013,.019,.079,.09,.035,0,14);
    ell(inner,'#291c24',0,.011,.036,.068,.078,.024,0,14);
    ell(inner,'#fff',-.029,.04,.056,.031,.032,.012);
    ell(inner,'#fff2bb',.031,-.052,.049,.015,.013,.008);
  }
}
function quills(head,L){
  const light=L.persona==='espino';
  const colors=light?['#6a6670','#938e91','#bdb2ab']:['#573536','#70463b','#93654c'];
  const r=rnd(13);
  // Tres coronas inclinadas hacia la nuca, con una franja clara en las puntas.
  for(let row=0;row<3;row++){
    const count=15-row*3;
    for(let j=0;j<count;j++){
      const a=(j/(count-1)-.5)*4.27+(r()-.5)*.11;
      if(L.acc==='gorra'&&Math.abs(a)<.89&&row<2)continue;
      const h=.172+r()*.053,b=.046+row*.57;
      const tuftRoot=group({parent:head,r:[0,0,-a]});
      const t=group({parent:tuftRoot,p:[0,.363*Math.cos(b),-.36*Math.sin(b)],r:[-.29-b,0,(r()-.5)*.36]});
      const c=colors[(j+row)%3];
      tuft(t,c,0,.025,0,.105,h,.132);
      if(!row||j%2)tuft(t,light?'#f3e5cf':'#e7ac6e',0,.111,.061,.023,h*.29,.029);
    }
  }
}
function fleece(head,L){
  const f=L.fur;
  const r=rnd(33);
  for(let i=-4;i<=4;i++){
    const a=i*.45;
    ell(head,f,.379*Math.sin(a),.391*Math.cos(a),.043,.161,.158+r()*.041,.17,a,12);
  }
  for(const s of sides)for(const y of [-.079,.172])ell(head,f,s*.247,y,-.235,.218,.202,.229,0,12);
  ell(head,f,0,.096,-.304,.26,.358,.224,0,12);
  for(let i=-2;i<=2;i++){
    const x=i*.154;
    ell(head,f,x,.327-.024*i*i,.264-.033*i*i,.123,.123+(i%2?.02:0),.13,-i*.18,12);
  }
  mesh(G.tor(.068,.022,6,16,5.28),mat('#e6c6a9'),{parent:head,p:[0,.326,.383],r:[-.27,0,-1]});
  ell(head,f,.025,.323,.395,.045,.04,.028);
}
export function animalHead(head,L){
  const {sp,skin,fur,persona:id}=L;
  for(const s of sides)ears(head,L,s);
  if(sp==='rana')ell(head,skin,0,-.291,-.018,.143,.157,.142);
  if(sp==='erizo')quills(head,L);
  if(sp==='oveja')fleece(head,L);
  if(sp==='buho'){
    head.userData.beak=group({parent:head,p:[0,-.042,.413],r:[1.9,0,0]});
    tuft(head.userData.beak,'#ffa41e',0,.026,0,.066,.09,.061);
    ell(head,'#ffcf55',0,-.036,.441,.055,.035,.03);
    for(const s of sides)tuft(head,skin,s*.204,.201,.294,.034,.107,.032,-s*1.22);
  }else if(sp!=='rana'){
    const pink=sp==='liebre'||sp==='raton',z=.387+cheeks[sp],w=sp==='tejon'?.072:pink?.052:.056;
    mesh(nose,mat(pink?'#d85d69':'#3b2225'),{parent:head,p:[0,-.061,z],s:[w,.039,.036]});
    ell(head,pink?'#ffcfa9':'#bd8880',-.014,-.049,z+.031,.015,.008,.006,.15);
  }
  if(id==='espino'||id==='lenador'){
    for(const s of sides){
      const c=id==='espino'?'#fff5df':'#60352b';
      tuft(head,c,s*.084,-.116,.434,.039,.076,.032,-s*1.37);
      tuft(head,c,s*.064,-.127,.431,.028,.052,.025,-s*2.15);
    }
  }
  if((sp==='raton'||sp==='zorro'||sp==='liebre')&&!['gorra','cinta'].includes(L.acc)){
    for(let j=-1;j<2;j++)tuft(head,fur,j*.062-.05,.311-j*.023,.211,.061,.119,.052,.69-j*.33);
    if(sp==='raton')tuft(head,skin,-.092,.296,.26,.028,.053,.032,.84);
  }
}
