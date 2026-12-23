import { ui, $, img } from './ui.js';
import { games, medals, play } from './arcade.js';
import { poster, scallops, boat, basket } from './fairArt.js';
import { starBook, earn, showStars } from './stars.js';
import { projects, syncProjects } from './renovate.js';
import { sparkle, stamp } from './feel.js';
import { sfx } from './audio.js';

const art=id=>`<div class="booth-scene ${id}">${poster(id)}<div>${
  id==='pairs'?['barra','margarita','barra'].map(k=>`<i>${img(k)}</i>`).join(''):
  id==='catch'?img('caracola')+img('barra')+basket:img('hogaza')+boat
}</div></div>`;
const stars=n=>'★'.repeat(n)+'<span>'+'★'.repeat(3-n)+'</span>';
export function openFair(S,R,relax,save){
  const book=starBook(S);
  const bonus=Object.keys(games)[(S.day-1)%3];
  function hub(shop=false){
    const done=Object.keys(projects).filter(k=>book.built[k]).length;
    const root=ui.modal(`<div class="bun-necks">${scallops}</div>
      <header><span class="fair-credit">★ ${book.stars}</span><h2>La Verbena</h2><button class="fair-back" aria-label="Cerrar">×</button></header>
      <nav><button data-tab="play" class="${shop?'':'active'}">Puestos</button><button data-tab="shop" class="${shop?'active':''}">Reformas · ${done}/4</button></nav>
      ${shop?`<div class="projects">${Object.entries(projects).map(([id,p])=>`<button data-project="${id}" ${book.built[id]||book.stars<p.cost?'disabled':''}>
        <svg viewBox="0 0 80 66">${p.art}</svg><b>${p.title}</b><small>${p.perk}</small><strong>${book.built[id]?'✓ Listo':p.cost+' ★'}</strong></button>`).join('')}</div>
      <div class="fair-secret">${img('estrella')} <span>${done===4?'¡Ya puedes hornear la Estrella de Migas!':'Completa las cuatro reformas para conseguir la receta de la Estrella de Migas.'}</span></div>
      ${done===4?`<button class="fair-action supplies" ${book.stars<3||book.stocked===S.day?'disabled':''}>${book.stocked===S.day?'Cesta recibida · vuelve mañana':'3 ★ · Cesta de hoy · 4 de harina y 2 de levadura'}</button>`:''}`:
      `<div class="booths">${Object.entries(games).map(([id,g])=>`<button data-game="${id}">${art(id)}
        ${id===bonus?'<em>★ DOBLES</em>':''}<b>${g.title}</b>
        <small>${g.desc}</small>
        <div class="booth-stars">${stars((book.won[id]||0)/(id===bonus?2:1))}</div>
        <strong>${book.best[id]?'Récord · '+book.best[id]+'  /  ':''}${g.time+(relax?10:0)} s</strong></button>`).join('')}</div>
      <p class="fair-note">La jornada se pausa. Termina una partida para que suban tus masas.</p>`}
      <footer>${shop?'Cada día ganas 1 ★ al amasar perfecto y otra al encadenar 3, 6 y 9 ventas perfectas.':'Cuenta tu mejor marca de hoy en cada puesto. Mañana podrás ganar más estrellas.'}</footer>`,'fair fair-home');
    root.querySelector('.fair-back').onclick=()=>ui.closeModal();
    root.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>hub(el.dataset.tab==='shop'));
    root.querySelectorAll('[data-game]').forEach(el=>el.onclick=()=>start(el.dataset.game));
    root.querySelectorAll('[data-project]').forEach(el=>el.onclick=()=>{
      const id=el.dataset.project,p=projects[id];
      if(book.built[id]||book.stars<p.cost)return;
      book.stars-=p.cost;book.built[id]=true;syncProjects(S);showStars(S);save();
      sfx('fanfare');hub(true);
      sparkle(innerWidth*.5,innerHeight*.47,'fiesta',32);
      stamp(done===3?'¡Estrella de Migas!':'¡'+p.title+'!',innerWidth*.5,innerHeight*.39);
    });
    const pack=root.querySelector('.supplies');
    if(pack)pack.onclick=()=>{
      if(book.stars<3||book.stocked===S.day)return;
      book.stocked=S.day;book.stars-=3;S.ing.harina+=4;S.ing.levadura+=2;
      showStars(S);sfx('pick');save();hub(true);
    };
    ui.onKey=k=>{
      if(k==='p')ui.closeModal();
      if(['arrowright','arrowleft','tab'].includes(k))hub(!shop);
      if(!shop&&['1','2','3'].includes(k))start(Object.keys(games)[k-1]);
    };
  }
  function start(id){
    play(id,relax,()=>hub(),points=>{
      const g=games[id],n=medals(id,points),record=points>(book.best[id]||0);
      const award=earn(S,id,n*(id===bonus?2:1),false);
      if(record)book.best[id]=points;
      let risen=0;
      for(const b of R.ferm)if(b&&b.t<b.need){b.t=b.need;risen++;}
      save();sfx(n===3?'fanfare':n?'heart':'bell');
      const root=ui.modal(`${art(id)}<h2>${g.title}</h2><div class="booth-stars">${stars(n)}</div>
        <b>${points} puntos · ${record?'¡Nuevo récord!':'Récord '+(book.best[id]||0)}</b>
        <p>${award?'+'+award+' ★ para reformas':n<3?'Siguiente estrella a los '+g.goals[n]+' puntos':'Estrellas de hoy conseguidas'}${risen?' · ¡Masa lista!':''}</p>
        <div><button class="fair-action again">Otra ronda</button><button class="fair-action menu">Puestos</button>
        <button class="fair-action leave">Volver al obrador</button></div>`,'fair fair-result');
      if(award)sparkle(innerWidth*.5,innerHeight*.48,'fiesta',30);
      root.querySelector('.again').onclick=()=>start(id);
      root.querySelector('.menu').onclick=()=>hub();
      root.querySelector('.leave').onclick=()=>ui.closeModal();
      ui.onKey=k=>{if(k==='p')hub();if(k==='e'||k==='enter')ui.closeModal();if(k==='r')start(id);};
    });
  }
  hub();
}
