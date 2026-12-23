// Siluetas de los objetos de Pan. Un dibujo por botón, sin texturas externas.
const star='<path d="M0-12 3.8-4 12-3 6 3 7 11 0 7-7 11-6 3-12-3-4-4Z" fill="#ffdb58" stroke="#9e501d" stroke-width="2.6"/><path d="m-5-1 4-1 2-4" stroke="#fff9b4" fill="none" stroke-width="2.4"/>';
const pen='#71371f';
const marks={
  fair:`<path fill="#ed9347" d="M9 29H55V56H9z"/><path d="M14 31H50V49H14z" fill="#844127"/><path d="M14 39H50V49H14z" fill="#3f7d71" stroke="none"/>
    <path d="M5 46H59V55H5z" fill="#ffcb64"/><path d="M10 55H54V60H10z" fill="#d86438"/>
    <path d="M4 23 14 8H50L60 23V26Q55 35 46 27Q39 35 32 27Q24 35 18 27Q12 35 4 26Z" fill="#e95742"/>
    <path d="M17 25 24 10H31V25Q24 33 17 25M46 25 40 10H34V25Q40 33 46 25" stroke="none" fill="#fff3cf"/>
    <path d="M8 22H56M10 49H29" stroke="#fff3bb" stroke-width="2" opacity=".8"/>
    <g transform="translate(32 37) scale(.93)">${star}</g>`,
  map:`<path d="m4 18 19-8 18 7 17-6 2 38-18 7-19-7-18 8Z" fill="#ffe5a0"/>
    <path d="M23 12 41 19 42 54 23 47Z" fill="#eac079" stroke="none"/><path d="M7 39 15 26 23 37 33 27 43 41 57 21 58 47 42 54 23 47 7 54Z" fill="#91bb59" stroke="none"/>
    <path d="M7 44Q17 33 24 41T41 41Q49 36 58 40" fill="none" stroke="#eefff7" stroke-width="8"/><path d="M7 44Q17 33 24 41T41 41Q49 36 58 40" fill="none" stroke="#4db9c5" stroke-width="4"/>
    <path stroke-width="1.8" opacity=".6" d="M23 11V48M41 18 42 55"/><ellipse cx="36" cy="37" rx="8" ry="3" fill="#73451c" opacity=".42" stroke="none"/>
    <path d="M36 37Q22 23 22 17A14 14 0 0 1 50 17Q50 23 36 37Z" fill="#f35a42"/><circle cx="36" cy="17" r="6" fill="#fff8d8" stroke-width="2.1"/><path d="M26 16Q27 11 31 9" stroke="#ffb394" fill="none"/>`,
  club:`<path fill="#de4a38" d="m17 30-8 29 13-6 5 7 6-24M46 30 55 59 42 53 37 60 31 36"/>
    <path stroke="#ffb25a" stroke-width="3" d="M22 40 18 51M42 40 46 51"/>
    <path fill="#ffb42c" d="M25 6Q32-1 39 6Q51 4 52 16Q62 24 53 32Q53 44 42 43Q33 54 23 44Q11 46 11 34Q2 26 11 17Q11 6 25 6Z"/>
    <circle cx="32" cy="25" r="16.5" fill="#21625c" stroke="#ffed96"/><g transform="translate(32 25) scale(1.02)">${star}</g>`,
  lib:`<g transform="rotate(10 32 32)"><path fill="#874023" d="M9 13Q9 6 16 6H54V58H15Q9 58 9 52Z"/>
    <path fill="#fff1bc" d="M10 52Q10 47 16 47H52V56H16Q10 56 10 52Z" stroke-width="2"/>
    <path fill="#c5332c" d="M9 13Q9 6 16 6H54V48H16Q11 48 9 53Z"/><path d="M17 7H52V46H17Z" fill="#ee6443" stroke-width="2"/><path fill="#3c9485" d="M36 51H46V62L41 58 36 62Z" stroke-width="2"/>
    <path d="M22 12H47M22 41H47M11 16H15M11 36H15" stroke="#ffd277" stroke-width="2.8"/>
    <path d="M21 31C22 14 49 12 50 26Q49 34 31 36Q21 37 21 31Z" fill="#ffbf4a" stroke-width="2.4"/><path d="m28 22 3 5M35 19 38 24M42 19 45 23" stroke="#fff5bf" stroke-width="3.3"/></g>`,
  letter:`<g transform="rotate(-8 32 32)"><path d="M5 14H59V52H5Z" fill="#ffe6aa"/><path d="M5 52 29 30Q32 26 36 30L59 52" fill="#fff1cf"/><path fill="#fff7df" d="M5 14 28 34Q32 38 36 34L59 14Z"/><circle cx="32" cy="35" r="9" fill="#e35838"/><path d="m29 35 3 3 4-6" fill="none" stroke="#ffd784"/></g>`,
  parcel:`<path fill="#d18642" d="M5 18 32 6 59 18V47L32 59 5 47Z"/><path fill="#ffd283" d="M5 18 32 6 59 18 32 30Z"/><path fill="#ecac59" d="M5 18 32 30V59L5 47Z"/><path d="M18 51V24L45 13M19 13 46 24V52" fill="none" stroke="#fff2bf" stroke-width="7"/><path d="M5 18 32 6 59 18V47L32 59 5 47Z" fill="none"/><circle cx="32" cy="30" r="7" fill="#ea5945"/>`,
  pin:`<g transform="rotate(36 32 32)"><path d="M23 5H41V25L39 29 41 36 37 60H27L23 36 25 29 23 25Z" fill="#f9bf66"/><path d="M31 7V53M37 9V21" stroke="#fff0ab"/><circle cx="32" cy="30" r="7" fill="#d9543e"/><path d="M23 36H40" stroke-width="2"/></g>`
};
export const deskArt=key=>`<svg class="desk-art" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="${pen}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${marks[key]}</svg>`;

// Viñeta de la comarca impresa en el margen de la agenda.
export function village(time,weather){
  const wet=weather==='lluvia',dusk=time>=1050;
  const house=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#ac6040" d="M14-31H21V-11H14z"/><path fill="#fff4cc" d="M-25 16V-9L-8-26H24V16Z"/>
    <path fill="#e6ac66" d="M-7-16H25V16H-7Z"/><path fill="${c}" d="M-32-6-12-28H18L34-6H-1L-14-19-25-6Z"/>
    <path fill="#683d2c" d="M-21 16V5A5 5 0 0 1-11 5V16Z"/><path fill="${dusk?'#ffde72':'#538482'}" d="M0 0H7V7H0ZM14 0H21V7H14Z"/></g>`;
  return `<svg class="county" viewBox="0 0 420 110" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
    <path d="M21 83Q55 0 161 17Q257 44 309 22Q392-7 420 16V110H7Z" fill="${wet?'#94bac1':dusk?'#f7ac82':'#97d7cf'}"/>
    <circle cx="139" cy="51" r="27" fill="${wet?'#dedfcd':'#ffe475'}"/>
    <path fill="#fff8d7" d="M39 59Q41 52 52 53Q59 37 74 49Q84 47 90 59ZM266 34Q277 18 292 24Q314-2 326 22Q345 19 349 34Z"/>
    <path fill="#679f7f" d="M0 110Q62 47 169 68Q231 46 274 64Q355 16 420 59V110Z"/>
    <path fill="#aac463" d="M0 110Q96 33 192 82Q313 91 420 52V110Z"/>
    ${[83,95,162,291,302,372,384].map((x,i)=>`<ellipse cx="${x}" cy="${77-i*2}" rx="7" ry="${16+i%3*7}" fill="#316e5a"/>`).join('')}
    ${house(122,84,.72,'#b34c37')}${house(330,71,.86,'#bf553d')}${house(365,82,.6,'#dd7e3b')}
    <g transform="translate(223 42)"><path fill="#fff1c8" d="M-16-2H16L22 49H-22Z"/><path fill="#e6bc7e" d="M9-2H16L22 49H13Z"/>
    <path fill="#bb5033" d="M-22 0Q-16-17 0-23Q17-17 22 0Z"/><path fill="#8a4931" d="M-6 48V32Q0 24 6 32V48Z"/>
    <g transform="rotate(31)">${[0,90,180,270].map(a=>`<path transform="rotate(${a})" d="M0 0V-40H10L7-12H0" fill="#fff2c2" stroke="#824422" stroke-width="3"/>`).join('')}</g><circle r="6" fill="#a34929"/></g>
    <path fill="#e6b04b" d="M0 110Q133 58 287 97Q328 79 420 72V110Z"/>
    ${house(262,92,1.12,'#dc623c')}<path fill="#517e49" d="M0 110Q97 78 233 110Q337 79 420 91V110Z"/>
    ${Array.from({length:28},(_,i)=>`<circle cx="${(i*53)%380+39}" cy="${105-(i*7)%12}" r="2" fill="${i%2?'#ffdb6c':'#fff4c2'}"/>`).join('')}
    </svg>`;
}
