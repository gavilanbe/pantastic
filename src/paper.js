// Ilustraciones en tinta, impresas en el propio papel. Sin texturas externas.
const svg=(w,h,paths,cls='')=>`<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const wheat=`<path stroke="#b97633" stroke-width="2.8" d="M0 0Q-4-26 1-59"/>${repeat(4,i=>`<g transform="translate(${-2+i*.33} ${-11-i*11})"><path d="M1 0Q-10-1-11-14Q1-11 1 0M2-4Q2-16 13-16Q12-7 2-4" fill="${i%2?'#f7b347':'#ffd36a'}" stroke="#b46b30" stroke-width="1.3"/></g>`)}<path d="M0-51Q-4-60 2-68Q9-58 0-51" fill="#ffce55" stroke="#bf6e39" stroke-width="1.2"/>`;
export const grain=svg(38,42,`<g transform="translate(9 40) rotate(29) scale(.61)">${wheat}</g>`);
export const purse=svg(72,66,`<g stroke="#71351c" stroke-width="2.6">
<path fill="#92502a" d="M17 25L12 9Q14 5 24 11L31 5L39 12Q50 2 50 11L45 25Z"/>
<path fill="#d48039" d="M18 22Q-12 58 26 60Q74 63 45 22Z"/>
<path fill="#ffb951" stroke="none" d="M10 44Q14 30 23 26L37 27Q16 28 16 48Q9 51 10 44"/>
<path fill="#ffdb78" d="M15 20L47 18Q54 22 46 25L17 27Q11 25 15 20Z"/>
<circle cx="48" cy="43" r="20" fill="#d17c28"/><circle cx="46" cy="40" r="19" fill="#ffd557"/>
<circle cx="46" cy="40" r="14" stroke="#dc8821" fill="#ffbc27"/>
<path d="M46 30L49 37L56 40L49 43L46 50L43 43L36 40L43 37Z" stroke="#ffed92" fill="#fff3c4"/>
<path d="M33 31Q39 23 48 24" stroke="white"/><path d="M58 6Q57 13 52 14Q58 15 58 22Q59 15 64 14Q59 13 58 6" fill="#fff2a1" stroke="#b9631e" stroke-width="1.5"/></g>`,'purse');
