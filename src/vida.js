import { pesca } from './pesca.js';
// La vida en Migas fuera del obrador: huerta, monte, río, zurrón, regalos, calendario, feria y almanaque.
import { sangra } from './miel.js';
import { arranca } from './cosechar.js';
import { riega } from './regar.js';
import { hunde } from './sembrar.js';
import { SECO, MOJADO, muestra, carteles, abono, monton, zarcillos, cargaCaracola, enCaracola } from './huerta.js';
import { saludo } from './caracola.js';
import { regalo } from './regalo.js';
import { trueque } from './trueque.js';
import { semillas } from './semillas.js';
import { concurso, cuelgaTema } from './concurso.js';
import { temaDe, rival } from './temas.js';
import { GUISOS, GUISO_ORDER } from './guisos.js';
import { ocupada } from './faena.js';
import { craftMark, craftLine } from './stars.js';
import { fg } from './libreta.js';
import { marca, estampa } from './notas.js';
import { scene, burst, toScreen, rnd } from './gfx.js';
import { W, collide } from './world.js';
import { makeChar, updateChar } from './chars.js';
import { makePlant, makeForage } from './items.js';
import { ui, coin, XI } from './ui.js';
import { sfx } from './audio.js';
import { capa } from './capa.js';
import { detalle } from './celebra.js';
import { ITEMS, ITEM_ORDER, CROPS, CROP_ORDER, seLlevan, FORAGE, FISH, TASTE, BDAY, WEEK_EV, TRASTO_LOOK, ALM, ALM_ORDER, ALM_ORO, CARTA_ALM, OFICIOS, OFI_AT, RIBBON, NEIGH, NEIGH_ORDER, BREADS, SEASONS, DIAS, ING } from './data.js';
import { enlaza } from './comarca.js';
import * as hucha from './hucha.js';
import { cartelesDe } from './carteles.js';
import { hojaDe } from './hoja.js';

let c = null, trasto = null;
const SE_N = ['primavera', 'verano', 'otoño', 'invierno'];
export const ii = (id) => `<img src="${XI.item[id]}" alt="">`;
const seIdx = (day = c.S.day) => Math.floor(((day - 1) % 28) / 7);
const yday = (day = c.S.day) => ((day - 1) % 28) + 1;
export const bagN = (id) => c.S.bag[id] || 0;
export const bagIds = () => ITEM_ORDER.filter(id => bagN(id) > 0);
export function give(id, n = 1) { const first = !Object.keys(c.S.seen).length; c.S.bag[id] = bagN(id) + n; c.S.seen[id] = true; if (first && c.R) setTimeout(() => ui.toast(`${ii(id)} Al zurrón (libreta, L): se regala a los vecinos, se vende en la fonda, se enseña en la feria o va a la masa`, 'good'), 1700); }
export function take(id, n = 1) { c.S.bag[id] = bagN(id) - n; if (c.S.bag[id] <= 0) delete c.S.bag[id]; }
export const ofLvl = (k) => { const x = c.S.xp[k] || 0; let l = 0; OFI_AT.forEach((a, i) => { if (x >= a) l = i; }); return l + 1; };
export function xp(k, n) { const l0 = ofLvl(k); c.S.xp[k] = (c.S.xp[k] || 0) + n; if (ofLvl(k) > l0) setTimeout(() => { detalle(); ui.toast(`${OFICIOS[k].n}, nivel ${ofLvl(k)}: ${OFICIOS[k].perks[ofLvl(k) - 1]}`, 'gold'); }, 1300); }
export const sellPrice = (id, k = 1) => Math.max(1, Math.round(ITEMS[id].sell * k * (ofLvl('monte') >= 5 ? 1.2 : 1)));
const inSeasonItem = (id, se = seIdx()) => id === 'miel' || id==='naranja' || !!(CROPS[id]?.se.includes(se) || FORAGE[id]?.se.includes(se) || FISH[id]?.se.includes(se));
const plotOpen = (i) => i < 8 || !!c.S.rw.bancales;
const plotSeason = (crop, i, se = seIdx()) => CROPS[crop].se.includes(se) || (!!c.S.rw.invernadero && i < 4);
const needOf = (p) => p.again ? CROPS[p.c].re : CROPS[p.c].days;
const seedPrice = (id) => Math.max(1, Math.round(CROPS[id].seed * (ofLvl('huerta') >= 4 ? 0.75 : 1)));
const pagesDone = () => ALM_ORDER.filter(k => c.S.rw[ALM[k].rw]).length;
export const almDone = () => pagesDone() === ALM_ORDER.length;
/** Lo que vale de más un pan con toque, y su apellido. */
export const toqueK = (tq) => tq && ITEMS[tq]?.toque ? ITEMS[tq].toque.k * (c.S.rw.toques ? 1.15 : 1) : 1;
export const toqueName = (tq) => tq && ITEMS[tq]?.toque ? ' ' + ITEMS[tq].toque.n : '';
export const toqueFits = (tq, bread) => { const s = ITEMS[tq]?.toque?.sweet; return s == null || s === BREADS[bread].sweet; };
export const toqueList = () => ITEM_ORDER.filter(id => ITEMS[id].toque && bagN(id) > 0);
export const useToque = (tq) => take(tq, 1);

export function vidaDefaults(S) {
  // El molino: por dónde va la amistad con el ratón, la partida a medias y el día que Tejo reconoció su harina.
  S.carta ||= { dia: 0, l: [] };
  S.raton ||= { c: 0, dia: 0, ficha: 0 }; S.domino ||= { j: [], fase: '', dia: 0 }; S.harinaDia ??= 0;
  S.bag ||= {}; S.seen ||= {}; S.plots ||= []; while (S.plots.length < 12) S.plots.push(null); S.xp ||= {}; S.alm ||= {}; S.rw ||= {}; S.taste ||= {}; S.gifted ||= {}; S.ribbon ||= {}; S.fishRec ||= {}; S.saltos ??= 0; S.hive ??= 0;
  if (S.fish) { S.bag.trucha = (S.bag.trucha || 0) + S.fish; S.seen.trucha = true; S.fish = 0; }
  enlaza(S); cartelesDe(S); hojaDe(S);
}
export function initVida(ctx) { c = ctx; }
/** Don Trasto, si hoy hay mercadillo. */
export const buhonero = () => (c?.R?.trasto ? trasto : null);

// ---------- huerta ----------
/** Parejas codo con codo que se llevan bien: [[i, i+1]…] */
const parejas = () => { const S = c.S, l = []; for (let i = 0; i < 11; i++) if (i % 4 < 3 && plotOpen(i) && seLlevan(S.plots[i]?.c, S.plots[i + 1]?.c)) l.push([i, i + 1]); return l; };
/** Lo que se ve de la huerta entera: sobres pinchados, zarcillos entre parejas y sacos de abono. */
function detalles() {
  const S = c.S, l = parejas(); W.plots.forEach(p => p.lado = 0); for (const [a, b] of l) { W.plots[a].lado += 1; W.plots[b].lado -= 1; }
  zarcillos(W, l); carteles(W, S.plots, !!S.rw.bancales); abono(W, S.compost || 0); monton(W, bagIds().filter(id => ITEMS[id].k === 'huerta').map(id => [id, bagN(id)])); muestra(W, seIdx(), !!S.rw.invernadero); cargaCaracola(W, caracolaTrae());
}
/** Lo que se le ha pegado hoy a la caracola en la glasa, de lo que hay en el monte. */
const caracolaTrae = () => { const S = c.S; if (S.caracola === S.day) return null; const l = Object.keys(FORAGE).filter(id => FORAGE[id].se.includes(seIdx())); return l[(S.day * 7 + 3) % l.length]; };
function drawPlot(i) {
  const p = W.plots[i], s = c.S.plots[i]; p.holder.clear(); p.bed.color.set(s?.w ? MOJADO : SECO); p.drops.visible = !!s?.w && !s?.r; p.fert.visible = !!s?.f; p.star.visible = !!s?.r;
  if (s) { const need = needOf(s), f = s.r ? 1 : s.again ? 0.62 + 0.38 * s.d / need : s.d / need; p.holder.add(makePlant(s.c, f, !!s.r)); p.starY = s.c === 'girasol' ? 1.75 : s.c === 'uva' || s.c === 'tomate' ? 1.5 : 1.15; }
}
export function applyVida() {
  const S = c.S; W.plotRow3.visible = !!S.rw.bancales; W.plotLock.visible = !S.rw.bancales; W.greenhouse.visible = !!S.rw.invernadero; W.sprinkler.visible = !!S.rw.aspersor; W.hive.visible = !!S.rw.colmena;
  W.hiveJars.forEach((j, k) => j.visible = k < (S.hive || 0)); W.scarfMat.color.set(almDone() ? '#f2c14e' : '#e2664f'); for (let i = 0; i < 12; i++) drawPlot(i); detalles();
}
/** El bancal más cercano a este que cumpla. */
const vecino = (i, ok) => { const p = W.plots[i]; let m = null, b = 99; W.plots.forEach((q, j) => { if (j === i || !plotOpen(j) || !ok(j)) return; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < b) { b = d; m = j; } }); return m; };
/** Las mariposas se apartan mientras se trabaja. */
const callan = () => { for (const p of W.plots) p.star.visible = false; };
function water(i) {
  const { S } = c, falta = j => S.plots[j] && !S.plots[j].w && !S.plots[j].r;
  callan();
  riega({ acaba: applyVida, uno: i, sitio: j => W.plots[j], falta: j => plotOpen(j) && falta(j), sigue: j => vecino(j, falta), regado(j, bien) { if (bien) { xp('huerta', 1); craftMark(S, 'huerta'); } wetPlot(j, true); } });
}
function wetPlot(i, callado) {
  const S = c.S, row = W.plots[i].row, ids = [i]; if (ofLvl('huerta') >= 2) for (const d of (ofLvl('huerta')>=3?[-3,-2,-1,1,2,3]:[-1,1])) { const j = i + d; if (j >= 0 && j < 12 && W.plots[j].row === row) ids.push(j); }
  let n = 0; for (const j of ids) { const s = S.plots[j]; if (!s || s.w || s.r) continue; s.w = true; n++; drawPlot(j); const p = W.plots[j]; if (j !== i || !callado) burst('rain', p.x, p.y + 1.1, p.z, 10); setTimeout(() => burst('steam', p.x, p.y + .3, p.z, 4), 260); }
  if (n > 1) ui.float(`regados ${n}`, W.plots[i].x, W.plots[i].y + 1.5, W.plots[i].z, 'star'); c.cnt('water', n); c.save();
}
function harvest(i) {
  const { S } = c, uno = j => { const p = W.plots[j], s = S.plots[j]; return { x: p.x, z: p.z, y: p.y + .19, piso: p.y, sitio: p, mata: p.holder, item: s.c, queda: !!CROPS[s.c].re, cogido: bien => harvested(j, bien), sigue: () => { const n = vecino(j, k => S.plots[k]?.r); return n == null ? null : uno(n); } }; };
  callan(); arranca({ ...uno(i), acaba: applyVida });
}
function harvested(i,extra) {
  if(extra)craftMark(c.S,'huerta');
  const S = c.S, s = S.plots[i], C = CROPS[s.c], p = W.plots[i], bonus = Number(extra) + (s.f ? 1 : 0) + (s.a ? 1 : 0) + (ofLvl('huerta') >= 3 && Math.random() < 0.34 ? 1 : 0), n = (C.y + bonus) * (c.R.rato === 'planta' ? 2 : 1);
  give(s.c, n); if (C.ing) S.ing[C.ing[0]] = (S.ing[C.ing[0]] || 0) + C.ing[1]; xp('huerta', 3 + (C.days > 3 ? 2 : 0)); c.cnt('harvest');
  if (s.f) s.f--; if (C.re) { s.r = false; s.d = 0; s.again = true; s.w = c.R.weather === 'lluvia' || !!S.rw.aspersor; s.a = parejas().some(q => q.includes(i)) ? 1 : 0; } else S.plots[i] = null; drawPlot(i); detalles();
  ui.float(`+${n} ${ITEMS[s.c].n.toLowerCase()}${bonus ? ' <small>¡de más!</small>' : ''}`, p.x, p.y + 1.6, p.z, 'star'); if (C.ing) setTimeout(() => ui.float(`+${C.ing[1]} ${ING[C.ing[0]].n.toLowerCase()}`, p.x, p.y + 1.3, p.z, 'star'), 350);
  const a = toScreen(p.x, p.y + 1, p.z); capa.alBolsillo?.(s.c, a.x, a.y, n);
  c.checkLogros(); c.save();
}
function fertilize(i) { const S = c.S, s = S.plots[i]; S.compost--; s.f = ofLvl('huerta') >= 5 ? 2 : 1; const p = W.plots[i]; drawPlot(i); detalles(); c.pan.act('give'); sfx('place'); sfx('good'); burst('dust', p.x, p.y + .4, p.z, 8, { color: 0x5a3a26 }); ui.float('abonado: una pieza más', p.x, p.y + 1.5, p.z, 'star'); c.save(); }
/** Dos vecinas que se llevan bien: se dan la mano y cada una da una pieza de más. */
function hacenMigas(id, [a, b]) {
  const S = c.S, A = W.plots[a], B = W.plots[b], x = (A.x + B.x) / 2; setTimeout(() => { sfx('heart', { v: .5 }); burst('leaf', x, A.y + .55, A.z, 9, { color: 0x8fd97a }); ui.float('hacen buenas migas: <small>una de más</small>', x, A.y + 1.15, A.z, 'star'); }, 420);
  c.cnt('migas'); if (S.cnt.migas === 1) c.R.avisos?.push({ html: `${ITEMS[S.plots[a].c].n} y ${ITEMS[S.plots[b].c].n.toLowerCase()} <b>se llevan bien</b>. Codo con codo dan una pieza más.`, cara: 'happy' });
}
/** Toc, toc: la caracola se mete en casa y lo que llevaba pegado se queda en tus manos. */
function saluda() {
  const S = c.S, id = caracolaTrae(); saludo({ W, id, da() { S.caracola = S.day; give(id, 1); xp('monte', 2); c.checkLogros(); c.save(); } });
}
/** Los sobres, en la mano. En la caseta se elige cuál llevar; en un bancal vacío, se rasga y se siembra, y de ahí al de al lado. */
export function openSeeds(i) {
  const S = c.S, se = seIdx(), lista = CROP_ORDER.filter(id => i == null || plotSeason(id, i)).map(id => { const C = CROPS[id]; return { id, se: C.se, d: C.days, y: C.y, re: C.re, ing: C.ing && `${C.ing[1]} de ${ING[C.ing[0]].n.toLowerCase()}`, fuera: i == null && !C.se.includes(se) }; }); sfx('page');
  semillas({
    sitio: i == null ? null : W.plots[i], lista, precio: seedPrice, dinero: () => S.money, sel: S.sobre || CROP_ORDER.find(id => CROPS[id].se.includes(se)),
    elige(id) {
      S.sobre = id; if (i == null) return c.save(); const price = seedPrice(id), wet = c.R.weather === 'lluvia' || !!S.rw.aspersor; let dado = false; callan();
      hunde({
        sitio: W.plots[i], item: id, papel: { ...lista.find(w => w.id === id), precio: price }, sembrado(manual) {
          if (S.plots[i] || S.money < price) return; dado = true; S.money -= price; hucha.sale(c.R, 'huerta', price); ui.setMoney(S.money, true); S.plots[i] = { c: id, d: 0, w: wet, f: 0 }; const amiga = parejas().filter(q => q.includes(i)); for (const j of amiga.flat()) S.plots[j].a = 1;
          if (manual) { xp('huerta', 1); craftMark(S, 'huerta'); } if (manual && !wet) wetPlot(i); else drawPlot(i); detalles();
          const p = W.plots[i]; burst('dust', p.x, p.y + .4, p.z, 8, { color: 0x9a6f4a }); ui.float(ITEMS[id].n + (S.plots[i].w ? ' · regado' : ' · falta regar'), p.x, p.y + 1.4, p.z, 'star'); if (amiga.length) hacenMigas(id, amiga[0]); c.save();
        }, acaba() {
          applyVida(); if (!dado) return; const a = W.plots[i], k = W.plots.map((p, j) => [j, Math.hypot(p.x - a.x, p.z - a.z)]).filter(([j, d]) => d < 3.2 && plotOpen(j) && !S.plots[j]).sort((x, y) => x[1] - y[1])[0]; if (k && lista.some(w => S.money >= seedPrice(w.id))) openSeeds(k[0]);
        },
      });
    },
  });
}

// ---------- recolección ----------
function spawnForage(r) {
  const R = c.R, S = c.S, se = seIdx(); for (const f of R.forage || []) scene.remove(f.m); R.forage = []; if (S.day < 2) return;
  if(S.mid?.day===S.day&&Array.isArray(S.mid.forage)){
    for(const f of S.mid.forage){
      if(!FORAGE[f.id])continue;
      const m=makeForage(f.id);m.position.set(f.x,0,f.z);m.rotation.y=r()*6;
      scene.add(m);R.forage.push({...f,m});
    }
    return;
  }
  const n = 2 + (ofLvl('monte') >= 2 ? 1 : 0) + (ofLvl('monte') >= 4 ? 1 : 0);
  for (const place of ['pueblo', 'rio', 'molino']) {
    const ids = Object.keys(FORAGE).filter(id => FORAGE[id].se.includes(se) && FORAGE[id].at.includes(place)); if (!ids.length) continue;
    let spots = [...W.forageSpots[place]].sort(() => r() - 0.5); if (place === 'pueblo') spots = spots.filter(([x, z]) => { const q = collide(x, z, 0.45); return Math.hypot(q[0] - x, q[1] - z) < 0.02; });
    spots.slice(0, n).forEach(([x, z], k) => { const id = ids[Math.floor(r() * ids.length)], m = makeForage(id); m.position.set(x, 0, z); m.rotation.y = r() * 6; scene.add(m); R.forage.push({ id, x, z, zone: place === 'pueblo' ? null : place, m }); });
  }
}
function pickForage(f) {
  arranca({ x: f.x, z: f.z, y: 0, mata: f.m, item: f.id, cogido: bien => picked(f, bien) });
}
export function picked(f,extra) {
  if(!c.R.forage.includes(f))return;
  if(extra)craftMark(c.S,'monte');
  const R = c.R, n = (Number(extra)+(ofLvl('monte') >= 3 && Math.random() < 0.34 ? 2 : 1)) * (c.R.rato === 'planta' ? 2 : 1); R.forage.splice(R.forage.indexOf(f), 1); scene.remove(f.m); give(f.id, n); xp('monte', 4); c.cnt('forage');
  ui.float(`+${n} ${ITEMS[f.id].n.toLowerCase()}`, f.x, 1.4, f.z, 'star');
  const a = toScreen(f.x, 0.6, f.z); capa.alBolsillo?.(f.id, a.x, a.y, n); c.checkLogros(); c.save();
}

// ---------- pesca ----------
function pickFish() {
  const R = c.R, S = c.S, se = seIdx(), late = R.time > 15 * 60 || R.weather === 'lluvia';
  const ok = Object.keys(FISH).filter(id => FISH[id].se.includes(se) && (!FISH[id].late || late)), w = ok.map(id => FISH[id].w * (id === 'dorada' ? 1 + (ofLvl('rio') >= 4 ? 0.8 : 0) + (S.rw.cana ? 1.2 : 0) : id !== 'trucha' && ofLvl('rio') >= 4 ? 1.3 : 1));
  let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < ok.length; i++) { x -= w[i]; if (x <= 0) return ok[i]; } return 'trucha';
}
export function startFish() {
  const R=c.R,S=c.S,Z=W.zones.rio,pan=c.pan;
  pesca({x:Z.st.muelle[0],z:Z.st.muelle[1],nivel:ofLvl('rio'),cana:!!S.rw.cana,cebo:R.cebo||0,
    // Cada sombra ya trae su especie y su talla: se ve antes de lanzar.
    banco(){const sp=pickFish(),D=FISH[sp],k=Math.pow(Math.random(),(1.6-ofLvl('rio')*.15)*(R.cebo?.72:1));return {sp,k,dif:D.dif,cm:Math.round(D.cm[0]+(D.cm[1]-D.cm[0])*k)};},
    coge({sp,cm}){
      if(R.cebo)R.cebo--;
      const D=FISH[sp],n=ofLvl('rio')>=5&&Math.random()<.25?2:1,rec=cm>(S.fishRec[sp]||0),first=!S.seen[sp];
      give(sp,n);if(rec){S.fishRec[sp]=cm;R.today.catch={sp,cm};}
      xp('rio',Math.round(5*D.dif));c.cnt('fish');R.time+=8;craftMark(S,'rio');
      const luck=Math.random();
      if(luck<.06){
        const id=c.pick(['semillas','aceitunas']);S.ing[id]=(S.ing[id]||0)+1;
        ui.toast(`<img src="${XI.ing[id]}" alt="">¡Un tarro de ${ING[id].n.toLowerCase()} en el río!`,'gold');
      }else if(luck<.1){
        const money=10+Math.floor(Math.random()*12);S.money+=money;hucha.entra(c.R,'suelo',money);ui.setMoney(S.money,true);sfx('coin');
        ui.toast(`${coin} ¡Dentro llevaba una bota con ${money} monedas!`,'gold');
      }
      c.checkLogros();c.save();
      if(first||rec||n>1)ui.toast(ii(sp)+ITEMS[sp].n+(n>1?' ×2':'')+' · '+cm+' cm'+(first?' · Nueva ficha del almanaque':rec?' · ¡Tu récord!':''),first||rec?'gold':'good');
      return {n,rec:rec||first};
    }
  });
}

// ---------- vender y regalar ----------
const tierOf = (nb, id) => TASTE[nb].love.includes(id) ? 'love' : TASTE[nb].like.includes(id) ? 'like' : TASTE[nb].no.includes(id) ? 'no' : 'meh';
export const canGift = (nb) => c.S.gifted[nb] !== c.S.day && bagIds().length > 0;
export function openGift(st) {
  const S = c.S, nb = st.nb, cumple = BDAY[nb] === yday(); st.to = null; if (st.t < 8) st.t = 8;
  regalo({
    ch: st.ch, nb, ids: bagIds(), n: bagN, cumple, sabe: (id) => S.taste[nb]?.[id], gusta: (id) => tierOf(nb, id),
    da(id, sorpresa) {
      const t = tierOf(nb, id), pts = { love: 6, like: 3, meh: 1, no: 0 }[t] * (cumple ? 3 : 1) + (sorpresa && t !== 'no' ? 1 : 0);
      take(id, 1); (S.taste[nb] ||= {})[id] = t; S.gifted[nb] = S.day; if (t === 'love' || t === 'like') (S.lleva ||= {})[nb] = { id, day: S.day };
      if (t === 'love') { c.cnt('giftLove'); c.addRep(2); } if (cumple) c.cnt('bday'); if (sorpresa) c.cnt('sorpresas'); if (pts) c.gainPts(nb, pts); c.checkLogros(); c.save(); return { pts };
    }, acaba() { st.to = null; st.t = 7; },
  });
}
export function tasteHTML(nb) {
  const k = c.S.taste[nb] || {}, row = (tier, lbl) => `<div class="lbl">${lbl}</div><div class="likes cosas">${TASTE[nb][tier].map(id => `<span class="lk ${k[id] ? '' : 'unk'}" title="${k[id] ? ITEMS[id].n : '???'}">${fg(id, k[id] ? 1 : 0)}</span>`).join('')}</div>`;
  return `${row('love', 'Regalos que le encantan')}${BDAY[nb] ? `<div class="bday">Cumple el ${((BDAY[nb] - 1) % 7) + 1} de ${SE_N[Math.floor((BDAY[nb] - 1) / 7)]}${c.S.gifted[nb] === c.S.day ? ' · hoy ya tiene regalo' : ''}</div>` : ''}`;
}

// ---------- el buhonero y la feria ----------
/** La manta de Don Trasto: su género contra el tuyo, en una balanza. */
export function openTrasto() {
  const S = c.S, R = c.R; if (!S.trastoB || S.trastoB.day !== S.day) S.trastoB = { day: S.day, b: {} }; sfx('bell');
  trueque({
    ch: trasto, dinero: () => S.money, rebaja: S.trastoB.eh, pillado() { S.trastoB.eh = 1; c.cnt('dedo'); c.save(); },
    suyo: () => R.trastoStock.filter(s => s.n > 0).map(s => ({ ...s })), mio: () => bagIds().map(id => ({ id, n: bagN(id), p: sellPrice(id, 1.2) })),
    cierra({ da, toma, L, R: mio }) {
      for (const id in da) take(id, da[id]);
      for (const id in toma) { const n = toma[id], s = R.trastoStock.find(q => q.id === id); s.n -= n; S.trastoB.b[id] = (S.trastoB.b[id] || 0) + n; if (id === 'abono') S.compost = (S.compost || 0) + 3 * n; else give(id, n); }
      S.money += mio - L; S.total.earned += mio; hucha.entra(R, 'zurron', mio); hucha.sale(R, 'trueque', L); ui.setMoney(S.money, true); c.cnt('trueque'); c.checkLogros(); c.save();
    },
  });
}
/** El concurso del domingo. Una cesta por semana, y lo que se enseña se queda en el zurrón. */
export function openFeria() {
  const S = c.S, R = c.R, se = seIdx(), riv = rival(S.day, nb => S.met[nb]), pan = Object.keys(R.shelf).find(id => R.shelf[id].some(l => l.q === 3 && !l.old && !l.burnt)); if (S.ribbonDay === S.day) return sfx('no'); sfx('bell');
  concurso({
    tema: temaDe(S.day), rival: riv, dia: S.day, pan, vecino: c.vecino, lista: () => bagIds().map(id => ({ id, n: bagN(id) })),
    guarda({ tot, tier, gana }) {
      const rb = RIBBON[tier], coins = rb ? rb.coins : 0; S.ribbonDay = S.day; if (rb) { S.ribbon[se] = Math.max(S.ribbon[se] || 0, tier); S.money += coins; S.total.earned += coins; hucha.entra(R, 'zurron', coins); ui.setMoney(S.money, true); c.addRep(rb.rep); }
      if (gana) { c.cnt('cestas'); c.gainPts(riv.nb, 1); } S.cestaMax = Math.max(S.cestaMax || 0, tot); c.checkLogros(); c.save(); return { coins, rep: rb?.rep || 0, pts: gana ? 1 : 0 };
    },
  });
}

// ---------- el almanaque ----------
function almSlot(pg, k) { return !!(c.S.alm[pg] || [])[k]; }
function almDeliver(pg, k) {
  const S = c.S, A = ALM[pg], need = A.need[k]; S.alm[pg] ||= [];
  if (need === 'oro') { if (S.money < ALM_ORO) return false; S.money -= ALM_ORO; hucha.sale(c.R, 'almanaque', ALM_ORO); ui.setMoney(S.money, true); S.alm[pg][k] = true; }
  else if (need === 'pan3') { const used = S.alm[pg].filter(x => typeof x === 'string'), id = Object.keys(c.R.shelf).find(b => !used.includes(b) && c.R.shelf[b].some(l => l.q === 3 && !l.old && !l.burnt)); if (!id) return false; const a = c.R.shelf[id]; a.splice(a.findIndex(l => l.q === 3 && !l.old && !l.burnt), 1); c.refreshBaskets(); S.alm[pg][k] = id; }
  else { if (!bagN(need)) return false; take(need, 1); S.alm[pg][k] = true; }
  sfx('stamp'); if (A.need.every((_, j) => almSlot(pg, j))) { S.rw[A.rw] = true; applyVida(); setTimeout(() => { detalle({ f: 1.1, notas: [0, 2, 4, 7, 9] }); ui.toast(`${ii('miel')} Página «${A.n}» completa: ${A.rn}. ${A.rd}`, 'gold'); }, 500); if (almDone()) setTimeout(() => { if (!ui.modalOpen) c.letter(CARTA_ALM, 'Entre las últimas páginas del almanaque', () => { detalle({ f: 1.1, notas: [0, 2, 4, 7, 9] }); ui.toast('El espantapájaros luce la bufanda dorada de la abuela. +500 <span class="coin sm"></span>', 'gold'); }); S.money += 500; hucha.entra(c.R, 'almanaque', 500); ui.setMoney(S.money, true); c.save(); }, 3600); }
  c.checkLogros(); c.save(); return true;
}
const canDeliver = (pg, k) => { const S = c.S, need = ALM[pg].need[k]; if (almSlot(pg, k)) return false; if (need === 'oro') return S.money >= ALM_ORO; if (need === 'pan3') { const used = (S.alm[pg] || []).filter(x => typeof x === 'string'); return Object.keys(c.R.shelf).some(b => !used.includes(b) && c.R.shelf[b].some(l => l.q === 3 && !l.old && !l.burnt)); } return bagN(need) > 0; };
export const almReady = () => ALM_ORDER.some(pg => !c.S.rw[ALM[pg].rw] && ALM[pg].need.some((_, k) => canDeliver(pg, k)));

// ---------- pestañas de la libreta ----------
const whenHTML = (id) => { const se = CROPS[id]?.se || FORAGE[id]?.se || FISH[id]?.se; return se ? se.map(s => `<span class="sechip" data-se="${s}">${SE_N[s]}</span>`).join('') : '<span class="sechip">todo el año</span>'; };
const whereTxt = (id) => id==='naranja'?'Cada día madura un naranjo de Migas. Busca el lazo y sacude las ramas.':CROPS[id] ? `Del huerto: ${CROPS[id].days} noches regadas${CROPS[id].re ? `, y vuelve a dar cada ${CROPS[id].re}` : ''}.` : FORAGE[id] ? `Silvestre: ${FORAGE[id].at.map(a => ({ pueblo: 'por las afueras del pueblo', rio: 'a la orilla del río', molino: 'junto al molino' })[a]).join(', ')}.` : FISH[id] ? `Del río${FISH[id].late ? ', de tarde o con lluvia' : ''}.${c.S.fishRec[id] ? ` Tu récord: ${c.S.fishRec[id]} cm.` : ''}` : 'De la colmena del huerto: un tarro al día.';
export const VIDA_TABS = [['zurron', 'Zurrón'], ['almanaque', 'Almanaque'], ['calendario', 'Calendario']];
export function vidaTab(tab, redraw) {
  const S = c.S, R = c.R;
  if (tab === 'zurron') {
    const guides={
      lena:['Leña','Consigue un corte limpio en el tocón. Cada tronco que partes consume dos minutos del día.'],
      monte:['Monte','Busca plantas junto a los caminos, el molino y el río. Toca solo las tres marcadas.'],
      huerta:['Huerto','Siembra, riega a mano o cosecha sin tocar las piezas verdes. Las tres tareas comparten una marca.'],
      rio:['Río','Toca una sombra en el muelle. Pulsa cuando pique y mantén la aguja en verde. Cada captura consume ocho minutos.']
    };
    const jobs=Object.keys(OFICIOS);
    const ofi=jobs.map((k,i)=>{
      const level=ofLvl(k),a=OFI_AT[level-1],b=OFI_AT[level],xp=S.xp[k]||0;
      const progress=b?Math.round((xp-a)/(b-a)*100):100;
      return `<button class="ofi" data-id="@${k}" title="Ver las ventajas de ${guides[k][0]}">${fg('j.'+k)}<b>${guides[k][0]}</b><span>Nivel ${level}</span><div class="minibar"><i style="width:${progress}%"></i></div>${S.fairground.work?.includes(k)?marca('espiga','verde',i):''}</button>`;
    }).join('');
    return { list: [...jobs.map(k=>'@'+k),...ITEM_ORDER], hint:'mirar', sel:bagIds()[0]||ITEM_ORDER.find(id=>S.seen[id])||'@lena',
      left: `<h2>Zurrón</h2>${craftLine(S)}<div class="ofis">${ofi}</div><div class="thumbs pano scroll">${ITEM_ORDER.map(id => `<button class="th ${S.seen[id] ? '' : 'unk'}" data-id="${id}" aria-label="${S.seen[id] ? ITEMS[id].n + (bagN(id) ? ', llevas ' + bagN(id) : '') : 'Aún no lo has visto'}">${fg(id, S.seen[id] ? 1 : 0)}${bagN(id) ? `<span class="mini">${bagN(id)}</span>` : ''}</button>`).join('')}</div>`,
      detail(id) {
        if(id.startsWith('@')){
          const k=id.slice(1),[name,guide]=guides[k],l=ofLvl(k),next=OFI_AT[l];
          return `<div class="det craft-detail"><div class="big"><div class="doily">${fg('j.'+k,1,'','data-gira="1"')}</div>
          <div><h3>${name} · Nivel ${l}</h3><div class="ds">${next?`${S.xp[k]||0} de ${next} puntos para subir`:'Nivel máximo'}</div></div></div>
          <div class="lbl">Para la papeleta de hoy</div><div class="ds">${guide}</div>
          <div class="lbl">Ventajas</div>
          ${OFICIOS[k].perks.slice(1).map((text,i)=>`<div class="job-perk ${l>=i+2?'got':''}"><b>${i+2}</b>${text}</div>`).join('')}
          <div class="job-extra ds">También cuentan la molienda, la limpieza completa, la greña precisa, la miel en su punto y el coro de patos sin errores.</div></div>`;
        }
        const I = ITEMS[id]; if (!S.seen[id]) return `<div class="det"><div class="big"><div class="doily">${fg(id, 0)}</div><div><h3>¿¿¿???</h3><div class="ds">${id==='naranja'?'Busca el naranjo con lazo.':CROPS[id] ? 'Algo que se siembra.' : FORAGE[id] ? 'Algo que crece solo por ahí.' : FISH[id] ? 'Algo que nada.' : 'Algo dulce y lento.'}</div></div></div><div class="lbl">Cuándo</div><div>${whenHTML(id)}</div></div>`;
        const fans = NEIGH_ORDER.filter(nb => (S.taste[nb] || {})[id] === 'love' || (S.taste[nb] || {})[id] === 'like');
        return `<div class="det"><div class="big"><div class="doily">${fg(id, 1, '', 'data-gira="1"')}</div><div><h3>${I.n}</h3><div class="ds">${I.d}</div></div></div>
          <div class="lbl">Cuándo y dónde</div><div>${whenHTML(id)}</div><div class="ds">${whereTxt(id)}</div>
          ${I.toque ? `<div class="lbl">Como toque en la masa</div><div class="ds">Pan «${I.toque.n}»: vale un ${Math.round((toqueK(id) - 1) * 100)} % más. ${I.toque.sweet === 1 ? 'Solo en panes dulces.' : I.toque.sweet === 0 ? 'Solo en panes salados.' : 'Pega con todo.'}</div>` : ''}
          ${enOlla(id) ? `<div class="lbl">En la olla · ${sabidos()} de ${GUISO_ORDER.length}</div><div class="ds">${enOlla(id)}</div>` : ''}
          <div class="lbl">A quién le hace ilusión</div>${fans.length ? `<div class="likes">${fans.map(nb => `<span class="lk cara" title="${NEIGH[nb].n}"><img src="${XI.face[nb].happy}" alt=""></span>`).join('')}</div>` : '<div class="ds">Aún no lo sabes. Regálalo y verás.</div>'}
          <div class="from pie"><span>En el zurrón: <b>${bagN(id)}</b></span><span>La fonda lo paga a <b>${sellPrice(id)}</b> ${coin}</span></div></div>`;
      } };
  }
  if (tab === 'almanaque') {
    const icon = (pg) => pg === 'horno' ? 'l.hornada' : ALM[pg].need[0], cuanto = (pg) => ALM[pg].need.filter((_, k) => almSlot(pg, k)).length / ALM[pg].need.length;
    return { list: ALM_ORDER, hint: 'entregar', sel: ALM_ORDER.find(pg => !S.rw[ALM[pg].rw] && ALM[pg].need.some((_, k) => canDeliver(pg, k))) || ALM_ORDER.find(pg => !S.rw[ALM[pg].rw]) || ALM_ORDER[0],
      left: `<h2>El almanaque <small>${pagesDone()} de ${ALM_ORDER.length}</small></h2><div class="sub">La abuela apuntaba lo que daba Migas cada estación. Cada página devuelve algo.</div><div class="thumbs laminas scroll">${ALM_ORDER.map(pg => { const A = ALM[pg], n = A.need.filter((_, k) => almSlot(pg, k)).length, ok = !!S.rw[A.rw], can = !ok && A.need.some((_, k) => canDeliver(pg, k)); return `<button class="th photo ${can ? 'can' : ''}" data-id="${pg}" aria-label="${A.n}, ${n} de ${A.need.length}">${fg(icon(pg), ok ? 1 : cuanto(pg) * .96)}<span class="cap">${A.n}</span><span class="van" data-n="${A.need.length}" data-hay="${n}"></span>${can ? '<i class="dot"></i>' : ''}${ok ? marca('espiga', 'verde', n) : ''}</button>`; }).join('')}</div>`,
      detail(pg) {
        const A = ALM[pg], ok = !!S.rw[A.rw];
        return `<div class="det"><div class="big"><div class="doily">${fg(icon(pg), ok ? 1 : cuanto(pg) * .96, '', 'data-gira="1"')}</div><div><h3>Página: ${A.n}</h3><div class="ds">${pg === 'horno' ? 'Tres panes distintos, cada uno con una pieza redonda en el mostrador.' : pg === 'despensa' ? 'Lo que nunca faltaba en su alacena, y un pellizco para el bote del pueblo.' : pg === 'rio' ? 'Los cinco que nadan frente al muelle. Alguno solo sale de tarde.' : `Lo que da Migas en ${A.n.toLowerCase()}. Si se te pasa la estación, Don Trasto lo trae los miércoles.`}</div></div></div>
          <div class="lbl">Hay que traer</div><div class="slots">${A.need.map((nd, k) => { const got = almSlot(pg, k), can = canDeliver(pg, k), given = (S.alm[pg] || [])[k], sabe = nd === 'oro' || S.seen[nd] || got, t = got ? 1 : can ? .6 : 0, pic = nd === 'oro' ? fg('c:moneda', t) : nd === 'pan3' ? `<i class="pz" data-pan="${typeof given === 'string' ? given : 'barra'}" ${got ? '' : 'data-crudo="1"'}></i>` : fg(nd, t), nm = nd === 'oro' ? `${ALM_ORO} monedas` : nd === 'pan3' ? (typeof given === 'string' ? BREADS[given].n : 'Un pan redondo') : sabe ? ITEMS[nd].n : '???'; return `<button class="slot ${got ? 'got' : can ? 'can' : ''}" data-k="${k}" ${can ? '' : 'disabled'}>${pic}<b>${nm}</b><small>${got ? 'entregado' : can ? 'entregar' : nd === 'oro' ? 'te faltan ' + (ALM_ORO - S.money) : nd === 'pan3' ? 'ninguno a la vista' : 'no llevas'}</small></button>`; }).join('')}</div>
          <div class="lbl">Lo que devuelve</div><div class="devuelve">${ok ? estampa('CONSEGUIDO', 'verde', A.n.length) : ''}<div><b>${A.rn}</b><div class="ds">${A.rd}</div></div></div>
          <div class="from pie"><span>${almDone() ? 'Completo. La bufanda es tuya.' : 'Al completarlo, la abuela dejó algo escrito.'}</span></div></div>`;
      },
      bind(right, pg) { right.querySelectorAll('.slot.can').forEach(b => b.onclick = () => { if (almDeliver(pg, Number(b.dataset.k))) redraw(); }); },
      act(right) { right.querySelector('.slot.can')?.click(); } };
  }
  // El calendario: cada semana es una estación, y cada día un papelito de su color.
  const days = Array.from({ length: 28 }, (_, i) => 'd' + (i + 1)), today = yday(), bdOf = (d) => NEIGH_ORDER.find(nb => BDAY[nb] === d);
  const dia = (id, i) => { const d = i + 1, wd = i % 7, nb = bdOf(d), ev = WEEK_EV[wd], sabe = nb && S.met[nb]; return `<button class="th day ${d === today ? 'today' : d < today ? 'past' : ''}" data-id="${id}" data-se="${Math.floor(i / 7)}" aria-label="${DIAS[wd]} de ${SE_N[Math.floor(i / 7)]}${ev ? ', ' + ev.n.toLowerCase() : ''}${sabe ? ', cumple ' + NEIGH[nb].n : ''}"><em>${wd + 1}</em>${nb ? `<img class="bd ${sabe ? '' : 'unk'}" src="${XI.face[nb].happy}" alt="">` : ''}${ev ? fg('e.' + wd, 1, 'ev') : ''}</button>`; };
  return { list: days, hint: 'mirar', sel: 'd' + today,
    left: `<h2>Calendario <small>Año ${Math.floor((S.day - 1) / 28) + 1}</small></h2><div class="thumbs cal scroll"><div class="calhead"><b></b>${DIAS.map(d => `<span>${d.slice(0, 2)}</span>`).join('')}</div>${SE_N.map((n, se) => `<div class="semana" data-se="${se}"><b><span>${n}</span>${S.ribbon[se] ? `<i class="cinta" title="${RIBBON[S.ribbon[se]].n}">${fg('l.cinta')}</i>` : ''}</b>${days.slice(se * 7, se * 7 + 7).map((id, i) => dia(id, se * 7 + i)).join('')}</div>`).join('')}</div>
      <div class="calkey">${[2, 4, 6].map(d => `<span>${fg('e.' + d)}${WEEK_EV[d].n.toLowerCase()}</span>`).join('')}</div>`,
    detail(id) {
      const d = Number(id.slice(1)), wd = (d - 1) % 7, se = Math.floor((d - 1) / 7), nb = bdOf(d), ev = WEEK_EV[wd], rel = d - today, when = rel === 0 ? 'Hoy' : rel === 1 ? 'Mañana' : rel > 0 ? `Dentro de ${rel} días` : `Hace ${-rel} días · vuelve en ${28 + rel}`;
      const grp = (title, ids) => ids.length ? `<div class="grupo"><div class="lbl">${title}</div><div class="likes cosas">${ids.map(x => `<span class="lk ${S.seen[x] ? '' : 'unk'}" title="${S.seen[x] ? ITEMS[x].n : '???'}">${fg(x, S.seen[x] ? 1 : 0)}</span>`).join('')}</div></div>` : '';
      return `<div class="det"><div class="big"><div class="calbig" data-se="${se}"><small>${DIAS[wd]}</small><b>${wd + 1}</b><em>${SE_N[se]}</em></div><div><h3>${when}</h3><div class="ds">${ev ? `<b>${ev.n}.</b> ${ev.d}` : 'Un día de diario: horno, mostrador y lo que apetezca.'}${nb ? `<br>${S.met[nb] ? `<b>Cumpleaños de ${NEIGH[nb].n}.</b> Un regalo ese día cuenta el triple.` : 'Alguien que aún no conoces cumple años.'}` : ''}${wd === 6 ? `${S.ribbon[se] ? `<br>Tienes la <b>${RIBBON[S.ribbon[se]].n.toLowerCase()}</b> de esta feria.` : ''}<br>Al día siguiente cambia la estación: lo sembrado que no sea de la nueva, se pierde.` : ''}</div></div></div>
        <div class="grupos">${grp(`Se siembra en ${SE_N[se]}`, CROP_ORDER.filter(x => CROPS[x].se.includes(se)))}${grp('Sale por el monte', Object.keys(FORAGE).filter(x => FORAGE[x].se.includes(se)))}${grp('Pica en el río', Object.keys(FISH).filter(x => FISH[x].se.includes(se)))}</div>
        <div class="from pie"><span>Se llevan: <b>${SEASONS[se].up.filter(x => S.recipes.includes(x)).map(x => BREADS[x].n.toLowerCase()).join(', ') || 'los panes de siempre'}</b></span></div></div>`;
    } };
}

// ---------- día a día ----------
/** Noche (una sola vez por día) y preparación de la mañana. Devuelve líneas para la pizarra. */
export function vidaStartDay(first, r) {
  const S = c.S, R = c.R, se = seIdx(), wd = (S.day - 1) % 7, lines = [];
  if (!first && S.nightDay !== S.day) {
    let lost = 0, ready = 0, dry = 0;
    S.plots.forEach((p, i) => { if (!p) return; if (!plotSeason(p.c, i)) { S.plots[i] = null; lost++; return; } if (!p.r) { if (p.w) p.d++; else dry++; if (p.d >= needOf(p)) { p.r = true; ready++; } } p.w = false; });
    if (S.rw.colmena) S.hive = Math.min(6, (S.hive || 0) + 1);
    if (lost) setTimeout(() => ui.toast(`Cambio de estación: ${lost} ${lost === 1 ? 'bancal se ha quedado' : 'bancales se han quedado'} en rastrojo`), 7000);
    const rc = S.plots.find(p => p?.r)?.c; if (ready && rc) setTimeout(() => { sfx('good'); ui.toast(`${ii(rc)} En el huerto hay ${ready} ${ready === 1 ? 'bancal listo' : 'bancales listos'} para cosechar`, 'good'); }, 5600);
    else if (dry && S.up.huerto) setTimeout(() => ui.toast('Ayer se quedó el huerto sin regar: lo seco no crece'), 5600);
  }
  S.nightDay = S.day;
  if (R.weather === 'lluvia' || S.rw.aspersor) S.plots.forEach(p => { if (p && !p.r) p.w = true; });
  // Los hallazgos restaurados no deben mover el azar del mercadillo o del buzón.
  applyVida(); spawnForage(rnd(2519*S.day+1627));
  // mercadillo, feria y cumpleaños
  R.trasto = wd === 2 && S.day >= 3; W.up.trasto.visible = R.trasto; W.up.feria.visible = wd === 6 && S.day >= 7; R.feria = W.up.feria.visible;
  if (trasto) scene.remove(trasto.root);
  if (R.trasto) {
    trasto ||= makeChar(TRASTO_LOOK); trasto.x = W.trastoSpot[0]; trasto.z = W.trastoSpot[1]; trasto.yaw = trasto.yawTo = 0; scene.add(trasto.root);
    const out = ITEM_ORDER.filter(id => id !== 'miel' && id !== 'dorada' && !inSeasonItem(id, se)).sort(() => r() - 0.5), miss = out.filter(id => ALM_ORDER.some(p => !S.rw[ALM[p].rw] && ALM[p].need.includes(id) && !almSlot(p, ALM[p].need.indexOf(id))));
    if (S.trastoB?.day !== S.day) S.trastoB = { day: S.day, b: {} };
    R.trastoStock = [...new Set([...miss.slice(0, 3), ...out])].slice(0, 3).map(id => ({ id, p: ITEMS[id].sell * 3, n: 2 })); R.trastoStock.push({ id: 'abono', p: 24, n: 2 }); R.trastoStock.forEach(s => { s.n = Math.max(0, s.n - (S.trastoB.b[s.id] || 0)); });
    lines.push('Mercadillo en la plaza'); if (!first) setTimeout(() => ui.toast('Miércoles de mercadillo: Don Trasto ha puesto la manta en la plaza, camino del río', 'good'), 8200);
  }
  if (R.feria) { W.feriaShow.clear(); cuelgaTema(temaDe(S.day)); lines.push(`Concurso de cestas: ${temaDe(S.day).n.toLowerCase()}`); if (!first) setTimeout(() => ui.toast(`Concurso de cestas en la plaza. Hoy se busca una <b>${temaDe(S.day).n.toLowerCase()}</b>`, 'good'), 8200); }
  if (wd === 4) lines.push('Lonja: pescado ×1,5');
  R.bday = NEIGH_ORDER.find(nb => BDAY[nb] === yday() && S.met[nb]) || null;
  if (R.bday) { lines.push(`Cumple ${NEIGH[R.bday].n}`); if (!first) setTimeout(() => { sfx('heart'); ui.toast(`${c.face(R.bday, 'happy')} Hoy es el cumpleaños de ${NEIGH[R.bday].n}: un regalo cuenta el triple`, 'gold'); }, 9600); }
  if (wd === 6 && !first && S.plots.some((p, i) => p && !plotSeason(p.c, i, (se + 1) % 4))) setTimeout(() => ui.toast('Mañana cambia la estación: cosecha lo que puedas, lo de esta se pierde'), 11000);
  return lines;
}
export function vidaUpdate(dt) { const R = c.R; if (R.trasto && trasto) { if (R.time > 17 * 60 && !ui.modalOpen && !ocupada()) { R.trasto = false; W.up.trasto.visible = false; scene.remove(trasto.root); burst('dust', trasto.x, 0.5, trasto.z, 10); } else { if (!trasto.posa) trasto.lookAt = Math.hypot(c.pan.x - trasto.x, c.pan.z - trasto.z) < 4 ? c.pan : null; updateChar(trasto, dt); } } }
/** Acciones de la vida fuera del obrador. Devuelve la acción o null. */
export function vidaAction(px, pz, carry, wantedPlot) {
  const S = c.S, R = c.R, near = (p, d) => Math.hypot(px - p[0], pz - p[1]) < d;
  for (const f of R.forage || []) if ((!wantedPlot||wantedPlot===f)&&f.zone === (R.zone || null) && Math.hypot(px - f.x, pz - f.z) < 1.25) return { text: `Coger ${ITEMS[f.id].n.toLowerCase()}`, pos: [f.x, 2.26, f.z], activity:f, fn: () => pickForage(f) };
  if (R.zone === 'huerta') {
    const Z = W.zones.huerta;
    let bi = -1, bd = 1.35; W.plots.forEach((p, i) => { if (!plotOpen(i)||wantedPlot&&wantedPlot!==p) return; const d = Math.hypot(px - p.x, pz - p.z); if (d > 1.35) return; const k = d - .22 * (Math.sin(c.pan.yaw) * (p.x - px) + Math.cos(c.pan.yaw) * (p.z - pz)) / Math.max(.2, d); if (k < bd) { bd = k; bi = i; } });
    const cara = (!wantedPlot || wantedPlot === 'caracola') && W.huerta.caracola.fase === 'anda' && enCaracola(W, px, pz);
    if (cara && (wantedPlot || bi < 0 || pz < W.plots[bi].z - .75)) return { text: 'Saludar a la caracola', pos: cara, activity: 'caracola', fn: saluda };
    if (bi >= 0) {
      const s = S.plots[bi], p = W.plots[bi], pos = [p.x, p.y + 1.55, p.z], face = Math.atan2(p.x - px, p.z - pz), mk = (o) => ({ pos, activity:p, ...o, fn: () => { c.pan.yawTo = face; o.fn(); } });
      if (!s) return mk({ text: 'Sembrar', fn: () => openSeeds(bi) });
      if (s.r) return mk({ text: `Cosechar ${ITEMS[s.c].n.toLowerCase()}`, fn: () => harvest(bi) });
      if (!s.w) return mk({ text: `Regar ${ITEMS[s.c].n.toLowerCase()}`, fn: () => water(bi) });
      if ((S.compost || 0) > 0 && !s.f) return mk({ text: `Echar abono (tienes ${S.compost})`, fn: () => fertilize(bi) });
      const left = needOf(s) - s.d; return { pos, ok: false, text: `${ITEMS[s.c].n}: regado. ${left === 1 ? 'Mañana estará' : `Faltan ${left} noches`}`, fn: () => sfx('no') };
    }
    if ((!wantedPlot||wantedPlot==='colmena') && S.rw.colmena && near(Z.st.colmena, 1.5)) return S.hive > 0 ? { text: `Recoger la miel (${S.hive})`, pos: [Z.st.colmena[0], 2.1, Z.st.colmena[1] - 0.9], activity:'colmena',fn: () => sangra({ x: Z.st.colmena[0] - .95, z: Z.st.colmena[1] + .2, fin(extra) {
      if (extra) craftMark(S, 'miel');
      const n = S.hive + Number(extra); S.hive = 0; give('miel', n); applyVida(); ui.float(`+${n} miel`, Z.st.colmena[0], 2, Z.st.colmena[1], 'star'); c.checkLogros(); c.save(); } }) } : { text: 'Las abejas trabajan. Mañana habrá miel', ok: false, pos: [Z.st.colmena[0], 2.1, Z.st.colmena[1] - 0.9], fn: () => sfx('no') };
    if (near(Z.st.caseta, 1.5)) return { activity:'caseta',text: 'Mirar el semillero', pos: [Z.st.caseta[0], 2.3, Z.st.caseta[1] - 0.8], fn: () => openSeeds(null) };
    if (near(Z.st.salir, 1.2)) return { activity:'salir',text: 'Volver al pueblo', pos: [Z.st.salir[0], 2.88, Z.st.salir[1]-.59], fn: () => c.travel(null) };
    return null;
  }
  if (R.zone) return null;
  if (R.trasto && trasto && near(W.evSpot, 2.5)) return { text: 'Ver la manta de Don Trasto', pos: [trasto.x, 2.4, trasto.z], fn: openTrasto, cust: { ch: trasto } };
  if (R.feria && near(W.evSpot, 2.4)) return { text: S.ribbonDay === S.day ? 'Tu cesta ya está en la mesa' : 'Presentar una cesta', ok: S.ribbonDay !== S.day, pos: [W.evSpot[0], 2.2, W.evSpot[1]], fn: openFeria };
  if (near(W.travel.huerta, 1.5)) return S.up.huerto ? { text: carry ? 'Al huerto, con las manos libres' : 'Entrar al huerto', ok: !carry, pos: [W.travel.huerta[0], 1.9, W.travel.huerta[1] - 0.5], fn: () => carry ? sfx('no') : c.travel('huerta') } : (c.lvl() >= 1 ? { text: 'El huerto de la abuela, lleno de zarzas. Encarga la obra en la libreta', ok: false, pos: [W.travel.huerta[0], 1.9, W.travel.huerta[1] - 0.5], fn: () => sfx('no') } : null);
  return null;
}
/** Lo que espera mañana: se enseña en el cierre de caja. */
export function vidaTomorrow() {
  const S = c.S, R = c.R, d = S.day + 1, wd = (d - 1) % 7, out = [], nb = NEIGH_ORDER.find(n => BDAY[n] === yday(d) && S.met[n]);
  if (WEEK_EV[wd] && (wd !== 6 || d >= 7) && (wd !== 2 || d >= 3)) out.push(WEEK_EV[wd].n.toLowerCase() + (wd === 2 ? ' en la plaza' : wd === 6 ? ` y concurso de cestas: «${temaDe(d).n.toLowerCase()}»` : ': el pescado se paga más y Pipa subasta'));
  if (nb) out.push(`cumpleaños de ${NEIGH[nb].n}`);
  const se2 = seIdx(d), ready = S.plots.filter((p, i) => p && plotSeason(p.c, i, se2) && (p.r || (p.w && p.d + 1 >= needOf(p)))).length, lost = S.plots.filter((p, i) => p && !plotSeason(p.c, i, se2)).length, dry = S.plots.filter((p, i) => p && !p.r && !p.w && plotSeason(p.c, i, se2)).length;
  if (ready) out.push(`${ready} ${ready === 1 ? 'bancal listo' : 'bancales listos'} en el huerto`); if (lost) out.push(`cambia la estación y se ${lost === 1 ? 'pierde 1 bancal' : `pierden ${lost} bancales`}`); else if (se2 !== seIdx()) out.push(`empieza ${se2 === 0 ? 'la' : 'el'} ${SE_N[se2]}`); if (dry) out.push(`${dry} sin regar no ${dry === 1 ? 'crecerá' : 'crecerán'}`);
  if (S.rw.colmena) out.push('un tarro de miel más');
  return out;
}
export function vidaAway(h) { const S = c.S; if (!S.rw.colmena) return null; const n = Math.min(6 - (S.hive || 0), Math.floor(h / 2)); if (n <= 0) return null; S.hive += n; applyVida(); return `Las abejas no han parado: ${n} ${n === 1 ? 'tarro' : 'tarros'} de miel esperando en la colmena.`; }
export function vidaLogros() {
  const S = c.S, C = S.cnt;
  return { huerta1: (C.harvest || 0) >= 1, zurron: bagIds().length >= 10, pesca5: Object.keys(FISH).every(id => S.seen[id]), regalo: (C.giftLove || 0) >= 1, gustos: Object.values(S.taste).reduce((a, t) => a + Object.keys(t).length, 0) >= 20, cinta: Object.values(S.ribbon).some(x => x >= 1), oro: Object.values(S.ribbon).some(x => x >= 3), alm3: pagesDone() >= 3, alm: almDone(), cumple: (C.bday || 0) >= 1, toque: (C.toque || 0) >= 20, aupa: (C.aupa || 0) >= 12, espalda: (C.sorpresas || 0) >= 5, dedo: (C.dedo || 0) >= 1, cestas: (C.cestas || 0) >= 3, guiso1: sabidos() >= 1, guisos: sabidos() >= GUISO_ORDER.length };
}
/** Cuántos guisos de Charca se saben ya. */
export const sabidos = () => GUISO_ORDER.filter(k => c.S.guisos?.[k]).length;
/** En qué guisos entra algo, por su nombre si ya se sabe. */
const enOlla = (id) => { const l = GUISO_ORDER.filter(k => GUISOS[k].de.includes(id)), si = l.filter(k => c.S.guisos?.[k]).map(k => GUISOS[k].n), no = l.length - si.length; if (!l.length) return ''; return si.length ? si.join(' y ') + (no ? `. Y ${no > 1 ? 'otros ' + ['', '', 'dos', 'tres', 'cuatro'][no] : 'otro'} que aún no sabes.` : '.') : 'Algo hace Charca con esto. <b>Prueba.</b>'; };
export const fishK = () => (id) => FISH[id] && (c.S.day - 1) % 7 === 4 ? 1.5 : 1;
