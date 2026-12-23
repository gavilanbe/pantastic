// Rótulos del pueblo. Siluetas distintas incluso al tamaño de una chincheta.
const inks={
  oven:`<rect x="61" y="12" width="17" height="29" rx="3" fill="#b35438"/><rect x="57" y="8" width="25" height="9" rx="3" fill="#ea9862"/>
    <path d="M7 67 Q7 24 48 22 Q89 23 90 67Z" fill="#de6543"/>
    <path d="M12 48H85M24 32H72M49 22V31M22 48V64M75 48V64M36 32V48M60 32V48" stroke="#a04029" stroke-width="2"/>
    <path d="M25 29Q39 18 59 24" fill="none" stroke="#ffd398" stroke-width="4"/>
    <path d="M17 70V64a31 31 0 1 1 62 0v6" fill="#ffc676"/>
    <path d="M25 71V65a23 23 0 0 1 46 0v6" fill="#673324"/>
    <path d="M40 69C26 57 45 58 47 43Q56 51 54 57L60 54Q64 66 56 70" fill="#f17431" stroke="#f17431"/>
    <path d="M45 70Q39 63 49 55Q59 69 51 71" fill="#ffdf4d" stroke="#ffdf4d"/>
    <rect x="11" y="74" width="74" height="13" rx="5" fill="#ad5739"/><rect x="4" y="68" width="88" height="10" rx="4" fill="#ffd47d"/>`,
  board:`<path d="M25 15 13 87H25L37 15M71 15 83 87H71L59 15" fill="#a6592e"/>
    <rect x="10" y="10" width="76" height="65" rx="7" fill="#edac5e"/><rect x="17" y="18" width="62" height="49" rx="3" fill="#275f54"/>
    <path d="M27 29h32M27 40h21M27 52h32" fill="none" stroke="#fff1bc" stroke-width="5"/><path d="M54 46l6 7 11-17" stroke="#80dbb2" fill="none" stroke-width="5"/>
    <rect x="52" y="63" width="19" height="5" rx="2" fill="#fff3cd" stroke="none"/>`,
  stump:`<path d="M19 48H77L81 71L90 77Q91 86 76 85Q50 95 18 85Q7 89 6 80L16 69Z" fill="#ac562d"/>
    <path d="M24 54 20 77M38 59 38 84M54 57 51 73M68 57 72 79" fill="none" stroke="#793a24"/>
    <ellipse cx="48" cy="47" rx="30" ry="13" fill="#ffcc77"/>
    <ellipse cx="48" cy="46" rx="20" ry="7" fill="#eaa455" stroke="#bc6c3e" stroke-width="2"/>
    <path d="M48 46 41 59M61 35 58 43"/>
    <path d="M51 34Q45 13 25 15Q29 36 51 34" fill="#7fae58"/><path d="M51 33Q55 7 78 9Q77 32 51 33" fill="#b5cd5a"/>`,
  logs:`<g fill="#9e4f30">${[[29,65],[68,65],[48,37]].map(([x,y])=>`<g transform="translate(${x} ${y})">
    <path d="M-16 -7 0 -25Q19 -29 21 -10L13 9Z"/>
    <circle r="17" fill="#ffcb7a"/><circle r="10" fill="#f6ad58" stroke="#c7783c"/><path d="M-2 0 Q0 -5 5 1L4 4" fill="none" stroke="#b06437"/>
    <path d="M-10 -10 -4 -4" stroke-width="2"/></g>`).join('')}</g>`,
  basket:`<path d="M11 45 20 82Q47 90 77 82L86 46Z" fill="#ca7338"/>
    <path d="M13 57H84M17 70H80M29 51 34 85M47 54V85M67 52 62 85" stroke="#f59c4c" stroke-width="5"/>
    <g transform="rotate(-27 28 40)"><rect x="15" y="7" width="25" height="65" rx="12" fill="#ef922f"/><path d="m19 21 13-5m-13 18 14-6m-13 20 13-6" stroke="#ffe199" stroke-width="6"/></g>
    <path d="M39 43C38 16 84 11 84 41V49H38Z" fill="#f9b74c"/><path d="M52 27 58 36M65 25 70 34" stroke="#ffdf8d" stroke-width="6"/>
    <rect x="6" y="42" width="84" height="12" rx="5" fill="#ffc36d"/><path d="M28 42H67V67L56 61 47 68 39 61 28 67Z" fill="#de5a43"/><path d="M32 50H63M39 45V58M54 45V57" stroke="#ffcc93"/>`,
  hanger:`<path d="M37 24a11 11 0 1 1 17 10L47 39V46L11 68Q5 73 13 78H83Q91 73 84 68L47 46" fill="none" stroke-width="10"/>
    <path d="M37 24a11 11 0 1 1 17 10L47 39V46L11 68Q5 73 13 78H83Q91 73 84 68L47 46" fill="none" stroke="#f3b95d" stroke-width="5"/>
    <path d="M46 47Q19 27 24 50Q20 72 46 58Q76 74 71 50Q75 29 46 47Z" fill="#e25c4c"/>
    <rect x="41" y="44" width="14" height="16" rx="5" fill="#ffac78"/>`,
  letter:`<rect x="7" y="22" width="82" height="57" rx="8" fill="#fbdaa0"/>
    <path d="M10 75 44 45Q48 42 52 45L86 75" fill="#ffeac4"/>
    <path d="M8 27 44 57Q48 60 52 57L88 27Q89 22 80 22H16Q7 22 8 27Z" fill="#fff6d8"/>
    <circle cx="48" cy="52" r="13" fill="#d24e3a"/><path d="m49 44 2 6 7 1-6 4 2 6-6-4-5 4 2-6-6-4 7-1Z" fill="#ffdd86" stroke="none"/>`,
};
const frame=d=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><ellipse cx="48" cy="86" rx="38" ry="5" fill="#683318" opacity=".14"/><g stroke="#71381f" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3">${d}</g></svg>`;
export const signs=Object.fromEntries(Object.entries(inks).map(([id,path])=>[id,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(frame(path))]));
