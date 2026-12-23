// Ilustraciones en tinta, impresas en el propio papel. Sin texturas externas.
const svg=(w,h,paths,cls='')=>`<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const both=paths=>paths+`<g transform="translate(300 0) scale(-1 1)">${paths}</g>`;
const wheat=`<path stroke="#b97633" stroke-width="2.8" d="M0 0Q-4-26 1-59"/>${repeat(4,i=>`<g transform="translate(${-2+i*.33} ${-11-i*11})"><path d="M1 0Q-10-1-11-14Q1-11 1 0M2-4Q2-16 13-16Q12-7 2-4" fill="${i%2?'#f7b347':'#ffd36a'}" stroke="#b46b30" stroke-width="1.3"/></g>`)}<path d="M0-51Q-4-60 2-68Q9-58 0-51" fill="#ffce55" stroke="#bf6e39" stroke-width="1.2"/>`;
const daisy=`<g>${repeat(8,i=>`<ellipse cy="-7" rx="3.6" ry="6.8" fill="#fffcda" transform="rotate(${45*i})"/>`)}<circle r="5.6" fill="#efa631"/></g>`;
const spark='<path d="M0-11Q1-1 8 0Q1 1 0 11Q-2 2-8 0Q-1-1 0-11" fill="#fffbd0"/>';
export const grain=svg(38,42,`<g transform="translate(9 40) rotate(29) scale(.61)">${wheat}</g>`);
export const envelope=svg(52,42,`<g stroke="#713928" stroke-width="2.3"><rect x="3" y="6" width="46" height="32" fill="#f3cf95" rx="5"/><path d="M4 35L20 20H32L48 35" fill="#ffedd1"/><path d="M5 8L22 23Q26 26 30 23L47 8" fill="#fff7df"/><path fill="#de5640" d="M26 30Q12 21 21 17Q24 16 26 19Q29 15 33 18Q38 22 26 30Z"/></g>`);
export const seal=svg(80,90,`<path fill="#922e24" d="M16 56L9 87 27 81 37 89 43 63 58 87 64 76 77 78 62 47Z"/>
  <path d="M39 4C51 4 50 9 60 11S76 20 74 31Q82 42 73 51Q72 64 59 64Q51 76 38 70Q23 77 17 64Q2 60 7 47Q-2 39 5 27Q4 14 20 13Q21 5 39 4" fill="#b2382e" stroke="#8c2c26" stroke-width="3"/>
  <circle cx="40" cy="37" r="31" fill="#e05237" stroke="#fd8e64" stroke-width="3"/><circle cx="40" cy="37" r="25" fill="#bf302b" stroke="#872e26" stroke-width="2"/>
  <g transform="translate(31 56) rotate(25) scale(.59)">${wheat}</g>`,'wax');
export const hills=svg(200,62,`<g class="tiny-clouds" fill="#fffdf0"><path d="M-3 21h53q0-9-11-8Q32-4 17 11Q6 9-3 21M136 17h59q0-10-12-8Q171-4 160 9Q143 6 136 17"/></g>
 <path fill="#73a89e" d="M0 32Q46 18 98 32Q150 10 200 24V62H0Z"/><path fill="#9ab963" d="M0 24Q74 35 132 41L200 21V62H0Z"/>
 <path fill="#567f55" d="M0 38Q32 24 83 45Q124 32 200 31V62H0Z"/><path fill="#fac464" d="M0 48Q40 34 106 54Q165 30 200 39V62H0Z"/>
 <g fill="#275f54"><path d="M19 48q-7-7 1-27q8 20 1 27M30 46q-5-7 1-19q7 13 0 19M174 43q-9-2-1-25q9 21 1 25M183 44q-5-4 0-17q6 13 0 17"/></g>
 <g transform="translate(144 27)"><path d="M-9 14L-5-1H5L9 14Z" fill="#fff2c4"/><path d="M-7 0L0-7 7 0Z" fill="#ad4835"/><path d="M-2 14v-5q2-4 4 0v5" fill="#6a4330"/>
 <g class="sky-wings">${repeat(4,i=>`<path d="M0 0V-16H3L2-3Z" fill="#fff6cd" stroke="#925634" stroke-width=".8" transform="rotate(${i*90+18})"/>`)}</g><circle r="2" fill="#793628"/></g>
 <path d="M0 53Q55 39 118 54T200 41V68H0" fill="#739050"/>`,'tiny-hills');

// Hogaza, con las gafas de leer y el pan aún caliente.
export const granny=svg(300,314,`<defs>
 <linearGradient id="hhair" x2=".2" y2="1"><stop stop-color="#fff5df"/><stop offset="1" stop-color="#c5a898"/></linearGradient>
 <radialGradient id="hskin" cx=".46" cy=".35" r=".66"><stop stop-color="#ffe2b7"/><stop offset=".81" stop-color="#f8b988"/><stop offset="1" stop-color="#ed966e"/></radialGradient>
 <linearGradient id="hloaf" x2=".14" y2="1"><stop stop-color="#ffe799"/><stop offset=".45" stop-color="#efac49"/><stop offset=".82" stop-color="#d0762c"/><stop offset="1" stop-color="#9d4321"/></linearGradient>
 </defs>
 <circle cx="150" cy="161" r="134" fill="#f9ce79" stroke="#fff5d8" stroke-width="8"/>
 <circle cx="150" cy="161" r="127" stroke="#fff9dc" stroke-width="2.4" stroke-dasharray="1 7"/>
 ${both(`<g transform="translate(53 81)">${spark}</g><g transform="translate(31 149) scale(.6)">${spark}</g>
 <path fill="#598567" d="M62 243Q14 236 9 199Q46 200 62 243M56 265Q13 272 4 245Q44 239 56 265"/>
 <g transform="translate(61 274) rotate(-23) scale(1.48)">${wheat}</g>`)}
 <g stroke="#673829" stroke-width="4">
 <path fill="#489285" d="M57 259Q57 205 116 188H184Q243 205 243 259Q157 334 57 259Z"/>
 <path fill="#fff6da" d="M107 202L121 191H182L201 205L190 242H112Z"/>
 <g transform="rotate(-6 150 140)">
 <ellipse cx="149" cy="48" rx="47" ry="40" fill="url(#hhair)"/>
 <path d="M110 33Q105 6 150 9C164 10 164 30 174 32M133 15Q138 36 168 41" stroke="#af9084" stroke-width="3"/>
 <path d="M105 54Q140 29 194 51L194 64H106Z" fill="#c64532"/>
 <path d="M62 174C17 133 50 58 106 51Q153 24 204 54Q285 74 238 174" fill="url(#hhair)"/>
 ${both(`<ellipse cx="66" cy="152" rx="18" ry="22" fill="#f6af83"/><circle cx="59" cy="176" r="7" fill="#ffcf63" stroke-width="2.7"/>`)}
 <path fill="url(#hskin)" d="M65 138Q62 67 150 67Q238 67 235 138Q239 173 213 193Q157 231 88 194Q60 178 65 138Z"/>
 <path fill="url(#hhair)" d="M56 144Q31 102 73 72Q119 28 184 54Q248 54 252 126Q248 140 237 143Q229 99 170 81Q161 107 109 111Q93 111 86 103Q70 109 66 137Z"/>
 <path d="M75 91Q98 67 133 64M145 64l5-1M177 66q46 6 57 31" stroke="#fffdf1" stroke-width="6"/>
 <path d="M112 98Q151 93 161 69M197 79Q221 86 232 110" stroke="#c2a395" stroke-width="3"/>
 ${both(`<path d="M90 123q12-9 23-5" stroke="#8c5944" stroke-width="4"/>
 <ellipse cx="91" cy="165" rx="19" ry="11" fill="#f38071" stroke="none"/>
 <path d="M93 149Q102 137 113 148" stroke-width="5"/>
 <path d="M62 135L76 141" stroke="#952e31" stroke-width="6"/>
 <ellipse cx="104" cy="147" rx="31" ry="26" fill="#fffdf0" fill-opacity=".08" stroke="#9c3534" stroke-width="6"/>
 <path d="M82 142q1-9 14-13" stroke="#fffdf1" stroke-width="4"/>`)}
 <path d="M135 145Q149 136 165 145" stroke="#9c3534" stroke-width="5"/>
 <ellipse cx="150" cy="158" rx="8" ry="5" fill="#ed9470" stroke="none"/>
 <path d="M136 172Q150 179 164 172Q162 193 150 193Q139 192 136 172Z" fill="#973733" stroke-width="3"/>
 <path d="M143 185q7-6 14 0q-6 9-14 0" fill="#ff9485" stroke="none"/>
 <g transform="translate(211 67) rotate(19) scale(1.45)" stroke="none">${daisy}</g></g>
 <path d="M60 269Q41 249 63 224L110 244L95 281Q70 284 60 269M239 269Q259 248 237 224L190 244L205 281Q235 284 239 269" fill="#55a395"/>
 <path d="M77 265Q73 212 144 211Q226 211 223 263Q222 293 153 294Q85 294 77 265Z" fill="url(#hloaf)"/>
 ${repeat(3,i=>`<path transform="translate(${110+i*34} ${i===1?216:221}) rotate(19)" d="M0 0Q24 10 23 32Q3 26 0 0" fill="#ffe4a0" stroke="#ce752d" stroke-width="2"/>`)}
 ${both(`<path d="M62 259Q77 242 86 253Q87 260 98 266Q108 281 93 286Q70 287 62 272Z" fill="#ffd1a0" stroke-width="3.6"/><path d="M70 264L76 270M79 260L86 268" stroke="#cb724f" stroke-width="2.4"/>
 <g transform="translate(48 265) scale(1.17)" stroke="none">${daisy}</g>`)}
 </g>
 <g stroke="#fffbeb" stroke-width="3"><path d="M24 113h10m-5-5v10M263 124h13m-7-7v14"/></g>`,'granny');


export function stationery(lines,title,kind,action){
  const family=kind==='hogaza', first=family||lines[0].endsWith(':'), signed=family||lines.at(-1).startsWith('—');
  const from=family?'Abuela Hogaza':signed?lines.at(-1).replace(/^—\s*/,''):'El obrador';
  const art=family?granny:`<div class="folded">${envelope}</div>`;
  return `<div class="stationery">
    <aside class="sender"><div class="flourish">${grain}<span>Desde Migas</span>${grain}</div>
    ${art}<b>${from}</b><span class="thread-heart">♥</span></aside>
    <div class="written"><div class="postmark">${envelope}<h2>${title}</h2></div>
    <div class="letter" tabindex="0">${lines.map((l,i)=>`<p class="${first&&!i?'salutation':signed&&i===lines.length-1?'signoff':''}">${l}</p>`).join('')}</div>
    <footer>${seal}<button class="btn main">${action}<span aria-hidden="true"> ›</span></button></footer></div></div>`;
}

export const basket=svg(180,116,`<ellipse cx="93" cy="99" rx="66" ry="7" fill="#bc733a" opacity=".17"/>
<g stroke="#713925" stroke-width="3">
<path d="M37 49L51 89Q54 98 93 98T133 89L146 49" fill="#e69a49"/>
<path d="M50 72Q91 83 135 72M54 85Q97 96 130 85M61 62L69 94M79 62L83 97M99 62L98 97M119 62L112 95" stroke="#ad5928" stroke-width="3.6"/>
<path d="M42 54L50 76L59 86L66 82L74 88L83 80L90 84L101 54" fill="#fff1d2"/>
<path d="M55 60L64 80M68 58L78 80M85 62L86 77M55 71L91 69" stroke="#ec6350" opacity=".8" stroke-width="6"/>
<path d="M35 46Q98 52 146 46C152 46 154 56 145 57Q88 64 37 57C30 56 28 46 35 46Z" fill="#ffca71"/>
<path d="M60 51C63 -6 119 -6 123 51" stroke-width="11"/><path d="M60 51C63 -6 119 -6 123 51" stroke="#f4b65b" stroke-width="6"/>
<circle cx="60" cy="52" r="5" fill="#ffde8a"/><circle cx="123" cy="52" r="5" fill="#ffde8a"/>
<path d="M119 39Q117 15 105 27Q100 36 119 39Q115 19 131 15Q138 36 119 39Z" fill="#68b59a"/>
<path d="M153 63Q151 73 145 74Q153 75 153 85Q154 75 162 74Q154 73 153 63M34 14Q33 24 26 25Q33 27 34 36Q35 26 43 25Q34 24 34 14" stroke="#dc9238" fill="#ffda67" stroke-width="2"/></g>`,'empty-basket');


export const purse=svg(72,66,`<g stroke="#71351c" stroke-width="2.6">
<path fill="#92502a" d="M17 25L12 9Q14 5 24 11L31 5L39 12Q50 2 50 11L45 25Z"/>
<path fill="#d48039" d="M18 22Q-12 58 26 60Q74 63 45 22Z"/>
<path fill="#ffb951" stroke="none" d="M10 44Q14 30 23 26L37 27Q16 28 16 48Q9 51 10 44"/>
<path fill="#ffdb78" d="M15 20L47 18Q54 22 46 25L17 27Q11 25 15 20Z"/>
<circle cx="48" cy="43" r="20" fill="#d17c28"/><circle cx="46" cy="40" r="19" fill="#ffd557"/>
<circle cx="46" cy="40" r="14" stroke="#dc8821" fill="#ffbc27"/>
<path d="M46 30L49 37L56 40L49 43L46 50L43 43L36 40L43 37Z" stroke="#ffed92" fill="#fff3c4"/>
<path d="M33 31Q39 23 48 24" stroke="white"/><path d="M58 6Q57 13 52 14Q58 15 58 22Q59 15 64 14Q59 13 58 6" fill="#fff2a1" stroke="#b9631e" stroke-width="1.5"/></g>`,'purse');
export const medal=svg(66,78,`<path d="M16 42L7 73L22 68L29 76L34 50L39 76L45 67L58 72L50 42" stroke="#782d22" stroke-width="2.4" fill="#d85239"/><path d="M17 64L23 45M49 64L42 45" stroke="#ffb867" stroke-width="3"/>
<g fill="#f3a528" stroke="#a75420" stroke-width="2">${repeat(12,i=>`<circle cx="33" cy="11" r="8" transform="rotate(${30*i} 33 32)"/>`)}</g>
<circle fill="#ffdc71" cx="33" cy="32" r="25"/><circle fill="#22685e" stroke="#fff4b1" stroke-width="3" cx="33" cy="32" r="21"/>
<path d="M12 23Q15 16 21 13" stroke="white" stroke-width="3.3"/>`,'medal');


// El rótulo del obrador lleva la misma espiga y las margaritas de la carta.
// El pan va sobre una escarapela dorada que en los envíos sostiene el globo.
const roll=`<defs>
  <radialGradient id="bun-honey" cx=".43" cy=".2" r=".8">
    <stop stop-color="#ffe599"/><stop offset=".54" stop-color="#ffb747"/>
    <stop offset=".85" stop-color="#e57b22"/><stop offset="1" stop-color="#a7471d"/>
  </radialGradient>
  <radialGradient id="bun-blush"><stop stop-color="#ff7a56"/><stop offset="1" stop-color="#f06149" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="rotate(-7 90 89)">
   <path d="M37 99C37 65 62 47 91 47C124 47 144 68 144 99Q144 125 90 126Q36 125 37 99Z" fill="#803619" stroke="#74331e" stroke-width="4"/>
   <path d="M37 95C37 64 62 44 91 44C124 44 144 66 144 96Q144 122 90 122Q36 121 37 95Z" fill="url(#bun-honey)" stroke="#77321e" stroke-width="3.8"/>
   <path d="M44 82Q47 64 67 55M73 53l5-1" stroke="#fff4bc" stroke-width="4"/>
   ${[[-20,4],[0,0],[20,4]].map(([x,y])=>`<g transform="translate(${89+x} ${51+y}) rotate(-32)">
     <path d="M0 0Q-10 10-1 23Q8 10 0 0Z" fill="#9a451c" stroke="#b65c24" stroke-width="3"/>
     <path d="M-1 2Q-8 12-1 23Q3 10-1 2Z" fill="#fff5c3"/>
   </g>`).join('')}
   ${[64,117].map(x=>`<g transform="translate(${x} 88)">
     <ellipse cy="12" rx="14" ry="9" fill="url(#bun-blush)"/>
     <ellipse rx="5" ry="6.8" fill="#50271d"/><circle cx="-1" cy="-2.5" r="1.85" fill="#fffde1"/>
     <path d="M-5 10l-2 3M1 10l-2 3" stroke="#ffdaa3" stroke-width="2.1"/>
   </g>`).join('')}
   <path d="M81 93Q91 96 100 93Q91 113 81 93Z" stroke="#642c1a" fill="#773523" stroke-width="3"/>
   <path d="M86 99Q91 96 96 99Q91 104 86 99" fill="#ff9781"/>
   <path stroke="#fff2b0" stroke-width="2.7" d="M49 89l1-2m4-8 2-1m77 6-1-2m-5-8-2-2"/>
 </g>
 <g class="bread-steam" stroke="#fffbe1" stroke-width="4">
   <path d="M74 39C62 29 81 29 70 17"/><path d="M91 34C80 23 99 24 90 10"/><path d="M107 38C100 30 115 25 107 20"/>
 </g>`;
const sprout=`<path d="M27 89Q8 71 9 98Q9 116 40 127Q9 117 12 128Q24 149 64 144L86 143Z" fill="#32715c" stroke="#603722" stroke-width="3"/>
 <path d="M42 126Q18 119 11 91M65 139Q31 139 18 128" stroke="#a3bf6d" stroke-width="3.5"/>
 <g transform="translate(59 139) rotate(-23) scale(1.05)">${wheat}</g>
 <g transform="translate(74 143) rotate(-52) scale(1.03)">${wheat}</g>
 <g transform="translate(45 137) scale(.93)">${daisy}</g>`;
export function dayMedallion(balloon=''){
  return svg(180,164,`<defs>
   <linearGradient id="dawn-sky" x2=".14" y2="1"><stop stop-color="${balloon?'#60c4ce':'#ffb32f'}"/><stop offset="1" stop-color="#fff3ba"/></linearGradient>
  </defs>
  <circle cx="90" cy="85" r="69" fill="#bb5e29" stroke="#6b331b" stroke-width="4"/>
  <circle cx="90" cy="81" r="68" fill="url(#dawn-sky)" stroke="#fff5d2" stroke-width="5"/>
  ${repeat(18,i=>`<path transform="rotate(${i*20} 90 81)" fill="#fff6c1" opacity=".36" d="M90 81L83 17H97Z"/>`)}
  <circle cx="90" cy="81" r="63" stroke="#fffbde" stroke-dasharray="3 5" stroke-width="2"/>
  ${balloon?`<g class="day-flight" transform="translate(46 16)"><g>${balloon}</g></g>`:roll}
  ${sprout}<g transform="translate(180 0) scale(-1 1)">${sprout}</g>
  <path d="M90 141Q53 112 57 133L53 150Q60 160 90 145Q119 160 126 150L122 133Q124 113 90 141Z" fill="#d34937" stroke="#7d321d" stroke-width="3"/>
  <path d="M61 132Q73 129 83 139M98 139Q112 130 118 132" stroke="#ff9371" stroke-width="4"/>
  <circle cx="90" cy="143" r="11" fill="#ffbf3e" stroke="#783521" stroke-width="3.2"/>
  <circle cx="87" cy="139" r="3" fill="#fff8b4"/>
  ${[[20,42,1.1],[39,19,.65],[151,31,1.15],[166,61,.65]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="day-glint" stroke="#d77a2d" stroke-width="1.6">${spark}</g></g>`).join('')}`,'day-emblem');
}
