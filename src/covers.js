// Ex libris de Migas. Tres escenas dibujadas a escala para las tapas de tela.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const bakery=`
  <path fill="#96492e" d="M119 46V23h18v34"/><path stroke="#803e23" stroke-width="6" d="M116 25h24"/>
  <path d="M126 17q-13-3-7-10t-7-14" stroke="#fff9db" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>
  <path fill="#ffefbb" d="M32 68h116v72H32z"/>
  <path fill="#b7613a" d="M31 122h118v17H31z"/>
  <path fill="#cf5634" stroke="#944333" stroke-width="4" stroke-linejoin="round" d="M21 71 42 39H137L159 71Z"/>
  <path stroke="#ff9c5d" stroke-width="4" stroke-linecap="round" d="M44 45h90M38 54h101M33 63h112"/>
  <path fill="#804329" d="M43 138v-32a16 16 0 0 1 32 0v32Z"/>
  <path fill="#7fae98" d="M48 138v-32a11 11 0 0 1 22 0v32Z"/>
  <circle cx="64" cy="122" r="3" fill="#ffde78"/>
  <rect x="83" y="87" width="57" height="37" rx="3" fill="#80412a"/><rect x="87" y="91" width="49" height="29" rx="2" fill="#ffc859"/>
  <path d="M111 90v30M88 104h47" stroke="#a35930" stroke-width="4"/>
  ${repeat(10,i=>`<path fill="${i%2?'#fff5ce':'#eb7253'}" d="M${25+i*13} 71h13v9a6.5 6.5 0 0 1-13 0Z"/>`)}
  <g transform="rotate(-11 90 49)"><rect x="63" y="34" width="54" height="29" rx="15" fill="#ffc963" stroke="#9e4727" stroke-width="4"/>
  <path d="M78 36l4 10m8-10 4 10m8-10 4 10" stroke="#fff2bd" stroke-width="5" stroke-linecap="round"/></g>
  <path fill="#ffdf96" d="M45 138h25l26 42H30z"/>`;

const mill=`
  <path fill="#faeac6" stroke="#945131" stroke-width="3" d="M49 138 65 56h49l16 82Z"/>
  <path fill="#ed7851" stroke="#a65338" stroke-width="4" stroke-linejoin="round" d="M54 59 90 21l36 38Z"/>
  <path fill="#964c30" d="M78 138v-21a12 12 0 0 1 24 0v21Z"/>
  <path stroke="#96592b" stroke-width="6" d="M55 91h71m-66-7v11m60-11v11"/>
  <path fill="#6ba6b7" d="M81 72h18v13H81z"/>
  <g class="sails">${repeat(4,i=>`<g transform="rotate(${i*90+27} 90 61)"><path d="M90 61V4" stroke="#6b4028" stroke-width="5"/><path d="M92 5h15v42H92Z" stroke="#ab6637" stroke-width="3" fill="#fff9d8"/><path d="M92 16h15m-15 10h15m-15 10h15" stroke="#c69d60" stroke-width="2"/></g>`)}
    <circle cx="90" cy="61" r="9" stroke="#893f24" stroke-width="4" fill="#ffce55"/></g>
  <path fill="#f3b84b" d="M-5 138Q66 120 90 145Q153 114 185 128V180H-5Z"/>
  ${repeat(15,i=>`<path d="M${i*13} 174l${(i-8)*3} -40" stroke="#ffda66" stroke-width="5"/>`)}`;
const lake=`
  <path fill="#59b8c5" d="M0 94q68 12 107-1t79 3v94H0Z"/>
  ${repeat(14,i=>`<path stroke="#bcead9" stroke-width="3" stroke-linecap="round" d="M${i*79%159} ${101+i*23%56}h${7+i%4*5}"/>`)}
  <g class="duckling">
    <ellipse cx="92" cy="123" rx="52" ry="9" fill="#328597"/>
    <path d="M106 78q-17 22-57 4 0 37 37 39 40 4 43-33Z" fill="#fff6d7" stroke="#97603d" stroke-width="3"/>
    <path d="M59 96q28-12 40 4-5 20-40-4" fill="#ffd47a"/>
    <path d="M132 68q26 1 19 9-12 10-29 5" fill="#ff9940" stroke="#ba5c25" stroke-width="3"/>
    <circle cx="116" cy="68" r="23" fill="#ffefbc"/>
    <circle cx="125" cy="65" r="4" fill="#482c2a"/><circle cx="110" cy="75" r="5" fill="#ffaf81"/>
    <path fill="#dc5e4d" d="M92 77q12 11 35 10l-2 8q-16 5-35-10Z"/><path fill="#c94c39" d="M96 82q-23-15-30-8 9 10 29 15"/>
  </g>`;

export function coverScene(i){
  const palette=[['#ffb25d','#ffecb3','#e89455','#85a54d','#5f874d'],['#72cee0','#fff2c6','#9dcf9d','#76aa59','#3f8161'],['#41488b','#f4b39a','#8673a9','#41658c','#234f68']][i];
  const grad='sky'+i;
  return `<svg class="exlibris" viewBox="0 0 180 180" aria-hidden="true">
    <defs><linearGradient id="${grad}" x2="0" y2="1"><stop stop-color="${palette[0]}"/><stop offset="70%" stop-color="${palette[1]}"/></linearGradient></defs>
    <rect width="180" height="180" fill="url(#${grad})"/>
    ${i===2?'<path d="M61 15A23 23 0 1 0 83 48Q50 49 61 15" fill="#fff3ac"/>':'<circle cx="44" cy="38" r="20" fill="#fff6b8"/>'}
    ${i!==2?'<path d="M-5 64q7-15 18-12 10-18 25-2 13-1 14 14m75-11q9-13 17-11 10-15 20-3 15-3 22 14" fill="#fffbdf"/>':
    repeat(14,k=>`<path transform="translate(${k*51%154+13} ${k*32%57+8})" d="M0 -4 1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z" fill="#ffecae"/>`)}
    <path d="M-5 78Q48 53 130 81L186 62V180H-5Z" fill="${palette[2]}"/>
    <path d="M-5 102Q111 71 182 91V180H-5Z" fill="${palette[3]}"/>
    ${[bakery,mill,lake][i]}
    <path d="M-5 104q24 0 26 23 24-9 24 20 24-1 31 24 34-2 54-19-3-22 19-25 8-29 36-26v80H-5Z" fill="${palette[4]}"/>
    ${repeat(11,k=>`<g transform="translate(${10+16*k} ${Math.round(123+50*Math.sin(k*Math.PI/10))}) rotate(${k*59})">${repeat(5,l=>`<ellipse cy="-4" rx="2.7" ry="4" fill="${k%2?'#ffcd4c':'#fff8dd'}" transform="rotate(${72*l})"/>`)}<circle r="3.1" fill="#d87932"/></g>`)}
  </svg>`;
}
