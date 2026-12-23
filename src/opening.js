// Primera postal de Migas. Se pinta antes de descargar o analizar el motor, sin WebGL.
(() => {
  const panel=document.getElementById('boot');
  try {
    if(JSON.parse(localStorage.getItem('pantastic-cfg')||'{}').gentle)panel.classList.add('still');
  }catch{ /* El almacenamiento puede estar desactivado. */ }
  // Este aviso existe antes que el módulo del juego, incluso si falla su descarga.
  const label=document.getElementById('kiln-label');
  const retry=panel.querySelector('button');
  retry.onclick=()=>location.reload();
  const stopped=event=>{
    if(panel.classList.contains('out')||panel.dataset.state==='failed')return;
    if(event.target!==panel&&event.target!==window&&event.target?.type!=='module')return;
    panel.dataset.state='failed';
    label.textContent='No se ha podido abrir el obrador';
    const reason=panel.querySelector('p');
    reason.hidden=retry.hidden=false;
    reason.textContent=panel.dataset.problem==='graphics'?
      'No se pudieron iniciar los gráficos 3D. Prueba a abrir el juego en un navegador con WebGL 2.':
      location.protocol==='file:'&&location.pathname.endsWith('/index.html')?
        'Para jugar sin servidor, abre el archivo Pantastic.html.':'Prueba a cargar el juego de nuevo.';
  };
  panel.addEventListener('opening-failed',stopped,{once:true});
  window.addEventListener('error',stopped,true);
  panel.addEventListener('opened',()=>window.removeEventListener('error',stopped,true),{once:true});
  const copies=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
  const place=(id,x,y,s=1,a=0)=>`<use href="#am-${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
  const gradient=(id,colors)=>`<linearGradient id="am-${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
  const shapes=`<svg class="am-defs" width="0" height="0"><defs>
    ${gradient('cream',['fffde9','ffd99c'])}
    ${gradient('front',['77a84e','296748','1e503f'])}
    ${gradient('tiles',['ff9961','e45839','b53d31'])}
    ${gradient('turf',['aecd60','589656','285e50'])}
    ${gradient('cypress',['6cbb74','257468','185354'])}
    ${gradient('cloud-fill',['fffef2','fff0c1'])}
    ${gradient('scarlet',['ff7862','e34437','992f35'])}
    ${gradient('basket',['ffce67','d98140','ac482e'])}
    ${gradient('face',['f6aa6a','ffddaa','ffc18b'])}
    ${gradient('hair',['994734','582a29','3a1c29'])}
    <radialGradient id="am-crust" cx=".35" cy=".2" r=".83">
      <stop stop-color="#fff5a9"/><stop offset=".38" stop-color="#ffce61"/><stop offset=".68" stop-color="#f89735"/><stop offset=".88" stop-color="#d56625"/><stop offset="1" stop-color="#a14022"/>
    </radialGradient>
    <g id="am-spark"><path fill="#fffdf3" d="M0-20Q2-2 15 0Q2 2 0 20Q-2 2-15 0Q-2-2 0-20"/></g>
    <g id="am-cloud">
      <path d="M2 62Q3 45 34 47Q51 11 89 29C108-18 181-19 195 30Q235 20 246 49Q271 47 282 62Q207 79 105 67Q27 75 2 62" fill="url(#am-cloud-fill)"/>
      <path d="M61 48Q74 37 96 44Q104 15 141 17M180 44Q200 34 220 46" fill="none" stroke="#fff" stroke-width="8" opacity=".65"/>
    </g>
    <g id="am-tree"><path fill="url(#am-cypress)" d="M-5-4C-32-14-2-125 9-118S39-18 7-5Z"/>
      <path d="M-9-44Q-6-88 8-111" stroke="#b3d363" fill="none" stroke-width="5"/><path d="M0 5 5-66" stroke="#355a43" stroke-width="5"/></g>
    <g id="am-leaves">
      <path d="M-71 8Q-78-31-40-29Q-47-58-10-66Q22-76 35-41Q70-48 61-16Q79-16 80 10Z" fill="#326e50"/>
      <path d="M-70-9Q-67-36-39-29Q-32-69-5-68Q22-70 35-41Q64-53 65-19Q49-36 27-23Q19-42 2-32Q-16-47-32-15Q-44-27-70-9" fill="#76ad56"/>
      <path d="M-33-46Q-12-79 12-61Q-5-61-9-48Q-16-58-33-46" fill="#c6d45e"/>
      <path d="M-43-13l9 5m21-17 1 7m9-7 6-4m20 19 6-3" stroke="#98c555" stroke-width="5" fill="none"/>
    </g>
    <g id="am-home">
      <path fill="#bf6950" d="M17-55H29V-24H17Z"/><path fill="#ffe6aa" d="M-39 1V-27L-16-48H36V1Z"/>
      <path fill="#d59968" d="M-1 0V-30H37V0Z"/>
      <path fill="#c35a42" d="M-46-24-20-52H22L45-24H-1L-20-43-38-24Z"/>
      <path fill="#f99755" d="M-46-24-20-52H22L24-49H-19L-42-24Z"/>
      <path fill="#3c635a" d="M-27 0V-13A6 6 0 0 1-15-13V0ZM6-17H13V-8H6ZM22-17H29V-8H22Z"/>
      <circle cx="-21" cy="-27" r="4" fill="#a15936"/>
    </g>
    <g id="am-daisy">
      ${copies(7,i=>`<ellipse cy="-9" rx="5.2" ry="8" transform="rotate(${i*360/7})" fill="#fff9de"/>`)}
      <circle r="6.8" fill="#eda135"/><circle cx="-1" cy="-2" r="4.6" fill="#ffda3b"/>
    </g>
    <g id="am-wheat">
      <path d="M0 108Q7 39 0-66" stroke="#dc7a2c" fill="none" stroke-width="6"/>
      <path fill="#f3a12e" d="M3 63Q-8 17-44 17Q-30 47 3 63M4 48Q30 28 37-3Q14 5 4 48"/>
      ${copies(5,i=>[-1,1].map(s=>`<g transform="translate(${s*9} ${-11-i*14}) rotate(${s*39})"><ellipse rx="7" ry="14" fill="#ef982d"/><ellipse cx="-1" cy="-4" rx="6" ry="11" fill="#ffcf4b"/><ellipse cx="-2" cy="-8" rx="3.5" ry="5" fill="#fff399"/></g>`).join(''))}
      <ellipse cy="-85" rx="7" ry="15" fill="#ffdb59"/>
    </g>
    <g id="am-bird"><path d="M-19-6Q-8-7 0 4Q6-8 19-9Q5-3 0 10Q-6 0-19-6" fill="#70443c"/></g>
  </defs></svg>`;
  const skyline=`<svg class="am-horizon" viewBox="0 0 1600 800" preserveAspectRatio="none">
    <path d="M0 450Q160 337 319 462Q476 332 609 460Q706 377 780 462C960 454 1041 270 1240 433Q1390 366 1600 420V800H0Z" fill="#e4a985"/>
    <path fill="#91ab8c" d="M0 449Q177 342 449 516Q607 401 764 510Q824 432 945 469Q1076 347 1223 490Q1424 379 1600 487V800H0Z"/>
    <path d="M0 460Q299 522 449 497T780 541Q1082 405 1465 501L1600 444V800H0Z" fill="#719b73"/>
    <path d="M0 435Q197 397 500 521Q601 570 749 553Q906 481 1129 534Q1360 536 1600 429V800H0Z" fill="#baca67"/>
    <path fill="#efb545" d="M0 506C317 470 635 560 876 564S1233 467 1600 547V800H0Z"/>
    <path d="M0 563Q300 519 786 587Q1093 616 1600 523V800H0Z" fill="#86ac4e"/>
    <path d="M0 507Q427 480 822 600Q1369 468 1600 535V800H0Z" fill="url(#am-turf)"/>
    <path d="M0 622Q234 534 646 614T1600 569V800H0Z" fill="#428555"/>
    <path d="M0 584Q272 559 511 631Q912 713 1600 585V800H0Z" fill="#346f52"/>
    <path d="M0 667C445 541 753 717 1083 652Q1403 576 1600 588V800H0Z" fill="#28594b"/>
  </svg>`;
  const skies=`<div class="am-sun"></div><div class="am-clouds">
    ${[[1,8,27],[72,4,36],[23,28,13],[60,31,16],[-6,35,25],[81,37,29],[32,14,7]].map(([x,y,w],i)=>`<svg style="left:${x}%;top:${y}%;width:${w}%;animation-delay:-${i*2}s" viewBox="0 -6 290 90">${place('cloud',0,3)}</svg>`).join('')}
  </div>
  <svg class="am-birds" viewBox="0 0 260 155">
    ${place('bird',68,54,1.04,-14)}${place('bird',115,29,.7,12)}${place('bird',146,73,.49,9)}
  </svg>`;
  const roofs=`<svg class="am-roofs" viewBox="0 0 1100 140">
    ${[[31,100,1.3],[81,76,.97],[163,79,1.13],[246,82,.8],[326,101,.62],[400,103,.42],[449,109,.34],[503,114,.36],[680,100,.66],[740,90,.47],[795,91,1.05],[851,96,.86],[968,101,1.4],[1060,82,1.1]].map(([x,y,s],i)=>
      (i%2===0?place('tree',x-42*s,y,.83*s):'')+place('home',x,y,s)+place('leaves',x+35*s,y+4,.4*s)).join('')}
  </svg>`;
  const mill=`<svg class="am-mill" viewBox="0 0 600 480">
    <g transform="translate(0 10)">${place('tree',64,320,1.84)}${place('tree',122,320,1.13)}${place('tree',389,317,1.02)}${place('tree',425,330,.7)}</g>
    <g transform="translate(245 170)" stroke-linejoin="round">
      <path d="M-65 157-42-10H42L68 157Z" fill="url(#am-cream)" stroke="#87432e" stroke-width="5"/>
      <path d="M-65 157-42-10H1Q-23 51-20 157" fill="#d88a55" opacity=".6"/>
      <path d="M-53 53H54M-55 71H56" fill="none" stroke="#984a30" stroke-width="6"/>
      <g fill="#cc734a"><path d="M-44 97h19v10h-19zM-30 108h14v9h-14zM29 81h19v8H29zM41 92h9v8h-9z"/></g>
      <path fill="#a6372f" stroke="#733524" stroke-width="5" d="M-61 7Q-44-35-1-68Q42-36 61 7Z"/>
      <path fill="url(#am-tiles)" d="M-23 3Q-25-37 1-64Q38-31 57 3Z"/>
      <path d="M-23-18Q-5-26 39-17M-12-36Q6-39 24-32" stroke="#ff9e57" fill="none" stroke-width="5"/>
      <path d="M-18 159V114A18 18 0 0 1 18 114V159Z" stroke="#974127" fill="#27786e" stroke-width="6"/><path d="M0 101V156M-12 114V153M11 112V154" stroke="#205650" stroke-width="3"/><circle cx="9" cy="128" r="3" fill="#ffda65"/>
      <path fill="#6a3d2c" d="M-83 65H83V75H60L46 90V75H-46V91L-64 75H-83Z"/>
      <path d="M-77 66V40H77V66M-54 66V40M-26 66V40M0 66V40M26 66V40M54 66V40" stroke="#905035" stroke-width="5" fill="none"/>
      <g class="am-wings">${copies(4,i=>`<g transform="rotate(${i*90})">
        <path d="M-4-10V-140H35L32-45L4-30V-8Z" fill="#fff5c3" stroke="#87402a" stroke-width="6"/>
        <path d="M6-135V-36M10-115H31M10-94H31M10-73H28M10-52H28" fill="none" stroke="#e8aa59" stroke-width="4"/>
        <path d="M0 0V-144" stroke="#653021" stroke-width="8"/>
      </g>`)}
      <circle r="21" fill="#643220"/><circle r="15" fill="#e27a36"/><circle cy="-3" r="10" fill="#ffc65d"/><circle cx="-3" cy="-6" r="4" fill="white"/></g>
    </g>
    ${place('home',108,341,1.65)}${place('leaves',26,348,1.45)}${place('leaves',169,344,.65)}${place('leaves',354,348,.72)}
    <path d="M0 327Q254 285 600 413L600 475H0Z" fill="#8fbb50"/>
    <path d="M0 335Q236 300 600 418V480H0Z" fill="url(#am-turf)"/>
    <path d="M214 318C291 318 244 346 342 346S470 381 505 392Q459 353 394 339C343 323 295 332 260 316" fill="#f3cb68"/>
    ${copies(8,i=>`<g transform="translate(${i*30} ${i*i*.06+356})"><rect y="-31" width="12" height="43" fill="#9c552c" rx="4"/><path d="M-1-19H31V-11H-1" fill="#ce8241"/></g>`)}
  </svg>`;
  const bakery=`<svg class="am-shop" viewBox="0 0 620 480">
    ${place('tree',141,351,1.14)}${place('tree',170,349,1.64)}${place('tree',564,346,1.89)}${place('tree',609,343,1.46)}
    <g class="am-puff" fill="#fff7d9">
      <path d="M449 94Q468 91 453 75Q425 53 447 41C473 28 458-8 492-11Q550-18 516 12Q466 21 471 43Q494 56 471 74Q469 91 458 97Z"/>
      <circle cx="533" cy="-31" r="14"/><circle cx="556" cy="-52" r="6"/>
    </g>
    <g stroke="#743c29" stroke-width="6" stroke-linejoin="round">
      <path d="M428 185V74H482V195Z" fill="#d65e38"/>
      <path d="M428 100H482M428 119H482M428 139H482M451 99V119M457 119V139" stroke="#ffae72" stroke-width="4"/>
      <rect x="420" y="67" width="70" height="23" rx="6" fill="#b84c36"/>
      <path fill="#e2924e" d="M208 210 345 106 509 197V356H208Z"/>
      <path fill="url(#am-cream)" stroke="none" d="M217 201H493V349H217Z"/>
      <path d="M196 211 248 116H456Q475 120 525 211Z" fill="url(#am-tiles)"/>
      ${copies(4,i=>`<path d="M${252-i*12} ${122+i*22}H${452+i*13}" stroke="#ffb05e" stroke-width="6" stroke-dasharray="30 4"/>`)}
      <path d="M185 213H531" stroke-width="19"/><path d="M186 209H531" stroke="#d27338" stroke-width="10"/>
      <path d="M216 228H506M220 246V349M497 246V348M215 342H504" stroke="#995131" stroke-width="11"/>
      <path d="M322 354V280A36 36 0 0 1 394 280V354Z" fill="#36877c" stroke-width="9"/>
      <path fill="#ffda73" d="M333 291V280A25 25 0 0 1 383 280V291Z"/>
      <path d="M357 254V292M330 315H385M330 342H385" stroke-width="4"/><circle cx="377" cy="308" r="6" fill="#ffe185"/>
      ${[239,415].map(x=>`<g transform="translate(${x} 259)">
        <rect width="63" height="62" rx="8" fill="#ffb03d"/><path d="M5 5H56L6 47Z" fill="#fff18c" stroke="none"/>
        <path d="M32 0V62M1 27H60M-6 63H69" stroke-width="7"/>
        <path d="M-6 62Q3 46 15 50Q28 34 39 48Q58 39 67 62" fill="#ec8633" stroke-width="3"/>
      </g>`).join('')}
      <path d="M195 242 217 201H498L520 242V249Q504 266 488 249Q472 266 456 249Q440 266 424 249Q408 266 392 249Q374 266 358 249Q341 266 324 249Q308 266 292 249Q276 266 260 249Q244 266 228 249Q209 266 195 249Z" fill="#db4233"/>
      ${copies(5,i=>`<path d="M${228+65*i} 247l${16-7*i}-43h28l${-12+7*i} 43q-16 16-32 0Z" stroke="none" fill="#fff5d5"/>`)}
      <path fill="#7f3924" d="M276 185Q282 128 357 124Q433 124 441 185V207H276Z"/>
      <path fill="#aa5332" d="M285 183Q303 136 355 136T433 184V199H285Z" stroke="#ecac53"/>
      <g transform="rotate(-9 358 171)">
        <path d="M303 179Q302 157 343 152C392 144 416 159 411 175C407 197 304 198 303 179Z" fill="#ffb43c"/>
        <path d="M326 159Q337 160 343 171M350 155Q361 158 365 168M377 154Q389 158 391 168" fill="none" stroke="#fff7bb" stroke-width="8"/>
      </g>
    </g>
    ${place('leaves',175,361,.89)}${place('leaves',556,354,1.22)}
    <path d="M0 433Q304 299 620 344V482H0Z" fill="url(#am-turf)"/>
    <path d="M365 341Q297 347 340 366T281 407Q399 389 372 367T384 340" fill="#f5c773"/>
  </svg>`;
  // El correo del cielo lleva una hogaza que flota sobre las casas.
  const pan=`<g stroke="#58262a" stroke-width="5">
    <g transform="translate(250 421)">
      <path d="M-58 91Q-55 23 0 25T60 93" fill="#fff3cd"/>
      <path d="M-32 58Q-15 76 9 59L39 81-22 98Z" fill="#e64433"/>
      <g transform="rotate(-7)">
        <path d="M-77-5Q-69-90 4-77C85-90 102 20 61 47Q26 69-22 52Q-92 59-77-5Z" fill="url(#am-hair)"/>
        <circle cx="-49" cy="-61" r="31" fill="url(#am-hair)"/>
        <path d="M-69-58Q-69-79-46-82" stroke="#cf7951" stroke-width="6" fill="none"/>
        <path d="M-59 13C-91 1-81 41-53 34Q-28 68 13 61Q62 55 65 21C89 16 80-9 64-5L51-42-46-47Z" fill="url(#am-face)"/>
        <g fill="#f58977" stroke="none"><ellipse cx="-38" cy="31" rx="14" ry="9"/><ellipse cx="46" cy="24" rx="13" ry="9"/></g>
        <path d="M-46 27l5-3m2 6 6-4m71-4 5-4m3 4 5-4" stroke="#ffce96" stroke-width="3"/>
        <g fill="#421f2b" stroke-width="3.3">
          <g class="am-eyes">
            ${[-24,31].map(x=>`<g transform="translate(${x} 12)"><ellipse rx="11" ry="15"/><ellipse cy="7" rx="7" ry="5" fill="#a95437" stroke="none"/><circle cx="-4" cy="-8" r="4.8" fill="white" stroke="none"/><circle cx="4" cy="2" r="2" fill="#fff4c4" stroke="none"/></g>`).join('')}
            <path d="M-32 3-39 0M40 1 46-3" stroke-width="4"/>
          </g>
          <path d="M-6 33Q4 38 14 31Q14 45 4 46Q-4 46-6 33Z"/>
          <path d="M-1 41Q5 36 11 39Q4 48-1 41" fill="#ff7980" stroke="none"/>
        </g>
        <path d="M1 22Q4 18 7 21" stroke="#d57e53" fill="none" stroke-width="3"/>
        <path d="M-64 23Q-86-45-32-66Q35-97 67-30Q74-8 63 21Q59-14 40-28Q30-19 0-19Q13-26 8-38Q-17-10-47-10Q-32-14-26-26Q-49-25-64 23Z" fill="url(#am-hair)"/>
        <path d="M-9-52Q-15-39-29-35M-9-44-19-34M23-47Q39-46 48-36" fill="none" stroke="#ce7544" stroke-width="5"/>
        <path d="M-76-15Q-73-87-6-85Q67-83 71-21Q54-59 6-61Q-56-65-76-15Z" fill="url(#am-scarlet)"/>
        <path d="M-28-76Q-37-107-55-93Q-72-76-33-71Q-13-118 6-87Q14-76-28-76Z" fill="#ef4732"/>
        <circle cx="-28" cy="-78" r="9" fill="#ff7049"/>
        <g fill="#fff3be" stroke="none"><circle cx="-46" cy="-63" r="4.7"/><circle cx="1" cy="-73" r="4.7"/><circle cx="31" cy="-64" r="4"/><circle cx="52" cy="-50" r="3.6"/><circle cx="-50" cy="-87" r="3.5"/></g>
      </g>
    </g>
    <g class="am-wave">
      <path d="M198 496Q133 452 160 440Q186 421 216 484Z" fill="#fff8d8"/>
      <path d="M158 453C130 442 139 412 148 418Q153 395 166 411Q181 400 180 425Q196 410 189 434Q187 449 173 453Z" fill="#ffcd9b"/>
      <path d="M162 466 187 449" stroke="#d9a876" stroke-width="5"/>
    </g>
  </g>`;
  const balloon=`<svg class="am-balloon" viewBox="0 0 500 600">
    <defs>
      <path id="am-boule" d="M38 169C35 79 124 23 259 22C391 22 464 93 460 180Q459 242 405 271Q241 337 84 265Q37 239 38 169Z"/>
      <clipPath id="am-crust-cut"><use href="#am-boule"/></clipPath>
      <pattern id="am-weave" width="36" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H36M0 8H36M0 0V8M18 8V16" stroke="#803822" stroke-width="3" fill="none"/><path d="M2 3H31M22 11H34M1 11H13" stroke="#fff499" stroke-width="2.8"/></pattern>
    </defs>
    <g fill="none" stroke="#713626" stroke-width="7">
      <path d="M87 230Q87 385 188 536M410 226Q414 414 319 533M158 251 197 514M344 252 309 508"/>
      <path d="M91 245Q90 388 184 527M414 244Q412 400 324 533" stroke="#ffbd58" stroke-width="2.9"/>
    </g>
    <path d="M76 183Q34 248 70 282T179 330Q257 353 336 327T438 282Q461 259 426 180Z" fill="url(#am-scarlet)" stroke="#743028" stroke-width="7"/>
    <path d="M91 265Q99 327 152 312Q192 352 251 328Q302 354 346 310Q400 330 416 266" stroke="#76292b" stroke-width="10" fill="none"/>
    <path d="M80 233Q138 229 144 261Q144 309 105 307Q69 298 69 271M197 272H298Q292 352 249 337Q196 342 197 272M353 259H427Q426 304 384 309Q345 304 353 259" fill="url(#am-cream)" stroke="#a94a2f" stroke-width="5"/>
    <use href="#am-boule" y="12" fill="#8f3d1c" stroke="#722c1e" stroke-width="10"/>
    <use href="#am-boule" fill="url(#am-crust)" stroke="#8c3d21" stroke-width="7"/>
    <g clip-path="url(#am-crust-cut)">
      <path d="M25 181Q62 280 248 271Q418 274 466 174L450 269L230 323L34 271Z" fill="#b45426" opacity=".53"/>
      <path d="M28 202Q72 296 272 283Q419 277 471 201" fill="none" stroke="#ffb448" stroke-width="7"/>
      <path d="M59 134Q79 55 215 36M81 148Q99 97 120 88" stroke="#fff4b1" stroke-width="13" opacity=".75" fill="none"/>
      ${[0,1,2].map((i)=>`<g transform="translate(${143+i*101} ${i===1?22:47}) rotate(${-8+i*12})">
        <path d="M2-6Q-75 61-28 147Q-14 164 5 163Q-11 84 51 3Z" fill="#bc561d" opacity=".71"/>
        <path d="M0-12Q-69 56-23 142Q-9 165 12 156C-2 86 31 63 55 3Z" fill="#ffe5a0"/>
        <path d="M16-8C-22 36-43 105-2 145Q-7 74 53 5Z" fill="#fff6c1"/>
        <path d="M-9 7Q-52 63-28 119" stroke="#ffd574" stroke-width="6" fill="none"/>
      </g>`).join('')}
      ${copies(46,i=>`<ellipse cx="${58+(i*59)%386}" cy="${181+(i*31)%82}" rx="${i%4+1}" ry="${i%3+1}" fill="${i%3?'#ae4e18':'#ffe899'}" opacity=".55"/>`)}
      <g stroke="#ffecad" stroke-width="8"><path d="M83 183l10-6m41 22 8 3m39 12 8-6m65 5 13 5m37-15 10-6m72-24 9 10m8-47 8-5"/></g>
    </g>
    <path d="M57 225Q80 286 146 277Q183 329 250 296Q306 330 354 276Q421 286 444 222" stroke="#813e27" stroke-width="12" fill="none"/>
    <path d="M57 222Q80 283 146 274Q183 326 250 293Q306 327 354 273Q421 283 444 219" stroke="#ffdb6b" stroke-width="6" fill="none"/>
    ${[[146,274],[250,293],[354,273]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="#faaf30" stroke="#933f1f" stroke-width="4"/><circle cx="${x-2}" cy="${y-3}" r="5" fill="#fff9af"/>`).join('')}
    <g transform="translate(122 360) rotate(-17)">
      <path d="M5 0Q-25 16-52 4T-114 21L-86 26-87 45Q-77 21-45 28T12 9" fill="#e44338" stroke="#85292a" stroke-width="4"/>
      <path d="M-41 7Q-55 14-50 26L-34 28Q-43 15-32 10" fill="#fff5be"/>
    </g>
    ${pan}
    <path d="M158 484H344L318 568Q314 582 297 582H204Q184 582 181 566Z" fill="url(#am-basket)" stroke="#692822" stroke-width="8"/>
    <path d="M165 495H337L318 564Q317 575 302 578H202Q186 578 185 562Z" fill="url(#am-weave)" opacity=".6"/>
    <rect x="144" y="474" width="211" height="25" rx="12" fill="#f3a347" stroke="#713125" stroke-width="7"/>
    <path d="M156 482H342" stroke="#ffdf79" stroke-width="6"/>
    <path d="M211 477H292V517L252 552L211 522Z" fill="url(#am-scarlet)" stroke="#8a3230" stroke-width="6"/>
    <path fill="#ffe976" d="m250 485 8 15 18 3-13 12 3 16-16-8-16 8 3-16-12-12 18-3Z"/>
    <path d="M289 485C274 479 282 452 296 458Q310 447 316 465Q329 467 321 482Q311 490 302 483Q293 490 289 485Z" stroke="#662b29" stroke-width="5" fill="#ffd7a3"/>
    <g class="am-sparks">${place('spark',26,111,1)}${place('spark',454,58,.93)}${place('spark',481,78,.52)}${place('spark',439,347,.81)}${place('spark',55,441,.87)}</g>
  </svg>`;
  const meadow=`<svg class="am-meadow" viewBox="0 0 1600 300" preserveAspectRatio="none">
    <path d="M0 74Q196 38 448 117Q597 167 790 163Q1069 177 1234 96Q1389 25 1600 94V300H0Z" fill="#538b44"/>
    <path d="M0 94C427 58 386 182 800 162Q1105 170 1280 105T1600 107V300H0Z" fill="url(#am-front)"/>
    <path fill="#205348" d="M0 148Q421 113 797 270Q1258 128 1600 177V300H0Z"/>
    <path fill="#1d493f" d="M0 215Q417 185 797 302Q1258 163 1600 243V300H0Z"/>
    ${copies(56,i=>{
      const x=(i*463)%1577,y=95+((i*i*39+6)%79)+Math.sin(x/1600*Math.PI)*78;
      if(x>517&&x<1083)return '';
      return `<g transform="translate(${x} ${y}) scale(${1+i%3*.36})">
        <path d="M-6 2l-5-7M1 0l3-9" opacity=".6" stroke="#a9c74e" stroke-width="4"/>
        ${i%2?'':'<circle cx="7" cy="-4" r="3" fill="#ffdb72"/><circle cx="-8" cy="-11" r="2.8" fill="#fff2bc"/>'}</g>`;
    })}
    </svg>`;
  const garden=side=>`<svg class="am-field ${side}" viewBox="0 0 640 290" preserveAspectRatio="xMinYMax meet">
    ${place('leaves',202,252,1.3)}${place('leaves',473,299,1.8)}${place('leaves',9,210,2.1)}
    ${place('wheat',38,152,1.34,6)}${place('wheat',120,167,1.55,27)}${place('wheat',145,179,.9,45)}
    <path d="M-20 142Q69 157 91 217Q152 153 212 235Q316 170 382 242Q455 196 513 280Q629 241 656 317H-20Z" fill="#215844"/>
    ${[[36,246,1.9],[106,220,1.1],[167,260,1.6],[255,245,.67],[321,267,1.07],[471,259,.8],[534,274,.63]].map(([x,y,k])=>place('daisy',x,y,k,x)).join('')}
    <path d="M2 193q60 0 78 28M83 286q2-36 33-41m251 45q30-50 72-37m-30 38q6-17 57-12M195 235l-21-26m28 11 4-13m82 6 7 19" fill="none" stroke="#82b849" stroke-width="12"/>
    ${copies(18,i=>`<circle r="${i%4+2}" cx="${(i*111)%573}" cy="${201+i%7*14}" fill="#ffdd69"/>`)}
  </svg>`;
  document.getElementById('morning').innerHTML=shapes+skies+skyline+roofs+mill+bakery+meadow+garden('west')+garden('east')+balloon;
})();
