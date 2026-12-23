// Carteles pintados para la Verbena. Los mismos paisajes se usan en las partidas.
const cloud=(x,y,k=1)=>`<g fill="#fffbea" transform="translate(${x} ${y}) scale(${k})"><rect y="-9" width="104" height="23" rx="12"/><circle cx="33" cy="-8" r="19"/><circle cx="60" cy="-13" r="23"/><circle cx="76" cy="-6" r="15"/></g>`;
const tree=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0l3-58h4L6 0" fill="#795435"/><path d="M0-29Q-49-33-16-95Q0-130 19-93Q48-36 0-29" fill="#2f7356"/><path d="M-20-65Q-12-105 3-99" stroke="#90b968" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
const cottage=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect x="-47" y="-62" width="94" height="62" rx="5" fill="#fff2c3"/><rect x="22" y="-88" width="12" height="44" fill="#8d513c"/><path d="M-59-52L-30-89H29L59-52Z" fill="${c}"/><path d="M-12 0V-26a12 12 0 0 1 24 0V0" fill="#945a43"/><path d="M-39-37h17v18h-17zm61 0h17v18H22z" fill="#568283"/></g>`;
const meadow=`<path fill="#8ac377" d="M0 271Q165 135 360 254T800 209V480H0Z"/><path fill="#458868" d="M0 216Q196 330 400 240T800 236V480H0Z"/>${tree(152,308,.88)}${cottage(210,315,'#df6e4b')}${tree(268,325,1.3)}${tree(704,307)}<path fill="#b9d66b" d="M0 337Q303 211 800 305V480H0Z"/><path fill="#80b55e" d="M0 383Q380 252 800 365V480H0Z"/>
  ${Array.from({length:44},(_,i)=>`<path stroke="${i%2?'#fdf6cf':'#f9c84e'}" stroke-linecap="round" stroke-width="${4+i%4}" d="M${i*131%800} ${343+i*11%120}h4"/>`).join('')}`;
const pinwheel=`<g transform="translate(625 190)"><path d="M-46 97L-32 0H32L46 97" fill="#fff5d5"/><path d="M-45 0L-4-44Q0-48 5-44L44 0" fill="#dd5a3f"/><path d="M-12 96V73a12 12 0 1 1 24 0v23" fill="#865841"/><g class="fair-mill">${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M0 0V-89" stroke="#85462f" stroke-width="7"/><path d="M3-88H26L9-17H3" fill="#fff9dc"/></g>`).join('')}</g><circle r="13" fill="#e1a546" stroke="#86402b" stroke-width="5"/></g>`;
const lagoon=`<path d="M0 218Q140 140 283 203T580 171T800 199V310H0" fill="#659985"/>
  ${tree(119,242,.85)}${cottage(198,248,'#ba5557')}${tree(259,249)}${cottage(638,240,'#5e8068')}
  <path d="M0 237H800V500H0" fill="#58b8bd"/><path d="M0 276q170 30 400 0t400 2v215H0" fill="#328c9c"/>
  ${Array.from({length:48},(_,i)=>`<path d="M${i*91%820} ${247+(i*61)%226}h${9+i%5*7}" stroke="${i%5?'#bcebd7':'#ffc779'}" stroke-width="5" stroke-linecap="round" opacity=".52"/>`).join('')}`;
const flags=Array.from({length:13},(_,i)=>{
  const x=i*65+5, h=62*Math.sin(Math.PI*x/800);
  return `<path transform="translate(${x},${h}) rotate(${16*Math.cos(Math.PI*x/800)})" fill="${['#da5347','#fff2c9','#62b39e','#f3ac43'][i%4]}" d="M-24 0H24L0 44Z"/>`;
}).join('');
export const scallops=`<svg viewBox="0 0 800 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q400 121 800 0" stroke="#75543d" stroke-width="4" fill="none"/>${flags}</svg>`;
export const basket=`<svg viewBox="0 0 196 106" aria-hidden="true">
 <path d="M36 58C43-14 153-14 160 58" stroke="#924525" stroke-width="13" fill="none"/><path d="M36 56C45-11 152-11 160 56" stroke="#ffcc72" stroke-width="6" fill="none"/>
 <path d="M10 44Q93 21 186 44L169 90Q166 101 153 101H43Q27 101 23 90Z" fill="#a3532a" stroke="#64351f" stroke-width="6"/>
 <path d="M33 88l-9-33m17-2 8 41m14-41 5 41m15-41 4 41m18-41v41m19-41-3 41m24-41-6 41m25-41-9 41" stroke="#f59b47" stroke-width="12"/>
 <path d="M23 67H171M29 85H165" stroke="#713318" stroke-width="8"/><path d="M23 65H171M29 83H165" stroke="#ffd277" stroke-width="5"/>
 <rect x="6" y="39" width="184" height="17" rx="8" fill="#f3a650" stroke="#813f25" stroke-width="5"/>
 <path d="M68 46h60l-6 30-22 8-24-9z" fill="#cc4239"/><path d="M88 60l9 9 14-14" stroke="#fff4cc" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
export const boat=`<svg viewBox="0 0 196 108" aria-hidden="true"><path d="M42 69V7" stroke="#783b32" stroke-width="7"/><path d="M44 8l47 13-47 15z" fill="#f74b37"/><ellipse cx="92" cy="93" rx="84" ry="12" fill="#16445846"/><path d="M8 60Q99 75 188 52Q168 87 146 90H48Q20 88 8 60Z" stroke="#85432b" stroke-width="5" fill="#ea5a35"/><path d="M13 68Q97 85 180 62" fill="none" stroke="#fff7db" stroke-width="7"/><circle cx="101" cy="76" r="13" fill="none" stroke="#fff0bd" stroke-width="7"/></svg>`;
export function poster(id){
  const water=id==='boat',evening=id==='pairs';
  return `<svg class="fair-bg" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="800" height="480" fill="${water?'#ffb47e':evening?'#474779':'#87d9e3'}"/>
    <circle cx="${water?509:239}" cy="${water?184:102}" r="62" fill="#ffe697"/>
    ${cloud(36,105,.8)}${cloud(295,128)}${cloud(625,79,1.32)}
    ${water?lagoon:meadow+pinwheel}
    ${evening?'<rect width="800" height="480" fill="#271c57" opacity=".55"/>':''}
    ${evening?Array.from({length:28},(_,i)=>`<circle cx="${i*113%790}" cy="${i*41%192}" r="${i%3+1}" fill="#ffefc2"/>`).join(''):''}
  </svg>`;
}
