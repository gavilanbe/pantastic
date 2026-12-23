// Etiquetas del colmado. La misma ilustración se reconoce en los estantes,
// la despensa y el recetario. Cada imagen se compone una vez al cargar.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const gradient=(id,a,b)=>`<linearGradient id="${id}" x2="0.32" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function icon(art,a,b){
  const source=`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 128 128">
    <defs>${gradient('fill',a,b)}${gradient('honey','#ffec80','#ee942a')}${gradient('glass','#fdffda','#9bcdb3')}</defs>
    <g stroke="#642f20" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3">
    <ellipse cx="64" cy="112" rx="43" ry="7" stroke="none" fill="#723015" opacity=".19"/>
    ${art}</g></svg>`;
  return 'data:image/svg+xml;base64,'+btoa(source);
}
const sheen=`<path stroke="white" opacity=".7" stroke-width="4" fill="none" d="M37 53Q31 60 31 71M31 77V79"/>`;
const sprig=`<path d="M0 17V-13" stroke="#fff4ba" stroke-width="2.4"/>
 <g fill="#ffdb6b" stroke="none">${repeat(3,i=>`<path transform="translate(0 ${i*8})" d="M-1 -5Q-11 -7 -10 -15Q-1 -14 -1 -5M1 -5Q1 -14 10 -15Q11 -7 1 -5"/>`)}
 <path d="M0 -12Q-7 -18 0 -25Q7 -18 0 -12"/></g>`;
function bag(light,dark,patch,ear){
 return icon(`<path fill="url(#fill)" d="M45 37L34 16Q40 9 50 14Q57 5 66 13Q75 7 82 15Q91 10 95 17L81 37Q106 58 105 85Q111 107 101 111C75 116 49 116 25 111Q16 108 22 89Q18 61 45 37Z"/>
 <path fill="#722b16" opacity=".17" stroke="none" d="M37 18Q62 24 93 16L80 39Q106 67 103 88L103 108Q66 120 26 109Q92 107 94 87Q98 62 68 42L47 36Z"/>
 <path fill="none" stroke-width="2.8" d="M50 24L56 35M76 22L71 34M44 47L51 39M72 40L80 50M25 105L33 100M101 106L95 99" opacity=".72"/>
 <path fill="url(#honey)" d="M43 32Q61 35 82 32Q88 37 83 41Q64 44 42 41Q36 37 43 32Z"/>
 <path fill="#ffcc5e" d="M78 36Q90 26 97 33Q101 42 80 38Q96 44 89 51Q81 54 78 36Z" stroke-width="2.5"/>
 <path d="M43 56Q64 53 85 56L88 91Q78 96 65 100Q50 98 39 91Z" fill="${patch}" stroke-width="2.5"/>
 <path d="M46 59L44 88Q58 95 65 95T83 88L82 60" fill="none" stroke="#fff1bc" stroke-dasharray="2 4" stroke-width="1.7" opacity=".8"/>
 <g transform="translate(64 79) rotate(${ear===1?22:0}) scale(.83)">${ear===1?sprig:`<g transform="translate(-6 0) rotate(-23) scale(.8)">${sprig}</g><g transform="translate(6 0) rotate(23) scale(.8)">${sprig}</g>`}${ear===3?`<g transform="translate(0 -7) scale(.8)">${sprig}</g>`:''}</g>
 ${sheen}`,light,dark);
}
function jar(olives){
 const cap=olives?'#d64934':'#247a71';
 return icon(`<path fill="url(#glass)" d="M33 31H95V42Q105 46 105 60V98Q105 115 89 115H39Q22 115 22 99V59Q22 46 33 42Z"/>
 <path d="M27 58Q65 52 100 58V99Q100 109 88 109H40Q27 109 27 99Z" fill="url(#fill)" stroke="none"/>
 ${olives?repeat(10,i=>`<g transform="translate(${38+i%3*24+(i===9?10:0)} ${i===9?63:56+Math.floor(i/3)*20}) rotate(${i*52})"><ellipse rx="12" ry="10" stroke="#4e4b22" stroke-width="2" fill="${['#bcca45','#94ac32','#618425'][i%3]}"/><ellipse cx="-5" cy="0" rx="4" ry="5" stroke="none" fill="#8a3d19"/><circle cx="-4" cy="-2" r="2" fill="#ff7236" stroke="none"/><path d="M2-6L5-5" stroke="#ffff9c" stroke-width="3"/></g>`)
 :repeat(52,i=>`<ellipse rx="5" ry="2.7" transform="translate(${34+i%8*8.6+Math.sin(i*8)*3} ${57+Math.floor(i/8)*7.5}) rotate(${i*113})" fill="${['#3d2920','#ffda7c','#dc883a','#ffe8b5','#a58249'][i%5]}" stroke-width="1"/>`)}
 <path d="M27 32Q21 23 30 18Q61 13 96 18Q107 20 101 32Q65 38 27 32Z" fill="${cap}"/>
 <path d="M32 20Q49 17 70 19" fill="none" stroke="white" stroke-width="2.5" opacity=".83"/>
 <path d="M27 31L21 48Q26 57 37 49Q46 58 56 50Q65 59 74 50Q85 57 91 49Q101 57 108 49L101 31Z" fill="#fff3cd"/>
 <path d="M29 33L26 48M43 34L42 49M58 34L57 49M74 34L74 49M90 34L93 49M102 39L104 49" stroke="${cap}" stroke-width="6"/>
 <path d="M25 39Q64 46 104 39" stroke-width="2.4" fill="none"/>
 <ellipse cx="66" cy="81" rx="22" ry="18" fill="#fff5c7" stroke-width="2"/>
 ${olives?`<path d="M65 85Q64 67 51 71Q51 81 65 79Q78 80 78 70Q67 70 65 79Z" fill="#477343" stroke-width="1.5"/><ellipse transform="rotate(-20 64 87)" cx="64" cy="87" rx="7" ry="8" fill="#96a839" stroke-width="1.5"/>`:`<g transform="translate(65 83) rotate(30) scale(.7)"><ellipse rx="17" ry="22" fill="#6a4830"/>${sprig}</g>`}
 <path d="M30 59V86M30 95V98M95 99Q96 105 85 107" stroke="white" stroke-width="4.3" opacity=".7" fill="none"/>`,olives?'#e7e57e':'#ffce87',olives?'#618431':'#94451b');
}
const levadura=icon(`<g transform="rotate(-9 64 68)">
 <path d="M23 39L87 29L107 41V97L42 107L23 92Z" fill="url(#fill)"/>
 <path d="M23 39L41 49L107 41L87 29Z" fill="#ffefd1"/>
 <path d="M23 39L41 49V106L23 92Z" fill="#71aaa8"/>
 <path d="M25 50L32 75L25 90M36 58L32 75L37 96" stroke="#316966" fill="none" stroke-width="2"/>
 <path d="M42 57L106 48V87L42 96Z" fill="#e85739" stroke-width="2"/>
 <ellipse cx="74" cy="73" rx="21" ry="19" fill="#fff8d8" stroke-width="2"/>
 <path d="M63 80C52 70 62 64 68 66C68 57 85 59 84 67Q95 76 85 82L85 86H64Z" fill="url(#honey)" stroke-width="2.1"/>
 <path d="M67 71L69 76M75 69L76 74" stroke="#fff5c2" stroke-width="3"/>
 <path d="M31 39L84 32" stroke="#fff" stroke-width="3"/>
 </g>`,'#fff6d7','#f2ba6e');
const mantequilla=icon(`<path fill="#fcf6d8" d="M8 80L16 73L14 64L43 52L112 67L123 87L115 91L117 97L75 111L7 91Z"/>
 <path fill="url(#fill)" d="M21 57L54 43L109 54L109 85L74 100L20 87Z"/>
 <path fill="#fff491" d="M21 57L53 42L109 54L74 70Z"/>
 <path fill="#e99d2f" d="M74 70L109 54V85L74 100Z"/>
 <path fill="url(#honey)" d="M52 56L48 39Q48 23 69 29Q78 34 71 52Q66 62 52 56Z"/>
 <path fill="#fff4a8" d="M51 53Q45 50 48 36Q51 24 65 28L83 32Q64 31 68 49L59 54Z"/>
 <path d="M29 61L67 69M77 74V89M50 42Q53 30 64 32" stroke="white" opacity=".8" fill="none"/>
 <path d="M29 77L38 79M47 81L51 82" stroke="#e9a23c" stroke-width="3"/>`,'#ffec70','#ffc336');
const azucar=icon(`<path d="M25 27L34 15L86 17L99 38V105L26 110Z" fill="url(#fill)"/>
 <path d="M25 29L80 32L92 23L86 17L34 15Z" fill="#fffbdb"/>
 <path d="M80 32L91 23L99 36V104L79 107Z" fill="#639bb9"/>
 <path d="M26 42L80 44M27 91L79 94" stroke="#fff5d5" stroke-width="7" stroke-dasharray="4 5"/>
 <path d="M29 60L53 46L77 61L76 78L53 90L29 78Z" fill="#fff6d8" stroke-width="2"/>
 <path d="M53 51L57 64L70 68L57 72L53 85L49 72L36 68L49 64Z" fill="#ee7848" stroke-width="1.8"/>
 ${repeat(3,i=>`<g transform="translate(${[87,73,98][i]} ${[74,94,97][i]}) rotate(${i*14-10} 10 10)" stroke-width="2.1"><path d="M0 5L8 0L24 4V20L14 26L0 21Z" fill="#fffdf3"/><path d="M0 5L14 10L24 4L14 10V26" fill="#cfe2e2"/><path d="M6 4L12 3" stroke="#eabf93" stroke-width="1.3"/></g>`)}`,'#a9edef','#80bdde');
const chocolate=icon(`<g transform="rotate(18 64 64)">
 <path d="M29 17L96 11L101 20V104L35 115L29 109Z" fill="#52271f"/>
 ${repeat(9,i=>`<g transform="translate(${31+(i%3)*21} ${18+Math.floor(i/3)*22-(i%3)*2})" stroke-width="2.5"><rect width="21" height="22" rx="3" fill="url(#fill)"/><path stroke="#ecad7c" d="M4 13V5L15 4" fill="none"/><path d="M6 17L16 16L17 10" stroke="#502323" fill="none"/></g>`)}
 <path fill="#fff2d6" d="M28 52L37 48L47 54L57 47L77 51L90 41L99 46L103 98L29 105Z"/>
 <path fill="#be3931" d="M27 64L97 53L101 104L34 116L29 111Z"/>
 <path stroke="#ff9a57" d="M33 71L91 61M36 106L94 97"/>
 <ellipse transform="rotate(-10 64 84)" cx="64" cy="84" rx="17" ry="16" stroke="#ffdf89" fill="#71311f"/>
 <g transform="translate(64 86) rotate(24) scale(.64)">${sprig}</g></g>`,'#c77848','#753820');
const nueces=icon(`<path fill="#ffe1a3" d="M11 70Q64 43 117 70Q98 104 11 70Z"/>
 ${repeat(6,i=>`<g transform="translate(${[56,78,32,55,96,75][i]} ${[43,44,55,62,58,66][i]}) rotate(${i*86+20})" stroke-width="2.5"><path d="M0 -19C-20 -17 -20 12 -7 15Q0 21 9 13Q24 1 11 -14Z" fill="url(#fill)"/><path d="M0 -17Q6 -8 0 0Q-5 10 1 16" stroke="#74361e" fill="none"/><path d="M-8 -8Q-12 0 -8 4M7 6L10 -4" stroke="#f8c677" stroke-width="3.2" fill="none"/></g>`)}
 <path d="M11 70Q64 92 117 70Q107 114 66 114Q23 113 11 70Z" fill="#368478"/>
 <path d="M13 75Q65 96 115 75M29 97Q61 111 99 97" fill="none" stroke="#fff7d9" stroke-width="4"/>
 <path d="M34 88L42 96L50 90L61 99L71 91L80 97L93 88" stroke="#ffcd75" fill="none"/>`,'#eaa654','#97421b');

export const provisions={
  harina:bag('#fffbe5','#e7b674','#327e9e',1),
  integral:bag('#ffe5a7','#c7843b','#b34a2c',2),
  centeno:bag('#e9bb86','#835035','#693b42',3),
  semillas:jar(false),aceitunas:jar(true),mantequilla,levadura,azucar,chocolate,nueces
};

