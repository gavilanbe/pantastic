import { G, group, mat, mesh } from './gfx.js';

const gold='#ffc043',vanilla='#fff3cc',berry='#df4767';
const gem=(parent,c,x,y,z,w,h=w,d=w,angle=0)=>mesh(G.sph(1,10,8),mat(c),{parent,p:[x,y,z],s:[w,h,d],r:[0,0,angle]});
function pin(parent,x,y,z,rot,petals){
  const plate=group({parent,p:[x,y,z],r:rot});
  for(let i=0;i<6;i++)gem(plate,petals,.055*Math.cos(i*1.047),.055*Math.sin(i*1.047),0,.041,.041,.022);
  gem(plate,gold,0,0,.03,.044,.044,.028);
  gem(plate,vanilla,-.012,.013,.055,.01);
}
function ribbon(body,color){
  mesh(G.tor(.19,.048,9,24),mat(color),{parent:body,p:[0,.691,0],r:[1.45,0,0],s:[1.12,1,1]});
  for(const s of [-1,1])gem(body,color,s*.084,.64,.209,.099,.062,.047,s*.23);
  gem(body,gold,0,.646,.245,.039);
}
function wheat(parent,x,y,z,angle){
  const stalk=group({parent,p:[x,y,z],r:angle});
  gem(stalk,'#bb6a22',0,0,0,.008,.087,.007);
  for(const s of [-1,1])for(let i=0;i<3;i++)gem(stalk,i===2?vanilla:gold,s*.018,-.042+i*.035,.009,.014,.026,.008,-s*.74);
  gem(stalk,gold,0,.066,.005,.015,.029,.01);
}
// Se cosen las piezas al pivote correspondiente antes de agrupar la geometría.
const sides=[-1,1],milk='#fff4db',cocoa='#62392e',sole='#cf8148',mint='#186f6d';
const band=(parent,c,y,r,t,w=1,d=1)=>mesh(G.tor(r,t,6,24),mat(c),{parent,p:[0,y,0],s:[w,d,1],r:[Math.PI/2,0,0]});
const patch=(parent,c,x,y,z,w,h,d,r=[0,0,0])=>mesh(G.box(w,h,d,Math.min(w,h,d)*.33,1),mat(c),{parent,p:[x,y,z],r});
function stud(o,x,y,z,c=gold){
  gem(o,cocoa,x,y,z,.026,.026,.013);
  gem(o,c,x,y,z+.008,.022,.021,.014);
  gem(o,vanilla,x-.006,y+.006,z+.02,.006);
}
const shoes={lana:'#9e354a',tejo:'#663b28',brinco:'#ef5943',chispa:'#216e81',pua:'#c44349',
  zarza:'#29476e',miga:'#af424e',brasa:'#9b422b',espino:'#653f2d',trasto:'#503462',pipa:'#207670'};
export function paws(L,leg,arm,s){
  const {sp,persona:id,shirt,fur,skin}=L;
  const bird=sp==='buho',frog=sp==='rana';
  const cuff=id==='brasa'?gold:id==='charca'?'#d64938':milk;
  if(bird||frog){
    const c=bird?'#f2a733':fur;
    gem(leg,c,0,-.186,.021,.094,.069,.118);
    for(let i=-1;i<=1;i++)gem(leg,c,i*.061,-.221,.133-i*i*.021,.043,.033,.066);
  }else{
    const running=sp==='liebre',c=shoes[id]||'#754038';
    gem(leg,running?milk:sole,0,-.229,.042,.111,.032,.15);
    gem(leg,c,0,-.189,.043,.108,.064,.148);
    band(leg,running?milk:c,-.124,.081,.017);
    if(running){
      gem(leg,milk,0,-.191,.139,.091,.045,.055);
      for(const y of [-.156,-.135])gem(leg,milk,0,y,y<-.15?.124:.103,.057,.009,.012);
    }else{
      gem(leg,id==='pua'||id==='lana'?milk:'#c58050',0,-.14,.097,.083,.012,.02);
      gem(leg,gold,s*.08,-.144,.091,.017,.017,.012);
    }
  }
  if(bird){
    for(let i=-1;i<=1;i++){
      gem(arm,i?fur:'#ac7149',s*.031,-.306+i*.014,i*.068,.058,.149-i*.018,.082,-s*.098);
      gem(arm,skin,s*.087,-.212+i*.026,i*.062,.014,.047,.024);
    }
    band(arm,shirt,-.084,.099,.026,.87,1.39);
    return;
  }
  gem(arm,shirt,0,-.073,0,.088,.128,.09);
  band(arm,cuff,-.162,.069,.019);
  const c=sp==='tejon'?'#453338':id==='brasa'?'#ab422a':fur;
  gem(arm,c,0,-.298,0,.079,.092,.084);
  gem(arm,c,-s*.038,-.27,.063,.043,.054,.042,-s*.34);
  if(id==='brasa')band(arm,gold,-.23,.073,.018);
  if(frog)for(let i=-1;i<=1;i++)gem(arm,fur,i*.045,-.366,0,.032,.042,.042);
}
function suspenders(body,c){
  for(const s of sides){
    patch(body,c,.124*s,.562,.191,.064,.245,.031,[-.39,.49*s,.06*s]);
    patch(body,c,.124*s,.562,-.191,.064,.245,.031,[.39,-.49*s,.06*s]);
    stud(body,.124*s,.483,.247);
  }
}
function apron(body,c,trim,wide=false){
  const a=group({parent:body,s:[wide?1.09:1,1,wide?1.05:1]});
  band(a,trim,.438,.261,.017);
  mesh(G.cyl(.269,.288,.188,24),mat(c),{parent:a,p:[0,.348,0]});
  band(a,trim,.272,.282,.009);
  patch(a,c,0,.508,.235,.282,.205,.048,[-.28,0,0]);
  for(const s of sides){
    patch(a,c,s*.103,.625,.166,.057,.159,.039,[-.52,.33*s,0]);
    stud(a,.105*s,.574,.248,trim);
    gem(a,c,s*.079,.431,-.271,.105,.061,.035,s*.39);
  }
  patch(a,trim,0,.38,.285,.178,.1,.029);
  gem(a,milk,0,.379,.304,.032,.032,.012);
  gem(a,gold,0,.379,.316,.016,.016,.007);
}
function collar(body,c){
  band(body,c,.687,.183,.043);
  for(const s of sides)gem(body,c,s*.081,.62,.186,.08,.105,.05,-s*.67);
}
function pack(body,c,roll){
  patch(body,c,0,.47,-.264,.36,.377,.16);
  patch(body,'#ac5934',0,.536,-.332,.351,.138,.059);
  gem(body,gold,0,.5,-.369,.037);
  if(roll){
    mesh(G.cap(.066,.24,7),mat(milk),{parent:body,p:[0,.659,-.258],r:[0,0,1.571]});
    for(const s of sides)gem(body,cocoa,s*.103,.661,-.258,.026,.074,.074);
  }
}
function cap(head,L){
  const c=L.capC||'#79503c',bandC=L.persona==='trasto'?gold:'#ae6a3d';
  const b=group({parent:head,p:[0,.274,.006],r:[-.036,.07,.054]});
  mesh(G.sph(1,22,12),mat(c),{parent:b,s:[.4,.203,.39]});
  band(b,bandC,-.032,.384,.016,1.03,1);
  mesh(G.sph(1,18,8),mat(c),{parent:b,p:[0,-.069,.329],s:[.287,.039,.175],r:[.105,0,0]});
  gem(b,bandC,0,.199,0,.046,.023,.046);
  for(const s of sides){
    gem(b,bandC,s*.331,-.037,.214,.027,.027,.024);
    for(let i=1;i<=5;i++)gem(b,'#efbb7f',s*i*.045,-.071,.485-i*i*.0028,.015,.006,.007);
  }
  if(L.persona==='trasto'){
    gem(b,gold,.021,.057,.38,.063,.066,.029);
    gem(b,'#3ab8a3',.021,.057,.407,.04,.043,.021);
  }else wheat(b,-.094,.055,.366,[-.46,-.33,-.28]);
}
function bow(head,L){
  const p=L.sp==='oveja'?[.284,.358,.253]:L.sp==='rana'?[0,.392,.199]:[.241,.324,.213];
  const b=group({parent:head,p,r:[-.16,.23,-.33],s:L.sp==='rana'?.72:1});
  const c=L.persona==='pipa'?'#e0433e':berry;
  for(const s of sides){
    gem(b,c,s*.084,0,.015,.094,.094,.061,s*.25);
    gem(b,'#a72f49',s*.087,-.008,.071,.047,.012,.008,s*.13);
    gem(b,'#ffb0ac',s*.114,.041,.067,.034,.013,.008,s*.23);
    patch(b,c,s*.053,-.075,.006,.068,.121,.043,[0,0,s*.49]);
  }
  gem(b,gold,0,0,.063,.053,.057,.042);
  gem(b,vanilla,-.012,.013,.102,.016,.015,.01);
}
function post(head,body){
  const h=group({parent:head,p:[-.046,.316,.167],r:[-.05,-.16,.093]});
  mesh(G.cyl(.277,.26,.127,24),mat('#334981'),{parent:h});
  gem(h,'#4e71ba',0,.073,0,.295,.078,.297);
  band(h,gold,.043,.275,.011);
  gem(h,'#292d4b',0,-.05,.212,.229,.036,.133);
  patch(h,vanilla,0,.031,.285,.137,.094,.02);
  for(const s of sides)gem(h,cocoa,s*.032,.045,.299,.043,.006,.006,s*.55);
  gem(h,'#d53947',0,.024,.299,.017);
  collar(body,milk);
  band(body,'#324982',.314,.264,.021);
  const pouch=group({parent:body,p:[.253,.351,.116],r:[.09,.69,-.086]});
  patch(pouch,cocoa,0,0,0,.228,.221,.112);
  patch(pouch,'#b56336',0,.046,.034,.23,.112,.094);
  patch(pouch,vanilla,0,.124,.004,.166,.106,.019,[.23,0,.2]);
  stud(pouch,0,.007,.084);
  mesh(G.tor(.273,.028,6,24),mat('#9f522e'),{parent:body,p:[0,.5,0],r:[1.571,.75,0],s:[1,1,1.44]});
  const mail=group({parent:body,p:[-.083,.478,.264],r:[-.1,-.28,.2]});
  patch(mail,vanilla,0,0,0,.165,.112,.026);
  for(const s of sides)gem(mail,'#b5764c',s*.036,.023,.014,.044,.006,.005,s*.57);
  gem(mail,'#e94742',0,0,.02,.021,.022,.01);
}
function running(head,body,L){
  const delivery=L.persona==='chispa',c=delivery?'#166f83':'#ef4e42';
  const b=group({parent:head,p:[0,.199,0],r:[1.47,0,0]});
  mesh(G.tor(.359,.042,8,32),mat(c),{parent:b,s:[1.055,1,1]});
  mesh(G.tor(.4,.011,6,32),mat(vanilla),{parent:b,s:[1.055,1,1]});
  for(const s of sides)patch(head,c,-.429,.178+s*.042,.089,.195,.057,.055,[.15,.42,s*-.46]);
  gem(head,c,-.383,.176,.117,.056);
  if(!L.persona)return;
  band(body,c,.328,.264,.022);
  if(delivery){
    suspenders(body,mint);pack(body,'#407f80',true);
    patch(body,mint,0,.389,.24,.35,.157,.052);
    patch(body,vanilla,0,.397,.266,.172,.081,.02);
    for(const i of [-1,0,1])gem(body,sole,i*.038,.398,.281,.012,.03,.008,-.53);
    return;
  }
  for(const s of sides)patch(body,milk,s*.062,.625,.209,.049,.179,.03,[-.39,.27*s,-s*.57]);
  gem(body,'#bb5b22',0,.506,.263,.102,.102,.029);
  gem(body,gold,0,.506,.279,.09,.09,.024);
  gem(body,'#884627',.006,.508,.304,.015,.053,.009);
  gem(body,'#884627',-.011,.538,.304,.029,.012,.01,.64);
}


export function costume(L,head,body){
  const {sp,persona:id,acc}=L;
  if(sp==='pan'){
    if(L.who!=='isart'&&acc==='diadema')wheat(head,.376,.133,.274,[-.26,.78,-.77]);
    return;
  }
  gem(body,L.skin,0,.739,0,.139,.129,.143);
  if(acc==='lazo')bow(head,L);
  if(acc==='gorra')cap(head,L);
  if(acc==='cinta')running(head,body,L);
  if(acc==='gorro'){
    bandOnHat(head,id==='leva'?mint:id==='charca'?'#d83835':'#c44728');
    wheat(head,-.04,.531,.197,[-.2,0,-.17]);
  }
  if(!id){
    if(L.pat==='cuadros')suspenders(body,cocoa);
    if(L.pat==='punto')collar(body,milk);
    if(L.pat==='liso'||L.pat==='raya')ribbon(body,L.pat==='raya'?mint:berry);
    if(L.pat==='rombos')band(body,milk,.687,.184,.037);
    stud(body,0,.512,sp==='buho'?.268:.252);
    band(body,milk,.312,.264,.012,sp==='buho'?1.12:1,sp==='buho'?1.05:1);
    return;
  }
  if(id==='lana'){
    pin(head,-.319,.308,.259,[-.17,-.55,.22],berry);
    band(body,'#d94c63',.68,.207,.064,1.08);
    band(body,'#f17880',.613,.222,.039,1.04);
    const scarf=group({parent:body,p:[-.125,.499,.233],r:[-.18,-.34,-.16]});
    patch(scarf,'#d94c63',0,0,0,.12,.28,.053);
    for(const y of [-.09,-.046])patch(scarf,'#ffcaab',0,y,0,.118,.018,.057);
    for(let i=-2;i<=2;i++)gem(scarf,berry,.022*i,-.151,0,.011,.035,.01);
    band(body,vanilla,.291,.263,.015);
    stud(body,.04,.48,.26);stud(body,.04,.381,.267);
  }
  if(id==='tejo'||id==='lenador'){
    suspenders(body,cocoa);
    ribbon(body,id==='tejo'?'#c06a30':'#304c56');
    band(body,cocoa,.331,.257,.034);
    patch(body,gold,0,.33,.287,.104,.073,.023);
    patch(body,cocoa,0,.33,.301,.067,.039,.01);
    if(id==='lenador')pack(body,'#7c3c2a',true);
  }
  if(id==='brasa'||id==='leva'||id==='miga'||id==='pipa'){
    if(id==='miga')pin(head,-.278,.206,.26,[-.22,-.43,-.4],'#ffb047');
    const trim=id==='leva'||id==='pipa'?mint:id==='brasa'?'#b24a27':berry;
    apron(body,id==='brasa'?'#ffc459':milk,trim,id==='leva');
    ribbon(body,trim);
    if(id==='pipa')wheat(body,0,.518,.273,[-.22,0,-.22]);
  }
  if(id==='pua'){
    collar(body,milk);stud(body,0,.541,.249,berry);
    band(body,berry,.374,.266,.018);
    band(body,milk,.287,.263,.021);
    pack(body,'#cf4351',false);
    pin(body,0,.465,-.378,[0,3.1416,0],milk);
  }
  if(id==='charca'){
    ribbon(body,'#da493b');
    for(const s of sides)for(const y of [.5,.4])stud(body,s*.072,y,.253,cocoa);
    band(body,'#da493b',.313,.262,.015);
  }
  if(id==='zarza')post(head,body);
  if(id==='ulular'){
    collar(body,milk);ribbon(body,'#b52f44');
    band(body,'#4e3364',.302,.269,.022,1.115,1.055);
    // Reloj de bolsillo con leontina.
    for(let i=0;i<8;i++){
      const a=i/7;
      gem(body,gold,.013+a*.139,.525-.101*Math.sin(a*2.39),.282-.042*a*a,.014);
    }
    const watch=group({parent:body,p:[.157,.405,.255],r:[-.12,.53,0]});
    gem(watch,cocoa,0,0,0,.076,.078,.024);
    gem(watch,gold,0,0,.013,.069,.069,.023);
    gem(watch,milk,0,0,.024,.056,.056,.017);
    gem(watch,cocoa,0,.017,.041,.007,.022,.005);
    gem(watch,cocoa,.011,-.009,.041,.007,.017,.005,.88);
  }
  if(id==='espino'){
    ribbon(body,'#b96139');band(body,'#344055',.308,.264,.021);
    patch(body,'#364c64',.089,.45,.251,.151,.117,.027,[-.096,.28,0]);
    patch(body,milk,.083,.526,.242,.085,.055,.022,[0,.33,-.36]);
    stud(body,-.035,.432,.269);
    for(const s of sides)mesh(G.tor(.112,.011,6,24),mat('#a2652f'),{parent:head,p:[s*.195,.041,.395],r:[-.12,s*.45,0]});
    gem(head,'#b97d47',0,.043,.46,.104,.012,.014);
  }
  if(id==='trasto'){
    pack(body,'#703e39',true);
    band(body,'#3b2458',.673,.215,.067);
    band(body,gold,.619,.228,.017);
    gem(body,gold,0,.569,.246,.063,.078,.024);
    gem(body,'#238f81',0,.569,.266,.047,.061,.022);
    band(body,'#614033',.338,.263,.029);
    for(const s of sides)gem(body,sole,.134*s,.324,.245,.068,.07,.045);
  }
}
function bandOnHat(head,color){
  mesh(G.tor(.197,.021,7,24),mat(color),{parent:head,p:[0,.417,-.05],r:[1.57,0,0]});
}
export function animalTail(L,body){
  const {sp,fur,skin}=L;
  if(sp==='rana')return null;
  const tail=group({parent:body,p:[0,.32,-.245]});
  if(sp==='zorro'){
    tail.rotation.x=-1.03;tail.rotation.z=.61;
    gem(tail,fur,0,.205,0,.145,.264,.143);
    gem(tail,skin,0,.407,.013,.125,.192,.119);
    for(const s of sides)gem(tail,fur,s*.066,.326,.002,.057,.091,.102,-s*.4);
  }else if(sp==='raton'){
    mesh(G.tor(.16,.021,6,21,4.16),mat('#e4858b'),{parent:tail,p:[.096,.031,-.129],r:[0,.94,3.32]});
  }else if(sp==='buho'){
    for(const s of [-1,0,1])gem(tail,s?fur:skin,s*.065,.028,-.069,.074,.11,.15,-s*.24);
  }else if(sp==='tejon'){
    gem(tail,fur,0,-.027,-.066,.093,.106,.133);
  }else{
    gem(tail,sp==='liebre'?skin:fur,0,0,-.049,.101,.103,.096);
    if(sp==='oveja')for(const s of sides)gem(tail,fur,s*.053,.052,-.079,.07);
  }
  return tail;
}
