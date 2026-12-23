// Ilustraciones del cuaderno. Una misma paleta acompaña al vecino en el
// mostrador, la cola y el diálogo. Cada dibujo es autónomo, sin recursos de red.
import { NEIGH, ESPINO } from './data.js';

const paints = {
  lana:   ['#be4161','#ffb9b7','#ffe6c4'],
  tejo:   ['#386854','#9fc590','#ffdd96'],
  brinco: ['#147b78','#81d6ba','#fff0a8'],
  charca: ['#487733','#bbdc72','#fff3b7'],
  pua:    ['#bd512d','#ffbf55','#fff0ae'],
  zarza:  ['#3662a1','#9fccea','#ffe2ae'],
  ulular: ['#714b94','#c8adea','#ffe49a'],
  espino: ['#506582','#9db2c5','#e3edf8'],
  guest:  ['#a04f31','#ebb280','#ffe4aa'],
};
export function tint(element,id){
  const [ink,shade,light]=paints[id]||paints.guest;
  element.style.setProperty('--voice',ink);
  element.style.setProperty('--tint',shade);
  element.style.setProperty('--glow',light);
}
const ink='#4c2b27', cream='#fff8e2', pink='#fb7089', coal='#37212a', honey='#ffc34e';
const p=(d,f='none',s=ink,w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e=(x,y,a,b,f,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const pair=fn=>fn(1)+`<g transform="translate(240 0) scale(-1 1)">${fn(-1)}</g>`;
const at=(x,y,a,body)=>`<g transform="translate(${x} ${y}) rotate(${a})">${body}</g>`;
const bow=(x,y,a,c)=>at(x,y,a,pair(()=>p('M-3 -5C-30 -23 -27 -10 -27 1S-23 20 -3 5Z',c)+p('M-7 0L-14 -3','none',ink,2)).replace('translate(240 0)','translate(0 0)')+e(0,0,7,8,honey,ink));
const star=(x,y,r)=>at(x,y,0,`<g transform="scale(${r/10})">${p('M0 -12Q1 -1 10 0Q1 2 0 12Q-2 1 -10 0Q-1 -2 0 -12',cream,'none')}</g>`);
const cache=new Map();
export function portrait(id,ex='idle',guest){
  const L=NEIGH[id]?.look || (id==='espino'?ESPINO.look:guest);
  if(!L)return '';
  const key=id+ex;
  if(!guest && cache.has(key))return cache.get(key);
  const happy=ex==='happy',blink=ex==='blink',talk=ex==='talk',wow=ex==='wow',sad=ex==='sad';
  const {sp,skin,fur,shirt,acc}=L;
  let back='',front='',head='',clothes='',eyesY=124,dx=36,nose=139;
  const wool=sp==='oveja',owl=sp==='buho',frog=sp==='rana',stripe=sp==='tejon',bunny=sp==='liebre',fox=sp==='zorro';
  const who=L.persona;
  const F='url(#fur)',S='url(#skin)';
  if(wool){
    back=p('M45 155C13 154 12 118 26 104C5 82 22 51 46 50Q47 15 85 23C101 -1 141 0 154 22Q191 15 196 51C222 55 232 83 214 106C236 128 218 162 191 157C181 187 155 183 122 182C75 184 51 181 45 155Z',F);
    back+=pair(()=>p('M55 114Q39 105 13 130C-2 145 23 162 55 137Z',S)+p('M44 124Q24 124 18 143Q28 149 45 131','#f99b85','none'));
    head=e(120,119,76,67,S,ink);
    front=p('M43 101C21 91 29 62 54 62C51 39 73 30 88 39C97 21 132 18 144 37C174 27 188 52 183 62C212 63 217 93 194 103Q172 112 162 92Q145 106 124 88Q103 108 78 89Q68 109 43 101Z',F)+p('M79 88Q66 73 79 65M124 88Q143 69 128 59Q109 51 109 70Q111 79 120 74M163 92Q174 82 169 73','none','#b7835d',3);
    if(who==='lana')front+=pair(()=>e(84,127,30,27,'none','#842846',7)+e(84,126,30,27,'none','#de385f',4)+p('M62 117Q65 110 75 107','none','#fff9da',3))+p('M114 124Q120 119 126 124','none','#a6264a',5);
    if(who==='lana')front+=at(57,61,-15,petals());
    if(who==='lana')clothes+=p('M64 183L71 157Q120 186 169 157L177 181Q146 205 70 189Z','#df5665')+p('M78 192L68 222L91 228L102 193','#e85f70')+p('M82 201L94 205M79 210L91 214M86 180Q119 191 160 177','none','#ffb6a2',4);
    nose=147;
  } else if(stripe){
    back=pair(()=>e(52,67,24,26,'#49404a',ink)+e(52,65,16,16,cream));
    head=e(120,116,88,74,F,ink)+p('M112 48Q94 105 45 142Q68 189 120 190Q171 189 195 142Q149 105 128 48Z',S,'none')+pair(()=>p('M68 76Q21 130 65 146Q96 156 104 73Z','#403943','none'));
    if(who==='tejo')clothes+=bow(120,196,1,'#c47532')+pair(()=>p('M78 161L51 218L81 222L94 174','#995431')+e(76,201,4,4,honey,ink,2));
    dx=43;
  } else if(bunny){
    back=pair(i=>at(91,86,i===1?-24:-12,p('M-19 8C-35 -52 -20 -84 -5 -84Q19 -86 13 8Z',F)+p('M-10 -1Q-25 -60 -6 -72Q8 -62 4 -1Z','#f6968a','none')));
    head=e(120,126,83,65,F,ink)+p('M43 144Q65 127 96 138Q119 122 144 138Q171 127 197 144Q181 189 120 189Q59 189 43 144',S,'none');
    eyesY=129;nose=145;
    if(who==='brinco')clothes+=p('M85 208H156','none',cream,8)+e(120,206,17,17,honey,ink)+p('M115 204L121 199V214','none',ink,4);
  } else if(frog){
    head=e(120,131,96,59,F,ink)+p('M33 151Q120 176 207 151Q181 189 120 189Q55 189 33 151Z',S,'none');
    head+=pair(()=>e(67,94,37,39,F,ink)+e(67,96,29,30,'#ffffef',ink,2)+e(113,131,2,4,'#396239')+e(34,116,4,6,'#63973f'));
    dx=53;eyesY=96;nose=135;
    if(who==='charca')clothes+=bow(120,200,5,'#ef5945')+pair(()=>e(92,219,4,4,ink));
  } else if(fox){
    back=pair(()=>p('M36 110C34 62 30 11 46 13Q84 25 103 65Z',F)+p('M47 89L48 39Q78 57 81 82Z',cream,ink,2)+p('M34 53Q31 3 49 15L74 32Q46 27 34 53','#593735','none'));
    head=p('M38 116Q36 54 120 50Q202 55 202 116L215 110L209 131L226 133Q188 180 120 193Q52 180 14 133L31 131L25 110Z',F);
    head+=p('M110 145Q120 139 130 145L124 188L120 191L116 188',skin,'none')+pair(()=>p('M120 144Q63 115 30 130L18 135Q52 179 120 191',skin,'none')+p('M25 121L45 132L31 133','#ffedc8','none'));
    front+=pair(()=>p('M74 91L84 86','none',cream,6));
    if(who==='zarza')clothes+=p('M65 182L141 231L175 226L81 169Z','#a85a37')+at(150,207,14,p('M-24 -14H24V14H-24Z',cream)+p('M-23 -13L0 3L23 -13','none','#a17658',2)+e(0,3,5,5,'#eb524b'));
    dx=39;eyesY=116;nose=146;
  } else if(owl){
    head=p('M41 95L30 32Q58 35 82 58Q119 45 158 58Q181 34 210 32L199 95Q236 185 120 194Q4 185 41 95Z',F);
    head+=pair(()=>e(80,124,44,49,S,ink)+e(80,118,36,37,cream,'#a06439',3)+p('M64 64L79 72','none','#ffedd3',6));
    front+=p('M103 140L120 128L137 140L120 160Z',honey)+p('M111 140L120 135','none',cream,3);
    if(who==='ulular')clothes+=bow(120,200,-4,'#d53e49')+e(163,210,12,12,honey,ink)+e(163,210,9,9,cream)+p('M163 203V210L168 213','none',ink,2.4);
    dx=41;eyesY=119;
  } else if(sp==='erizo'){
    back=p('M37 163L10 141L27 129L5 102L30 100L13 69L42 72L35 39L64 47L69 19L94 35L107 10L126 31L151 12L155 43L190 24L187 59L215 54L204 84L231 82L214 111L233 124L204 141L214 155L180 168Q120 205 37 163Z',F);
    back+=pair(()=>e(57,100,23,26,F,ink)+e(57,102,15,16,'#ffb198')+p('M38 85L46 90M68 56L75 67M86 46L92 55','none','#efc693',5));
    head=p('M54 129Q61 63 120 94Q178 63 186 129C230 176 152 193 120 193C88 193 10 176 54 129Z',S);
    eyesY=133;nose=147;
    if(who==='pua')clothes+=pair(()=>p('M120 185L93 208Q59 207 75 167Z',cream))+e(120,211,6,6,pink,ink,2);
  } else {
    back=pair(()=>e(53,68,41,43,F,ink)+e(53,68,29,31,'#ffac98','#b55e64'));
    head=e(120,122,82,70,F,ink)+e(120,155,50,34,S);
  }
  if(who==='zarza'){
    front+=at(112,60,-6,p('M-54 10L-63 -15C-54 -38 55 -38 63 -15L52 11Z','#4762a0')+p('M-61 -9Q0 -21 61 -9','none',honey,4)+p('M-55 7Q0 -6 54 7C60 20 24 24 3 19Q-20 23 -55 18Z','#32334d')+p('M-19 -18H19V5H-19Z',cream)+p('M-19 -18L0 -4L19 -18','none',ink,2)+e(0,-4,4,4,'#e74347'));
  }
  if(acc==='gorra'){
    const c=L.capC||'#79503c';
    front+=p('M48 80C35 0 186 0 192 81Z',c)+p('M117 25Q150 32 148 76M58 67Q66 41 89 36','none','#ffeca444',4)+p('M46 76Q129 50 193 73C208 93 186 95 158 89Q102 75 50 89Z',c)+p('M52 74Q123 55 189 73','none','#df9a55',4)+e(113,24,10,5,'#ac6742',ink)+at(99,50,-8,p('M0 9V-10M0 6L-9 0M0 4L8 -3M0 0L-8 -7','none',honey,4));
  }
  if(acc==='gorro')back+=p('M74 87L67 60C21 37 60 3 90 19C94 -4 142 -4 150 17C191 -1 212 51 175 59L164 85Z',cream)+p('M70 56Q116 43 172 55M101 43L97 29M134 39L137 26','none','#e5be94',4);
  if(acc==='lazo')front+=frog?bow(120,63,0,pink):bow(165,66,21,'#e44466')+e(164,66,4,4,cream);
  if(acc==='cinta')front+=p('M39 98Q115 77 201 98L194 78Q120 58 46 78Z','#f55243')+p('M45 87Q110 70 196 87','none',cream,4)+p('M45 92Q26 68 8 79L28 91L9 102Q19 110 45 92Z','#eb5548');
  if(stripe) clothes+=pair(()=>p('M85 192L88 221M110 197V227M63 212H120','none','#203a3255',5));
  if(who==='espino'){
    front+=pair(()=>p('M71 104Q82 98 92 104','none','#fff6da',6)+e(84,133,26,25,'none','#804127',5)+e(84,133,26,25,'none','#f8ae55',2.4)+p('M63 125Q67 117 74 116','none',cream,2.5)+p('M118 155Q105 150 91 161Q111 171 118 155Z',cream,'#b88359',2))+p('M110 131Q120 127 130 131','none','#bc713c',4);
    clothes+=bow(120,200,-6,'#ba6032')+p('M146 207L160 195L167 208',cream);
  }
  const face=pair(i=>{
    let eye='';
    const x=120-dx,y=eyesY;
    if(happy||blink)eye=p(happy?'M-12 3Q0 -17 12 3':'M-11 0Q0 10 11 0','none',stripe?cream:ink,5);
    else {
      if(stripe)eye+=e(0,0,15,18,cream);
      const r=owl||frog?16:stripe?10:wow?13:10.8;
      const iris=owl||frog?'#ce762c':who==='tejo'?'#4c785c':who==='espino'?'#598196':who==='zarza'||who==='brinco'?'#14777c':who==='lana'?'#984859':'#a45a39';
      if(!stripe&&!frog&&!owl)eye+=e(0,1,r+3,r+6,cream);
      eye+=e(0,0,r,r+4,coal)+e(0,2,r-1.6,r+.6,iris)+e(0,-1,r*.69,r*.9,'#301d29')+e(-3*i,-6,4.6,5,'#fff')+e(4*i,7,2.4,2.4,'#fff8e0');
      if(L.lash)eye+=p('M-8 -7Q-16 -7 -16 -12M-6 -11L-11 -17','none',ink,3.8);
    }
    if(!frog)eye+=at(0,wow?-32:-24,0,p(sad?'M-8 3Q-2 3 8 -6':stripe&&!happy?'M-10 -5L9 2':'M-7 0Q-2 -4 6 -2','none',stripe?cream:ink,stripe?5:3.3));
    return at(x,y,0,eye)+at(61,frog?141:y+22,0,e(0,0,18,10,'url(#cheek)')+p('M-6 2L-3 -3M2 3L5 -2','none','#ffc5ae',2.4));
  });
  let mouth='';
  if(!frog&&!owl){
    mouth=p('M-10 -3C-10 -9 10 -9 10 -3Q9 4 0 6Q-9 4 -10 -3',bunny||sp==='raton'?pink:coal,ink,2)+e(-4,-3,3,1.8,cream)+p('M0 5V11');
    if(fox||bunny||sp==='raton')mouth+=pairLocal('M-25 -1L-42 -5M-26 5L-41 7');
  }
  if(!owl){
    if(wow)mouth+=e(0,18,8,10,coal,ink)+e(0,23,4,2,pink);
    else if(talk||happy)mouth+=p(frog?'M-45 10Q0 17 45 10Q0 60 -45 10Z':'M-16 9Q0 13 16 9Q1 47 -16 9Z','#762f37')+e(0,frog?28:22,frog?13:6,frog?5:3,'#ff9193');
    else mouth+=p(sad?'M-10 15Q0 7 10 15':frog?'M-47 10Q0 31 47 10':'M-14 8Q-9 17 0 11Q9 17 14 8','none',ink,3.4);
  }else if(talk||wow)mouth=e(0,13,9,10,'#773c32',ink);
  if(!who&&['raya','liso'].includes(L.pat))clothes+=bow(120,204,0,L.pat==='raya'?'#186f6d':pink);
  const body=p('M45 215Q52 154 120 155Q189 154 195 215Q129 251 45 215Z',shirt)+pair(()=>e(63,206,4,4,cream)+e(79,218,4,4,cream)+p('M79 219L82 206','none',ink,2.5))+clothes;
  const grad=(name,c)=>`<radialGradient id="${name}" cx=".43" cy=".26" r=".85"><stop stop-color="#fff5ce"/><stop offset=".45" stop-color="${c}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="#bd7956"/></radialGradient>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" stroke-linecap="round" stroke-linejoin="round"><defs>${grad('skin',skin)}${grad('fur',fur)}<radialGradient id="cheek"><stop stop-color="#ff7365"/><stop offset="1" stop-color="#ff886d" stop-opacity=".34"/></radialGradient></defs>${body}${back}${head}${face}${at(120,nose,0,mouth)}${front}${happy?star(22,180,11)+star(214,49,10):''}</svg>`;
  const src='data:image/svg+xml,'+encodeURIComponent(svg).replaceAll("'","%27");
  if(!guest)cache.set(key,src);
  return src;
}
function pairLocal(d){
  const whiskers=p(d,'none','#9a5945',2);
  return whiskers+'<g transform="scale(-1 1)">'+whiskers+'</g>';
}
function petals(){
  return Array.from({length:6},(_,i)=>at(0,0,i*60,e(0,-10,6,9,pink,ink,1.4))).join('')+e(0,0,7,7,honey,ink,2);
}
