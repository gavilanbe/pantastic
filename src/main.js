import { capa } from './capa.js';
import { montar, mover as moverCapa, pintar as pintarCapa, K as HK, escena as escenaCapa, lente as lenteCapa } from './colgadero.js';
import { montarEnseres, EN } from './enseres.js';
import { montarBocadillos, sube, sello, migas, IND } from './bocadillos.js';
import { montarRincon, RIN, MADRE } from './rincon.js';
import { montarLetrero, LET } from './letrero.js';
import { montarCharla } from './charla.js';
import {clothBooth} from './country.js';
import {packProp,zonaALaVista,batchVillage} from './scenery.js';
import {portraitReady,cuelgaFoto,abreHogar,abreTapa,enVitrina,cuentas} from './hogar.js';
import { ratito, hojas } from './ratito.js';
import { abreLata, nocheLata } from './lata.js';
import { abreVitrina } from './vitrina.js';
import { abreCatalogo } from './catalogo.js';
import { abreCartel, pasoCartel, gira as giraCartel, ABIERTO, VUELVO, CERRADO } from './cartel.js';
import {places,tours,countPatches,patchURL,scrapbook} from './trails.js';
import { productCard,shoppingPlan,itemPicker } from './shop.js';
import {hills,grain,envelope,basket,seal,purse,medal} from './paper.js';
import {displayPin,schoolScene,exportMemory} from './keepsake.js';
import {garnish,textureFor} from './acabados.js';
import {deskArt} from './deskArt.js';
import {roscas,keepRings,beginTable,diner,offerFor,remember,memory,openTable,evening,textures,styleOf,desire} from './table.js';
import { daybook } from './daybook.js';
import { initDesk, panelInput, emblem } from './interface.js';
import { requestBubble, patience } from './bubbles.js';
import { tint, portrait } from './portraits.js';
import { dirige } from './coro.js';
import {ripeTree} from './grove.js';
import {greetDucks} from './lagoon.js';
import { mima } from './gato.js';
import { muele } from './muela.js';
import { sacos } from './sacos.js';
import { buenosDias, postStart, postStep, postBake, postSale, postTip, postal, openPost, preview } from './post.js';
import { fillDisplay, batchTray, displayDetail } from './display.js';
import { entraFeria, enFeria, vigilaFeria } from './feria.js';
import { ponArco, mueveArco, cercaArco, ARCO } from './arco.js';
import './patos.js';
import './manteo.js';
import './trile.js';
import './tombola.js';
import { turnMill, syncProjects } from './renovate.js';
import { takeOrder as counterSale, dealPrice, elegirPieza } from './counter.js';
import { revisa } from './cesta.js';
import { craftMark, starBook, earn, showStars } from './stars.js';
import { amasar } from './amasar.js';
import { oferta } from './oferta.js';
import { escribe, pincha, etiquetaTiza } from './pizarra.js';
import { muestras } from './muestras.js';
import { sparkle, stamp, shower, pulse, reduced } from './feel.js';
// Pantastic! — el obrador de Pan. Bucle principal, jornada, hornadas, clientes y economía.
import { abreCamara } from './camara.js';
import { abreAlbum, CABEN } from './album.js';
import { ESQUINA, ponEsquina, pasoEsquina, enEsquina, hayAlbum, albumFuera, sinVer, contestaHogaza, porLeer } from './esquina.js';
import { ESTAMPAS } from './estampas.js';
import { retrato } from './fotos.js';
import { startClub, earnStamp, openClub } from './club.js';
import { walker, guidance, pickTarget } from './walk.js';
import { tillTotal } from './atelier.js';
import { asoma, boca } from './boca.js';
import { abrePortada, PORTADA } from './portada.js';
import { BAKE, bakeStep, timers, heatOf, speedOf, steamable, perfect, steamStart, nextTray, ovenIntent } from './batches.js';
import { mat as gmat, mesh as gmesh, G as GG } from './gfx.js';
import { THREE, groundAt, initGfx, scene, renderer, render, present, trackFrame, setTimeOfDay, updateCamera, initParticles, updateParticles, drizzle, windU, cam, camTarget, burst, fx, Spring, clamp, lerp, rnd, light } from './gfx.js';
import { moverTejado, moverCalor, ponCalor, onda, calor, firmarTejado, pieza } from './pueblo.js';
import { templa, calorDe } from './lumbre.js';
import { montarTelon, telon } from './telon.js';
import { montarVestidor, reposo } from './viste.js';
import { toma, rueda, saltaToma } from './tomas.js';
import { alba } from './alba.js';
import { destapa } from './cuadrilla.js';
import { dormidos, mantaBajoElBanco } from './dormidos.js';
import { velada, ponResto, quitaResto, restoCerca, recogeResto, pasoResto } from './velada.js';
import { ayuda, visita, plans, OFICIO } from './airmail.js';
import { monta, desmonta, tajoCerca, sitioTajo, dejaCena, devuelve, lapsus, comoVa, VIENE, OLVIDA, PRENDA, VUELVE, FALTA } from './cena.js';
import { despertar, umbral } from './historia.js';
import { hornada } from './hornada.js';
import { convoca, PUERTA } from './convoca.js';
import { ponAbuela, pasoAbuela, estaAbuela, abuelaCh, sentarse, siete } from './banco.js';
import { ponSaca, pasoSaca, haySaca, mandaPan, cartaDeHoy } from './domingo.js';
import { cartaHTML } from './carta.js';
import { tarda } from './ficha.js';
import { anochece, apunta } from './anochecer.js';
import { prueba, sirve, dura, probado, acordarse } from './bocado.js';
import { faena, ocupada, parada } from './faena.js';
import { montaOlores, pasoOlores, limpiaOlores, seHuele, accionOlor, viaja, perenne, vuela, soltarVuelo, OLORES, OLOR_DE, tengo, rastro, oler, FUENTES } from './olores.js';
import { remolinoURL } from './cinta.js';
import { montarAromas } from './aromas.js';
import { recuerda, RECUERDOS } from './recuerdos.js';
import { montarVaho } from './vaho.js';
import { suenan, cumplido, pista, leccion } from './antojos.js';
import { montarRepisa, ponRepisa, pasoRepisa, mirarRepisa, RECUERDO_N } from './repisa.js';
import { buildWorld, updateWorld, walkingHeight, W, setUpgrade, setSeason, setStyle, setDucklings, collide } from './world.js';
import { makeChar, releaseCharacter, updateChar, PAN_LOOK, ISART_LOOK, MIGA_LOOK, randomLook } from './chars.js';
import { sun, hemi, fill } from './gfx.js';
import { makeTray as createTray, makeBread, releaseSprinkles, renderIcons, conPunto, FIRMADOS } from './breads.js';
import { TASTE, ITEMS, ITEM_ORDER, RATOS } from './data.js';
import { ING, BREADS, BREAD_ORDER, PRICE_LV, REP, NEIGH, NEIGH_ORDER, HEART_AT, UPG, UPG_ORDER, CAPS, PIPA, DIAS, TIEMPO, CARTA, CARTA_ROSCA, PROPIAS, RESPUESTAS, DOMINGOS, VISIT_LINES, NO_STOCK, CARO, CORREO, HALLAZGO, PIPA_LOOK, SUP, SUP_ORDER, MUEBLES, MUE_ORDER, TRACKS, TRACK_ORDER, STAFF, STAFF_ORDER, SEASONS, BONDS, LOGROS, STORY, ESPINO } from './data.js';
import { renderExtras } from './icons.js';
import { initLife, updateLife, cat, alVuelo, espanta } from './life.js';
import { ui, img, coin, stars, ingChip, $, ICON, XI } from './ui.js';
import { initAudio, resumeAudio, sfx, blip, note, music, toggleMute, recuerdoSonoro } from './audio.js';
import { partir } from './lena.js';
import { barrer } from './barrer.js';
import * as harina from './harina.js';
import { G as OF, montarOficio, pasoOficio, golpe, novato, consejo } from './oficio.js';
import { pasoHuerta } from './huerta.js';
import { abreMolino, pasoMolino, ponMolino, callaTejo, comenta, carga, huecoCarro, golpeCarro } from './molino.js';
import { llega, pasoLlegada, llegando } from './llegada.js';
import { aspas } from './aspas.js';
import { accionSiega, pasoSiega, dejaHoz, segando, apuntaCampo } from './siega.js';
import { campanada, pasoCampana, sonando, quienViene } from './campana.js';
import { firmar, zas, FACIL, remate } from './firma.js';
import { firma } from './breads.js';
import { CORTE, vale as firmaVale } from './corte.js';
import { DOUGH_TINT } from './breads.js';
import { precalienta, camera, toScreen, setQuality, setSee, see, canvasTex, porEncima } from './gfx.js';
import { setVolume, duck, ambient, audioScene, setStyle as setSound, setStation, setTune, setSurface } from './audio.js';
import { montaRadio, ponRadio, pasoRadio, abreRadio, radioAt, tararea } from './radio.js';
import { GUSTO, acuse, punadoDe, cartaDelDisco, CARTA_DISCO } from './ondas.js';
import { seAtreve, vaAlDial, alDial, comoEstaba, llegaBailando } from './bailar.js';
import { RADIO } from './data.js';
import { itemModels, addToque, makeItem } from './items.js';
import { morral } from './morral.js';
import { olla } from './olla.js';
import { GUISO_ORDER } from './guisos.js';
import { saves } from './saves.js';
import { picked, buhonero, openSeeds, openTrasto, openFeria, initVida, vidaDefaults, applyVida, vidaStartDay, vidaUpdate, vidaAction, vidaTomorrow, vidaAway, vidaLogros, sabidos, vidaTab, VIDA_TABS, startFish, ofLvl, xp, take, bagIds, sellPrice, openGift, canGift, tasteHTML, toqueK, toqueName, toqueFits, toqueList, useToque, almReady, give as giveItem, bagN, ii, fishK } from './vida.js';

const touchScreen = matchMedia('(pointer: coarse)').matches;
const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const T_OPEN = 8 * 60, T_LAST = 19 * 60, T_CLOSE = 19.5 * 60, MIN_PER_SEC = 1.6;
let nav;
const SPARE_AT = [4.3, -3.9], FF = 5;

let S, R, mode = 'boot', K = null, tSec = 0, cur = null, fiesta = null;
const keys = new Set(); let pressE = false, eBuf = 0, holdT = 0, hitstop = 0, lastCust = null; const joy = { x: 0, y: 0, on: false }; let ffHold = false, ffOn = false;
const CFG = Object.assign({ mus: 0.5, sfx: 0.8, q: 'auto', snd: 'real', relax: false }, (() => { try { return JSON.parse(localStorage.getItem('pantastic-cfg')) || {}; } catch { return {}; } })());
function applyComfort(){
  for(const name of ['gentle','bigPrint','toggleHold','southpaw'])document.body.classList.toggle(name,!!CFG[name]);
}
applyComfort();
const hit = (s) => { if(!reduced())hitstop = Math.max(hitstop, s); };
const pan = makeChar(PAN_LOOK); pan.morral = morral(pan); let miga = null, pipa = null, brasa = null, leva = null; const nbChar = {};

const marker = gmesh(GG.cone(0.11, 0.2, 4), gmat('#fff6da', { emissive: '#ffd98a', ei: 0.9, rough: 0.4 }), { r: [Math.PI, 0, 0], cast: false }); marker.visible = false;

// ---------- partida ----------
function fresh() { return { v: 1, day: 1, money: 30, rep: 0, ing: { harina: 8, levadura: 4 }, recipes: ['barra', 'hogaza'], prices: {}, pts: {}, met: {}, gave: {}, up: {}, build: [], baked: {}, wood: 6, lata: 0, home: {}, sup: {}, tr: {}, staff: {}, hornadas: 0, lastFiesta: 0, bond: {}, ach: {}, cnt: {}, look: {}, story: {}, ayer: [], years: 0, style: 'miel', tut: 0, intro: false, roscaLetter: false, fiesta: false, total: { sold: 0, earned: 0 }, seenLvl: 0 }; }
let slot = 0, albumFotos = {}, frozen = false, lastShot = 0, lastSave = 0;
function save() {
  if (TEST || frozen || !S || mode === 'knead') return;
  if (mode === 'play' && R && !R.ended) {
    if (tweens.some(w=>w.dir<0)) return;
    snapshotDay();
  }
  const anterior = S.last;
  S.last = Date.now();
  const guardado = saves.write(slot, S);
  if (!guardado && !save.avisado) ui.toast('No se pudo guardar. Comprueba el espacio disponible en el navegador.');
  if (guardado) lastSave = S.last;
  else S.last = anterior;
  save.avisado = !guardado;
  return guardado;
}
/** Foto del momento para la tapa de la libreta: se saca del lienzo recién pintado. */
function snap() { if (TEST || frozen || !S) return; try { render(); const cv = document.getElementById('c'), o = document.createElement('canvas'); o.width = 320; o.height = 200; const k = Math.max(320 / cv.width, 200 / cv.height), w = 320 / k, h = 200 / k; o.getContext('2d').drawImage(cv, (cv.width - w) / 2, (cv.height - h) / 2, w, h, 0, 0, 320, 200); saves.shot(slot, o.toDataURL('image/jpeg', 0.7)); lastShot = Date.now(); } catch { } }
/** Enlace para probar: ?probar, ?probar=casa… abre una partida avanzada que no toca ninguna de las guardadas. */
function partidaDePrueba(begin) {
  for (const k in saves) if (/^(setCur|write|morning|rewind|shot|rename|copy|remove|undo|clearBin|import|fotos)$/.test(k)) saves[k] = () => false;
  const s = fresh(), donde = Q.get('probar'), zona = { casa: 'home', fonda: 'fonda', molino: 'molino', rio: 'rio', huerta: 'huerta' }[donde]; frozen = true;
  Object.assign(s, { name: 'Partida de prueba', intro: true, tut: 7, ordTip: 1, roscaLetter: true, money: 1200, rep: 700, recipes: [...BREAD_ORDER], day: Number(Q.get('dia')) || 12, lata: 240, lataF: 2, home: { planta: true, alfombra: true, sillon: true }, bag: { mora: 3, romero: 2, trucha: 1 }, total: { ...s.total, sold: 348, earned: 4120 }, baked: { barra: 130, hogaza: 64, mollete: 52, integral: 20, chapata: 9 } });
  for (const id of NEIGH_ORDER) { s.met[id] = s.gave[id] = true; s.pts[id] = 20; } for (const k in ING) s.ing[k] = 40; for (const id of UPG_ORDER) s.up[id] = true;
  if (donde) s.hecho = { dormidos: 1 };
  // El álbum casi lleno: falta el banco de la puerta, que está a tres pasos.
  const once = donde === 'album' ? ESTAMPAS.filter(e => e.id !== 'banco') : []; if (once.length) { s.hecho.albumllega = 1; s.album = {}; once.forEach((e, i) => { s.album[e.id] = { p: e.pie || 'Pan', d: Math.max(1, s.day - 8 + (i >> 1)), t: { cola: 2, lluvia: 0 }[e.id] ?? 1, r: s.day, v: i < 1 || i > 5 ? 1 : 0 }; }); }
  cam.zoom = cam.zoomTo = 0.72; frame.snap = true; begin(0, s);
  for (const e of once) albumFotos[e.id] = retrato('album-' + e.id);
  if (zona || once.length || donde === 'verbena') { const t = setInterval(() => { if (toma.a) return void saltaToma(); if (ui.dialogOpen) return void ui.dlgNext?.(); if (!canNavigate() || !R || tweens.length) return; clearInterval(t); if (once.length) { pan.x = 4.35; pan.z = 2.6; pan.yaw = pan.yawTo = Math.PI; frame.snap = true; } else zona ? travel(zona) : aLaVerbena(); }, 250); }
}
/** Recarga la página y entra directa en una libreta (tras rebobinar o cambiar de partida). */
function jump(i) {
  frozen = true;
  try { if (i != null) sessionStorage.setItem('pantastic-go', String(i)); }
  catch { /* Sin almacenamiento de sesión se vuelve a la portada. */ }
  location.reload();
}
const lvl = () => { let l = 0; REP.forEach((r, i) => { if (S.rep >= r.at) l = i; }); return l; };
const hearts = (id) => { const p = S.pts[id] || 0; let h = 0; HEART_AT.forEach((a, i) => { if (p >= a) h = i; }); return h; };
const trk = (id) => S.tr[id] || 0, trCost = (id) => Math.round(TRACKS[id].base * Math.pow(TRACKS[id].g, trk(id)) / 5) * 5;
const batchN = () => (R?.air?.power>=28?1:0) + (R?.air?.active.includes('bulk')?1:0) + (S.fairground?.built.star ? 1 : 0) + (S.up.bandeja ? 6 : 4) + Math.floor(trk('bandejas') / 2);
const wages = () => STAFF_ORDER.reduce((a, id) => a + (S.staff[id] ? STAFF[id].wage : 0), 0) + (S.up.miga ? 20 : 0);
const bond = (id, h) => !!S.bond[id + h];
const season = () => SEASONS[Math.floor(((S.day - 1) % 28) / 7)];
const mastery = (id) => { const n = (S.baked[id] || 0) * (bond('ulular', 3) ? 1.34 : 1); return n >= 120 ? 3 : n >= 48 ? 2 : n >= 16 ? 1 : 0; };
const cnt = (k, n = 1) => { S.cnt[k] = (S.cnt[k] || 0) + n; };
/** Suma cariño y dispara los lazos de tres y cinco corazones. */
function gainPts(id, n) { if (R?.rato === 'cuadro' && n > 0 && !(S.rato.mimo ||= {})[id]) { S.rato.mimo[id] = 1; n *= 2; } S.pts[id] = (S.pts[id] || 0) + n; for (const h of [3, 5]) if (hearts(id) >= h && !S.bond[id + h]) { S.bond[id + h] = true; setTimeout(() => { sfx('fanfare'); ui.toast(`${face(id, 'happy')} Lazo con ${NEIGH[id].n} ${'♥'.repeat(h)}: ${BONDS[id][h]}`, 'gold'); checkLogros(); }, 1800 + h * 300); } }
const renown = () => Math.min(10, Math.max(0, Math.floor((S.rep - REP[REP.length - 1].at) / 400)));
const comfort = () => MUE_ORDER.filter(id => S.home[id]).length;
const supOf = (ing) => SUP_ORDER.find(k => SUP[k].ings.includes(ing));
const supLvl = (k) => Math.min(5, Math.floor((S.sup[k] || 0) / 96));
const supStamps = (k) => supLvl(k) >= 5 ? 8 : Math.floor(((S.sup[k] || 0) % 96) / 12);
const priceAt = (id,level) => Math.max(1, Math.round(BREADS[id].price * PRICE_LV[level].k * (1 + (S.pm || 0) * 0.06) * (1 + renown() * 0.02) * (1 + Math.min(10, S.hornadas || 0) * 0.05) * (1 + (S.years || 0) * 0.03))) + mastery(id) + (S.rw?.sello ? 1 : 0);
const priceOf = id=>priceAt(id,S.prices[id]??1);
const ingPrice = (id) => Math.max(1, Math.round(ING[id].p * (R.market[id] || 1) * (S.up.molino && ['harina', 'integral', 'centeno'].includes(id) ? 0.67 : 1) * (R.disc || 1) * (1 - supLvl(supOf(id)) * 0.04) * (bond('tejo', 3) && ['harina', 'integral', 'centeno'].includes(id) ? 0.9 : 1) * (R.cheap === id ? 0.7 : 1)));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const face = (id, ex = 'idle') => `<img src="${XI.face[id === 'pan' && S?.hero === 'isart' ? 'isart' : id][ex]}" alt="">`;
const iimg = (id) => `<img src="${XI.ing[id]}" alt="">`;
const canMake = (id) => Object.entries(BREADS[id].ing).every(([k, n]) => (S.ing[k] || 0) >= n);
const batchCost = (id) => Object.entries(BREADS[id].ing).reduce((a, [k, n]) => a + ING[k].p * n, 0);
const shelfCount = () => Object.values(R.shelf).reduce((a, b) => a + b.length, 0);
const knownNeigh = () => NEIGH_ORDER.filter(id => NEIGH[id].lvl <= lvl());

const climaDe = (d) => { if (d <= 1) return 'sol'; const x = rnd(d * 9973 + 17)(); return x < 0.5 ? 'sol' : x < 0.7 ? 'nubes' : x < 0.86 ? 'lluvia' : 'viento'; };
/** Un aviso para dentro de un rato: entra en la cola de Madre si sigue siendo hoy. */
function luego(ms,p){ const day=R; setTimeout(()=>{ if(R===day)R.avisos.push(p); },ms); }
/** Empieza el día: Pan lo escribe en la harina y Madre dice qué tiene de particular. */
function amanece(sigue){
  const di=(p)=>{ if(!TEST||TOMAS)R.avisos.unshift(p); }; R.leccion=R.time+25; RIN?.calla();
  if(sigue){ di({html:`Por aquí íbamos. <b>Son las ${$('#dc-time').textContent}.</b>`,cara:'happy'}); return sfx('day'); }
  const d=buenosDias(S,R),day=R,dice=()=>{ if(R!==day)return; sfx('day'); if(S.tut>=6)di({html:d.dice,cara:'happy'}); };
  if(!TOMAS||reduced())return destapaObras(dice);
  alba({pan,dia:S.day,titulo:S.day===1?'Día 1':d.titulo,dibujo:S.day===1?-1:d.dibujo,hora:7.05,animo:{lluvia:'sonrie',viento:'risa'}[R.weather]||'happy',miran:miga?[miga]:[],vel:S.day>8?1.25:1,fin(){frame.snap=true;destapaObras(dice);}});
}
function startDay(first = false) {
  tillTotal(W,0);
  S.recipes=[...new Set(S.recipes)];
  if(!S.recipes.includes('rosca')) S.roscaLetter=false;
  document.body.classList.remove('in-hornada');
  $('#fiesta-ready')?.remove(); ui.clearToasts();
  nav.cancel(); pan.vx = pan.vz = 0; pressE = false; eBuf = 0;
  cam.zoomTo = .72; cam.pitchTo = 0;
  if (!TEST && !frozen&&!S.night&&!S.mid) saves.morning(slot, S);
  const resuming = S.mid?.day === S.day || S.night?.day===S.day;
  const r = rnd(S.day * 9973 + 17), wd = (S.day - 1) % 7;
  const wk = S.day === 1 ? 'sol' : (() => { const x = r(); return x < 0.5 ? 'sol' : x < 0.7 ? 'nubes' : x < 0.86 ? 'lluvia' : 'viento'; })();
  const market = {}; const ids = Object.keys(ING);
  ids.forEach(id => market[id] = 0.85 + r() * 0.35);
  if (S.day > 1) { market[ids[Math.floor(r() * ids.length)]] = 0.6; market[ids[Math.floor(r() * ids.length)]] = 1.45; }
  const sellable = S.recipes.filter(x => x !== 'rosca' || S.fiesta);
  const antojo = S.day === 1 ? null : sellable[Math.floor(r() * sellable.length)];
  ui.clearWorld();limpiaOlores();
  for(const f of flying){f.o.removeFromParent();releaseSprinkles(f.o);}
  flying.length=0;
  for (const s of [...W.fermSlots, ...W.ovenSlots]) s.holder.clear();
  if (R) { for (const c of R.cust) removeCustomer(c); for (const c of R.stroll) scene.remove(c.ch.root); for(const f of R.forage||[]) scene.remove(f.m); }
  for (const s of W.cartSlots) s.holder.clear();
  R = { time: 7 * 60, shelf: {}, carry: null, ferm: [null, null, null], oven: [null, null], cart: [null, null, null], reveal: [], avisos: [], tAviso: .8, streak: 0, fire: 0.7, brb: false, stroll: [], chatted: {}, finds: [], mail: null, disc: 1, cust: [], spawns: [], slots: Array(4 + (trk('mostrador') >= 4 ? 1 : 0) + (trk('mostrador') >= 8 ? 1 : 0)).fill(null), zone: null, waits: [], weather: wk, antojo, market, wd, open: false, ended: false, today: { opening:S.money, sold: 0, income: 0, tips: 0, spent: 0, lost: 0, rep: 0, by: {} }, migaT: 0, leafT: 0, spare: 0, idleT: 0, dirt: [], clean: false, oferta: null, recado: null, lingered: {}, autoBrb: false };
  R.mojado = wk === 'lluvia' || S.day > 1 && climaDe(S.day - 1) === 'lluvia'; R.olidos = {}; R.antojos = S.day > 1 ? suenan(S, R) : []; ponRepisa(S); ponEsquina(S); pan.nariz = 0;
  postStart(S,R); platoDeAnoche(resuming); mantaBajoElBanco(!!S.hecho?.dormidos); startClub(S); syncProjects(S); showStars(S); setTimeout(ponArco, TEST ? 0 : 2600);
  templa(S,true); R.calor0=calorDe(S);
  W.slots = W.slotSets[R.slots.length].map(z => ({ x: -3.0, z }));
  for (const a of S.ayer || []) (R.shelf[a] ||= []).push({ q: 1, old: true }); if(!S.night) S.ayer = [];
  setCarry(null); refreshBaskets();
  // llegadas
  const L = lvl();
  // obras encargadas ayer: terminadas esta mañana
  for (const id of UPG_ORDER) desmonta(id);
  for (const id of S.build || []) {
    if (resuming) { monta(id, S.cena?.[id]); continue; }
    S.up[id] = true; R.reveal.push(id); hanEstado(id);
  }
  if (!resuming) { S.build = []; S.cena = {}; }
  applyUpgrades(false);
  let n = 11 + L * 3 + trk('fama') + (bond('zarza', 5) ? 2 : 0) + (S.up.jardin ? 2 : 0) + (S.up.reforma ? 3 : 0) + (S.up.terraza ? 3 : 0) + (S.up.puesto ? 2 : 0) + (S.up.farolillos ? 3 : 0) + (S.up.fuente ? 3 : 0);
  n = Math.round(n * TIEMPO[wk].k * (wd === 6 ? 1.35 : 1) * (S.day === 1 ? 0.9 : 1));
  if(R.air.active.includes('friends'))n+=4;
  const peak = () => { const c = [9.2, 13.3, 17.4][Math.floor(r() * 3)]; return clamp((c + (r() + r() + r() - 1.5) * 1.5) * 60, T_OPEN + (S.day === 1 ? 70 : 25), T_LAST - 10); };
  const nb = knownNeigh();
  nb.forEach(id => { R.spawns.push({ t: peak(), nb: id }); if (hearts(id) >= 3) R.spawns.push({ t: peak(), nb: id }); });
  for (let i = nb.length; i < n; i++) R.spawns.push({ t: peak(), seed: S.day * 100 + i });
  R.spawns.sort((a, b) => a.t - b.t);
  if (S.day === 1 && R.spawns.length) { R.spawns[0].t = T_OPEN + 65; if (R.spawns[0].nb !== 'lana') { const i = R.spawns.findIndex(s => s.nb === 'lana'); if (i > 0) [R.spawns[0].nb, R.spawns[i].nb, R.spawns[0].seed, R.spawns[i].seed] = [R.spawns[i].nb, R.spawns[0].nb, R.spawns[i].seed, R.spawns[0].seed]; } }
  beginTable(S,R,resuming);
  schoolScene(S.table?.school);
  if(!resuming&&S.specialty==='viaje'){
    R.cart[0]={id:'barra',n:2,q:2,stage:'baked',finish:'crunch'};
    W.cartSlots[0].holder.add(makeTray('barra',2,'baked',0));
  }
  // que nunca se quede sin poder hornear: si ni con lo que hay ni con el monedero sale una hornada, Tejo fía
  const short = (id) => Object.entries(BREADS[id].ing).reduce((a, [k, q]) => a + Math.max(0, q - (S.ing[k] || 0)) * ingPrice(k), 0);
  if (!resuming && Math.min(...S.recipes.map(short)) > S.money) { S.ing.harina = Math.max(S.ing.harina || 0, 4); S.ing.levadura = Math.max(S.ing.levadura || 0, 2); R.avisos.push({ html: 'Tejo te ha fiado harina. <b>«Ya me lo pagarás en pan.»</b>' }); }
  if (S.staff.lenador && !first && S.woodDay !== S.day && !resuming) { S.woodDay=S.day; crew('wood',5);S.wood += 5; refreshWood(); }
  R.madre = S.madreBuff === S.day; R.repT = [12.5 * 60, 16.5 * 60];
  ripeTree(W,S);W.lagoon.watch=false;W.lagoon.wave=W.duckFeedT=0;
  setDucklings(S.ducklings || 0); R.espino = false; if (espino) scene.remove(espino.root);
  if (S.day > 1 && (S.day - 1) % 28 === 0 && !first && S.yearDay !== S.day) { S.yearDay = S.day; S.years = (S.years || 0) + 1; R.avisos.push({ html: `${S.years === 1 ? 'Un año' : `${S.years} años`} en Migas. Se nota: tu pan vale <b>un 3 % más</b>.`, cara: 'happy' }); }
  const se = season(); R.cheap = se.cheap; setSeason(se); ponMolino(W, S.trigal?.c, S.trigal ? S.day - S.trigal.d + (S.day > S.trigal.d && R.weather === 'lluvia' ? 1 : 0) : 0, S.gavillas || 0); apuntaCampo(S); ponRecien(); R.fair = wd === 6; R.fondaWant = sellable.filter(x => x !== 'rosca')[Math.floor(r() * Math.max(1, sellable.filter(x => x !== 'rosca').length))] || 'hogaza';
  for (const [sn, bid] of [['verano', 'coca'], ['otoño', 'calabaza']]) if (se.n === sn && !S.recipes.includes(bid) && !first) luego(6000, () => { unlock(bid, `la feria de ${sn}`); }); R.fxT = 0; if (se.n === 'invierno' && R.weather === 'lluvia') R.weather = 'nubes';
  ui.setDay(S.day, DIAS[wd], R.weather, se.n); ui.setMoney(S.money); updRep();
  if ((S.day - 1) % 7 === 0 && S.day > 1 && !first) { const l = se.up.filter(x => S.recipes.includes(x)).map(x => BREADS[x].n.toLowerCase()); R.avisos.push({ html: `Empieza ${se.n === 'primavera' ? 'la' : 'el'} ${se.n}. Se lleva ${l.length ? `<b>${l.join('</b> y <b>')}</b>` : '<b>lo de siempre</b>'}.`, cara: 'happy' }, { html: `Y ${ING[se.cheap].n.toLowerCase()}, <b>a buen precio</b>.` }); }
  // encargos del día
  R.orders = []; if (S.day >= 3) { const who = NEIGH_ORDER.filter(id => S.met[id]); const cnt = 1 + (L >= 3 ? 1 : 0) + (bond('charca', 3) ? 1 : 0); if (bond('charca', 3) && who.includes('charca')) { who.splice(who.indexOf('charca'), 1); who.unshift('charca'); } for (let i = 0; i < cnt && who.length; i++) { const w = who.splice(i === 0 && bond('charca', 3) && who[0] === 'charca' ? 0 : Math.floor(r() * who.length), 1)[0], favs = NEIGH[w].favs.filter(f => S.recipes.includes(f)), bread = favs.length ? favs[Math.floor(r() * favs.length)] : sellable[Math.floor(r() * sellable.length)], n = Math.min(batchN() + 2, 3 + Math.floor(r() * 3) + (L > 3 ? 1 : 0)), by = i ? 18.5 : 16; if (bread === 'rosca') continue; R.orders.push({ who: w, bread, n, by, pay: Math.round(priceOf(bread) * n * 1.4 * (bond('charca', 5) ? 1.2 : 1)), done: false, late: false }); } if (R.orders.length) luego(5400, () => { orderIntro(R.orders[0]); }); } drawOrders();
  // La pizarra: primero lo que pasa hoy; luego, lo demás.
  R.notas = vidaStartDay(first, r); if (wk === 'lluvia') R.notas.push('Llueve: apetece dulce'); else if (wd === 6) R.notas.push(`Feria de ${season().n}: ¡medio pueblo!`);
  if (S.recipes.includes('rosca') && !S.fiesta) R.notas.push('8 roscas al atardecer: ¡la Hornada!'); else if (S.fiesta) R.notas.push(S.day - (S.lastFiesta || 0) >= 7 ? 'Otra Hornada: 8 roscas hoy' : `Hornada en ${7 - (S.day - S.lastFiesta)} días`); else R.notas.push(`${S.recipes.length} recetas de ${BREAD_ORDER.length}`);
  pintaPizarra();
  ui.rain(false); R.inHome = false; for (const id of MUE_ORDER) W.home.fur[id].visible = !!S.home[id];

  // mundo vivo: hallazgos, buzón, vecinos de paseo, Pipa en la plaza
  $('#brb').classList.add('hide'); refreshWood(); refreshSpare(); refreshDirt();
  const spots = [...W.findSpots].sort(() => r() - 0.5).slice(0, bond('pua', 5) ? 5 : 4); W.findMesh.forEach((m, i) => { m.visible = i < spots.length; if (spots[i]) m.position.set(spots[i][0], 0.35, spots[i][1]); }); R.finds = spots.map((p, i) => ({ x: p[0], z: p[1], i }));
  const friends = NEIGH_ORDER.filter(id => S.met[id] && hearts(id) >= 1), suya = first ? null : cartaDelDisco(S) ? { disco: 1 } : cartaDeHoy(S); ponSaca(S, R); ponAbuela(S, R); if (!resuming) avisaAlbum(first);
  if (suya) { R.mail = suya; if (!resuming) luego(4400, () => R.mail === suya ? { html: suya.disco ? 'Hay carta. <b>Alguien oyó la radio anoche.</b>' : suya.resp != null ? 'Hay carta. <b>Ha contestado.</b>' : 'Hay carta. Y no es <b>para ti</b>.', cara: 'wow', senala: BUZON } : null); }
  else if (S.day > 1 && friends.length && (r() < 0.65 || bond('zarza', 3))) { const from = friends[Math.floor(r() * friends.length)], coins = r() < 0.4; R.mail = { from, text: CORREO[from][Math.floor(r() * CORREO[from].length)], gift: coins ? { coins: 4 + Math.floor(r() * 4) + hearts(from) * 2 } : { ing: ['levadura', 'harina', 'mantequilla', 'azucar', 'nueces'][Math.floor(r() * 5)], n: 2 + (hearts(from) > 2 ? 1 : 0) } }; luego(4600, () => R.mail?.from === from ? { html: `Hay carta de <b>${NEIGH[from].n}</b>.`, senala: BUZON } : null); }
  const HANG = [[-12.6, 7.4], [-8, 9.4], [-7, 5], [2, 5.2], [5.6, 8.2], [10.5, 4.2], [13.8, 5.2], [-3, 4.2]];
  R.hang = HANG; R.routine = NEIGH_ORDER.filter(id => S.met[id] && NEIGH[id].lvl <= L).map(id => ({ nb: id, out: (8.2 + r() * 3.2) * 60, state: 'home' })); for (const b of W.benchSeats) b.used = null; for (const id of NEIGH_ORDER) if (nbChar[id]) { nbChar[id].root.position.y = 0; nbChar[id].sit = false; }
  if (!pipa) { pipa = makeChar(PIPA_LOOK); } pipa.x = W.pipaSpot[0]; pipa.z = W.pipaSpot[1]; pipa.yaw = pipa.yawTo = 0.3; R.pipa = S.day >= 2; if (R.pipa) scene.add(pipa.root); else scene.remove(pipa.root);
  ui.unanchor(R.fermG); R.fermG = ui.anchor('gauge fdots', '<div class="fb"><i></i></div><div class="fb"><i></i></div><div class="fb"><i></i></div>', [3.0, 2.34, -4.95]); tweens.length = 0; for (const sl of [...W.fermSlots, ...W.ovenSlots]) sl.holder.position.set(...sl.p);
  pan.x = 1.6; pan.z = -2.6; pan.yawTo = pan.yaw = 0; pan.goto = null;
  $('#keys').classList.toggle('gone',S.day>1||S.tut>0); if (S.radio?.prest != null) comoEstaba(S.radio); ponRadio(S); applyRadio(); if (!resuming && S.day > 2 && !S.radio.avisada && !R.fair) { S.radio.avisada = S.day; luego(16000, { html: 'En esa radio hay <b>más vecinos</b> de los que parece.', cara: 'pillo', senala: { x: W.radio.st[0], z: W.radio.st[1], activity: 'radio', label: 'La radio' } }); }
  mode = R.reveal.length ? 'reveal' : 'play'; music('day'); $('#hud').classList.remove('away'); $('#goal').title='Agenda de hoy (I)';ui.show('#hud', true);
  if(S.recipes.length>=9 && !S.roscaLetter && NEIGH_ORDER.every(id=>S.gave[id])){
    const day=R; setTimeout(()=>{if(R===day) day.letterReady=true;},3400);
  }
  R.rato=S.rato?.dia===S.day?S.rato.id:null;if(W.home.luz)W.home.luz(R.rato==='lampara'?1:0);
  if(resuming)loadMid();
  if(S.night?.day===S.day){ R.ended=true;mode='summary';R.today=S.night.today;return presentClose(S.night,true); }
  if(S.celebrating===S.day && resuming) return startFiesta(true);
  if(!first){
    amanece(resuming);
  }
  save();
  if (!resuming && !first && !TEST) setTimeout(() => ui.saved('Mañana guardada'), 3600);
}
function rankGoal(){
  const l=lvl(),next=REP[l+1],stars=renown(),goal=next?.at??(stars>=10?null:REP[l].at+(stars+1)*400);
  return {goal,need:goal?Math.max(0,goal-S.rep):0,name:next?.n??(goal?`Renombre · ${stars+1} ★`:'Fama máxima')};
}
function openLedger(){
  if(!canNavigate())return;
  const t=R.today,{goal,need,name}=rankGoal(),rows=[
    ['Ventas · '+t.sold+(t.sold===1?' pan':' panes'),t.income],['Propinas',t.tips],['Encargos',t.orders],
    ['Repartos',t.reparto],['Zurrón',t.zurron],['Correo',t.post],['Club de la Espiga',t.club],['Gastos',-t.spent]
  ].filter(([label,n],i)=>n||i<=1||label==='Gastos');
  const logged=rows.reduce((s,[,n])=>s+n,0),change=t.opening==null?logged:S.money-t.opening;
  if(change!==logged)rows.push(['Otros movimientos',change-logged]);
  const signed=n=>n>0?'+'+n:String(n);
  const sh=ui.modal(`<button class="x" aria-label="Volver">✕</button>
    <header class="folio-head">${purse}<div><small>Día ${S.day} · ${$('#dc-time').textContent}</small><h2>La caja de hoy</h2></div></header>
    <div class="ledger-body scroll">
      <div class="till-label">En el monedero <b>${S.money} ${coin}</b></div>
      ${t.opening!=null?`<div>Al abrir <b>${t.opening}</b></div>`:''}
      ${rows.map(([label,n])=>`<div>${label}<b>${signed(n)}</b></div>`).join('')}
      <div class="profit">${t.opening==null?'Total registrado':'Balance del día'} <b>${signed(change)} ${coin}</b></div>
      ${wages()?`<small>Al cerrar pagarás hasta ${wages()} en jornales.</small>`:''}
      <section>${medal}<div><b>${goal?'Siguiente nivel · ':''}${name}</b>
      <p>${goal?`Te faltan ${need} puntos de fama. Sirve panes dorados y completa encargos.`:'Has alcanzado el mayor renombre de Migas.'}</p>
      <small>${S.rep} de fama · ${signed(t.rep)} hoy</small></div></section>
    </div>
    <footer><button class="btn see-works">Ver obras</button><button class="btn main resume-baking">Volver</button></footer>`,'closing ledger');
  sfx('page');
  sh.querySelector('.x').onclick=sh.querySelector('.resume-baking').onclick=()=>ui.closeModal();
  sh.querySelector('.see-works').onclick=()=>{ui.closeModal();openBook('obras');};
  ui.onKey=k=>{if(k==='enter'||k==='e')ui.closeModal();};
}
function updRep() { const l = lvl(), a = REP[l].at, b = REP[l + 1]?.at, rn = renown(); ui.setRep(REP[l].n + (rn ? ' ' + '★'.repeat(Math.min(rn, 5)) + (rn > 5 ? '+' + (rn - 5) : '') : ''), b ? (S.rep - a) / (b - a) : rn >= 10 ? 1 : ((S.rep - a) % 400) / 400, l + 1 + rn);
  const {goal,need,name}=rankGoal();
  $('#rep-xp').textContent=goal?S.rep+' / '+goal:'Máx.';
  $('#rep').title=goal?`Faltan ${need} de fama para «${name}»`:name;
}
function addRep(n, x, y, z) {
  if (n <= 0) return; const before = lvl(), rn0 = renown(); S.rep += n; R.today.rep += n; updRep();
  if (renown() > rn0) setTimeout(() => { sfx('fanfare'); burst('confetti', pan.x, 1.8, pan.z, 40); ui.toast(`★ Renombre ${renown()}: todo el pan vale un 2 % más`, 'gold'); }, 700);
  if (lvl() > before) setTimeout(() => {
    const l = lvl(); sfx('fanfare'); pan.act('joy'); pan.say('happy', 2); burst('confetti', pan.x, 1.8, pan.z, 40);
    const news = NEIGH_ORDER.filter(id => NEIGH[id].lvl === l).map(id => NEIGH[id].n);
    ui.toast(`♥ Nivel ${l + 1}: ${REP[l].n}` + (news.length ? ` · Mañana vendrá ${news.join(' y ')}` : ''), 'gold');
    if (UPG_ORDER.some(id => UPG[id].lvl === l)) setTimeout(() => ui.toast('Hay obras nuevas en la libreta', 'good'), 3200);
  }, 700);
}

// ---------- bandejas y cestas ----------
function makeTray(id,n,stage,tone,loaf){
  const cruda=stage!=='baked',tray=createTray(id,n,stage,tone,loaf?.finish);
  if(loaf&&!cruda)for(const piece of tray.userData.items)garnish(piece,loaf);
  // Lo ya cortado conserva su firma, todavía cerrada.
  if(cruda&&loaf?.scored&&tray.userData.punto)tray.userData.punto.abre=.12;
  batchTray(tray);
  return tray;
}
function setCarry(b) {
  R.carry = b; pan.carryAnchor.clear(); pan.carry = !!b;
  if (b && b.stage === 'wood') { for (let i = 0; i < 3; i++) { const l = new THREE.Group(); pieza(['palop', 'paloa', 'palor'][i], { parent: l, p: [.28, 0, 0], r: [i * 1.9 + .5, 0, Math.PI / 2] }); l.position.set(0, i === 2 ? 0.19 : 0.04, i === 2 ? -0.08 : (i ? -0.20 : 0.05)); l.rotation.y = (i - 1) * .09; pan.carryAnchor.add(l); } }
  else if (b) { const t = makeTray(b.id, b.n, b.stage === 'order' ? 'baked' : b.stage, b.burnt ? 1 : b.tone || 0,b); t.scale.setScalar(0.82);pan.carryAnchor.add(t); }
}
const tweens = [];
/** Desliza una bandeja entre las manos de Pan y su hueco. dir 1 = entra, -1 = sale. */
function slide(slot, dir, done) { const hp = new THREE.Vector3(); pan.carryAnchor.getWorldPosition(hp); tweens.push({ slot, dir, t: 0, hp: [hp.x, hp.y, hp.z], done }); if (dir > 0) slot.holder.position.set(hp.x, hp.y, hp.z); }
function updateTweens(dt) { for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t = Math.min(1, w.t + dt / 0.32); const k = w.dir > 0 ? 1 - Math.pow(1 - w.t, 3) : 1 - w.t * w.t, p = w.slot.p; w.slot.holder.position.set(w.hp[0] + (p[0] - w.hp[0]) * k, w.hp[1] + (p[1] - w.hp[1]) * k + Math.sin(k * Math.PI) * 0.12, w.hp[2] + (p[2] - w.hp[2]) * k); if (w.t >= 1) { tweens.splice(i, 1); w.slot.holder.position.set(...p); w.done?.(); } } }
/** Lo tostado que está un pan según lo que lleva dentro: 0 masa, 1 dorado, 2 quemado. */
const puntoDe=t=>t<BAKE.raw?.34*(t/BAKE.raw):t<BAKE.gold0?.34+.58*(t-BAKE.raw)/(BAKE.gold0-BAKE.raw):t<=BAKE.gold1?.92+.14*(t-BAKE.gold0)/(BAKE.gold1-BAKE.gold0):Math.min(2,1.06+.94*(t-BAKE.gold1)/(BAKE.burnt-BAKE.gold1));
function holderTray(slot,b,look){
  slot.holder.clear();
  if(!b)return;
  const baking=b.stage==='baking';
  const tray=makeTray(b.id,b.n,look||(baking?'proofed':b.stage),b.tone||0,b);
  if(baking)tray.position.z=-(b.depth||0)*.15;
  slot.holder.add(tray);
}
const corto = (id) => BREADS[id].n.replace('Pan de ', '').replace(' de aceitunas', '').replace(' de chocolate', '').replace(' de semillas', '').replace(' de la Hornada', '');
function refreshBaskets() {
  const have = Object.keys(R.shelf).filter(k => R.shelf[k].length);
  for (const b of W.basketGroups) if (b.id && !have.includes(b.id)) { b.id = null; }
  for (const id of have) if (!W.basketGroups.some(b => b.id === id)) { const f = W.basketGroups.find(b => !b.id); if (f) f.id = id; }
  for (const b of W.basketGroups) {
    const n = b.id ? Math.min(6, R.shelf[b.id].length) : 0, sig = b.id ? R.shelf[b.id].slice(-6).map(l => [l.q,l.burnt,l.old,l.tq,l.tone,l.finish,l.s].join(':')).join('|') : ''; if (b.n === n && b.shown === b.id && b.sig === sig) continue; b.sig = sig;
    const loaves=[]; b.n = n; b.shown = b.id;
    for (let i = 0; i < n; i++) {
      // siempre dentro del borde de la cesta: las piezas largas a lo ancho, las redondas en cuadrícula
      const lf = R.shelf[b.id][R.shelf[b.id].length - 1 - i] || {}, m = makeBread(b.id, lf.burnt ? 1 : lf.old ? 0.25 : lf.tone || 0), long = ['barra', 'semillas', 'nueces', 'chapata'].includes(b.id), lay = Math.floor(i / (long ? 3 : 4)), k = i % (long ? 3 : 4);
      if (long) { m.scale.setScalar((b.id === 'barra' ? 0.62 : 0.8) * Math.min(1.04, lf.s || 1)); m.position.set(lay ? 0.02 : 0, 0.005 + lay * 0.09, (k - 1) * 0.2 + lay * 0.1); m.rotation.y = (k - 1) * 0.06; }
      else { m.scale.setScalar(0.56 * Math.min(1.05, lf.s || 1)); m.position.set((k % 2 ? 0.17 : -0.17) * (lay ? 0 : 1), 0.005 + lay * 0.11, (k < 2 ? -0.16 : 0.16) * (lay ? (i % 2 ? 1 : -1) : 1)); m.rotation.y = i * 1.3; }
      garnish(m,lf);
      if (lf.tq) addToque(m, lf.tq);
      loaves.push(m);
    }
    fillDisplay(b.items,loaves);
  }
  for (const b of W.basketGroups) { const ofe = b.id && R.oferta === b.id, key = b.id ? b.id + priceOf(b.id) + (R.antojo === b.id) + (ofe ? R.reclamo : '') : ''; if (b.tagKey === key) continue; b.tagKey = key; b.tag.visible = !!b.id; if (!b.id) continue; const g = b.tagTex.userData.g; if (ofe) { etiquetaTiza(g, { n: corto(b.id), antes: precioOferta(b.id), precio: precioOferta(b.id, R.reclamo || 'rebaja'), rec: R.reclamo || 'rebaja' }); b.tagTex.needsUpdate = true; continue; } g.clearRect(0, 0, 128, 96); g.fillStyle = R.antojo === b.id ? '#ffe9a8' : '#fffdf5'; g.beginPath(); g.roundRect(3, 3, 122, 90, 12); g.fill(); g.strokeStyle = '#c98a5a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#7a4a2a'; g.textAlign = 'center'; g.font = '800 17px "Baloo 2", ui-rounded, "Arial Rounded MT Bold", sans-serif'; g.fillText(corto(b.id), 64, 27, 112); g.font = '900 50px "Baloo 2", ui-rounded, "Arial Rounded MT Bold", sans-serif'; g.fillStyle = '#e2664f'; g.fillText(String(priceOf(b.id)), 52, 78); g.fillStyle = '#f5c33b'; g.beginPath(); g.arc(96, 62, 13, 0, 7); g.fill(); g.strokeStyle = '#c98a2a'; g.lineWidth = 3; g.stroke(); b.tagTex.needsUpdate = true; }
  ui.setShelf(R.shelf);
  if(R.pinShown!==R.today.pin||!R.pinsReady){displayPin(R.today.pin);R.pinShown=R.today.pin;R.pinsReady=true;}
}

// ---------- hornada ----------
function missingFor(id,lots=1) {
  return Object.entries(BREADS[id].ing).map(([k,n])=>[k,Math.max(0,n*lots-(S.ing[k]||0))]).filter(([,n])=>n);
}
/** A qué huele una masa: a lo que se le haya puesto o, si no, a trigo recién molido. */
const aroma = (b) => !b || b.burnt ? null : b.ol || (b.fm ? 'trigo' : null);
const HARINAS = ['harina', 'integral', 'centeno'];
/** La harina del día se gasta la primera. ¿Llega para esta masa? */
function molida(id) { const n = HARINAS.reduce((a, k) => a + (BREADS[id].ing[k] || 0), 0); if (!n || (S.recien || 0) < n) return 0; S.recien -= n; ponRecien(); return 1; }
function ponRecien() { const g = W.recien; if (S.recien > 0 && !g.children.length) { pieza('harina', { parent: g, rol: 'fresco', s: .26, p: [0, .172, 0] }); pieza('gavilla', { parent: g, rol: 'fresco', s: .52, p: [.13, 0, -.02], r: [0, 0, -.20] }); } g.visible = S.recien > 0; }
/** Lo que el pan lleva dentro además de harina. */
function hornoHuele() {
  if (R.zone || R.inHome) return;
  const en = (k, b, x, y, z, o) => { const ol = aroma(b); if (ol) perenne(k, ol, x, y, z, o); };
  if (mode === 'knead' && aroma(K)) perenne('masa', aroma(K), .19, 1.10, -4.80, { alto: .13, r: .56, ancho: .026 });
  en('manos', R.carry, pan.x + Math.sin(pan.yaw) * .5, 1.02, pan.z + Math.cos(pan.yaw) * .5, { alto: .44, r: .42, ancho: .06 });
  R.ferm.forEach((b, i) => { const p = W.fermSlots[i].p; en('ferm' + i, b, p[0], p[1] + .05, p[2] + .35, { alto: .42, r: .30, ancho: .05 }); });
  R.cart.forEach((b, i) => { const p = W.cartSlots[i].p; if (p) en('carro' + i, b, p[0], p[1] + .05, p[2], { alto: .42, r: .30, ancho: .05 }); });
  if (boca.i < 0) R.oven.forEach((b, i) => { if (aroma(b)) { const p = W.ovenSlots[i].p, k = clamp(b.t / BAKE.gold0, .25, 1); perenne('horno' + i, aroma(b), p[0] - .55, p[1] + .42, p[2] + .62, { alto: 1.5 * k, r: .30, ancho: .10 * k }); } });
  for (const b of W.basketGroups) if (b.shown) { const l = R.shelf[b.shown]?.find(aroma); if (l) { const p = b.g.getWorldPosition(homeMark); perenne('cesta' + W.basketGroups.indexOf(b), aroma(l), p.x, p.y + .16, p.z, { alto: .55, r: .15, ancho: .05 }); } }
}
/** El pan recién puesto echa un hilillo en su cesta: así se sabe cuál aún quema. */
function humean(dt) {
  if (R.zone || R.inHome || (R.humoT = (R.humoT ?? 1) - dt) > 0) return; R.humoT = .5; const l = W.basketGroups.filter(b => b.shown && humea(R.shelf[b.shown]?.at(-1))); if (!l.length) return;
  const p = pick(l).g.getWorldPosition(homeMark); burst('steam', p.x + (Math.random() - .5) * .3, p.y + .24, p.z + (Math.random() - .5) * .24, 1, { tam: .30, spread: .1 });
}
/** Quién espera ese pan, de lo más urgente a lo menos. */
function esperan(id) {
  const l = [], v = R.today.visit;
  for (const o of R.orders) if (o.bread === id && !o.done && !o.out && ordHave(o) < o.n) l.push({ cara: o.who, n: o.n - ordHave(o), prisa: 1, por: 'Encargo' });
  for (const c of R.slots) if (c?.st === 'wait' && c.want === id && !l.some(x => x.cara === c.nb && x.por === 'En cola')) l.push({ cara: c.nb || 'gente', prisa: 1, por: 'En cola' });
  if (v?.bread === id && !v.done && !v.missed && !R.today.pin && S.day > 1 && !l.some(x => x.cara === v.who)) l.push({ cara: v.who, por: 'Visita' });
  if (R.antojo === id) l.push({ cara: 'antojo', por: 'Antojo' }); if (R.oferta === id) l.push({ cara: 'oferta', por: 'Oferta' }); return l;
}
/** Delante del tablero de muestras: se elige qué se amasa, cómo y con qué. */
function openRecipes(selected = null, resume = {}) {
  if (R.senala?.station === 'mesa') R.senala = null;
  if (R.carry) return ui.toast('Deja la bandeja en el carro para tener las manos libres'), sfx('no');
  if (mode !== 'play' || ocupada()) return; W.muestras.userData.pinta(S.recipes);
  const lista = BREAD_ORDER.filter(id => S.recipes.includes(id)), tqs = toqueList(), ols = [...new Set(tengo(S))], estilos = S.day >= 2, v = R.today.visit;
  // Sin decir cuál, la que alguien espera y se puede hacer; si no, la última.
  const orden = ['Encargo', 'En cola', 'Visita', 'Antojo'], prisa = (id) => { const e = esperan(id)[0]; return e && orden.includes(e.por) ? orden.indexOf(e.por) : 9; }, hacen = lista.filter(canMake).sort((a, b) => prisa(a) - prisa(b));
  const sel = lista.includes(selected) ? selected : hacen[0] && prisa(hacen[0]) < 9 ? hacen[0] : lista.includes(S.ultima) && canMake(S.ultima) ? S.ultima : hacen[0] || lista[0];
  muestras({
    lista, sel, estilos, estilo: estilos ? resume.style || 'normal' : 'normal', tqs: tqs.map(id => ({ id, n: bagN(id), k: toqueK(id) })), tq: tqs.includes(resume.tq) ? resume.tq : null,
    ols: ols.map(id => ({ id, n: tengo(S).filter(x => x === id).length })), ol: ols.includes(resume.ol) ? resume.ol : !S.olu && ols.length ? ols[0] : null,
    pide: esperan, aviso: id => esperan(id)[0]?.por || '', puede: canMake, tiene: k => S.ing[k] || 0, cesta: id => R.shelf[id]?.length || 0, pega: toqueFits,
    precio: (id, e) => priceOf(id) + (e === 'chef' ? 2 : 0), salen: e => batchN() - (e === 'fast' ? 1 : 0), quiere: id => v?.bread === id && !v.done && !v.missed && !R.today.pin ? textures[v.need] : '',
    maquina: id => !!S.staff.amasadora && !R.mix && mastery(id) > 0,
    amasa: (id, e) => { S.ultima = id; startKnead(id, e.tq, e.estilo, e.ol); }, compra: (id, e) => openShop(1, id, { style: e.estilo, tq: e.tq, ol: e.ol }), aMaquina,
  });
}
/** La amasadora se queda la masa: no hay que estirarla, pero tampoco sale de seda. */
function aMaquina(id, { tq, ol }) {
  if (tq) useToque(tq); if (ol) gastaOlor(ol); for (const [k, n] of Object.entries(BREADS[id].ing)) S.ing[k] -= n;
  S.ultima = id; pan.goto = { x: W.st.mesa.x, z: W.st.mesa.z, yaw: Math.PI }; W.mixerSpin = 1.4;
  R.mix = { id, finish: suggestedFinish(id) || textureFor(id, false), n: batchN(), stage: 'dough', knead: .68, tq, ol, fm: molida(id), left: 1.4 }; save();
}
function suggestedFinish(id){
  const v=R.today.visit;
  // La ficha propone el acabado solo si queda una invitación pendiente.
  // El jugador puede cambiarlo durante el amasado sin alterar su receta guardada.
  if(v?.bread===id&&!R.today.pin&&!v.done&&!v.missed&&!R.shelf[id]?.some(b=>!b.old&&!b.burnt&&styleOf(b)===v.need))return v.need;
  return S.finishes?.[id];
}
function gastaOlor(ol) { const i = tengo(S).indexOf(ol); if (i >= 0) S.olor.splice(i, 1); }
function startKnead(id, tq = null, style='normal', ol = null) {
  // Si el navegador se cierra con la masa en la mesa, retomar antes de gastar los ingredientes.
  save();
  if (ol) gastaOlor(ol);
  for (const [k, n] of Object.entries(BREADS[id].ing)) S.ing[k] -= n; if (tq) useToque(tq);
  mode='knead';nav.cancel();pan.goto=null;document.body.classList.add('kneading');
  S.worked=(S.worked||0)+1;const v=R.today.visit;
  K={id,tq,style,ol,fm:molida(id)};
  K.chef=amasar({id,estilo:style,calma:CFG.relax||CFG.easyHands,mano:R.rato==='lampara'&&(R.today.luz=(R.today.luz||0)+1)<4,prefiere:suggestedFinish(id)||textureFor(id,false),pan,
    para:v?.bread===id&&!v.done&&!v.missed?NEIGH[v.who].n:'',quiere:v?.need,nuevo:S.worked<3,piezas:batchN()-(style==='fast'?1:0),
    gente:()=>R.cust.filter(c=>['wait','find','toSlot','linger'].includes(c.st)).map(c=>c.ch),
    guarda:f=>{(S.finishes||={})[id]=f;},fin:(q,f)=>endKnead(Math.min(1,q+(bond('ulular',5)?.12:0)),f)});
}
function kneadKey(k) { K?.chef.press(k); }
function endKnead(quality,finish) {
  const q=quality;
  document.body.classList.remove('kneading');
  pan.action = null; mode = 'play'; frame.snap = true;
  const fast=K.style==='fast',chef=K.style==='chef';
  const n=batchN()-(fast?1:0);
  const mark=Math.round(q*100),signature=chef?(mark>=96?2:mark>=80?1:0):0;
  finish||=suggestedFinish(K.id)||textureFor(K.id,false);
  setCarry({ id: K.id, n, fast, signature,finish, stage: 'dough', knead: q, tq: K.tq, ol: K.ol, fm: K.fm }); pan.pop(4); sfx('tray'); burst('flour', pan.x, 1.2, pan.z + 0.4, 10);
  ui.toast(`<img src="${ICON._masa}" alt="">` + (q > 0.85 ? '¡Masa de campeonato!' : q > 0.55 ? 'Buena masa' : 'Masa algo vaga… pero sirve') + (K.tq ? `, ${ITEMS[K.tq].toque.n}` : ''), q > 0.85 ? 'gold' : '');
  if (q >= .7) earnStamp(S,R,'knead');
  if(mark>=96)earn(S,'hands');
  if(q>=.8)postal(S,R,'soft');
  if (S.tut === 0) S.tut = 1; K = null; addDirt(); pan.nariz = 1; save();
}
function useFerm() {
  const c = R.carry;
  if (c && c.stage === 'dough') {
    const i = R.ferm.findIndex(x => !x); if (i < 0) return ui.toast('La fermentadora está llena'), sfx('no');
    R.ferm[i] = { ...c, t: 0, need: (R.air.rise?.5:1) * (c.fast?.25:1) * (S.fairground.built.mill?.75:1) * (S.up.fermenta ? 10 : S.tut===1 ? 12 : 19) * (1-.30*clamp((Math.round(c.knead*100)-66)/30,0,1)) / (1 + trk('ferment') * 0.07) / (R.madre ? 1.2 : 1) / (1 + (S.pm || 0) * 0.04) }; holderTray(W.fermSlots[i], c); R.fermOpen = 0.75; slide(W.fermSlots[i], 1, () => { sfx('fermenta'); burst('steam', 3.0, W.fermSlots[i].p[1] + 0.2, -4.95, 4); }); setCarry(null); sfx('whoosh'); pan.act('give');
    if (S.tut === 1) S.tut = 2; return;
  }
  if (c) return ui.toast(c.stage === 'wood' ? 'La leña va al horno. Si no hace falta, devuélvela a la leñera' : c.stage === 'proofed' ? 'Esta ya ha subido: al horno, o déjala en el carro' : 'Eso va al mostrador'), sfx('no');
  const i = R.ferm.findIndex(x => x && x.t >= x.need);
  if (i < 0) return ui.toast(R.ferm.some(x => x) ? 'Aún está subiendo. Paciencia de panadera.' : 'No hay masa dentro'), sfx('no');
  const b = R.ferm[i]; ui.unanchor(b.g); R.ferm[i] = null; R.fermOpen = 0.8; sfx('whoosh'); pan.act('give'); burst('steam', 3.0, W.fermSlots[i].p[1] + 0.3, -4.95, 6);
  slide(W.fermSlots[i], -1, () => { holderTray(W.fermSlots[i], null); setCarry({ id: b.id, n: b.n, stage: 'proofed', knead: b.knead, tq: b.tq, ol: b.ol, fm: b.fm, signature:b.signature,finish:b.finish }); sfx('tray'); pan.pop(3); }); if (S.tut === 2) S.tut = 3;
}
const byOven = () => !R.zone && Math.hypot(pan.x - W.st.horno.x, pan.z - W.st.horno.z) < 2;
function peekOven(slot=nextTray(R.oven)){
  if(ocupada()||!canNavigate()||!byOven()||R.carry||!R.oven[slot]||tweens.length)return;
  nav.cancel();keys.clear();joy.e=joy.on=ffHold=pressE=false;eBuf=holdT=0;ui.prompt(null);
  asoma({slot,vapor:i=>vapor(i,true),saca:(i,b)=>{if(R.oven[i]===b)useOven(i);},fin:()=>{keys.clear();holdT=0;eBuf=0;pressE=false;}});
}
function vapor(i, dentro) {
  if (!dentro && (!canNavigate() || !byOven())) return;
  const b = i == null ? R.oven.filter(steamable).sort((a,b) => Math.abs(a.t-7)-Math.abs(b.t-7))[0] : R.oven[i];
  if (!steamable(b)) return;
  b.steam = perfect(b,R) ? 2 : 1;
  sfx('vapor'); if (b.steam === 2) sfx('perfect', { v: .72 }); if (!dentro) { pan.act('give'); burst('steam', 5.1, R.oven.indexOf(b) ? .45 : 1.42, -3.65, 20, {spread:1}); W.horno.contento(1.2); }
  if (b.steam === 2) { postal(S,R,'steam'); earnStamp(S,R,'steam'); if(!dentro)golpe('¡CRUJIENTE!',[5.1,2.6,-3.6],{capa:1,alto:56,dura:.9}); }
  else if(!dentro) golpe('¡PSSSH!',[5.1,2.6,-3.6],{capa:1,alto:48,tueste:.3});
}
// El número de boca no basta al caminar: la bandeja puede haber cambiado.
function selectTray(i,expected){
  if(!canNavigate()||tweens.length)return;
  const b=R.oven[i];
  if(!b||(expected&&b!==expected))return;
  const intent=ovenIntent(R,b,byOven());
  if(intent==='busy')return ui.toast(R.carry.stage==='wood'?'Echa la leña o devuélvela primero':R.carry.stage==='order'?'Entrega primero el encargo':'Haz hueco en el carro o lleva el pan al mostrador');
  if(intent==='cart')return nav.town({...W.st.carro,station:'carro'});
  if(intent==='fetch')return nav.town({...W.st.horno,station:'horno',bake:b,slot:i});
  if(intent==='walk')return nav.town(W.st.horno);
  if(intent==='wait'){
    if(!R.carry)return peekOven(i);
    if(R.fire<.2)return ui.toast('Añade un tronco para recuperar el calor');
    if(!b.steam&&b.t<steamStart(R))return ui.toast('Toca «¡Vapor ya!» para ganar 1 '+coin+' por pieza dorada');
    return ui.toast('Espera al timbre para sacar el pan dorado');
  }
  nav.cancel();pressE=false;eBuf=0;holdT=0;
  if(intent==='steam')vapor(i);
  else useOven(i);
}
function useOven(target) {
  const c = R.carry, max = S.up.horno2 ? 2 : 1;
  if (c && c.stage === 'wood') { if (R.fire > 0.92) { if (R.spare >= 2) return ui.toast('Ya hay dos troncos esperando al pie del horno. Devuelve este a la leñera'), sfx('no'); R.spare++; refreshSpare(); setCarry(null); sfx('place'); pan.act('give'); burst('dust', 4.3, 0.3, -3.9, 5); return ui.toast('El fuego ya va alto: dejas el tronco al pie del horno. Entrará solo cuando baje', 'good'); } R.fire = Math.min(1, R.fire + 0.4); setCarry(null); sfx('fire'); sfx('place'); pan.act('give'); W.horno.traga(); burst('spark', 5.1, 1.5, -4.0, 22, { color: 0xffa040 }); burst('steam', 5.1, 1.7, -4.2, 5); cam.shake = 0.25; R.fireWarn = false; return; }
  if (c && c.stage === 'proofed' && R.fire < 0.12) return ui.toast('El horno está casi apagado: trae leña de la leñera de fuera'), sfx('no');
  if (c && c.stage === 'proofed') {
    const i = R.oven.findIndex((x, k) => !x && k < max); if (i < 0) return ui.toast((max === 1 ? 'El horno está ocupado' : 'Las dos bocas están ocupadas') + ': deja la bandeja en el carro'), sfx('no');
    if (!c.scored && mode === 'play') return corta(c);
    R.oven[i] = { ...c, stage: 'baking', t: 0, look: 0 }; holderTray(W.ovenSlots[i], R.oven[i]); slide(W.ovenSlots[i], 1, () => { sfx('lata'); sfx('fire', { v: .78 }); W.horno.traga(); burst('spark', W.ovenSlots[i].p[0], W.ovenSlots[i].p[1] + 0.2, W.ovenSlots[i].p[2] - 0.2, 10, { color: 0xffa040 }); cam.shake = 0.2; }); setCarry(null); sfx('whoosh'); pan.act('give');
    return;
  }
  if (c) return ui.toast(c.stage === 'dough' ? 'Primero tiene que subir en la fermentadora' : c.stage === 'order' ? 'Eso es un encargo: llévalo a su casa' : 'Eso ya está hecho: al mostrador'), sfx('no');
  const i=Number.isInteger(target)?target:nextTray(R.oven);
  if (i<0||!R.oven[i]) return ui.toast('El horno está vacío'), sfx('no');
  const b = R.oven[i]; if (b.t < BAKE.raw) return ui.toast('Aún está cruda'), sfx('no');
  let bake, word, tu;
  if (b.t < BAKE.gold0) { bake = 0.4; word = 'PÁLIDO'; tu = .22; } else if (b.t <= BAKE.gold1) { const mid = Math.abs(b.t - (BAKE.gold0 + BAKE.gold1) / 2) < 2.2; bake = 1; word = mid ? '¡EN SU PUNTO!' : '¡DORADO!'; tu = 1; }
  else if (b.t < BAKE.burnt) { bake = 0.4; word = 'TOSTADO'; tu = 1.8; } else { bake = 0; word = '¡QUEMADO!'; tu = 2; }
  const crisp = bake === 1 && b.steam === 2;
  const tot = b.knead * 0.5 + bake * 0.5 + (b.steam || 0) * .06 + ((b.score ?? 0.6) - 0.6) * 0.3, q = bake === 0 ? 1 : tot >= 0.8 ? 3 : tot >= 0.5 ? 2 : 1;
  postBake(S,R,b,bake,q);
  if (bake === 1) earnStamp(S,R,'gold');
  if (bake > 0) earnStamp(S,R,'kinds',b.id);
  if (q === 3) earnStamp(S,R,'stars');
  ui.unanchor(b.g); R.oven[i] = null; sfx('sale_horno'); pan.act('give');
  slide(W.ovenSlots[i], -1, () => { holderTray(W.ovenSlots[i], null); setCarry({ id: b.id, n: b.n, stage: 'baked', q, crisp, signature:q===3?b.signature:0,finish:b.finish,cut:b.cut, burnt: bake === 0, tone: b.t > BAKE.gold1 ? 0.45 : 0, tq: b.tq, ol: b.ol, fm: b.fm }); sfx('tray', { v: .52 }); if (b.ol || b.fm) abreOlor(b, i, bake > 0);
    if(!pan.moveTo && pan.speed<.18){
      pan.yawTo=-.77;
      if(bake===1){pan.act('aroma');pan.say('happy',1.45);R.crackle=.48;}
      else if(!bake){pan.act('sad');pan.say('sad',1.2);}
    }
    burst('steam',pan.x-.28,1.3,pan.z+.36,reduced()?2:7); });
   sfx(q === 3 ? 'perfect' : 'good'); pan.pop(4); if (q === 3) { pan.say('happy', 1.5); burst('spark', pan.x, 1.4, pan.z + 0.4, 12); }
  golpe(word+'\n'+'★'.repeat(q),[pan.x,2.75,pan.z],{capa:1,alto:60,tueste:tu,dura:q===3?1.35:1.1,giro:-.04}); if(bake===0)burst('dust',5.0,2.6,-3.6,14,{color:0x4a3a36,tam:1.2}); else W.horno.contento(1.8);
  if(b.signature&&q===3)ui.toast(`${img(b.id)}De autor: +${b.signature===true?2:b.signature} ${coin} por pieza`,'gold'); if (S.tut === 3) S.tut = 4;
}
function refreshWood(){
  W.woodLogs.forEach((pile,k)=>{
    pile.count=Math.max(0,Math.min(pile.instanceMatrix.count,Math.ceil((S.wood-k)/3)));
    pile.visible=pile.count>0;
  });
}
function returnWood() { S.wood++; refreshWood(); setCarry(null); sfx('place'); pan.act('give'); ui.float('+1 leña', 8.0, 1.9, -2.9); }
let spareLogs = null;
function refreshSpare() { if (!spareLogs) { spareLogs = [0, 1].map(i => { const l = new THREE.Group(); pieza(i ? 'paloa' : 'palop', { parent: l, p: [.28, 0, 0], r: [i ? 1.2 : -1.5, 0, Math.PI / 2] }); l.position.set(SPARE_AT[0], 0.13 + i * 0.2, SPARE_AT[1] + i * 0.04); l.rotation.y = 0.5 + i * 0.25; scene.add(l); return l; }); } spareLogs.forEach((l, i) => l.visible = !!R && i < (R.spare || 0)); }
function takeWood() { if (R.carry) return ui.toast('Tienes las manos ocupadas'), sfx('no'); if (S.wood <= 0) return ui.toast('No queda leña. Parte troncos en el tocón de al lado.'), sfx('no'); S.wood--; refreshWood(); setCarry({ stage: 'wood' }); sfx('tronco'); pan.pop(3); }
function useCart() {
  const c = R.carry; if (c && c.stage === 'wood') return ui.toast('La leña va al horno. Si no hace falta, devuélvela a la leñera'), sfx('no'); if (c && c.stage === 'order') return ui.toast(`El encargo va a casa de ${NEIGH[R.orders[c.o].who].n}: sigue la flecha`), sfx('no');
  if (c) { const i = R.cart.findIndex(x => !x); if (i < 0) return ui.toast('El carro está lleno'), sfx('no'); R.cart[i] = c; W.cartSlots[i].holder.clear(); W.cartSlots[i].holder.add(makeTray(c.id, c.n, c.stage, c.burnt ? 1 : c.tone || 0)); setCarry(null); sfx('carro'); pan.act('give'); return; }
  let i = -1; R.cart.forEach((x, k) => { if (x) i = k; }); if (i < 0) return ui.toast('El carro está vacío. Aquí puedes dejar cualquier bandeja.'), sfx('no');
  const b = R.cart[i]; R.cart[i] = null; W.cartSlots[i].holder.clear(); setCarry(b); sfx('tray'); pan.pop(3);
}
function memoryLine(id){return memory(S,id)}
function bindEvening(sh){evening(sh,S,R,save)}
function releasePin(){
  const p=R.today.pin;if(!p)return;
  (R.shelf[p.id]||=[]).push(p.loaf);delete R.today.pin;
}
function togglePin(id,piece){
  const t=R.today,v=t.visit;
  releasePin();
  if(id&&v&&!v.done&&!v.missed){
    const stack=R.shelf[id];
    let i=piece?stack.indexOf(piece):stack.findLastIndex(b=>!b.old&&!b.burnt&&styleOf(b)===v.need);
    if(i<0)i=stack.findLastIndex(b=>!b.old&&!b.burnt);
    if(i<0)i=stack.findLastIndex(b=>!b.burnt);
    if(i>=0)t.pin={id,loaf:stack.splice(i,1)[0]};
  }
  refreshBaskets();save();sfx('stamp');
  const guest=R.slots.find(c=>c?.st==='wait'&&diner(S,R,c));
  if(guest)showWant(guest);
}
function placeBread() {
  const c = R.carry; (R.shelf[c.id] ||= []).push(...Array.from({ length: c.n }, () => { const q = c.burnt ? 1 : c.q; return { q,finish:c.finish,cut:c.cut,signature:c.signature, crisp: c.crisp, burnt: c.burnt, tone: c.burnt ? 1 : Math.max(0, (c.tone || 0) + (q < c.q ? 0.3 : 0) + (Math.random() - 0.5) * 0.2), s: 0.92 + Math.random() * 0.16, h: Math.round(R.time), ...(c.tq && !c.burnt ? { tq: c.tq } : {}), ...(c.ol && !c.burnt ? { ol: c.ol } : {}), ...(c.fm && !c.burnt ? { fm: 1 } : {}) }; }));
  const m0 = mastery(c.id); S.baked[c.id] = (S.baked[c.id] || 0) + c.n; if (mastery(c.id) > m0) setTimeout(() => { sfx('fanfare'); ui.toast(`${img(c.id)}Maestría ${'★'.repeat(mastery(c.id))} en ${BREADS[c.id].n.toLowerCase()}: +1 ${coin} por pieza`, 'gold'); }, 900); R.shelf[c.id].sort((a, b) => a.q - b.q); setCarry(null); refreshBaskets(); sfx('cesta'); pan.act('give');
  const b = W.basketGroups.find(x => x.id === c.id) || W.basketGroups[2]; const p = new THREE.Vector3(); b.g.getWorldPosition(p);
  burst('spark', p.x, p.y + 0.3, p.z, 10); burst('steam', p.x, p.y + 0.2, p.z, 5); ui.float(`+${c.n} ${BREADS[c.id].pl}${toqueName(c.tq)}`, p.x, p.y + 0.6, p.z, 'star');
  R.bell=R.air.power>=9?2:1;
  if (S.tut === 4) {
    S.tut = 5;
    if(!R.cust.length) callCustomers(1,c.id);
  }
}

// ---------- clientes ----------
function pickWant(nb) {
  const opts = S.recipes.filter(x => x !== 'rosca' || S.fiesta); let tot = 0; const w = opts.map(id => {
    let k = 1; if (season().up.includes(id)) k *= 1.7; if (nb && NEIGH[nb].favs.includes(id)) k *= 4; if (R.antojo === id) k *= 3; if (R.weather === 'lluvia' && BREADS[id].sweet) k *= 2;
    k *= [1.3, 1, 0.7][S.prices[id] ?? 1]; if (R.shelf[id]?.length) k *= 1.6; if (R.oferta === id) k *= (R.reclamo || 'rebaja') === 'rebaja' ? 2.6 : 2.1; tot += k; return k;
  });
  let x = Math.random() * tot; for (let i = 0; i < opts.length; i++) { x -= w[i]; if (x <= 0) return opts[i]; } return opts[0];
}
/** De vez en cuando alguien entra preguntando por un pan de la abuela que aún no está en la libreta: así se sabe qué falta y quién lo guarda. */
function pickWish(nb) {
  if (S.tut < 7 || (R.wishes || 0) >= 2 || Math.random() > 0.2) return null;
  const miss = BREAD_ORDER.filter(id => !S.recipes.includes(id) && id !== 'rosca' && NEIGH_ORDER.some(n => NEIGH[n].gives === id && n !== nb)); if (!miss.length) return null;
  R.wishes = (R.wishes || 0) + 1; return pick(miss);
}
// La campana adelanta clientes previstos, sin inflar la demanda del día. Cada
// toque llama a uno; tres seguidos cuentan como un solo uso.
function ringBell(){
  if(!canNavigate()||R.zone||R.brb||!shelfCount()||R.time>T_LAST||!R.bell&&!sonando())return;
  campanada({pan,libre:!R.carry,gente:enCalle,uno:n=>{const L=n<Math.min(3,Math.max(1,shelfCount()))?callCustomers(1,null,n):null;return L?.length?L[0].nb||'':null;},fin:L=>RIN.dice(quienViene(L),{cara:L.length?'happy':'wow',ms:2600})});
}
function callCustomers(limit=3,firstLoaf=null,toque=0) {
  if(!canNavigate() || R.brb || R.zone || !R.bell&&!toque || R.time>T_LAST)return;
  const stock=Object.keys(R.shelf).filter(k=>R.shelf[k]?.length && (k!=='rosca'||S.fiesta));
  if(!stock.length)return;
  const booked=new Set([...R.cust,...R.spawns.filter(s=>s.bell)].map(c=>c.nb).filter(Boolean));
  const arrivals=[];
  const max=Math.min(limit,Math.max(1,shelfCount()));
  for(let i=0;i<R.spawns.length && arrivals.length<max;){
    const s=R.spawns[i];
    if(s.visit||s.party||s.nb && booked.has(s.nb)){i++;continue;}
    if(s.nb)booked.add(s.nb);
    R.spawns.splice(i,1);
    arrivals.push({...s,bell:true,t:R.time+.01+(toque+arrivals.length)*2.7,want:firstLoaf||stock[(toque+arrivals.length)%stock.length]});
  }
  if(!arrivals.length)return [];
  R.spawns.push(...arrivals); R.spawns.sort((a,b)=>a.t-b.t);
  if(firstLoaf){sfx('bell');pan.act('wave');RIN?.dice('¡Ya viene tu <b>primera visita!</b>',{cara:'happy',ms:2600});}
  else if(!toque)R.bell=Math.max(0,Number(R.bell)-1);
  save();return arrivals;
}
function removeCustomer(c){
  soltarVuelo(c);
  if(c.loaf){c.ch.bag=null;releaseSprinkles(c.loaf);c.loaf.removeFromParent();c.loaf=null;}
  if(c.nb)c.ch.root.removeFromParent();
  else releaseCharacter(c.ch);
}
function spawn(sp) {
  let ch, walking = false; if (sp.nb) { ch = vecino(sp.nb); if(ch.posa){sp.t=R.time+3;R.spawns.push(sp);R.spawns.sort((a,b)=>a.t-b.t);return;} if(R.cust.some(c=>c.ch===ch)){
    if(sp.olor)return yaEsta(R.cust.find(c=>c.ch===ch),sp);
    if(sp.visit){sp.t=R.time+12;R.spawns.push(sp);R.spawns.sort((a,b)=>a.t-b.t);}
    return;
  } const si = R.stroll.findIndex(x => x.nb === sp.nb); if (si >= 0) { R.stroll.splice(si, 1); walking = true; } } else ch = makeChar(randomLook(sp.seed));
  const side = Math.random() < 0.5 ? -1 : 1; if (walking) { ch.sit = false; ch.root.position.y = 0; for (const b of W.benchSeats) if (b.used && b.used.nb === sp.nb) b.used = null; } if (!walking) { const hm = sp.nb && W.homes[sp.nb], rt = sp.nb && R.routine.find(x => x.nb === sp.nb); if (hm && !hm.edge && rt && rt.state === 'home') { ch.x = hm.out[0]; ch.z = hm.out[1]; rt.state = 'out'; } else { ch.x = side * 26.5; ch.z = 4.2 + Math.random() * 0.6; } } ch.sit=false;ch.action=null;ch.speed=0;ch.lookAt=null;ch.talking=false;scene.add(ch.root);
  const c = { ch, olor:sp.olor, seed:sp.seed, request:sp.request, nb: sp.nb || null, want: sp.want||pickWant(sp.nb), wish: sp.bell?sp.wish||null:pickWish(sp.nb), st: 'enter', path: [[-4.6 + Math.random() * 0.5, 4.0], [-4.6, 1.3]], side, wait: 0, max: (80 + (S.up.jardin ? 20 : 0)) * (1 + trk('mostrador') * 0.08) * (bond('lana', 5) ? 1.15 : 1) + Math.random() * 25, pos: [0, 0, 0], bpos: [0, 0, 0], slot: -1, t: 0, born: tSec };
  c.party=!!sp.party;c.visit=!!sp.visit;c.madruga=!!sp.madruga;c.limit=sp.limit;c.counted=sp.counted;
  if(c.visit){c.wish=null;c.max*=(R.today.quiet?4:2)*(S.specialty==='barrio'?2:1);}
  c.extraPatience=sp.extraPatience||0;c.deferred=sp.deferred;
  if(R.air.rule==='speed'||R.air.rule==='patient')c.max*=2;
  if(R.air.active.includes('friends'))c.max*=1.5;
  if(R.air.power>=5)c.max*=1.2;
  if(R.rato==='tetera')c.max*=1.35;
  if(sp.bell) {
    if(sp.max>0)c.max=sp.max;
    c.wait=sp.wait||0;
    if(!walking){ch.x=-4.5+side*2.5;ch.z=5.1;}
  }
  if(sp.olor){c.wish=null;c.max*=3;c.limit=999;if(sp.vuelo)enVolandas(c,sp);}
  R.cust.push(c);
}
// ---------- el olor llama ----------
/** Dónde anda un vecino ahora mismo. */
function dondeAnda(nb) { const st = R.stroll.find(x => x.nb === nb); if (st) return [st.ch.x, st.ch.z]; const h = W.homes[nb]; return h ? [clamp(h.out[0], -25, 25), h.out[1]] : [24, 4.3]; }
/** Camino por el aire desde donde esté hasta la puerta del obrador. */
function porElAire(x, z) { const l = Math.sign(x + 4.6) || 1, d = Math.abs(x + 4.6), p = [[x, .15, z], [x - l * d * .12, .62, z + (4.25 - z) * .45]]; if (d > 7) p.push([x - l * d * .5, .80, 4.3]); p.push([-4.6 + l * 1.7, .66, 4.35], [-4.6, .52, 3.1], [-4.6, .16, 1.55]); return p; }
function enVolandas(c, sp) {
  const ch = c.ch, l = sp.lado || (Math.random() < .5 ? -1 : 1); if (!c.nb) { ch.x = -4.6 + l * (9 + (sp.fila || 0) * 1.5); ch.z = 4.2 + (sp.fila || 0) * .25; }
  c.st = 'vuela'; c.path = []; c.vuelo = { ol: sp.olor, pts: porElAire(ch.x, ch.z), vel: c.nb ? 6.2 : 5.6 }; burst('dust', ch.x, .15, ch.z, 6); ch.pop(4); sfx('whoosh', { pitch: 1.25, v: .5 });
}
/** Quien ya estaba en la tienda solo cambia de idea. */
function yaEsta(c, sp) {
  if (!c) return; c.olor = sp.olor; c.wish = null; c.limit = 999;
  if (['wait', 'find', 'toSlot', 'enter', 'vuela'].includes(c.st)) { c.want = sp.want; c.max *= 3; c.wait = 0; c.sighed = false; if (c.st === 'wait') { showWant(c); c.ch.act('huele'); c.ch.say('wow', 2); } }
}
/** Se abre el horno: el olor sale, da una vuelta por el obrador y se va a buscar a quien lo quiere. */
function abreOlor(b, i, bien) {
  const p = W.ovenSlots[i].p, ol = b.ol || 'trigo', nb = OLORES[b.ol]?.de; if (b.ol) { S.olu = (S.olu || 0) + 1; cnt('olusados'); } sfx('whoosh', { pitch: .8 }); note(5, .1); setTimeout(() => note(8, .08), 160);
  if (!bien) { viaja('humo', [[p[0] - .3, p[1] + .3, p[2] + .5], [4.2, 2.2, -2.8], [3.2, 3.2, -2.2]], { largo: 2.4, vel: 3.4 }); return ui.toast('Huele a chamusquina. Así no viene nadie.'); }
  const [tx, tz] = nb ? dondeAnda(nb) : [-4.6, 5], l = Math.sign(tx + 4.6) || 1, dentro = [[p[0] - .2, p[1] + .25, p[2] + .5], [pan.x + .5, 1.9, pan.z + .5], [1.5, 2.6, -1.5], [-1.5, 2.45, -.9], [-3.6, 2.1, .5], [-4.6, 2.0, 2.2]];
  if (R.time > T_LAST + 10 || R.brb) return viaja(ol, [...dentro, [-4.6, 3, 4.6], [-3, 6, 6]], { vel: 8 });
  const cita = (t, sp) => { R.spawns.push({ t: R.time + t * MIN_PER_SEC, want: b.id, olor: ol, vuelo: 1, ...sp }); R.spawns.sort((x, y) => x.t - y.t); };
  if (nb) {
    const nueva = !(S.sabe ||= {})[nb], ruta = [...dentro, [-4.6 + l * 2.2, 2.3, 4.2], [(tx - 4.6) / 2, 3.2, 4.4], [tx - l * 2, 2.2, tz + 1.1], [tx, 1.35, tz + .25]];
    if (nueva && canNavigate()) return persigue(b, nb, ruta, () => cita(.05, { nb }));
    viaja(b.ol, ruta, { vel: 13, largo: 6, llega: () => cita(0, { nb }) });
  } else {
    if (!b.ol && novato('recien', 1)) RIN.dice('Huele a <b>harina de hoy</b>. Ya vienen dos.', { cara: 'wow', ms: 3200 });
    viaja(ol, [...dentro, [-4.6, 2.2, 4.4], [-7.5, 2.4, 4.6], [-12, 2.8, 4.8]], { vel: 10, largo: 6 }); viaja(ol, [...dentro, [-4.6, 2.2, 4.4], [-1.6, 2.4, 4.6], [6, 2.8, 4.8]], { vel: 10, largo: 6 }); for (let k = 0; k < (b.ol ? 3 : 2); k++) cita(1.5 + k * .55, { seed: S.day * 100 + 60 + k + ((S.olu || 0) + Math.round(R.time)) % 9 * 5, lado: k % 2 ? 1 : -1, fila: k >> 1 }); }
}
/** La primera vez que un olor encuentra a su persona, se le sigue por encima de los tejados. */
function persigue(b, nb, ruta, llega) {
  const [tx, tz] = dondeAnda(nb), ch = vecino(nb), st = R.stroll.find(x => x.nb === nb), dentro = !!ch.root.parent, l = Math.sign(tx + 4.6) || 1; let v = null, ido = false;
  const chi = W.chimney, alto = [[chi[0] - .2, chi[1] - .4, chi[2]], [chi[0], chi[1] + 1.6, chi[2] + .6], [lerp(chi[0], tx, .3), 7.0, 1.2], [lerp(chi[0], tx, .68), 5.2, lerp(2, tz, .6)], [tx - l * 1.9, 2.5, tz + 1.5], [tx - l * .5, 1.5, tz + .8], [tx, 1.32, tz + .30]];
  rueda(function* (T) {
    try {
      T.vivos.add(ch); yield .55;
      const L = { x: chi[0] + 1.5, y: chi[1] + 2.6, z: chi[2] + 15, mx: chi[0], my: chi[1] - .6, mz: chi[2] + 1, ancho: 7, alto: 4.2, curva: .0092, cerrado: true, sube: .05 }; const libre0 = cam.libre;
      yield* T.telon(() => { T.activa = true; T.bajo = false; cam.libre = L; ch.x = tx; ch.z = tz; ch.yaw = ch.yawTo = 0; ch.sit = false; ch.action = null; ch.speed = 0; ch.lookAt = null; ch.root.position.y = walkingHeight(tx, tz); if (!dentro) scene.add(ch.root); v = viaja(b.ol, alto, { largo: 6.5, vel: 11, suave: 1, ancho: .30 }); T.paso = (dt) => { const h = v.cabeza, u = clamp(v.s / v.L, 0, 1), k = u * u * (3 - 2 * u), q = 1 - Math.exp(-dt * 5.5); L.mx = lerp(L.mx, lerp(h.x, tx, k * k), q); L.my = lerp(L.my, lerp(h.y - .5, 1.1, k * k), q); L.mz = lerp(L.mz, lerp(h.z, tz, k * k), q); L.x = lerp(L.x, L.mx - l * lerp(1.5, 1.2, k), q); L.y = lerp(L.y, L.my + lerp(3.4, .75, k), q); L.z = lerp(L.z, L.mz + lerp(14, 5.6, k), q); L.ancho = lerp(7, innerWidth > innerHeight ? 2.7 : 1.7, k); L.alto = lerp(4.2, 1.6, k); if (ido) { ch.root.position.y = lerp(ch.root.position.y, walkingHeight(tx, tz) + .7, 1 - Math.exp(-dt * 3)); } }; }, l, 1.4);
      yield () => v.s > v.L * .86; ch.say('huele', 2.4); ch.act('huele'); sfx('pop', { pitch: 1.3 });
      yield () => v.s >= v.L; ch.pop(3); ch.say('wow', 3); sfx('heart'); note(9, .12); yield .55;
      ch.flotando = true; ido = true; ch.action = null; ch.yawTo = -l * 1.1; ch.say('huele', 3); burst('dust', tx, .12, tz, 8); sfx('whoosh', { pitch: 1.3 }); perenne('rapto', b.ol, tx - l * .2, 1.3, tz + .3, { alto: 1.2, r: .5, ancho: .14 }); for (let i = 0; i < 11; i++) { perenne('rapto', b.ol, tx - l * .2, 1.3 + i * .05, tz + .3, { alto: 1.2, r: .5, ancho: .14 }); yield .1; }
      yield* T.telon(() => { cam.libre = libre0; T.suelta(); }, -l, 1.4);
    } finally { cam.libre = null; ch.flotando = false; ch.root.position.y = walkingHeight(tx, tz); if (!dentro && !st) ch.root.removeFromParent(); if (v?.vivo) v.quita(); llega(); }
  }, { nombre: 'persigue' });
}
/** Al dejar el tarro: lo que se cuenta y lo que no. */
function finOler(r) { R.senala = null; R.leccion = 0; if (r.n) { cnt('olores', r.n); save(); } }
function walk(c, x, z, dt, sp = 2.8) {
  const ch = c.ch, dx = x - ch.x, dz = z - ch.z, d = Math.hypot(dx, dz);
  if(ch.z>1.3&&pan.z>1.3&&!ch.talking&&!ch.action){
    const px=pan.x-ch.x,pz=pan.z-ch.z;
    const close=px*px+pz*pz<8.4&&px*dx+pz*dz>-.7*d;
    if(close){
      ch.lookAt=pan;
      if(!c.hi&&!c.passed){ch.cruza();c.passed=true;}
    }else if(ch.lookAt===pan)ch.lookAt=null;
  }else if(ch.lookAt===pan&&ch.z<=1.3)ch.lookAt=null;
  if (d < 0.08) { ch.speed = 0; return true; }
  const s = Math.min(d, sp * dt); ch.x += dx / d * s; ch.z += dz / d * s; ch.yawTo = Math.atan2(dx, dz); ch.speed = sp; return false;
}
function outStroll(rt, quiet) {
  const id = rt.nb, ch = vecino(id), h = W.homes[id]; rt.state = 'out'; ch.x = h.out[0]; ch.z = h.out[1]; ch.sit = false; ch.action = null; ch.speed = 0; ch.root.position.y = 0; ch.lookAt=null; ch.talking=false; ch.bag=null; ch.arms[1].remove(...ch.arms[1].children.filter(o => o.userData.bag)); scene.add(ch.root);
  const st = { nb: id, ch, t: 0.5, to: null, hang: R.hang, pos: [0, 0, 0] }; R.stroll.push(st); if (!h.edge && !quiet) { ch.pop(4); burst('dust', ch.x, 0.3, ch.z, 4); } return st;
}
const enCalle = () => [...[...R.stroll, ...R.cust].map(s => s.ch), espino, pipa, miga, brasa, leva, buhonero()].filter(c => c?.root.parent);
/** Con una faena en primer plano, los paseantes se apartan de delante, y a quien pase rozando el objetivo no se le ve. */
function despeja(dt) {
  const L = cam.libre, ax = L.x, az = L.z, bx = L.mx - ax, bz = L.mz - az, l2 = bx * bx + bz * bz || 1, l = Math.sqrt(l2), mide = (c) => { const t = Math.max(0, Math.min(1.15, ((c.x - ax) * bx + (c.z - az) * bz) / l2)), dx = c.x - ax - bx * t, dz = c.z - az - bz * t; return { t, dx, dz, d: Math.hypot(dx, dz) }; };
  for (const c of enCalle()) { if (c.posa) continue; const q = mide(c), tapa = q.t < .5 && q.d < .75 + L.ancho * q.t; if (tapa !== !!c.calado) { c.calado = tapa; c.root.visible = !tapa; } }
  for (const st of R.stroll) {
    const c = st.ch; if (!c || st.seat || c.vuelo || c.posa) continue; const { t, dx, dz, d } = mide(c), m = 1.1 + L.ancho * Math.min(1, t + .15) * .9; if (d > m) continue;
    const s = dx * -bz + dz * bx >= 0 ? 1 : -1, v = 2.6 + 4 * (1 - d / m), nx = -bz / l * s, nz = bx / l * s; st.to = null; st.t = 2; c.x += nx * v * dt; c.z += nz * v * dt; c.speed = 2.4; c.yawTo = Math.atan2(nx, nz);
  }
}
const reaparecen = () => { for (const c of enCalle()) if (c.calado) { c.calado = false; c.root.visible = true; } };
function standUp(st) { if (!st.seat) return; st.seat.used = null; const b = st.seat; st.seat = null; st.ch.sit = false; st.ch.root.position.y = 0; st.ch.z += Math.cos(b.yaw) * 0.55; st.ch.x += Math.sin(b.yaw) * 0.55; }
function knock(id) {
  if (R.recado?.to === id) setTimeout(() => recadoDone(id), 1200);
  const rt = R.routine.find(x => x.nb === id), h = W.homes[id], N = NEIGH[id]; sfx('knock');
  if (!rt || rt.state === 'out' || R.stroll.some(s2 => s2.nb === id) || R.cust.some(c => c.nb === id)) return ui.toast(`Nadie contesta en casa de ${N.n}. Andará por la plaza.`);
  const wasBack = rt.state === 'back', st = outStroll(rt, false); st.ch.yawTo = st.ch.yaw = Math.atan2(pan.x - st.ch.x, pan.z - st.ch.z); st.t = 5; if (wasBack) { st.home = true; st.to = null; st.t = 99; setTimeout(() => { st.to = [h.out[0], h.out[1]]; }, 400); }
  if (!R.chatted[id]) chat(st); else talk(st, [wasBack ? 'A estas horas ya estoy en zapatillas. ¡Hasta mañana, Pan!' : '¡Ya salgo, ya salgo! Qué prisas.']);
}
function showWant(c,chat=false) {
  const need=desire(S,R,c);
  c.need=need.use+' · '+textures[need.wish];
  c.reserved=!chat&&diner(S,R,c)&&R.today.pin?.id;
  requestBubble(ui,c,ICON,chat,guest=>{
    if(!canNavigate() || R.zone || !R.slots.includes(guest))return;
    if(guest.st==='wait'||guest.st==='linger'){
      nav.walk({x:-.92,z:guest.ch.z,cust:guest,station:'mostrador'});
    }
  });
}
function say(c,text,ms=2200){
  ui.unanchor(c.sayB);
  const el=c.sayB=ui.anchor('bub say',`<span></span>`,c.pos);
  el.querySelector('span').textContent=ui.t(text);
  if(c.nb){
    const pic=new Image();pic.alt='';
    pic.src=portrait(c.nb,c.ch.action==='sad'?'sad':c.bought?'happy':'talk');
    el.firstChild.prepend(pic);tint(el,c.nb);
  }
  c.ch.talking=true;blip(c.nb?NEIGH[c.nb].pitch:1.2);
  setTimeout(()=>{
    if(c.sayB===el && speaking?.ch!==c.ch)c.ch.talking=false;
  },Math.min(1200,300+text.length*22));
  setTimeout(()=>{if(c.sayB===el){ui.unanchor(el);c.sayB=null;}},Math.max(ms,text.length*43));
}
function emote(pos,sym,ms=1400){
  const e=ui.anchor('bub emo',sym,pos);
  setTimeout(()=>ui.unanchor(e),ms);
  return e;
}
function leave(c) {
  if(diner(S,R,c)){
    const v=R.today.visit;
    if(c.bought){
      v.done=true;v.memory=NEIGH[c.nb].n+' recibió tu regalo.';
    }else v.missed=true;
    if(R.today.pin){
      const label=BREADS[R.today.pin.id].n;releasePin();refreshBaskets();
      ui.toast(label+' vuelve a la cesta. '+NEIGH[c.nb].n+' ya se ha ido.');
    }
  }
  c.ch.lookAt = null;
  ui.unanchor(c.bub); c.bub = null; if (c.slot >= 0) { R.slots[c.slot] = null; c.slot = -1; } const wi = R.waits.indexOf(c); if (wi >= 0) R.waits[wi] = null;
  if(c.nb==='pua'&&c.bought&&R.today.shelter&&!R.today.warmed){
    R.today.warmed=c.want;
    c.seat={x:3.74,z:-1.64,yaw:-.64,warm:true};c.st='toSeat';
    c.path=[[-3.4,.14],[-.18,.14],[2.8,-1.05],[c.seat.x,c.seat.z]];
    save();return;
  }
  const seat = c.bought && S.up.terraza && Math.random() < 0.5 ? W.seats.find(s => !s.used) : null;
  if (seat) { seat.used = c; c.seat = seat; c.st = 'toSeat'; c.path = [[-4.6, 1.3], [1, 3.6], [seat.x - Math.sign(seat.x - 11) * 0.0, seat.z + 0.7]]; }
  else { c.st = 'leave'; c.path = [[-4.6, 1.3], [-4.6 - c.side, 4.2], [-c.side * 27, 4.4 + Math.random() * 0.5]]; }
}
const WAIT_SPOTS = [[-5.9, 1.7], [-3.3, 1.9], [-2.0, 2.5], [-6.8, 2.6], [-0.7, 1.8], [0.6, 2.6]];
// Dos turnos en la plaza. Si uno sale a comprar o empieza una charla,
// el otro no se queda hablándole al hueco que dejó en el banco.
const smallTalk={
  lana:['¿Te hago una bufanda?','¿A rayas o con lunares?'],
  tejo:['¿Oyes el molino?','¿Llevo harina a la fonda?'],
  brinco:['¿Una carrera hasta el horno?','¿Cuántas vueltas llevo?'],
  charca:['¿Quién quiere repetir?','¿Me ayudas a probar la sopa?'],
  pua:['¿Me dejas dibujarte?','¿Sabes guardar secretos?'],
  zarza:['¿Esperabas una carta?','¿Me guardas el sitio?'],
  ulular:['¿Cuánto es media hogaza y media?','¿Recuerdas mi primera clase?'],
};
const answers={
  lana:['¡Sí! Hasta la nariz.','¡De lunares! Como tu vestido.'],
  tejo:['Suena a pan recién hecho.','¡Sí! Hoy toca amasar.'],
  brinco:['El último pone la merienda.','Tres. ¡Y sin despeinarte!'],
  charca:['¡Yo! Si todavía queda pan…','¿Puedo mojar la corteza?'],
  pua:['Espera, que me peino.','Tengo un bolsillo solo para eso.'],
  zarza:['¡Una postal de Villaseca!','Te dejo mi cesta en el banco.'],
  ulular:['Una hogaza. ¡O dos meriendas!','¿La de partir el pan en cuartos?'],
};
function gossip(dt){
  const pair=R.exchange;
  if(pair){
    pair.left-=dt;
    const {a,b,index}=pair;
    if(!R.stroll.includes(a)||!R.stroll.includes(b)||a.to||b.to||pair.left<0){R.exchange=null;return;}
    a.ch.lookAt=b.ch;b.ch.lookAt=a.ch;
    if(!pair.answered && pair.left<2.1){
      pair.answered=true;
      ui.unanchor(a.sayB);a.sayB=null;a.ch.talking=false;
      b.ch.act('nod');say(b,answers[a.nb][index],2050);
    }
    return;
  }
  R.gossipT=(R.gossipT??4)-dt;
  if(R.gossipT>0||ui.dialogOpen)return;
  R.gossipT=5+Math.random()*5;
  for(const a of R.stroll)for(const b of R.stroll){
    if(a===b||a.to||b.to||Math.hypot(a.ch.x-b.ch.x,a.ch.z-b.ch.z)>=3.2)continue;
    a.ch.yawTo=Math.atan2(b.ch.x-a.ch.x,b.ch.z-a.ch.z);
    b.ch.yawTo=Math.atan2(a.ch.x-b.ch.x,a.ch.z-b.ch.z);
    const index=Math.floor(Math.random()*2);
    a.t=b.t=Math.max(4.5,a.t,b.t);
    R.exchange={a,b,index,left:4.25};
    say(a,smallTalk[a.nb][index],2150);
    return;
  }
}
function updateCustomers(dt) {
  const aire = R.zone ? null : suena();
  // llegadas
  if (R.brb && !miga) { for (const sp of R.spawns) if (sp.t <= R.time + 2) sp.t = R.time + 3; }
  while (R.spawns.length && R.spawns[0].t <= R.time) spawn(R.spawns.shift());
  // vecinos de paseo y Pipa
  // rutinas: salen de casa por la mañana y vuelven al caer la tarde
  for (const rt of R.routine) if (rt.state === 'home' && R.time >= rt.out && R.time < 17.5 * 60 && R.stroll.length < 4 && !R.cust.some(c => c.nb === rt.nb) && !ui.dialogOpen) outStroll(rt);
  for (let si = R.stroll.length - 1; si >= 0; si--) { const st = R.stroll[si]; if (R.time > 18 * 60 && !st.home && !ui.dialogOpen) { st.home = true; standUp(st); const h = W.homes[st.nb]; st.to = [h.out[0], h.out[1]]; st.lost = -30; } if (st.home && !st.to) { scene.remove(st.ch.root); burst('dust', st.ch.x, 0.4, st.ch.z, 5); R.stroll.splice(si, 1); const rt = R.routine.find(x => x.nb === st.nb); if (rt) rt.state = 'back'; } }
  if (cam.libre && parada() && faena.a.nombre !== 'camara') despeja(dt); else reaparecen();
  for (const st of R.stroll) { st.t -= dt; if (st.seat && st.t < 0) standUp(st); st.pos[0] = st.ch.x; st.pos[1] = 2.1; st.pos[2] = st.ch.z; if (st.to) { const arrived = walk(st, st.to[0], st.to[1], dt, 1.3); const cp = collide(st.ch.x, st.ch.z, 0.35); st.ch.x = cp[0]; st.ch.z = cp[1]; st.lost = (st.lost || 0) + dt; if (arrived || st.lost > 9) { st.ch.speed=0; st.lost = 0; st.to = null; st.t = 7 + Math.random() * 9; st.ch.yawTo = Math.random() * 1.2 - 0.6; if (st.goSeat) { const b = st.goSeat; st.goSeat = null; st.seat = b; st.ch.x = b.x; st.ch.z = b.z; st.ch.yaw = st.ch.yawTo = b.yaw; st.ch.sit = true; st.ch.seatHeight=.49; st.ch.root.position.y=0; st.ch.speed = 0; st.t = 12 + Math.random() * 10; } } } else if (st.t < 0 && !ui.dialogOpen && !st.seat) { const free = W.benchSeats.filter(b => !b.used && Math.hypot(b.x + 13.9, b.z - 7) > 0.6); if (free.length && Math.random() < 0.4) { const b = pick(free); b.used = st; st.goSeat = b; st.to = [b.x, b.z + (b.yaw ? -0.5 : 0.5) * Math.cos(b.yaw)]; } else { const p = pick(st.hang); st.to = [p[0] + Math.random() - 0.5, p[1] + Math.random() - 0.5]; } } else if (Math.hypot(pan.x - st.ch.x, pan.z - st.ch.z) < 2.6) { st.ch.lookAt = pan; if (!st.hi && !R.chatted[st.nb]) { st.hi = true; emote(st.pos, '♪'); st.ch.act('wave'); } } else st.ch.lookAt = null; if(!st.seat)st.ch.root.position.y=walkingHeight(st.ch.x,st.ch.z); updateChar(st.ch, dt); }
  gossip(dt);
  if (R.pipa) { if (R.time > 14 * 60 && !ui.modalOpen) { R.pipa = false; scene.remove(pipa.root); burst('dust', pipa.x, 0.5, pipa.z, 8); } else { pipa.lookAt = Math.hypot(pan.x - pipa.x, pan.z - pipa.z) < 4 ? pan : null; updateChar(pipa, dt); } }
  for (let i = R.cust.length - 1; i >= 0; i--) {
    const c = R.cust[i], ch = c.ch; c.t += dt; c.pos[0] = ch.x; c.pos[1] = 2.02 * ch.scale + (ch.L.sp === 'liebre' ? 0.35 : 0.1); c.pos[2] = ch.z; c.bpos[0] = ch.x - 0.62; c.bpos[1] = 1.35 * ch.scale; c.bpos[2] = ch.z;
    ch.root.scale.setScalar(ch.scale*(c.st==='enter'?Math.min(1,c.t/.4):1));
    if(c.st==='wait'&&!c.noBread&&R.shelf[c.want]?.length&&!c.sawBread){
      c.sawBread=true;ch.act('expect');ch.lookAt={x:-1.85,z:ch.z-.18};
    }
    if(c.st==='wait'&&c.sawBread&&ch.action!=='expect')ch.lookAt=pan;
    if (c.st === 'vuela') { if (vuela(c, dt)) { c.st = 'find'; c.path.length = 0; ch.say('wow', 1.6); if (!S.volaron) { S.volaron = 1; setTimeout(() => RIN.dice('Así los llamaba ella. <b>Sin campana.</b>', { cara: 'happy' }), 900); } } }
    else if (c.st === 'enter' || c.st === 'leave' || c.st === 'toSeat') {
      if (c.st === 'enter' && R.oferta && ch.z < 3.6) miraPizarra(c); else if (c.visto && ch.lookAt === c.visto) ch.lookAt = null;
      const p = c.path[0]; if (ch.z > 1.1 && Math.abs(ch.x) < 23) { const cp = collide(ch.x, ch.z, 0.3); ch.x = cp[0]; ch.z = cp[1]; c.jam = (c.jam || 0) + dt; if (c.jam > 14) { c.jam = 0; ch.x = p[0]; ch.z = p[1]; } }
      if (walk(c, p[0], p[1], dt, c.st === 'leave' && !c.bought ? 2.4 : 3.0)) {
        c.path.shift();
        if (!c.path.length) {
          if (c.st === 'enter') { c.st = 'find'; sfx('bell'); }
          else if (c.st === 'toSeat') { c.st = 'sit'; c.t = 0; ch.x = c.seat.x; ch.z = c.seat.z; ch.yawTo = c.seat.yaw; ch.sit=true;ch.seatHeight=c.seat.warm?0:c.seat.y??.43;ch.speed=0;
            if(c.seat.warm){ch.say('happy',3);say(c,R.weather==='lluvia'?'Con el crujir del horno casi no oigo los truenos.':'Aquí se está de maravilla.',3400);sfx('heart');} }
          else { removeCustomer(c); R.cust.splice(i, 1); }
        }
      }
    } else if (c.st === 'find') {
      const s = R.slots.findIndex(x => !x), firstWaiter = R.waits.find(x => x);
      if (s >= 0 && (!firstWaiter || firstWaiter === c)) { const wi = R.waits.indexOf(c); if (wi >= 0) R.waits[wi] = null; R.slots[s] = c; c.slot = s; c.st = 'toSlot'; }
      else if (!R.waits.includes(c)) { let w = R.waits.findIndex(x => !x); if (w < 0) w = R.waits.length; if (w < WAIT_SPOTS.length) { R.waits[w] = c; c.wspot = w; } else { c.wspot = Math.floor(Math.random() * WAIT_SPOTS.length); R.waits.push(c); } }
      if (c.st === 'find') { const p = WAIT_SPOTS[c.wspot % WAIT_SPOTS.length]; if (walk(c, p[0], p[1], dt, 2.6)) ch.yawTo = 0.6; }
    } else if (c.st === 'toSlot') {
      const p = W.slots[c.slot]; if (walk(c, p.x, p.z, dt)) { c.st = 'wait'; c.t = 0; ch.yawTo = Math.PI / 2 - 0.55; ch.lookAt = pan; showWant(c); ch.pop(3); sfx('pop'); if (!R.firstCust) { R.firstCust = true; } }
    } else if (c.st === 'wait') {
      if (!R.brb && mode !== 'knead' && !parada()) {
        c.wait += dt; // Sigue midiendo la rapidez de servicio y los turnos de Miga.
        if (CFG.relax||CFG.patient) c.extraPatience = (c.extraPatience || 0) + dt;
      }
      const impatient = c.wait - (c.extraPatience || 0);
      ch.speed = 0; alSon(c, dt, aire); if (c.nb && c.t > 1.1 && !c.oido && !parada()) { c.oido = 1; alOir(c); }
      if(c.bub)patience(c.bub,1-impatient/c.max);
      if (impatient > c.max * 0.66 && !c.sighed) { c.sighed = true;ch.act('doubt'); emote(c.pos, '…'); ch.say('sad', 1.5); }
      if (impatient > c.max && !ui.dialogOpen) { recordDemand(c,!R.shelf[c.want]?.length); say(c, 'Uy, se me hace tarde. ¡Vuelvo otro día!'); R.today.lost++; leave(c); ch.act('sad'); }
    } else if (c.st === 'served') {
      if(c.mordisco)prueba(c,MESA);
      if(c.recipe && probado(c) && canNavigate()){
        const N=c.recipe;c.recipe=null;
        talk(c,N.receta,()=>{S.gave[c.nb]=true;unlock(N.gives,N.n);save();});
      }
      if (!c.recipe && c.t > dura(c) && !ui.dialogOpen) { if (c.linger && !(c.nb==='pua'&&R.today.shelter)&& R.slots.filter(x => !x).length >= 1 && !R.brb) { c.linger = false; c.st = 'linger'; c.t = 0; ch.lookAt = pan; ch.act('wave'); showWant(c,true); sfx('pop'); } else if (pan.z < 1.2 && Math.abs(pan.x) < 6.6 && !c.seat && seAtreve(c, { S, R, suena: aire }) && Math.random() < .55) vaAlDial(c, R); else leave(c); } }
    else if (c.st === 'alDial') alDial(c, dt, { S, walk, say, aplica: applyRadio, sale: leave, sabe(nb) { (S.radio.sabe ||= {})[nb] = GUSTO[nb]; save(); } });
    else if (c.st === 'linger') { ch.speed = 0; if (c.t > 15 && !ui.dialogOpen) { ui.unanchor(c.bub); c.bub = null; say(c, 'Bueno, te dejo, que tienes lío. ¡Hasta luego!', 1700); leave(c); } }
    else if (c.st === 'sit') { if (Math.sin(c.t * 2) > 0.95 && Math.random() < 0.1) burst('crumb', ch.x, 1.0, ch.z, 2); if (c.t > (c.seat.warm?38:16)) { ch.sit = false; c.seat.used = null; c.st = 'leave'; c.path = c.seat.warm?[[2.8,-1.05],[-.18,.14],[-4.6,1.3],[c.side * -20, 4.4]]:[[ch.x, ch.z + 1.2], [c.side * -20, 4.4]]; } }
    // Quien se ha subido al cajón del mostrador baja de un salto.
    if(c.sube>0&&c.st!=='mostrador'){c.cae=(c.cae??1.3)-9.5*dt;c.sube=Math.max(0,c.sube+c.cae*dt);if(!c.sube){c.cae=undefined;ch.pop(5);sfx('step_wood');}}
    ch.root.position.y=walkingHeight(ch.x,ch.z)+(c.vuelo?.alto||0)+(c.sube||0);
    updateChar(ch, dt);
  }
  // Mientras se amasa la calle sigue a lo suyo, pero nadie pierde la paciencia ni el turno.
  // Mientras se atiende de cerca, Miga despacha desde el otro extremo del mostrador.
  if (miga) { const z = faena.a?.nombre === 'mostrador' ? -1.72 : -3.85; if (Math.abs(miga.z - z) > .01) miga.z += (z - miga.z) * Math.min(1, dt * 9); }
  if (mode === 'knead' || parada()) { for (const a of [brasa, leva, miga]) if (a) updateChar(a, dt); return; }
  // Brasa saca el pan en dorado y cuida el fuego
  if (brasa) {
    R.brasaT = (R.brasaT || 0) - dt; const i = R.oven.findIndex(b => b && b.t >= BAKE.gold0 + ((R.air.keep||CFG.safeHeat||CFG.relax)?1:1.6) && b.t < BAKE.gold1);
    if (i >= 0 && R.brasaT <= 0 && mode === 'play' && !tweens.length) { const j = R.cart.findIndex(x => !x), b = R.oven[i]; if (j < 0) { if (!R.brasaFull) { R.brasaFull = true; R.today.fullCart=true; ui.toast(`${face('brasa')} Brasa: «El carro está lleno, ¡que se me tuesta!»`); } } else { R.brasaFull = false; R.brasaT = 1.5; crew('brasa'); const q = b.knead * .5 + .5 + (b.steam||0)*.06 >= .8 ? 3 : 2; postBake(S,R,b,1,q); ui.unanchor(b.g); R.oven[i] = null; holderTray(W.ovenSlots[i], null); R.cart[j] = { id: b.id, n: b.n, stage: 'baked', q, signature:q===3?b.signature:0,finish:b.finish,cut:b.cut, crisp:b.steam===2, burnt: false, tone: 0, tq: b.tq }; W.cartSlots[j].holder.clear(); W.cartSlots[j].holder.add(makeTray(b.id, b.n, 'baked', 0)); brasa.act('give'); brasa.pop(4); brasa.say('happy', 1.5); sfx('pick'); burst('steam', 5.1, 1.6, -4.1, 8); ui.float(`${BREADS[b.id].n} al carro`, 5.9, 2.4, -0.45, 'star'); } }
    if (R.fire < 0.35 && S.wood > 0 && R.brasaT <= 0) { R.brasaT = 2; S.wood--; refreshWood(); R.fire = Math.min(1, R.fire + 0.4); R.fireWarn = false; brasa.act('give'); sfx('fire'); burst('spark', 5.1, 1.5, -4.3, 14, { color: 0xffa040 }); }
    brasa.lookAt = R.oven.some(x => x) ? { x: 5.1, z: -4.5 } : (Math.hypot(pan.x - brasa.x, pan.z - brasa.z) < 3 ? pan : null); updateChar(brasa, dt);
  }
  // Leva repone sola lo que más se pide, con lo que haya en la despensa
  if (leva) {
    if (R.leva) { R.leva.t -= dt; leva.action ||= 'knead'; if (R.leva.t <= 0) { const b = R.leva;crew('leva',b.n); R.leva = null; leva.action = null; postBake(S,R,b,.4,2); (R.shelf[b.id] ||= []).push(...Array.from({ length: b.n }, () => ({ q: Math.random() < 0.2 ? 1 : 2, tone: Math.random() * 0.15, s: 0.92 + Math.random() * 0.14 }))); S.baked[b.id] = (S.baked[b.id] || 0) + b.n; refreshBaskets(); leva.act('joy'); leva.say('happy', 1.5); sfx('place'); sfx('pop'); burst('steam', -1.9, 1.4, -3, 8); ui.float(`Leva repone ${b.n} ${BREADS[b.id].pl}`, -1.9, 2.3, -3, 'star'); R.levaT = 6; } }
    else { R.levaT = (R.levaT ?? 10) - dt; if (R.levaT <= 0 && mode === 'play' && R.time < 18.2 * 60 && R.time > 7.3 * 60) { R.levaT = 5; const pend = R.ferm.filter(x => x).length + R.oven.filter(x => x).length + R.cart.filter(x => x && x.stage !== 'wood').length; if (shelfCount() + pend * batchN() < 6 + lvl() * 2) { const opts = S.recipes.filter(id => id !== 'rosca' && canMake(id)).sort((a, b) => ((R.today.by[b] || 0) + (R.today.miss?.[b]||0)*2 + (R.antojo === b ? 4 : 0) + priceOf(b) * 0.05 - (R.shelf[b]?.length || 0) * 1.5) - ((R.today.by[a] || 0) + (R.today.miss?.[a]||0)*2 + (R.antojo === a ? 4 : 0) + priceOf(a) * 0.05 - (R.shelf[a]?.length || 0) * 1.5)); if (opts.length) { const id = opts[0]; for (const [k, n] of Object.entries(BREADS[id].ing)) S.ing[k] -= n; R.leva = { id, n: batchN(), t: 38 / (1 + trk('horno') * 0.04) }; R.levaDry = false; leva.act('knead'); burst('flour', 2.0, 1.3, -4.4, 8); } else if (!R.levaDry) { R.levaDry = true; ui.toast(`${face('leva')} Leva: «Jefa, la despensa está pelada. Sin harina no hay milagros.»`); } } } }
    leva.lookAt = R.leva ? null : (Math.hypot(pan.x - leva.x, pan.z - leva.z) < 3 ? pan : null); updateChar(leva, dt);
  }
  // Chispa se lleva pan a la fonda
  if (S.staff.chispa && R.repT.length && R.time > R.repT[0]) { R.repT.shift(); let left = 6, got = 0, cnt = 0; const ids = Object.keys(R.shelf).filter(k => k !== 'rosca').sort((a, b) => R.shelf[b].length - R.shelf[a].length); for (const id of ids) while (left > 0 && R.shelf[id].length > (S.table?.shift===2?0:S.table?.shift===1?3:2)) { const loaf=R.shelf[id].shift(); got += Math.round(BREADS[id].price * (loaf.burnt?0:loaf.old?.25:.8) * (bond('charca', 5) ? 1.2 : 1)); left--; cnt++; } if (cnt) { crew('chispa',cnt);S.money += got; R.today.reparto = (R.today.reparto || 0) + got; S.total.earned += got; ui.setMoney(S.money, true); refreshBaskets(); sfx('coin'); ui.toast(`${face('chispa', 'happy')} Chispa lleva ${cnt} panes a la fonda: +${got}`, 'good'); } }
  // Miga despacha sola
  if (miga) {
    R.migaT -= dt; const tgt = mode === 'play' && R.slots.find(c => c && c.st === 'wait' && !diner(S,R,c) && !(S.table?.shift===1&&c.nb) && (R.shelf[c.want]?.length||0)>(S.table?.shift===2?2:0) && c.wait > 3 && !(c.olor && c.nb && !S.rec?.[c.nb]) && !(c.nb && (!S.met[c.nb] || (hearts(c.nb) >= 2 && !S.gave[c.nb]))) && (R.shelf[c.want]?.length));
    if (tgt && R.migaT <= 0 && !ui.dialogOpen) { R.migaT = 3.2; miga.yawTo = Math.atan2(tgt.ch.x - miga.x, tgt.ch.z - miga.z); miga.act('give'); miga.pop(4); serve(tgt, true); }
    updateChar(miga, dt);
  }
}
// Lo que el bocado necesita saber de la partida.
const MESA={get S(){return S;},get R(){return R;},hit,say,acordado,libre:()=>canNavigate()&&!R.zone&&!R.carry,nombre:id=>NEIGH[id].n};
function recordDemand(c,missing){
  const t=R.today,id=c.want;
  if(!c.counted){const d=t.demand||={}; d[id]=(d[id]||0)+1;c.counted=true;}
  if(missing){const m=t.miss||={};m[id]=(m[id]||0)+1;}
}
function serve(c, byMiga = false, pickIdx = null, gift = false, service=null) {
  if(c.st!=='wait')return;
  const N = c.nb ? NEIGH[c.nb] : null;
  if (N && !S.met[c.nb] && !byMiga) { S.met[c.nb] = true; return talk(c, N.hola, () => serve(c,false,pickIdx,gift)); }
  if (c.wish && !byMiga) {
    const w = c.wish, gv = NEIGH_ORDER.find(n => NEIGH[n].gives === w), B = BREADS[w]; c.wish = null; S.asked ||= {}; S.asked[w] = (S.asked[w] || 0) + 1; S.hint ||= {}; S.hint[w] = 1; showWant(c); sfx('pop'); c.ch.say('wow', 1.2);
    say(c, `¿No tendrás ${B.n.toLowerCase()}? Tu abuela ${B.art === 'una' ? 'la' : 'lo'} bordaba. ${S.met[gv] ? `La ficha la guarda ${NEIGH[gv].n}.` : 'Alguien del pueblo guardará la ficha.'}`, 3400);
    if (!S.wishTip) { S.wishTip = 1; setTimeout(() => ui.toast('Apuntado en la libreta: en Recetas verás quién guarda cada ficha y cuánto te falta', 'good'), 3000); } save(); return;
  }
  if (c.wish) c.wish = null;
  const guest=diner(S,R,c),held=guest&&R.today.pin;
  c.limit??=Math.max(7,Math.round(priceOf(c.want)*1.6)+2);
  if(held && !service&&!byMiga&&!gift){
    const price=dealPrice(S,R,held.id,held.loaf,priceOf,toqueK);
    if(held.id===c.want||offerFor(S,R,c,held.id,price,held.loaf).allowed){
      releasePin();refreshBaskets();
      return serve(c,false,null,false,{id:held.id,extra:2,perfect:true,pin:true,sub:held.id!==c.want});
    }
    return ui.toast('La reserva supera su presupuesto. Devuélvela a la cesta desde la visita (U).','good');
  }
  if(c.olor&&!service&&!byMiga&&!gift&&R.shelf[c.want]?.length)service={quick:true,extra:Math.max(3,Math.round(priceOf(c.want)*.6)),id:c.want,perfect:true};
  let id = service?.id || c.want;
  const stock=Object.keys(R.shelf).filter(k=>R.shelf[k]?.length && (k!=='rosca'||S.fiesta));
  const prepare=(bake=false)=>{
    if(!c.deferred){c.max+=30;c.deferred=true;}
    ui.closeModal();sfx('page');save();
    if(bake)nav.town({...W.st.mesa,station:'mesa',recipe:c.want});
  };
  if(!stock.length) {
    if(!byMiga&&S.tut>=6&&S.recipes.includes(c.want)) return counterSale(S,R,c,CFG.relax,()=>0,()=>{},prepare,pan,showWant);
    c.ch.act('doubt');
    if(!c.askedEmpty) { c.askedEmpty=true; sfx('no');RIN?.dice('No queda <b>ni una miga.</b> ¡Al horno!',{cara:'wow'}); }
    return;
  }
  const loafFor=k=>R.shelf[k][pickIdx??R.shelf[k].length-1] || R.shelf[k].at(-1);
  const quote=k=>dealPrice(S,R,k,loafFor(k),priceOf,toqueK);
  const routine=S.total.sold>=3 && !CFG.fullServe && !guest && R.air.rule!=='wrap' && S.total.sold%4!==0;
  if(!service && !byMiga && !gift && ((!CFG.fastSale && (!routine||!stock.includes(id)))||(!stock.includes(id)&&!stock.some(k=>offerFor(S,R,c,k,quote(k),loafFor(k)).allowed)))) {
    return counterSale(S,R,c,CFG.relax,
      quote,
      result=>serve(c,false,pickIdx,false,result),prepare,pan,showWant);
  }
  if(!service && !byMiga && !gift && routine && stock.includes(id)){
    service={quick:true,extra:1,id};
  }
  if(!R.shelf[id]?.length)id=stock.filter(k=>offerFor(S,R,c,k,quote(k),loafFor(k)).allowed)
    .sort((a,b)=>offerFor(S,R,c,b,quote(b),loafFor(b)).points-offerFor(S,R,c,a,quote(a),loafFor(a)).points)[0];
  if(!id||(!gift&&!offerFor(S,R,c,id,quote(id),loafFor(id)).allowed)){
    return ui.toast('Busca '+BREADS[c.want].n.toLowerCase()+' o algo parecido por hasta '+c.limit+' monedas.');
  }
  const offered=offerFor(S,R,c,id,quote(id),loafFor(id));
  recordDemand(c,!R.shelf[c.want]?.length);
  c.alt = id!==c.want; c.want=id;
  const lv = S.prices[id] ?? 1, li = pickIdx != null && R.shelf[id][pickIdx] ? pickIdx : c.olor && R.shelf[id].some(l => l.ol === c.olor) ? R.shelf[id].findLastIndex(l => l.ol === c.olor) : R.shelf[id].length - 1, loaf = R.shelf[id][li];
  if (gift) { R.shelf[id].splice(li, 1); refreshBaskets(); c.bought = true; c.st = 'served'; c.t = 0; ui.unanchor(c.bub); c.bub = null; pan.act('give'); pan.say('happy', 1.5); c.ch.act('joy'); c.ch.say('wow', 1.8); sfx('heart'); ui.float('♥ regalo', c.ch.x, 2.3, c.ch.z, 'heart'); addRep(3 + loaf.q); if (service?.bulto) c.loaf = c.ch.bag = service.bulto; if (c.nb) { gainPts(c.nb, 3); say(c, '¿Para mí? ¡Ay, qué detalle!', 1900); } else say(c, '¡Invita la casa! Volveré con toda la familia.', 1900); cnt('gifts'); save(); return; }
  if (lv === 2 && !service?.perfect && Math.random() < (loaf.q < 3 ? 0.45 : 0.12)) { say(c, CARO[Math.floor(Math.random() * CARO.length)]); c.ch.act('sad'); R.today.lost++; c.st = 'served'; c.t = 0.3; ui.unanchor(c.bub); c.bub = null; sfx('no'); return; }
  R.shelf[id].splice(li, 1); refreshBaskets();
  const hot = R.antojo === id, ofe = R.oferta === id && !loaf.old && !loaf.burnt ? R.reclamo || 'rebaja' : ''; let price = dealPrice(S,R,id,loaf,priceOf,toqueK);
  // El reclamo de la pizarra: el que aún humea, y el segundo a mitad (sin tocar lo encargado).
  const caliente = ofe === 'fresco' && humea(loaf), frio = ofe === 'fresco' && !caliente && !R.today.frio && (R.today.frio = 1), pareja = ofe === 'doble' && R.shelf[id].length > R.orders.reduce((n, o) => n + (o.bread === id && !o.done && !o.out && !o.late ? o.n : 0), 0) ? R.shelf[id].pop() : null; if (pareja) refreshBaskets();
  const match=!loaf.old&&!loaf.burnt&&loaf.finish&&offered.texture;
  const suyo = !!loaf.ol && !!c.nb && loaf.ol === OLOR_DE[c.nb] && !loaf.burnt && !loaf.old, deseo = suyo && !byMiga && cumplido(R, c.nb, id, loaf.ol), recordara = suyo && !byMiga && id === N.gives && !(S.rec ||= {})[c.nb];
  if (suyo) (S.sabe ||= {})[c.nb] ||= loaf.ol; if (deseo) deseo.hecho = 1;
  let serviceTip=(c.disco||0)+(deseo&&!deseo.rec?price:0)+(aroma(loaf)?1:0)+(service?.pin&&S.specialty==='barrio'?5:0)+(service?.extra||0)+(match?2:0)+(caliente?Math.max(1,Math.round(price*.25)):0)+(c.tiza?1:0)+postTip(R,c,id,loaf,service);
  if(!byMiga){
    R.hotRun=service?.perfect?(R.hotRun||0)+1:service?.quick&&!c.alt?(R.hotRun||0):0;
    if(R.hotRun&&service?.perfect){
      if(S.fairground.built.flags)serviceTip++;
      R.today.specials=(R.today.specials||0)+1;
      R.today.bestRun=Math.max(R.today.bestRun||0,R.hotRun);
      if(R.hotRun%3===0){
        serviceTip+=4;sfx('fanfare');hit(.058);
        earn(S,'service',Math.min(3,Math.floor(R.today.bestRun/3)));
        stamp('¡Propinazo! +4',innerWidth*.5,innerHeight*.44);
        sparkle(innerWidth*.5,innerHeight*.45,'fiesta',32);
      }
    }
  }
  if (loaf.tq) cnt('toque');
  const tip = serviceTip + (c.madruga ? 2 + Math.round(price * .15) : 0) + (c.wait < 22 ? Math.round(price * 0.12) : 0) + (loaf.q === 3 ? Math.round(price * 0.12) : 0) + (S.up.jardin && Math.random() < 0.3 ? 1 : 0) + (Math.random() < comfort() * 0.12 ? 1 : 0) + (R.rato === 'gramola' && Math.random() < .4 ? 1 : 0) + (Math.random() < trk('mostrador') * 0.1 ? 1 : 0) + (S.luck?.day === S.day && Math.random() < 0.18 * S.luck.n ? 1 : 0) + (R.clean && Math.random() < 0.3 ? 1 : 0);
  if (pareja) { price += Math.max(1, Math.round(price / 2)); S.total.sold++; R.today.sold++; R.today.by[id] = (R.today.by[id] || 0) + 1; }
  if (loaf.q === 3) cnt('star3'); S.money += price + tip; S.total.sold++; S.total.earned += price + tip; if(byMiga)crew('miga');R.today.sold++; R.today.income += price; R.today.tips += tip; apunta(R,id,c.nb);R.today.by[id] = (R.today.by[id] || 0) + 1;
  postSale(S,R,c,id,tip);
  earnStamp(S,R,'sale');
  if (N) earnStamp(S,R,'neighbor');
  if (!byMiga && c.wait < 26) earnStamp(S,R,'fast');
  const fav = N && N.favs.includes(id);
  addRep(loaf.burnt || loaf.old ? (loaf.old ? 1 : 0) : loaf.q + (fav ? 2 : 0) + (lv === 0 ? 1 : 0) + (hot ? 1 : 0));
  const ch = c.ch; c.bought = true; c.st = 'served'; c.t = 0; ui.unanchor(c.bub); c.bub = null; if (ofe) addRep(1);
  if (N && !byMiga && R.recado?.to === c.nb) setTimeout(() => recadoDone(c.nb, c), 700);
  else if (N && !byMiga && S.tut >= 7 && !R.lingered[c.nb] && R.time < 18.3 * 60 && Math.random() < 0.42 && !R.cust.some(x => x.st === 'linger')) { R.lingered[c.nb] = true; c.linger = true; }
  if (!byMiga) { pan.act('give'); pan.say('happy', 1.2); }
  const pega = caliente ? pick(['¡Uy, que aún quema!', 'Calentito. No llega a casa.', 'Mira cómo humea.']) : pareja ? pick(['Uno para mí y otro para luego.', '¿A mitad? Pues dos.', 'Dos. Que luego pasa lo que pasa.']) : frio ? '«Recién hecho», ponía. Bueno, hecho está.' : '';
  const meh = loaf.q === 1 && N && hearts(c.nb) >= 3; ch.act(meh ? 'sad' : caliente ? 'huele' : frio ? 'doubt' : loaf.q === 3 || fav ? 'joy' : 'nod'); if (caliente) for (let i = 0; i < 3; i++) burst('steam', ch.x + .3, 1.0 + i * .12, ch.z, 2, { tam: .42 }); if (!meh) ch.say(loaf.q === 3 ? 'wow' : 'happy', 1.6); sfx('coin'); if (fav && !N) emote(c.pos, '♪'); else if (loaf.q === 3) emote(c.pos, '★');
  burst('spark', W.register[0], W.register[1], c.ch.z, 8);
  if(!byMiga) {
    shower(price+tip,toScreen(-1.9,1.9,ch.z),$('#money'));
    if(S.tut>=7 && service?.perfect && R.hotRun%3)ui.float('¡Al gusto! <small>+'+serviceTip+'</small>',W.register[0]+.5,W.register[1]+.7,W.register[2],'star');
  } ui.setMoney(S.money, true);
  ui.float(`+${price}${tip ? ` <small>+${tip}</small>` : ''}${loaf.tq ? ` <small>${ITEMS[loaf.tq].toque.n}</small>` : ''}`, -1.9, 1.9, ch.z, ''); if (loaf.q === 3) burst('crumb', ch.x, 1.3, ch.z, 6);
  // el pan salta de la cesta a su bolsa de papel; las piezas largas asoman por arriba
  if (service?.bulto) c.loaf = ch.bag = service.bulto;
  else { const bk = W.basketGroups.find(b => b.shown === id) || W.basketGroups[2], from = new THREE.Vector3(); bk.g.getWorldPosition(from);
  const fl = makeBread(id, loaf.burnt ? 1 : 0); fl.scale.setScalar(0.55);garnish(fl,loaf); scene.add(fl); flying.push({ o: fl, from: [from.x, from.y + 0.2, from.z], to: ch, t: 0, done: () => {
    const bag = new THREE.Group(), long = ['barra', 'semillas', 'nueces', 'chapata'].includes(id);
    pieza('bolsapan', { parent: bag }).frustumCulled = false;
    if (long) { const b = makeBread(id, loaf.burnt ? 1 : 0); b.scale.setScalar(0.42);garnish(b,loaf); b.rotation.z = Math.PI / 2 - 0.15; b.position.set(0.01, 0.14, 0); bag.add(b); }
    bag.userData.bag = true; ch.coge(bag,1,[0,-.06,.02]); c.loaf = ch.bag = bag; ch.pop(3); sfx('pop'); } }); }
  // El segundo sale detrás y se queda asomando por la bolsa.
  if (pareja) { const bk = W.basketGroups.find(b => b.shown === id) || W.basketGroups[2], de = new THREE.Vector3(), o = makeBread(id); bk.g.getWorldPosition(de); o.scale.setScalar(.5); garnish(o, pareja); scene.add(o); flying.push({ o, from: [de.x, de.y + .2, de.z], to: ch, t: -.75, done: () => { if (!c.loaf) return; const b = makeBread(id); b.scale.setScalar(.40); garnish(b, pareja); b.position.set(.01, .15, .01); b.rotation.set(.35, .4, .5); c.loaf.add(b); ch.pop(4); sfx('pop', { pitch: 1.25 }); emote(c.pos, '×2'); } }); }
  // la caja: cajón, visor y, si despacha Pan, el cobro a tiempo
  W.regOpen=1;tillTotal(W,price+tip);
  W.tipFill.scale.y = Math.min(1, 0.05 + R.today.tips / 45); W.tipFill.position.y = 0.01 + 0.13 * W.tipFill.scale.y;
  if (!byMiga) { const quick = c.wait < 26 && !c.alt; R.streak = quick ? (R.streak || 0) + 1 : 0; S.cnt.tillBest = Math.max(S.cnt.tillBest || 0, R.streak); const bonus = R.streak>0&&R.streak%3===0?Math.min(3,Math.floor(R.streak/3)):0; if (bonus) { S.money += bonus; R.today.tips += bonus; S.total.earned += bonus; ui.setMoney(S.money, true); } if (R.streak >= 3) { note(Math.min(10, R.streak)); ui.float(`buen servicio ×${R.streak}${bonus ? ` <small>+${bonus}</small>` : ''}`, W.register[0], W.register[1] + 0.45, W.register[2], 'star'); } sfx('ding'); }
  if (N) {
    const h0 = hearts(c.nb); gainPts(c.nb, 1 + (fav ? 1 : 0) + (loaf.q === 3 ? 1 : 0) + (loaf.tq && S.rw.toques ? 1 : 0));
    if (hearts(c.nb) > h0) { sfx('heart'); ui.float('♥', ch.x, 2.3, ch.z, 'heart'); }
    const week=Math.floor((S.day-1)/7),[tutor,recipe,texture]=[['lana','hogaza','tender'],['tejo','barra','crunch'],['charca','hogaza','tender'],['brinco','barra','crunch']][week%4];
    if(S.club.stamps>=9&&S.club.taught!==week&&tutor===c.nb&&recipe===id&&loaf.finish===texture&&loaf.q===3){
      S.club.taught=week;(S.club.signs||={})[id]=textures[texture]+' de '+N.n;
      (S.finishes||={})[id]=texture;gainPts(c.nb,2);motif();
      ui.toast(face(c.nb,'happy')+' Tu libreta guarda la variante de '+N.n,'gold');
    }
    const reply=remember(S,R,c,id,loaf);
    const frase=service?.pin?'¡Me la habías guardado! '+(reply||'Gracias.'):reply||pega||N.gracias[Math.floor(Math.random()*N.gracias.length)]; if(caliente)gainPts(c.nb,2);
    if(match||service?.pin)gainPts(c.nb,1); if(deseo&&!deseo.rec)gainPts(c.nb,2); if(suyo)gainPts(c.nb,1);
    const malo=loaf.burnt||loaf.old||meh;
    const casi=suyo&&!byMiga&&!recordara&&!S.rec?.[c.nb]&&id!==N.gives;
    sirve(c,{f:malo?.35:fav||suyo?1:loaf.q===3||match?.8:.6,mal:malo,frase:casi?RECUERDOS[c.nb].casi:frase,largo:casi,recuerdo:recordara,primera:!(S.boca||={})[c.nb]&&!malo&&!recordara,solo:byMiga});
    if(!malo)S.boca[c.nb]=(S.boca[c.nb]||0)+1;
    // La ficha llega con la boca llena: después del bocado, sin cortar otra venta.
    if (hearts(c.nb) >= 2 && !S.gave[c.nb]) c.recipe=N;
  } else if (pega || Math.random() < 0.6) say(c, pega || VISIT_LINES[Math.floor(Math.random() * VISIT_LINES.length)], pega ? 2000 : 1600);
  if (S.tut === 5) {
    S.tut=6;
    const day=R;ui.clearToasts();
    setTimeout(()=>{if(R===day && mode==='play')ui.toast(`${img(id)} ${BREADS[id].n} ${price} · Propina ${tip} · Premios ${(day.today.club||0)+(day.today.post||0)+(day.today.prizes||0)} ${coin}`,'gold')},1250);
  }
  checkLogros(); save();
}
const groupsOf = (id) => { const m = new Map(); (R.shelf[id] || []).forEach((l, i) => { const k = (l.burnt ? 'b' : l.old ? 'o' + l.q : 'q' + l.q) + (l.tq || '') + (l.crisp?'v':'') + (l.signature||'')+(l.finish||'')+(l.cut||''); if (!m.has(k)) m.set(k, { k, l, n: 0, idx: i }); const g = m.get(k); g.n++; g.idx = i; }); return [...m.values()].sort((a, b) => (b.l.burnt ? 0 : b.l.q + (b.l.old ? -0.5 : 0)) - (a.l.burnt ? 0 : a.l.q + (a.l.old ? -0.5 : 0))); };
// La etiqueta y el precio corresponden a una pieza del lote elegido.
/** Lo que distingue a unos panes de otros de su misma clase, para el cartón. */
const enCarton=id=>groupsOf(id).slice(0,4).map(g=>({...g,id,precio:dealPrice(S,R,id,g.l,priceOf,toqueK),rasgo:[g.l.burnt?'Muy tostado':g.l.old?'De ayer':textures[styleOf(g.l)],!g.l.burnt&&g.l.tq&&ITEMS[g.l.tq].toque.n].filter(Boolean).join(' · ')}));
function openBasket(id,cust=null){
  if(faena.a||!R.shelf[id]?.length)return;
  if(cust)return elegirPieza(S,R,cust,{id,grupos:enCarton(id),relax:CFG.relax,pan,otraVez:showWant,da:(idx,gift,service)=>serve(cust,false,idx,gift,service)});
  const v=R.today.visit,bi=W.basketGroups.findIndex(b=>b.shown===id),z=(W.baskets[bi]||W.baskets[2]).z;
  const abre=()=>revisa({pan,z,gente:R.cust.map(c=>c.ch),grupos:()=>enCarton(id),para:v&&!v.done&&!v.missed&&!R.today.pin&&id===v.bread?{nb:v.who,vale:l=>!l.old&&!l.burnt&&styleOf(l)===v.need}:null,patos:()=>S.duckBag||0,compost:!!S.up.huerto,
    hace(que,l){
      if(que==='guarda')return togglePin(id,l);
      const L=R.shelf[id],i=L.indexOf(l);if(i>=0)L.splice(i,1);refreshBaskets();
      if(que==='pato')S.duckBag=(S.duckBag||0)+1;else if(S.up.huerto)S.compost=(S.compost||0)+1;else{S.rep=Math.max(0,S.rep-1);updRep();cnt('trash');RIN?.dice('Tirar pan <b>da pena.</b>',{cara:'sad',ms:2200});}
      save();
    }});
  if(Math.hypot(pan.x+.95,pan.z-z)>3)cambia(()=>{pan.x=-.95;pan.z=clamp(z,-5,-.7);abre();});else abre();
}
// ---------- Don Espino y los patos ----------
let espino = null;
function updateEspino(dt) {
  const on = R.time > 12 * 60 && R.time < 18.6 * 60 && R.weather !== 'lluvia';
  if (on && !R.espino) { espino ||= makeChar(ESPINO.look); const st = W.espinoSeat; espino.x = st.x; espino.z = st.z; espino.yaw = espino.yawTo = st.yaw; espino.sit = true; espino.seatHeight=.49; espino.root.position.y=0; scene.add(espino.root); R.espino = true; }
  if (!on && R.espino && !ui.dialogOpen) { R.espino = false; scene.remove(espino.root); }
  if (R.espino) { espino.lookAt = Math.hypot(pan.x - espino.x, pan.z - espino.z) < 3.5 ? pan : null; updateChar(espino, dt); }
}
function espinoTalk() {
  if(!R.espino||!espino)return;
  const say2 = (lines, done) => talk({nb:'espino',ch:espino},lines,done);
  if (!S.metEspino) { S.metEspino = true; save(); return say2(ESPINO.hola); }
  if (!(S.duckBag > 0)) return say2([pick(ESPINO.charla).replace('La blanca no tiene nombre porque no se deja.',S.fairground?.blanca?'La blanca es Rosquilla. Desde la Verbena.':'La blanca no tiene nombre porque no se deja.')]);
  if ((R.fedDucks || 0) >= 3) return say2(['Por hoy ya han comido bastante, que luego no nadan. Mañana más.']);
  dirige({ semilla: S.day * 1297 + (R.fedDucks || 0) * 131, notas: 3 + Math.min(2, R.fedDucks || 0), espino, fin: feedDucks });
}
function feedDucks(extra){
  if(!S.duckBag||R.fedDucks>=3||!espino)return;
  if(extra)craftMark(S,'patos');
  S.duckBag--; R.fedDucks = (R.fedDucks || 0) + 1; cnt('ducks'); espino.act('clap'); W.duckFeedT = 9; sfx('quack'); setTimeout(() => sfx('quack'), 500);
  for (let i = 0; i < 4; i++) setTimeout(() => { const x = W.pondPos[0] + 1.0 + Math.random() * 1.1, z = W.pondPos[1] - 1.2 + Math.random() * 1.6; burst('crumb', x, 1.4, z, 5); setTimeout(() => { burst('steam', x, 0.2, z, 3); sfx('pop'); }, 420); }, i * 260);
  addRep(extra?2:1); if (S.met.pua) gainPts('pua', 1); S.luck = { day: S.day + 1, n: R.fedDucks }; ui.float('♥', espino.x, 2.3, espino.z, 'heart');
  const dk = Math.min(6, Math.floor((S.cnt.ducks || 0) / 4)); if (dk > (S.ducklings || 0)) { S.ducklings = dk; setTimeout(() => { setDucklings(dk); sfx('fanfare'); ui.toast(`Ha nacido un patito. Ya van ${dk}${dk === 6 ? ', la familia al completo' : ''}.`, 'gold'); }, 2200); }
  setTimeout(() => ui.toast(`${pick(ESPINO.gracias)} Mañana los patos te traerán suerte con las propinas.`, 'good'), 900); checkLogros(); save();
}
const flying = [];
function updateFlying(dt) { for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t = Math.min(1, f.t + dt / 0.36); f.o.visible = f.t > 0; const k = Math.max(0, f.t), tx = f.to.x + (f.off ?? 0.25), ty = f.ty ?? 0.75, tz = f.to.z; f.o.position.set(f.from[0] + (tx - f.from[0]) * k, f.from[1] + (ty - f.from[1]) * k + Math.sin(k * Math.PI) * 0.55, f.from[2] + (tz - f.from[2]) * k); f.o.rotation.z += dt * 9; f.o.rotation.y += dt * 5; if (f.t >= 1) { scene.remove(f.o); releaseSprinkles(f.o); flying.splice(i, 1); f.done(); } } }
// ---------- partir leña ----------
function startChop() {
  if(R.carry)return;
  if(R.time>=T_CLOSE)return ui.toast('Ha llegado la hora de cerrar.');
  nav.cancel();pan.goto=null;
  const level=ofLvl('lena'),before=S.wood;
  partir({nivel:level,relax:CFG.relax,
    premia(strength){
      const perfect=strength===3,lv=ofLvl('lena');
      cnt('split');if(perfect)craftMark(S,'lena');
      S.cnt.chopRun=perfect?(S.cnt.chopRun||0)+1:0;
      if(S.cnt.chopRun>=5)S.cnt.chop5=1;
      const n=strength+Number(lv>=3&&perfect)*2+Number(bond('tejo',5))+Number(lv>=3&&perfect&&S.cnt.chopRun%3===0)+Number(lv>=5&&perfect);
      if(perfect&&lv>=4)R.fire=Math.min(1,R.fire+.02);
      S.wood+=n;R.time+=2;xp('lena',perfect?3:1);
      checkLogros();save();
      return {n,fin:R.time>=T_CLOSE,nivel:ofLvl('lena')};
    },
    apila:refreshWood,
    alHorno(){
      if(R.fire>.92&&R.spare>=2)return false;
      setTimeout(()=>{if(R.carry)return;takeWood();save();nav.walk({...W.st.horno,station:'horno'});},480);
    },
    acaba(){refreshWood();if(S.wood!==before)checkLogros();}
  });
}

// Se pausa la simulación de la jornada, pero el actor conserva su propio reloj.
let speaking=null;
function talk(c, lines, done, o = {}) {
  if(R.air.index===18&&!S.post.won&&NEIGH[c.nb]&&!R.today.clue){
    const crunch=R.air.lap%2===0;
    const hint=crunch?'Le gusta la barra crujiente.':'Su debilidad es la hogaza de miga tierna.';
    R.today.clue=c.nb;
    lines=[...lines,(c.nb==='ulular'?'Mi maestro siempre pedía lo mismo. ':c.nb==='tejo'?'Ha dejado migas en mi molino. ':'Me he cruzado con el crítico. ')+hint+' Con dos estrellas le basta.'];
  }
  if(R.exchange && [R.exchange.a,R.exchange.b].includes(c)){
    for(const other of [R.exchange.a,R.exchange.b]){
      ui.unanchor(other.sayB);other.sayB=null;other.ch.talking=false;
    }
    R.exchange=null;
  }
  const ch=c.ch, id=c.nb, N=NEIGH[id]||{n:'Don Espino',pitch:.75};
  const angle=Math.atan2(pan.x-ch.x,pan.z-ch.z);
  const oldView={zoomTo:cam.zoomTo,pitchTo:cam.pitchTo,yawTo:cam.yawTo};
  const oldPose={yawTo:ch.yawTo,speed:ch.speed,lookAt:ch.lookAt,action:ch.action,at:ch.at};
  const shop=R.cust.includes(c);
  const together=Math.hypot(pan.x-ch.x,pan.z-ch.z)<3.15;
  const tall=ch.L.sp==='liebre';
  const panPose={yawTo:pan.yawTo,lookAt:pan.lookAt};
  ch.root.scale.setScalar(ch.scale);
  if(together){pan.yawTo=shop?-.82:clamp(Math.atan2(ch.x-pan.x,ch.z-pan.z),-.88,.88);pan.lookAt=null;}
  speaking={ch,shop,focus:{x:ch.x,z:ch.z}};
  Object.assign(ch,{yawTo:shop?.59:clamp(angle,-.77,.77),lookAt:null,action:null,speed:0});
  function frameActor(){
    const mobile=innerWidth<innerHeight*1.2;
    const two=together&&!mobile && Math.abs(pan.x-ch.x)>.78;
    const k=two?.41:0;
    speaking.solo=!two;
    if(!shop){
      ch.yawTo=clamp(angle,-.59,.59);
      if(ch.sit){
        // El cuerpo sigue apoyado en el banco. Sólo se gira lo que permite
        // el asiento y la cabeza termina de buscar al interlocutor.
        const target=clamp(oldPose.yawTo,-.39,.39);
        ch.yawTo=oldPose.yawTo+clamp(target-oldPose.yawTo,-.57,.57);
        ch.seatedGaze=clamp(target-ch.yawTo,-.72,.72);
      }
    }
    if(shop)ch.yawTo=two?.59:.32;
    const zoom=(mobile?.24:.29)+(tall?.045:0);speaking.zoom=zoom;
    Object.assign(cam,{zoomTo:zoom,yawTo:shop?(two?.045:0):0,pitchTo:shop?.97:.84});
    Object.assign(speaking.focus,{x:ch.x+(pan.x-ch.x)*k,z:ch.z+(pan.z-ch.z)*k,y:(tall?.52:.40)+(mobile?.05:0)});
  }
  frameActor();
  addEventListener('resize',frameActor);
  ui.hablante=ch;
  // Cada frase tiene su plano y su gesto; Pan también escucha.
  const GES={happy:['rie','nod','clap'],wow:['susto','joy'],sad:['sad','niega'],question:['doubt','senala','jarras'],idle:['nod',null,'jarras',null]};
  const OYE={happy:['nod','happy'],wow:['susto','wow'],sad:['escucha','sad'],question:['doubt','duda'],idle:['nod','idle']};
  let ahora='idle';
  const plano=(i,m)=>{
    const z=speaking.zoom,side=i%2?1:-1;
    Object.assign(cam,{zoomTo:z*({wow:.86,sad:.90,question:.95,happy:.97}[m]||1)*(i&&i===lines.length-1?1.05:1),yawTo:(shop?.03:0)+side*.055,pitchTo:(shop?.97:.84)+(m==='sad'?.10:m==='wow'?.05:0)});
    if(m==='wow'&&!reduced())cam.shake=Math.max(cam.shake,.22);
  };
  ui.dialog(N.n,lines,{
    speaker:id,face:XI.face[id],friendship:NEIGH[id]?hearts(id):null,
    onChar:k=>{if(k%2)blip(N.pitch);},
    onLine:(i,emotion)=>{
      ch.talking=i>=0;
      if(i>=0){
        o.linea?.(i);
        const m=lines[i]?.includes('¿')&&emotion!=='sad'&&emotion!=='wow'?'question':emotion;ahora=m;plano(i,m);
        sfx('pop');ch.say(emotion==='sad'?'sad':'idle',emotion==='sad'?3:0);if(!reduced())ch.pop(1.05);
        const g=GES[m][i%GES[m].length];if(g&&!ch.sit&&!ch.carry&&!reduced())ch.act(g);
      }else{
        ch.say(emotion,emotion==='wow'?.85:1.55);
        if(together&&!pan.carry&&!reduced()){const [a,e]=OYE[ahora];pan.act(a);pan.say(e,1.5);}
      }
    },
    onDone:()=>{
      removeEventListener('resize',frameActor);
      Object.assign(cam,oldView);Object.assign(ch,oldPose);Object.assign(pan,panPose);
      speaking=null;ch.seatedGaze=null;ch.talking=false;done?.();
    }
  });
}
function unlock(id, from) {
  if (S.recipes.includes(id)) return; setTimeout(() => W.muestras.userData.pinta(S.recipes)); if (mode !== 'play' || ui.modalOpen) { S.recipes.push(id); save(); ui.toast(`${img(id)}Ficha nueva en la libreta: ${BREADS[id].n}`, 'gold'); return; } S.recipes.push(id); pan.act('look'); pan.say('wow', 3); save();
  // De quién venía: cada cual guardó la suya a su manera.
  const de = NEIGH_ORDER.find(k => NEIGH[k].gives === id) || (id === 'rosca' ? 'rosca' : 'feria');
  const sh = ui.modal(`<div class="card" data-de="${de}" data-pan="${id}"><img class="b" src="${ICON[id]}" alt=""><h2>${BREADS[id].n}</h2><div class="letra"><div class="who">${from ? 'Una ficha de la abuela, de parte de ' + from : 'La última ficha de la abuela Hogaza'}</div><p>${BREADS[id].d}</p><div class="ings">${Object.entries(BREADS[id].ing).map(([k, n]) => ingChip(k, n, 99)).join('')}</div></div></div><button class="btn main">¡A hornearlo!</button>`, 'unlock');
  sh.querySelector('.btn').onclick = () => ui.closeModal(); ui.onKey = (k) => { if (k === 'e' || k === 'enter' || k === ' ') ui.closeModal(); };
  // Quien juega se queda a un lado, mirando la ficha; el pan sale cuando el papel ya está quieto.
  if (TOMAS) rueda(function* (T) {
    const ap = innerWidth > innerHeight * 1.1, yaw = pan.yaw; pan.yawTo = ap ? .62 : .1; T.plano(ap ? { x: pan.x + 1.55, y: .42, z: pan.z + .1, zoom: .40, pitch: .30, yaw: 0, fuera: 0, bajo: pan.z < 1.3 && Math.abs(pan.x) < 6.9 } : { x: pan.x, y: -.95, z: pan.z + .4, zoom: .52, pitch: .20, yaw: 0, fuera: 0, bajo: pan.z < 1.3 && Math.abs(pan.x) < 6.9 });
    const abierta = () => ui.modalOpen && sh.isConnected; let q = tarda(de); while (q > 0 && abierta()) { q -= .1; yield .1; } if (abierta()) { sfx('place', { g: .7 }); pan.pop(2.4); pan.act(GOZO_FICHA[de] || 'joy'); pan.say('happy', 3); } yield () => !abierta(); pan.yawTo = yaw;
  }, { nombre: 'ficha', saltable: false });
}
const GOZO_FICHA = { lana: 'abraza', tejo: 'aroma', brinco: 'salta', charca: 'taste', pua: 'rie', zarza: 'gozo', ulular: 'reverencia', rosca: 'llora', feria: 'clap' };
function roscaLetter() {
  if (S.roscaLetter || !canNavigate()) return;
  R.letterReady=false; sfx('page'); motif();
  letter(CARTA_ROSCA, 'Detrás del horno había una carta', () => {S.roscaLetter=true;unlock('rosca');});
}
function letter(lines, title, done, archive=false, o={}) {
  const suya=title==='Una carta dentro del horno', rosca=title==='Detrás del horno había una carta', cara=o.hero||S?.hero||'pan';
  const sh=ui.modal(cartaHTML(lines,{ papel:suya?'cuaderno':rosca?'rosca':'estraza', titulo:title, accion:archive?'Volver a la libreta':'Guardar la carta', ...(suya?{foto:'abuela-'+cara,pie:cara==='isart'?'Los tres':'Las tres'}:{}), ...o }),'lettersheet');
  ui.onClose=done;
  sh.querySelector('.btn').onclick=()=>ui.closeModal();
  const pasa=n=>{ui.onClose=null;ui.closeModal();sfx('page');o.pila(n);};
  sh.querySelectorAll('.otra').forEach(b=>b.onclick=()=>pasa(+b.dataset.va));
  ui.onKey=k=>{if(k==='e'||k==='enter')ui.closeModal();else if(o.pila&&['arrowleft','a'].includes(k))pasa(-1);else if(o.pila&&['arrowright','d'].includes(k))pasa(1);};
}
/** Todo lo que ha escrito Hogaza y ha llegado a tus manos, por orden. */
const cartas=()=>[[CARTA,'Una carta dentro del horno'],...(S.roscaLetter?[[CARTA_ROSCA,'Detrás del horno había una carta']]:[]),...PROPIAS.slice(0,S.propias||0).map(l=>[l,'Una carta de Hogaza para Hogaza',{papel:'cuaderno'}]),...(S.resp||[]).map(i=>RESPUESTAS[i]).map(l=>[l,'Ha contestado la abuela',{papel:'postal',corte:S.firma?.length?S.firma:null}])];
function relee(i){const L=cartas(),n=L.length,k=(i+n)%n,[l,t,o]=L[k];letter(l,t,()=>openBook('recetas',true),true,{...o,...(n>1?{pila:d=>relee(k+d)}:{})});}

// ---------- el colmado de Pipa ----------
function openShop(disc = 1, recipe = null, resume = {}) {
  R.disc = disc; ui.onClose = () => { R.disc = 1; };
  const ids = SUP_ORDER.flatMap(k => SUP[k].ings), cart = recipe ? Object.fromEntries(missingFor(recipe)) : {}; let sel = 0, paid = false;
  const rows = SUP_ORDER.map(k => SUP[k].ings.map(id => ids.indexOf(id)));
  const stampsHTML = (k, fresh = 0) => { const n = supStamps(k), l = supLvl(k); return Array.from({ length: 8 }, (_, i) => `<i class="${i < n ? 'on' : ''} ${i >= n - fresh && i < n ? 'new' : ''}"></i>`).join('') + `<em>${l ? `nivel ${l} · −${l * 4} %` : 'tarjeta de sellos'}</em>`; };
  const used = (id) => S.recipes.filter(r => BREADS[r].ing[id]).map(r => BREADS[r].n.toLowerCase());
  const prod=id=>productCard(id,ingPrice(id),R.market[id],S.ing[id]||0);
  const sh = ui.modal(`<button class="x">✕</button><div class="awning"><span>${grain}${disc < 1 ? 'El carro de Pipa · precio de amiga' : 'El colmado de Pipa'}${grain}</span></div><div class="shop-in">
    <div class="keeper"><div class="kwin"><div class="pic">${face('pipa')}</div><div class="ksay"><b>Pipa</b><span></span></div></div>
      ${shoppingPlan(ids,S.recipes,recipe)}
      <div class="ticket"><div class="tk-h">Mi pedido <small>Día ${S.day}</small></div><div class="tk-lines"></div><div class="tk-tot"><span>TOTAL</span><span class="t"></span></div><div class="tk-purse"><span>Saldo</span><span class="p"></span></div><div class="cart-controls"><button class="btn sm" id="reset-cart">${recipe?'Solo receta':'Vaciar'}</button><button class="btn main" id="pay">Pagar</button></div></div></div>
    <div class="shelves">${SUP_ORDER.map(k => `<div class="suprow" data-sup="${k}"><span class="pic">${face(SUP[k].face)}</span><span><b>${SUP[k].n}</b> · ${SUP[k].d.toLowerCase()}</span><span class="stamps"></span></div><div class="plank">${SUP[k].ings.map(prod).join('')}</div>`).join('')}</div></div>
    <div class="hint-keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mirar</span><span><kbd>E</kbd> añadir</span><span><kbd>Q</kbd> quitar</span><span><kbd>↵</kbd> pagar</span><span><kbd>Esc</kbd> volver</span></div>`, 'shop');
  const reset=sh.querySelector('#reset-cart');
  sh.setAttribute('aria-label','El colmado de Pipa');
  if(recipe){
    const back=document.createElement('button');back.className='back-table';back.textContent='‹ Mesa';back.title='Volver a la receta';
    sh.querySelector('.awning').prepend(back);
    ui.onBack=back.onclick=()=>{ui.closeModal();if(resume.book)openBook('recetas',true);else openRecipes(recipe,resume);};
    if(resume.book){back.textContent='‹ Libreta';back.title='Volver a la libreta';}
    sh.querySelector('.x').setAttribute('aria-label',resume.book?'Volver a la libreta':'Volver a la mesa');
  }
  const plan=sh.querySelector('.market-plan'), choose=plan.querySelector('#market-recipe'), write=plan.querySelector('.write-list');
  const bill=sh.querySelector('.tk-lines');
  let lots=1;
  function quote(){
    const need=missingFor(choose.value,lots);
    const cost=need.reduce((sum,[id,n])=>sum+Math.max(0,n-(cart[id]||0))*ingPrice(id),0);
    plan.querySelector('output').textContent=lots+(lots===1?' hornada':' hornadas');
    for(const b of plan.querySelectorAll('[data-lots]'))b.disabled=paid||(b.dataset.lots==='1'?lots>=9:lots<=1);
    write.disabled=paid||!cost;
    write.innerHTML=cost?`Añadir · ${cost} ${coin}`:need.length?'En lista ✓':'En casa ✓';
    write.title=cost?'Añadir solo lo que falta. Precio en monedas.':'Ya tienes todos los ingredientes';
  }
  choose.onchange=()=>{quote();choose.blur();sfx('tick');};
  plan.querySelectorAll('[data-lots]').forEach(b=>b.onclick=()=>{lots+=Number(b.dataset.lots);quote();sfx('tick');});
  write.onclick=()=>{
    if(paid)return;
    for(const [id,n] of missingFor(choose.value,lots))cart[id]=Math.max(cart[id]||0,n);
    draw();picker.sync(ids.find(id=>cart[id]));sfx('page');
    says(total()>S.money?'Puedes quitar unidades del tique con el botón de menos.':'Ya he descontado lo que tienes en casa y en la lista.','happy');
  };
  bill.onclick=ev=>{
    const b=ev.target.closest('[data-units]');
    if(!b)return;
    const id=b.closest('[data-line]').dataset.line;
    add(ids.indexOf(id),Number(b.dataset.units));
    if(ev.detail===0)bill.querySelector(`[data-line="${id}"] [data-units="${b.dataset.units}"]`)?.focus();
  };
  reset.onclick=()=>{
    if(paid)return;
    for(const id of ids)cart[id]=0;
    if(recipe){lots=1;choose.value=recipe;Object.assign(cart,Object.fromEntries(missingFor(recipe)));}
    draw();sfx('page');
  };
  sh.querySelectorAll('.suprow').forEach(e => e.querySelector('.stamps').innerHTML = stampsHTML(e.dataset.sup));
  const els = [...sh.querySelectorAll('.prod')], pic = sh.querySelector('.kwin .pic'), sayEl = sh.querySelector('.ksay'), sayT = sayEl.querySelector('span');
  const total = () => ids.reduce((a, id) => a + (cart[id] || 0) * ingPrice(id), 0);
  const says = (t, ex = 'talk') => { sayT.textContent = t; sayEl.classList.remove('pop'); void sayEl.offsetWidth; sayEl.classList.add('pop'); pic.innerHTML = face('pipa', ex); pic.classList.remove('hop'); void pic.offsetWidth; pic.classList.add('hop'); blip(1.7); clearTimeout(says.t); says.t = setTimeout(() => { if (pic.isConnected) pic.innerHTML = face('pipa', ex === 'happy' ? 'happy' : 'idle'); }, 700); };
  const draw = () => {
    const t=total();
    els.forEach((e,i)=>{
      const id=e.dataset.id,n=cart[id]||0;
      e.classList.toggle('sel',i===sel);
      e.classList.toggle('has',n>0);
      e.querySelector('.minus').disabled=!n;
      e.querySelector('.plus').disabled=t+ingPrice(id)>S.money;
      const qty=e.querySelector('.qty');
      e.dataset.digits=String(n).length;
      qty.textContent=n?'×'+n:'0';
      qty.setAttribute('aria-label',ING[id].n+' · '+n+' en la cesta. Escribir cantidad');
    });
    picker.sync();
    quote();
    const lines=ids.filter(id=>cart[id]).map(id=>`<div class="tk-l" data-line="${id}"><button data-units="-1" aria-label="Quitar ${ING[id].n}">−</button><b>${cart[id]}</b><button data-units="1" aria-label="Añadir ${ING[id].n}">+</button><img src="${XI.ing[id]}" alt=""><span>${ING[id].n}</span><strong>${cart[id]*ingPrice(id)}</strong></div>`).join('');
    bill.innerHTML=lines||`<div class="tk-empty">${basket}<b>La cesta está vacía</b><span>Toca un producto para añadirlo.<br>Toca la cifra para escribirla.</span></div>`;
    sh.querySelector('.tk-tot .t').innerHTML = t + ' ' + coin; sh.querySelector('.tk-purse .p').innerHTML = `${S.money} → ${S.money - t}`; const payBtn = sh.querySelector('#pay');
    payBtn.disabled = !t || t>S.money || paid;
    reset.disabled=paid||(!recipe&&!t);
    sh.querySelector('.tk-tot').setAttribute('aria-live','polite');
    payBtn.textContent=t>S.money?(t-S.money===1?'Falta 1 moneda':'Faltan '+(t-S.money)+' monedas'):'Pagar';
  };
  const look = (i, quiet, mouse=false) => { els[sel].classList.remove('sel'); sel = i; els[i].classList.add('sel'); if(!mouse)picker.sync(ids[i]); if (quiet) return; if(!mouse)els[i].scrollIntoView({block:'nearest'}); const id = ids[i], u = used(id), k = R.market[id]; sfx('tick'); says((k <= 0.7 ? '¡Hoy de oferta! ' : k >= 1.35 ? 'Hoy viene cara, te aviso. ' : '') + ING[id].d + (u.length ? ` Va en: ${u.slice(0, 3).join(', ')}${u.length > 3 ? '…' : ''}.` : ' Aún no tienes receta que la lleve.'), 'talk'); };
  const add = (i, n, typing=false) => {
    if(paid||!Number.isSafeInteger(n)||!n)return;
    const id=ids[i];sel=i;picker.sync(id);
    if (n > 0 && total() + n*ingPrice(id) > S.money) { sfx('no'); says(pick(PIPA.caro), 'idle'); return draw(); }
    cart[id]=Math.max(0,(cart[id]||0)+n);draw();
    if(typing)return;
    sh.querySelector('.tk-lines [data-line="'+id+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
    const e = els[i];
    if(n>0&&!reduced()){
      const a=e.querySelector('.pi').getBoundingClientRect(),b=bill.querySelector('[data-line="'+id+'"]').getBoundingClientRect();
      if(a.top>0&&a.bottom<innerHeight){
        const ghost=new Image();ghost.src=XI.ing[id];ghost.className='shop-flight';ghost.alt='';document.body.append(ghost);
        const x=a.left+a.width/2-30,y=a.top+a.height/2-30,x2=b.left+b.width/2-30,y2=b.top-14;
        ghost.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${(x+x2)/2}px,${(y+y2)/2-58}px) rotate(-17deg)`},{transform:`translate(${x2}px,${y2}px) scale(.25)`,opacity:0}],{duration:340,easing:'ease-in'}).onfinish=()=>ghost.remove();
      }
    }
    e.classList.remove('add'); void e.offsetWidth; e.classList.add('add');
    if (n > 0) { sfxPitch(cart[id]); if (cart[id] === 1 || Math.random() < 0.3) says(pick(PIPA.mas), 'happy'); } else { sfx('page'); says(pick(PIPA.menos), 'idle'); }
  };
  const pay = () => {
    const t = total(); if (paid || t>S.money) return; if (!t) { sfx('no'); return says(PIPA.vacio[0], 'idle'); }
    paid = true; plan.inert=bill.inert=true; reset.disabled=true; sh.querySelector('#pay').disabled=true; S.money -= t; R.today.spent += t; for (const id of ids) if (cart[id]) S.ing[id] = (S.ing[id] || 0) + cart[id];
    for (const k of SUP_ORDER) { const sp = SUP[k].ings.reduce((a, id) => a + (cart[id] || 0) * ingPrice(id), 0); if (!sp) continue; const l0 = supLvl(k), n0 = supStamps(k); S.sup[k] = (S.sup[k] || 0) + sp; const row = sh.querySelector(`.suprow[data-sup="${k}"] .stamps`); row.innerHTML = stampsHTML(k, supLvl(k) > l0 ? 8 : supStamps(k) - n0); if (supLvl(k) > l0) { const g = pick(SUP[k].ings); S.ing[g] = (S.ing[g] || 0) + 3; setTimeout(() => { sfx('fanfare'); ui.toast(`${face(SUP[k].face)} ${SUP[k].n}: tarjeta completa. Nivel ${supLvl(k)}, −${supLvl(k) * 4} % y 3 de ${ING[g].n.toLowerCase()} de regalo`, 'gold'); }, 1500); } }
    ui.setMoney(S.money, true); sfx('monedero'); setTimeout(() => sfx('buy'), 130); says(pick(PIPA.paga), 'happy'); if (S.tut === 6) S.tut = 7; save();
    const st = document.createElement('div'); st.className = 'stamp'; st.textContent = 'PAGADO'; sh.querySelector('.ticket').append(st);
    els.forEach(e => { if (cart[e.dataset.id]) e.querySelector('.havej b').textContent = S.ing[e.dataset.id]; });
    setTimeout(() => { if (!ui.modalOpen || !sh.isConnected) return; ui.closeModal(); if (recipe) return resume.book?openBook('recetas',true):openRecipes(recipe,resume); const d = W.st.despensa; burst('spark', d.ox, 1.6, d.oz, 14); burst('flour', d.ox - 0.3, 1.2, d.oz, 8); pan.act('joy'); let k = 0; for (const id of ids) if (cart[id]) setTimeout(() => ui.float(`+${cart[id]} ${ING[id].n.toLowerCase()}`, d.ox - 0.4, 2.2, d.oz, 'star'), 260 * k++); }, 1150);
  };
  const picker=itemPicker(plan,{ids,cart,recipe,price:ingPrice,remaining:()=>S.money-total(),
    change:add,select:i=>look(i),tick:()=>sfx('tick')});
  els.forEach((e,i)=>{
    e.onclick=ev=>{
      if(paid)return;
      if(ev.target.closest('.qty')){
        look(i,true);picker.edit(ids[i]);sfx('tick');return;
      }
      add(i,ev.target.closest('.minus')?-1:ev.shiftKey?5:1);
    };
    e.oncontextmenu=ev=>{ev.preventDefault();add(i,-1);};
    e.onpointermove=ev=>{if(ev.pointerType==='mouse'&&sel!==i&&!paid)look(i,false,true);};
  });
  sh.querySelector('#pay').onclick = pay; sh.querySelector('.x').onclick = ui.onBack || (() => ui.closeModal());
  ui.onKey = (k) => { const r = rows.findIndex(a => a.includes(sel)), c = rows[r].indexOf(sel), vr = (d) => { const nr = rows[Math.max(0, Math.min(rows.length - 1, r + d))]; return nr[Math.min(nr.length - 1, c)]; }; if (k === 'arrowright' || k === 'd') look(Math.min(ids.length - 1, sel + 1)); else if (k === 'arrowleft' || k === 'a') look(Math.max(0, sel - 1)); else if (k === 'arrowdown' || k === 's') look(vr(1)); else if (k === 'arrowup' || k === 'w') look(vr(-1)); else if (k === 'e' || k === ' ') add(sel, 1); else if (k === 'q' || k === 'backspace') add(sel, -1); else if (k === 'enter') pay(); };
  draw();look(Math.max(0,ids.findIndex(id=>cart[id])), true); els[sel].scrollIntoView({block:'nearest'}); sfx('bell');
  const off = ids.find(id => R.market[id] <= 0.7);
  says(recipe ? 'He apuntado solo lo que falta para hacer ' + BREADS[recipe].n.toLowerCase() + '. Puedes cambiar el pedido.' : disc < 1 ? 'En persona te quito un pellizco, que para eso vienes a verme.' : !S.metPipa ? '¡La nieta de Hogaza! Soy Pipa. Por la mañana, en la plaza, te hago descuento.' : off ? `Hoy tengo ${ING[off].n.toLowerCase()} de oferta. ${pick(PIPA.abre)}` : pick(PIPA.abre), 'happy'); S.metPipa = true;
}
function sfxPitch(n) { sfx(n % 5 === 0 ? 'good' : 'buy'); }

// ---------- la libreta de anillas ----------
let bookTab = 'recetas'; const bookSel = {};
const EMO = { oveja: 'lana', tejon: 'tejo' };
function openBook(tab, keep) {
  $('#btn-lib').classList.remove('dot');
  if (tab) bookTab = tab; if (!keep) sfx('page');
  const L = lvl(), canUp = UPG_ORDER.some(id => !S.up[id] && !S.build.includes(id) && (UPG[id].lvl || 0) <= L && S.money >= UPG[id].p);
  const canTr = TRACK_ORDER.some(id => trk(id) < TRACKS[id].max && S.money >= trCost(id));
  const tabs = [['recetas', 'Recetas'], ['vecinos', 'Vecinos'], ['obras', 'Obras' + (canUp ? '<i class="dot"></i>' : '')], ['taller', 'Taller' + (canTr ? '<i class="dot"></i>' : '')], ...VIDA_TABS.map(([k, n]) => [k, n + (k === 'almanaque' && almReady() ? '<i class="dot"></i>' : '')]), ['logros', 'Logros']];
  let left = '', list = [], VT = null;
  if (VIDA_TABS.some(t => t[0] === bookTab)) { VT = vidaTab(bookTab, () => openBook(bookTab, true)); left = VT.left; list = VT.list; if (!list.includes(bookSel[bookTab])) bookSel[bookTab] = VT.sel; } else
  if (bookTab === 'recetas') {
    list=BREAD_ORDER;
    const short={semillas:'Integral',centeno:'Centeno',nueces:'Nueces',calabaza:'Calabaza'};
    left=`<h2 class="bread-title">Recetario <small>${S.recipes.length} de ${list.length}</small></h2>
      <div class="bread-filter">${['Todas','Aprendidas','Puedo hacer','Favoritas'].map((n,i)=>`<button data-index="${i}" aria-pressed="${i===0}">${n}</button>`).join('')}</div>
      <div class="thumbs recipes-grid scroll">`+list.map((id,i)=>{
        const k=S.recipes.includes(id),gv=NEIGH_ORDER.find(n=>NEIGH[n].gives===id);
        const title=short[id]||BREADS[id].n.split(' ')[0];
        const clue=gv?(S.met[gv]?NEIGH[gv].n:'Vecindad'):BREADS[id].stamps?'Club':({rosca:'Hogaza',estrella:'Verbena',coca:'Verano',calabaza:'Otoño'})[id]||'Migas';
        return `<button class="th ${k?'':'unk'}" aria-label="${k?BREADS[id].n:'Receta por descubrir · '+clue}" data-id="${id}">
        <span class="stk"><img src="${ICON[id]}" alt=""></span><span class="bread-name">${k?title:clue}</span>
        ${k&&R.shelf[id]?.length?`<span class="mini">${R.shelf[id].length}</span>`:''}
        ${!k&&gv&&S.met[gv]?`<span class="who"><img src="${XI.face[gv].idle}" alt=""></span>`:''}
        ${!k&&S.asked?.[id]?`<span class="mini red">${S.asked[id]}×</span>`:''}
        ${k?`<i class="fav-pin" ${S.favourites?.[id]?'':'hidden'}>★</i>`:`<i class="index-n">${String(i+1).padStart(2,'0')}</i>`}</button>`;
      }).join('')+'</div>';
  } else if (bookTab === 'vecinos') {
    list=[...NEIGH_ORDER,'espino'];
    const known=id=>id==='espino'?S.metEspino:S.met[id];
    left=`<h2>Vecinos <small class="met-count">${list.filter(known).length} de ${list.length}</small></h2>
      <div class="sub">Elige una foto y toca su retrato para recordar lo que te contó.</div>
      <div class="thumbs album scroll">${list.map(id=>{
        const met=known(id),name=NEIGH[id]?.n||'Don Espino';
        return `<button class="th photo ${met?'':'unk'}" data-id="${id}">
          <span class="stk"><img src="${portrait(id)}" alt=""></span>
          <span class="cap">${met?name:'???'}</span>
          ${met&&NEIGH[id]?`<span class="mini red">♥${hearts(id)}</span>`:''}</button>`;
      }).join('')}</div>
      <div class="album-tip">Con dos corazones, cada uno de los siete vecinos del obrador te devuelve una receta.</div>`;
  } else if (bookTab === 'logros') {
    list = LOGROS.map(l => l[0]); const got = list.filter(id => S.ach[id]).length; left = `<h2>Logros</h2><div class="sub">${got} de ${list.length}. Cada uno deja unas monedas, y algunos traen una emisora nueva a la radio.</div><div class="thumbs scroll" style="grid-template-columns:repeat(6,1fr)">` + list.map(id => { const p = logroProg(id), on = S.ach[id]; return `<button class="th medal ${on ? 'on' : ''}" data-id="${id}"><span class="stk"><b>${on ? '★' : RADIO.some(x => x.need === id) ? '♪' : '·'}</b>${!on && p ? `<i style="--p:${Math.round(Math.min(1, p[0] / p[1]) * 100)}%"></i>` : ''}</span></button>`; }).join('') + '</div>';
  } else if (bookTab === 'taller') {
    list = [...TRACK_ORDER, ...STAFF_ORDER]; const tIcon = { horno: XI.up.horno2, bandejas: XI.up.bandeja, ferment: XI.up.fermenta, mostrador: XI.up.t_mostrador, fama: XI.up.t_fama, lena: XI.up.t_lena }, sIcon = (id) => STAFF[id].look ? XI.face[id].happy : XI.up.t_amasadora; openBook.icon = (id) => TRACKS[id] ? tIcon[id] : sIcon(id);
    left = `<h2>Taller</h2><div class="sub">Lo que mejora nivel a nivel y quien te quita trabajo de las manos. Jornales de hoy: ${wages()}.</div><div class="thumbs scroll"><div class="chap">Mejoras por niveles</div>` + TRACK_ORDER.map(id => `<button class="th" data-id="${id}"><span class="stk"><img src="${tIcon[id]}" alt=""></span><span class="mini ${trk(id) >= TRACKS[id].max ? '' : S.money >= trCost(id) ? 'red' : 'grey'}">${trk(id) >= TRACKS[id].max ? '★' : 'nv ' + trk(id)}</span></button>`).join('') + '<div class="chap">El equipo</div>' + STAFF_ORDER.map(id => { const lock = STAFF[id].lvl > L; return `<button class="th ${STAFF[id].look ? 'photo' : ''} ${lock ? 'unk' : ''}" data-id="${id}"><span class="stk"><img src="${sIcon(id)}" alt=""></span>${STAFF[id].look ? `<span class="cap">${lock ? '???' : STAFF[id].n.split(',')[0]}</span>` : ''}${S.staff[id] ? '<span class="mini">✓</span>' : lock ? '' : `<span class="mini ${S.money >= STAFF[id].p ? 'red' : 'grey'}">${STAFF[id].p}</span>`}</button>`; }).join('') + '</div>';
  } else {
    list = UPG_ORDER; left = `<h2>Obras</h2><div class="sub">Lo que ganas vuelve al obrador y a la plaza. La cuadrilla trabaja de noche.</div><div class="thumbs scroll">` + CAPS.map((c, ci) => `<div class="chap">${c}</div>` + list.filter(id => UPG[id].cap === ci).map(id => { const u = UPG[id], lock = (u.lvl || 0) > L; return `<button class="th ${lock ? 'unk' : ''}" data-id="${id}"><span class="stk"><img src="${XI.up[id]}" alt=""></span>${S.up[id] ? '<span class="mini">✓</span>' : S.build.includes(id) ? '<span class="mini gold">⚒</span>' : lock ? '' : `<span class="mini ${S.money >= u.p ? 'red' : 'grey'}">${u.p}</span>`}</button>`; }).join('')).join('') + '</div>';
  }
  if (!list.includes(bookSel[bookTab])) bookSel[bookTab] = bookTab === 'recetas' ? S.recipes[S.recipes.length - 1] : bookTab === 'vecinos' ? (list.find(id => S.met[id]) || list[0]) : bookTab === 'taller' ? list[0] : bookTab === 'logros' ? (list.find(id => !S.ach[id]) || list[0]) : (list.find(id => !S.up[id] && !S.build.includes(id) && (UPG[id].lvl || 0) <= L) || list[0]);
  const sh = ui.modal(`<div class="btabs">${tabs.map(([k, n]) => `<button class="btab ${k === bookTab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div><button class="x">✕</button>
    <div class="bpage l">${left}<div class="bfoot"><button class="doorsign">Cerrar por hoy</button><span class="grow">${shelfCount() ? `Quedan ${shelfCount()} panes en el mostrador.` : 'El mostrador está vacío.'}</span></div></div><div class="rings">${'<i></i>'.repeat(8)}</div><div class="bpage r"></div>
    <div class="hint-keys" style="position:absolute;left:0;right:0;bottom:-46px"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> elegir</span><span><kbd>Tab</kbd> pestaña</span><span><kbd>E</kbd> ${VT ? VT.hint : bookTab === 'obras' ? 'encargar' : bookTab === 'taller' ? 'comprar' : bookTab === 'recetas' ? 'cambiar precio' : 'mirar'}</span><span><kbd>L</kbd> cerrar</span></div>`, 'book');
  if (keep) sh.style.animation = 'none';
  sh.dataset.section=bookTab;
  const tabImg={recetas:ICON.hogaza,vecinos:XI.face.lana?.happy||XI.face.pan.happy,obras:XI.up.horno2,taller:XI.up.bandeja,zurron:XI.ing.harina};
  for(const b of sh.querySelectorAll('.btab')){
    const k=b.dataset.tab;
    b.insertAdjacentHTML('afterbegin',tabImg[k]?`<img src="${tabImg[k]}" alt="">`:k==='calendario'?emblem('calendar'):k==='logros'?seal:grain);
  }
  if(bookTab==='recetas'){
    const foot=sh.querySelector('.bfoot');
    foot.querySelector('.grow').title=foot.querySelector('.grow').textContent;
    foot.querySelector('.grow').textContent=shelfCount()+' en venta';
    const n=cartas().length; foot.insertAdjacentHTML('beforeend',`<button class="kept-mail">${envelope}${n>1?`Cartas · ${n}`:'La carta'}</button>`);
    foot.querySelector('.kept-mail').onclick=()=>{ui.closeModal();sfx('page');relee(0);};
  }
  const right = sh.querySelector('.bpage.r'), ths = [...sh.querySelectorAll('.th,.ofi')];
  if(bookTab==='vecinos'){
    sh.classList.add('scrapbook');
    for(const t of ths)tint(t,t.dataset.id);
  }
  const detail = (turn) => {
    const id = bookSel[bookTab]; ths.forEach(t => {
      t.classList.toggle('sel',t.dataset.id===id);
      t.setAttribute('aria-pressed',String(t.dataset.id===id));
    }); let h = '';
    if (VT) h = VT.detail(id);
    else if (bookTab === 'recetas') {
      const b = BREADS[id], giver = NEIGH_ORDER.find(n => NEIGH[n].gives === id);
      if (!S.recipes.includes(id)) {
        const asked = S.asked?.[id] || 0, known = giver && S.met[giver], hh = giver ? hearts(giver) : 0, p = giver ? S.pts[giver] || 0 : 0, se = id === 'coca' ? 'verano' : id === 'calabaza' ? 'otoño' : null;
        const how = id === 'rosca' ? ['La última ficha', 'La abuela la escondió detrás del horno. Aparecerá cuando el pueblo te haya devuelto todas las demás.', `Fichas devueltas: <b>${NEIGH_ORDER.filter(n => S.gave[n]).length} de ${NEIGH_ORDER.length}</b>`]
          : se ? [`Llega con la feria de ${se}`, `Esta receta no la guarda nadie: se aprende el primer día de ${se}, cuando el pueblo monta la feria.`, `Estamos en <b>${season().n}</b>`]
          : id==='estrella'? ['La Verbena', 'Cruza el arco de la plaza y gana los cuatro premios gordos de la tómbola. Detrás hay un sobre.', 'Premios · <b>'+Object.keys(starBook(S).built).length+' de 4</b>']
          : b.stamps ? ['Club de la Espiga', 'Completa los retos de cada día para reunir '+b.stamps+' sellos. Abre Retos con J para verlos.', 'Sellos: <b>'+S.club.stamps+' de '+b.stamps+'</b>']
          : !giver ? ['Una ficha perdida', 'Nadie sabe quién la tiene.', '']
          : !known ? ['La guarda alguien que aún no conoces', NEIGH[giver].lvl > L ? `Vendrá al obrador cuando tengas más fama: nivel ${NEIGH[giver].lvl + 1}, «${REP[NEIGH[giver].lvl].n}». La fama sube vendiendo pan bien hecho.` : 'Ya ronda por el pueblo. Atiéndele tú en el mostrador para conoceros.', '']
          : [`La guarda ${NEIGH[giver].n}`, `Te la devuelve cuando lleguéis a dos corazones. El cariño sube sirviéndole su pan favorito bien hecho, charlando cuando pasea, con regalos del zurrón y llevándole sus encargos.`, `<span class="hearts">${'♥'.repeat(hh)}<i>${'♥'.repeat(Math.max(0, 2 - hh))}</i></span>${hh < 2 ? `<div class="minibar" style="flex:1"><i style="width:${Math.round(Math.min(1, p / HEART_AT[2]) * 100)}%"></i></div>` : ' ¡Ya casi! Charla con ' + NEIGH[giver].n + ' cuando pasee por la plaza.'}`];
        h = `<div class="det"><div class="big"><div class="doily"><img src="${ICON[id]}" style="filter:brightness(0) opacity(.16)" alt=""></div><div><h3>${S.hint?.[id] ? BREADS[id].n : 'Ficha por descubrir'}</h3><div class="ds">${S.hint?.[id] ? BREADS[id].d : 'Una ficha de la abuela que aún no ha vuelto a la libreta.'}</div></div></div>
          <div class="lbl">Cómo conseguirla</div><div class="howto">${known ? `<span class="pic">${face(giver)}</span>` : giver ? `<span class="pic"><img src="${XI.face[giver].idle}" style="filter:brightness(0) opacity(.2)" alt=""></span>` : ''}<div><b>${how[0]}</b><p>${how[1]}</p></div></div>
          ${how[2] ? `<div class="from">${how[2]}</div>` : ''}${known ? `<div class="lbl">A ${NEIGH[giver].n} se le van los ojos con</div><div class="likes">${NEIGH[giver].favs.map(f => `<span class="lk ${S.recipes.includes(f) ? '' : 'unk'}" title="${S.recipes.includes(f) ? BREADS[f].n : '???'}"><img src="${ICON[f]}" alt=""></span>`).join('')}</div>` : ''}
          ${asked ? `<div class="from"><span>Te lo han pedido en el mostrador <b>${asked} ${asked === 1 ? 'vez' : 'veces'}</b>. El día que lo tengas, volará.</span></div>` : ''}</div>`;
      }
      else { const lv = S.prices[id] ?? 1; h = `<div class="det"><div class="big"><div class="doily"><img src="${ICON[id]}" alt=""></div><div><h3>${b.n}</h3><div class="ds">${b.d}</div></div></div>
        <div class="lbl">Para ${batchN()} piezas</div><div class="ings">${Object.entries(b.ing).map(([k, n]) => ingChip(k, n, S.ing[k] || 0,true)).join('')}</div>
        <div class="lbl">Precio por pieza</div><div class="tags3">${PRICE_LV.map((p, i) => `<button class="ptg ${i === lv ? 'on' : ''}" aria-pressed="${i===lv}" data-lv="${i}"><b>${p.n}</b><span>${priceAt(id,i)} ${coin}</span><small>${['el pueblo te quiere antes', 'lo de siempre', 'Más riesgo · ★★★ ayuda'][i]}</small></button>`).join('')}</div>
        <div class="from">${giver ? `<span class="pic">${face(giver, 'happy')}</span><span>Ficha que guardaba <b>${NEIGH[giver].n}</b></span>` : `<span class="pic">${face('pan', 'happy')}</span><span>${b.stamps ? 'Club de la Espiga · '+b.stamps+' sellos' : 'De las que la abuela te enseñó de niña'}</span>`}<span style="margin-left:auto">Horneados: <b>${S.baked[id] || 0}</b> · maestría <b style="color:#d9861c">${'★'.repeat(mastery(id))}${'☆'.repeat(3 - mastery(id))}</b></span></div></div>`; }
    } else if (bookTab === 'vecinos') {
      const N = NEIGH[id], hh = hearts(id), p = S.pts[id] || 0, nx = HEART_AT[hh + 1];
      tint(right,id);
      if(id==='espino'){
        const met=S.metEspino;
        h=`<div class="det"><div class="big">
          <div class="polaroid"><img src="${XI.face.espino.idle}" alt="" style="${met?'':'filter:brightness(0) opacity(.17)'}"><div class="cap">${met?'Don Espino':'???'}</div></div>
          <div><h3>${met?'El abuelo de Púa':'Alguien por conocer'}</h3>
            ${met?'<div class="quote"></div>':'<div class="ds">Pasa por el estanque una tarde sin lluvia. Busca el banco bajo los árboles.</div>'}</div></div>
          ${met?`<div class="lbl">Junto al estanque</div><div class="ds">Espino lleva a los patos el pan que sobra al cerrar. Puedes acompañarlo por la tarde si no llueve.</div>
          <div class="from"><span>Pan en la bolsa <b>${S.duckBag||0}</b></span><span>Raciones de hoy <b>${R.fedDucks||0} de 3</b></span></div>`:''}</div>`;
      }else if (!S.met[id]) h = `<div class="det"><div class="big"><div class="polaroid"><img src="${XI.face[id].idle}" style="filter:brightness(0) opacity(.18)" alt=""><div class="cap">???</div></div><div><h3>Alguien por conocer</h3><div class="ds">${N.lvl > L ? `Vendrá cuando el obrador tenga más fama: «${REP[N.lvl].n}».` : 'Aún no ha pasado por el mostrador. Atiéndele tú en persona.'}</div></div></div></div>`;
      else h = `<div class="det"><div class="big"><div class="polaroid"><img src="${XI.face[id].happy}" alt=""><div class="cap">${N.n}</div></div><div><div class="hearts">${'♥'.repeat(hh)}<i>${'♥'.repeat(5 - hh)}</i></div>${nx ? `<div class="minibar"><i style="width:${Math.round((p - HEART_AT[hh]) / (nx - HEART_AT[hh]) * 100)}%"></i></div>` : ''}<div class="quote"></div></div></div>
        <div class="lbl">Se le van los ojos con</div><div class="likes">${N.favs.map(f => `<span class="lk ${S.recipes.includes(f) ? '' : 'unk'}" title="${S.recipes.includes(f) ? BREADS[f].n : '???'}"><img src="${ICON[f]}" alt=""></span>`).join('')}</div>${tasteHTML(id)}
        <div class="from"><span class="pic"><img src="${ICON[N.gives]}" style="width:100%;height:100%;margin:0;${S.gave[id] ? '' : 'filter:brightness(0) opacity(.2)'}" alt=""></span><span>${S.gave[id] ? `Te devolvió la ficha de <b>${BREADS[N.gives].n.toLowerCase()}</b>` : 'Guarda una ficha de la abuela. Dos corazones y es tuya.'}</span></div>
        ${S.radio?.sabe?.[id]?`<div class="from"><span class="pic"><i class="nota-son">♪</i></span><span>Se le van los pies con <b>${RADIO.find(s=>s.id===S.radio.sabe[id]).n}</b></span></div>`:''}
        <div class="from huele"><span class="pic"><img src="${remolinoURL(S.sabe?.[id]||'humo')}" alt=""></span><span>${S.sabe?.[id]?`Le puede el olor a <b>${OLORES[S.sabe[id]].n}</b>`:'Algún olor le puede. Aún no sé cuál.'}</span>${S.rec?.[id]?`<button class="cook-link" data-rec="${id}">${RECUERDO_N[id]}  ›</button>`:''}</div>
        <div class="from"><span class="pic"><img src="${ICON[plans[OFICIO[id][0]][2]]||''}" alt="" style="${S.velada?.n?.[id]?'':'filter:brightness(0) opacity(.2)'}"></span><span>${S.velada?.n?.[id]?`De noche, por un pan: <b>${plans[OFICIO[id][0]][1].replace(/\.$/,'').toLowerCase()}</b>`:'De noche no se le ha visto. <b>Que tú sepas.</b>'}</span></div></div>`;
    } else if (bookTab === 'logros') {
      const l = LOGROS.find(x => x[0] === id), on = S.ach[id], p = logroProg(id), st = RADIO.find(x => x.need === id);
      h = `<div class="det"><div class="big"><div class="bigmedal ${on ? 'on' : ''}"><b>${on ? '★' : '?'}</b></div><div><h3>${l[1]}</h3><div class="ds">${l[2]}.</div></div></div>
        <div class="lbl">${on ? 'Conseguido' : 'Cómo vas'}</div>${on ? '<div style="min-height:44px"><span class="sealed">HECHO</span></div>' : p ? `<div class="lprog"><div class="minibar"><i style="width:${Math.round(Math.min(1, p[0] / p[1]) * 100)}%"></i></div><b>${Math.min(p[0], p[1])} de ${p[1]}</b></div>` : '<div class="ds" style="font:700 17px var(--hand);color:var(--soft);min-height:44px">Aún por conseguir.</div>'}
        <div class="lbl">Premio</div><div class="prizes"><span class="pz"><span class="coin sm"></span> ${l[3]} monedas</span>${st ? `<span class="pz mus">♪ Emisora «${on ? st.n : '¿…?'}» en la radio</span>` : ''}</div>
        <div class="from"><span>Logros: <b>${LOGROS.filter(x => S.ach[x[0]]).length} de ${LOGROS.length}</b></span><span style="margin-left:auto">Emisoras en el aire: <b>${RADIO.filter(stOpen).length} de ${RADIO.length}</b></span></div></div>`;
    } else if (bookTab === 'taller') {
      if (TRACKS[id]) { const T = TRACKS[id], lv = trk(id), mx = lv >= T.max, c = trCost(id);
        h = `<div class="det"><div class="big"><div class="blue"><img src="${openBook.icon(id)}" alt=""></div><div><h3>${T.n}</h3><div class="ds">${T.d}</div></div></div>
          <div class="lbl">Nivel ${lv} de ${T.max}</div><div class="pips">${Array.from({ length: T.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
          <div style="display:flex;align-items:center;gap:16px;min-height:64px;margin-top:14px">${mx ? '<span class="sealed">AL MÁXIMO</span>' : `<button class="btn ${S.money >= c ? 'main' : ''}" id="tbuy" ${S.money < c ? 'disabled' : ''}>Subir a nivel ${lv + 1} · ${c} ${coin}</button><span class="ds" style="font:700 16px var(--hand);color:var(--soft)">${S.money >= c ? 'Se nota al momento.' : `Te faltan ${c - S.money}.`}</span>`}</div>
          <div class="from"><span>${id === 'bandejas' ? `Ahora <b>${batchN()} piezas</b> · ${lv%2?'una más en el siguiente nivel':'una más en dos niveles'}` : id === 'fama' ? `Ahora: <b>+${lv}</b> clientes al día` : `Ahora: <b>+${lv * { horno: 8, ferment: 7, mostrador: 8, lena: 12 }[id]} %</b>`}</span><span style="margin-left:auto">En el monedero: <b>${S.money}</b> ${coin}</span></div></div>`; }
      else { const P = STAFF[id], lock = P.lvl > L, own = S.staff[id];
        h = `<div class="det"><div class="big">${P.look ? `<div class="polaroid"><img src="${XI.face[id][own ? 'happy' : 'idle']}" ${lock ? 'style="filter:brightness(0) opacity(.18)"' : ''} alt=""><div class="cap">${lock ? '???' : P.n.split(',')[0]}</div></div>` : `<div class="blue"><img src="${openBook.icon(id)}" alt=""></div>`}<div><h3>${lock ? 'Alguien por contratar' : P.n}</h3><div class="ds">${lock ? `Hace falta más fama: nivel ${P.lvl + 1}, «${REP[P.lvl].n}».` : P.d}</div></div></div>
          <div class="lbl">${P.wage ? `Jornal: ${P.wage} al día` : 'Sin jornal'}</div><div style="display:flex;align-items:center;gap:16px;min-height:64px">${own ? '<span class="sealed">EN EL EQUIPO</span>' : lock ? `<span class="sealed lock">NIVEL ${P.lvl + 1}</span>` : `<button class="btn ${S.money >= P.p ? 'main' : ''}" id="tbuy" ${S.money < P.p ? 'disabled' : ''}>${P.look ? 'Contratar' : 'Comprar'} · ${P.p} ${coin}</button>`}</div>
          <div class="from"><span>Jornales al cierre: <b>${wages()}</b> ${coin}</span><span style="margin-left:auto">En el monedero: <b>${S.money}</b> ${coin}</span></div></div>`; }
    } else {
      const u = UPG[id], lock = (u.lvl || 0) > L, own = S.up[id], wip = S.build.includes(id);
      h = `<div class="det"><div class="big"><div class="blue"><img src="${XI.up[id]}" alt=""></div><div><h3>${lock ? 'Obra por descubrir' : u.n}</h3><div class="ds">${lock ? `La cuadrilla no se fía todavía. Hace falta más fama: nivel ${u.lvl + 1}, «${REP[u.lvl].n}».` : u.d}</div></div></div>
        <div class="lbl">${CAPS[u.cap]}</div><div style="display:flex;align-items:center;gap:16px;min-height:64px">${own && id === 'reforma' ? `<span class="sealed">HECHO</span><span class="seg">${[['miel', 'Miel'], ['mar', 'Mar'], ['fresa', 'Fresa'], ['menta', 'Menta']].map(([k, n]) => `<button class="btn sm ${S.style === k ? 'main' : ''}" data-style="${k}">${n}</button>`).join(' ')}</span>` : own ? '<span class="sealed">HECHO</span>' : wip ? '<span class="sealed wip">EN OBRAS</span><span class="ds" style="font:700 16px var(--hand);color:var(--soft)">Estará mañana al abrir.</span>' : lock ? `<span class="sealed lock">NIVEL ${u.lvl + 1}</span>` : `<button class="btn ${S.money >= u.p ? 'main' : ''}" id="order" ${S.money < u.p ? 'disabled' : ''}>Encargar · ${u.p} ${coin}</button><span class="ds" style="font:700 16px var(--hand);color:var(--soft)">${S.money >= u.p ? 'La cuadrilla viene esta noche.' : `Te faltan ${u.p - S.money}.`}</span>`}</div>
        <div class="from"><span>Obras hechas: <b>${UPG_ORDER.filter(x => S.up[x]).length} de ${UPG_ORDER.length}</b></span><span style="margin-left:auto">En el monedero: <b>${S.money}</b> ${coin}</span></div></div>`;
    }
    if(turn)right.scrollTop=0;
    right.innerHTML = h; if (turn) { right.classList.remove('turn'); void right.offsetWidth; right.classList.add('turn'); }
    if(bookTab==='recetas'&&S.recipes.includes(id)){
      const star=document.createElement('button');star.className='fav-star';
      const pin=sh.querySelector(`.th[data-id="${id}"] .fav-pin`);
      const mark=()=>{
        const on=!!S.favourites?.[id];
        star.setAttribute('aria-pressed',String(on));star.title=on?'Quitar de favoritas':'Añadir a favoritas';
        star.setAttribute('aria-label',star.title);star.textContent=on?'★':'☆';pin.hidden=!on;
      };
      mark();star.onclick=()=>{
        S.favourites??={};S.favourites[id]=!S.favourites[id];mark();save();sfx(S.favourites[id]?'good':'tick');
        updateIndex(filter);
      };
      right.querySelector('.big').append(star);
      const cost=Object.entries(BREADS[id].ing).reduce((sum,[k,n])=>sum+ingPrice(k)*n,0);
      const margin=priceOf(id)*batchN()-cost;
      const stats=document.createElement('div');stats.className='yield-note';
      const last=S.lastTrade;
      stats.innerHTML=`${S.marks?.[id]?'✦ Tu greña · '+S.marks[id]+'<br>':''}${S.club.signs?.[id]?'♥ '+S.club.signs[id]+'<br>':''}<b>Ingredientes ${cost} ${coin} · Margen ${margin>=0?'+':''}${margin}</b><small>Vendiendo ${batchN()} al precio marcado. Cubres el coste con ${Math.ceil(cost/priceOf(id))}.${last?' Ayer · '+(last.by[id]||0)+' ventas y '+(last.miss[id]||0)+' pedidos sin existencias.':''}</small>`;
      right.querySelector('.tags3').after(stats);
    }
    if(bookTab==='recetas'&&!S.recipes.includes(id)){
      const who=NEIGH_ORDER.find(k=>NEIGH[k].gives===id);
      if(who&&S.met[who]&&W.homes[who]){
        const btn=document.createElement('button');btn.className='cook-link';
        btn.textContent='Visitar a '+NEIGH[who].n+'  ›';
        btn.onclick=()=>{ui.closeModal();const [x,z]=W.homes[who].out;nav.town({x,z})};
        right.querySelector('.howto')?.after(btn);
      }
    }
    if(bookTab==='recetas'&&S.recipes.includes(id)&&!R.carry&&!R.mix){
      const cook=document.createElement('button');
      cook.className='cook-link';
      cook.textContent=canMake(id)?'Ir a la mesa  ›':'Ver qué falta en la mesa  ›';
      cook.onclick=()=>{ui.closeModal();nav.town({...W.st.mesa,station:'mesa',recipe:id});};
      const row=document.createElement('div');row.className='bread-cta';
      right.querySelector('.ings').after(row);row.append(cook);
      if(!canMake(id)){
        cook.textContent='Ir a la mesa ›';
        const shop=document.createElement('button');shop.className='book-buy';
        const cost=missingFor(id).reduce((sum,[k,n])=>sum+n*ingPrice(k),0);
        shop.innerHTML=`Comprar lo que falta · ${cost} ${coin}`;
        shop.onclick=()=>{ui.closeModal();openShop(1,id,{book:true});};row.append(shop);
      }
    }
    if(bookTab==='vecinos'&&S.table?.memories[id]){
      const line=document.createElement('div');line.className='yield-note';
      line.textContent=memory(S,id);right.querySelector('.hearts')?.before(line);
    }
    if(bookTab==='obras'&&S.lastTrade&&['horno2','bandeja','puesto','miga'].includes(id)){
      const hint=document.createElement('p');hint.className='yield-note';
      hint.textContent=`Ayer sobraron ${S.lastTrade.left} piezas. ${Object.values(S.lastTrade.miss).reduce((a,b)=>a+b,0)} pedidos sin existencias. El horno estuvo libre ${Math.floor(S.lastTrade.idle)} s.`;
      right.querySelector('#order')?.before(hint);
    }
    if(turn)right.scrollTop=0;
    right.querySelectorAll('.ptg').forEach(b => b.onclick = () => { S.prices[id] = Number(b.dataset.lv); sfx('stamp'); save(); detail(); });
    const ob = right.querySelector('#order'); if (ob) ob.onclick = () => orderWork(id);
    right.querySelectorAll('[data-style]').forEach(b => b.onclick = () => { S.style = b.dataset.style; setStyle(S.style); sfx('stamp'); save(); detail(); });
    const tb = right.querySelector('#tbuy'); if (tb) tb.onclick = () => buyTaller(id);
    if(bookTab==='vecinos' && right.querySelector('.quote')){
      const guest=NEIGH[id]||ESPINO;
      const lines=[...guest.hola];
      if(S.gave[id] && guest.receta)lines.push(...guest.receta);
      if(S.story?.[id] && STORY[id])lines.push(...STORY[id]);
      const picture=right.querySelector('.polaroid'),quote=right.querySelector('.quote');
      const more=document.createElement('button');more.className='memory';quote.after(more);
      picture.setAttribute('role','button');picture.setAttribute('aria-label','Siguiente recuerdo');
      let n=0;
      const recall=()=>{
        quote.textContent='«'+ui.t(lines[n])+'»';
        more.textContent='Otra cosa que me contó   ›';
        picture.querySelector('img').src=XI.face[id][['happy','talk','idle'][n%3]];
      };
      picture.onclick=more.onclick=()=>{n=(n+1)%lines.length;recall();pulse(picture);sfx('page');};
      recall();
    }
    const rb = right.querySelector('[data-rec]'); if (rb) rb.onclick = () => { ui.closeModal(); setTimeout(() => recuerda(id, { x: innerWidth / 2, y: innerHeight / 2 }), 60); };
    VT?.bind?.(right, id);
  };
  const choose = (id) => { if (bookSel[bookTab] === id) return; bookSel[bookTab] = id; sfx('tick'); detail(true); sh.querySelector('.th.sel,.ofi.sel')?.scrollIntoView({block:'nearest'}); };
  let filter=0;
  function updateIndex(n){
    filter=n;
    const options=[BREAD_ORDER,S.recipes,S.recipes.filter(canMake),S.recipes.filter(id=>S.favourites?.[id])];
    const controls=sh.querySelectorAll('[data-index]');
    controls.forEach((b,i)=>{
      b.disabled=!options[i].length;
      b.title=['Todas las fichas','Ya sabes prepararlas','Tienes todos los ingredientes','Marca recetas con la estrella'][i];
    });
    if(!options[filter].length)filter=0;
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===filter)));
    list=BREAD_ORDER.filter(id=>options[filter].includes(id));
    ths.forEach(t=>t.hidden=!list.includes(t.dataset.id));
    if(!list.includes(bookSel[bookTab]))choose(list[0]);
  }
  if(bookTab==='recetas'){
    updateIndex(0);
    for(const b of sh.querySelectorAll('[data-index]'))b.onclick=()=>{sfx('page');updateIndex(Number(b.dataset.index));};
  }
  ths.forEach(t => { t.onclick = () => choose(t.dataset.id); });
  sh.querySelectorAll('.btab').forEach(b=>{
    b.setAttribute('aria-pressed',String(b.dataset.tab===bookTab));
    b.onclick=()=>{sfx('page');openBook(b.dataset.tab,true);};
  });
  sh.querySelector('.x').onclick = () => ui.closeModal(); sh.querySelector('.doorsign').onclick = () => { ui.closeModal(); alCartel(CERRADO); };
  // En las páginas con varios grupos, la fila siguiente no siempre tiene el mismo ancho.
  const adjacent=dir=>{
    const current=sh.querySelector('.th.sel,.ofi.sel');
    if(!current)return;
    const c=current.getBoundingClientRect(),cx=c.x+c.width/2,cy=c.y+c.height/2;
    let best=Infinity,match;
    for(const t of ths){
      const r=t.getBoundingClientRect(),dy=dir*(r.y+r.height/2-cy);
      if(!r.width||dy<c.height*.47)continue;
      const score=dy*3+Math.abs(r.x+r.width/2-cx);
      if(score<best){best=score;match=t;}
    }
    if(match)choose(match.dataset.id);
  };
  ui.onKey = (k) => {
    const i = list.indexOf(bookSel[bookTab]), ord = tabs.map(t => t[0]);
    if (k === 'arrowright' || k === 'd') choose(list[Math.min(list.length - 1, i + 1)]); else if (k === 'arrowleft' || k === 'a') choose(list[Math.max(0, i - 1)]);
    else if (k === 'arrowdown' || k === 's') adjacent(1); else if (k === 'arrowup' || k === 'w') adjacent(-1);
    else if(k==='tab'||k==='prev-tab')openBook(ord[(ord.indexOf(bookTab)+(k==='tab'?1:-1)+ord.length)%ord.length],true); else if (k === 'l') ui.closeModal();
    else if (k === 'e' || k === 'enter') { if (VT) VT.act?.(right); else if (bookTab === 'vecinos')right.querySelector('.memory')?.click(); else if (bookTab === 'obras') right.querySelector('#order')?.click(); else if (bookTab === 'taller') right.querySelector('#tbuy')?.click(); else if (bookTab === 'recetas' && S.recipes.includes(bookSel.recetas)) { S.prices[bookSel.recetas] = ((S.prices[bookSel.recetas] ?? 1) + 1) % 3; sfx('stamp'); save(); detail(); } }
  };
  detail(!keep ? false : true);
}
function buyTaller(id) {
  const T = TRACKS[id], c = T ? trCost(id) : STAFF[id].p; if (S.money < c || (T ? trk(id) >= T.max : S.staff[id])) return sfx('no');
  S.money -= c; R.today.spent += c; if (T) S.tr[id] = trk(id) + 1; else S.staff[id] = true; ui.setMoney(S.money, true); sfx('stamp'); setTimeout(() => sfx(T ? 'good' : 'fanfare'), 140); save(); applyUpgrades(); openBook('taller', true);
  ui.toast(T ? `${T.n}: nivel ${trk(id)}` : `${STAFF[id].n} ya es del equipo`, 'gold'); if (!T) { pan.act('joy'); burst('confetti', pan.x, 1.8, pan.z, 40); }
}
function orderWork(id) {
  const u = UPG[id]; if (S.money < u.p || S.up[id] || S.build.includes(id)) return sfx('no');
  S.money -= u.p; R.today.spent += u.p; S.build.push(id); ui.setMoney(S.money, true); sfx('stamp'); setTimeout(() => sfx('coin'), 150); save();
  monta(id); openBook('obras', true); pan.act('joy'); pan.say('happy', 2);
  R.avisos.unshift(() => {
    if (!S.build.includes(id)) return null; if (id === 'miga') return { html: 'Llega <b>mañana</b>. La maleta ya está aquí.', cara: 'happy' };
    const q = sitioTajo(id); if (S.cena?.[id] || !q || !novato('tajo', 2)) return { html: 'Vienen <b>esta noche</b>.', cara: 'happy' };
    return { html: 'Vienen <b>de noche</b>. Alguien podría dejarles algo en el plato.', cara: 'pillo', senala: { x: q[0], z: q[1], activity: 'cena', label: 'El plato' } };
  });
}
// ---------- quien viene de noche ----------
/** Un pan de los que hay a mano: el de la bandeja que lleve Pan o los del mostrador. */
const panesAMano = () => { const c = R.carry?.stage === 'baked' ? R.carry : null; return [...new Set([...(c ? [c.id] : []), ...BREAD_ORDER.filter(id => id !== 'rosca' && R.shelf[id]?.length)])]; };
/** Le quita un pan a la bandeja o al mostrador mientras Pan tiene las manos en otra cosa. */
function conBandeja(hace) {
  const b = R.carry; setCarry(null);
  hace((id) => { if (b?.id === id && b.stage === 'baked') b.n--; else { R.shelf[id].pop(); refreshBaskets(); } }, () => setCarry(b && (b.n > 0 || b.stage !== 'baked') ? b : null));
}
function cena(id) {
  const panes = panesAMano(); if (!panes.length) { sfx('no'); return RIN.dice('Primero hay que <b>hornear uno</b>.', { cara: 'sad' }); }
  R.senala = null; conBandeja((coge, suelta) => dejaCena({ id, pan, panes, coge(b) { coge(b); (S.cena ||= {})[id] = b; cnt('cenas'); save(); }, fin: suelta }));
}
/** De madrugada: se comen lo que haya, dejan las vueltas y, a veces, algo suyo. */
function hanEstado(id) {
  const b = S.cena?.[id], nb = VIENE[id], fav = b && NEIGH[nb].favs.includes(b), pista = OLVIDA[id] && !S.pistas?.[nb] ? nb : null; if (!b && !pista) return;
  if (pista) (S.pistas ||= {})[nb] = 1; if (b) (S.cenado ||= {})[nb] = b;
  (R.restos ||= {})[id] = { pan: b, gusto: !!fav, pista, monedas: b ? Math.round(priceOf(b) * (fav ? 2.4 : 1.5)) + 2 : 0 };
}
function cobraRestos(id) { const q = R.restos?.[id]; if (!q || q.ya) return; q.ya = true; if (!q.monedas) return; S.money += q.monedas; R.today.tips += q.monedas; S.vueltas = (S.vueltas || 0) + 1; ui.setMoney(S.money, true); save(); }
/** Quien se ha dejado algo en una obra va sin ello hasta que Pan se lo devuelve. */
const vecino = (id) => comoVa(nbChar[id] ||= makeChar(NEIGH[id].look), id, S);
function devuelvePrenda(st) {
  const nb = st.nb, ch = st.ch, da = () => { if (S.pistas[nb] !== 1) return; S.pistas[nb] = 2; comoVa(ch, nb, S); save(); };
  const fin = () => { da(); if (st.st === 'linger') { st.st = 'served'; st.t = .6; } gainPts(nb, 3); sfx('heart'); cnt('prendas'); save(); }; R.chatted[nb] = true; st.to = null; ch.speed = 0; if (st.t < 6) st.t = 6; if (R.senala?.activity === 'prenda') R.senala = null;
  // Dentro de la tienda no cabe la escena: se lo da en mano.
  if (!TOMAS || R.cust.includes(st)) { sfx('pick'); return talk(st, VUELVE[nb], fin, { linea: (i) => { if (i === 1) { da(); ch.pop(4); sfx('pop', { pitch: 1.1 }); } } }); }
  if (st.seat) standUp(st); devuelve({ id: nb, pan, ch, lineas: VUELVE[nb], da, fin });
}
/** Madre se fija en quien va sin lo suyo. */
let tFalta = 0;
function pasoFalta(dt) {
  if ((tFalta -= dt) > 0 || !S.pistas || !canNavigate() || RIN.hablando()) return; tFalta = .6;
  for (const st of [...R.stroll, ...R.cust]) { const nb = st.nb; if (!nb || S.pistas[nb] !== 1 || (R.faltan ||= {})[nb] || !st.ch.root.parent || Math.hypot(st.ch.x - pan.x, st.ch.z - pan.z) > 7) continue; R.faltan[nb] = 1; RIN.dice(FALTA[nb], { cara: 'wow' }); return; }
}
function applyUpgrades() {
  firma(S.firma);firmarTejado(1);
  for (const id of UPG_ORDER) if (S.up[id]) setUpgrade(id, true);
  if (S.up.reforma) setStyle(S.style);
  for (const id of S.build || []) monta(id, S.cena?.[id]);
  if (S.staff.brasa && !brasa) { brasa = makeChar(STAFF.brasa.look); brasa.x = 5.95; brasa.z = -3.2; brasa.root.position.y=walkingHeight(brasa.x,brasa.z); brasa.yaw = brasa.yawTo = -2.55; scene.add(brasa.root); }
  W.mixer.visible = !!S.staff.amasadora; W.muestras.userData.pinta(S.recipes);
  if (S.staff.leva && !leva) { leva = makeChar(STAFF.leva.look); leva.x = 2.05; leva.z = -3.55; leva.root.position.y=walkingHeight(leva.x,leva.z); leva.yaw = leva.yawTo = Math.PI; scene.add(leva.root); }
  if (S.up.miga && !miga) { miga = makeChar(MIGA_LOOK); miga.x = -1.0; miga.z = -3.85; miga.yaw = miga.yawTo = -Math.PI / 2 + 0.4; miga.root.position.y = 0.48; scene.add(miga.root); }
}
/** Por la mañana, lo que ha hecho la cuadrilla: tapado con un mantel, y tiras tú. */
/** Cuando ya no queda nada por arreglar, los siete amanecen dormidos en la puerta. Una vez, y si no llueve. */
function amanecenAqui(day, luego) {
  if (S.hecho?.dormidos || TEST && !Q.has('dormidos') || R.weather === 'lluvia' || UPG_ORDER.some(id => !S.up[id])) return luego();
  const hecho = () => { (S.hecho ||= {}).dormidos = S.day; R.cansados = 6; mantaBajoElBanco(true); save(); };
  if (!TOMAS || reduced()) { R.avisos.unshift({ html: 'Siete vecinos dormidos en la puerta. <b>No hemos visto nada.</b>', cara: 'pillo' }); hecho(); return luego(); }
  mode = 'reveal'; cambia(() => { if (R !== day) return; frame.snap = true; dormidos({ pan, cambia: (fn, o) => cambia(() => { fn(); frame.snap = true; }, o), fin() { if (R !== day) return; hecho(); mode = 'play'; pan.x = 1.6; pan.z = -2.6; pan.yaw = pan.yawTo = 0; frame.snap = true; luego(); } }); });
}
/** Ese día no hay quien no bostece. */
function pasoSueno(dt) {
  if (!R.cansados || (R.cansados -= dt) > .01) return; R.cansados = 4 + Math.random() * 4; const l = [...R.cust, ...R.stroll].filter(q => q.nb && q.ch.root.parent && !q.ch.action && !q.ch.talking && Math.hypot(q.ch.x - pan.x, q.ch.z - pan.z) < 9); if (l.length) l[Math.floor(Math.random() * l.length)].ch.act('bosteza');
}
function destapaObras(luego) {
  const ids = R.reveal, day = R, sigue = luego; luego = () => amanecenAqui(day, sigue); if (!ids.length) return luego();
  const fin = (lejos) => { if (R !== day) return; for (const id in R.restos) { if (!R.restos[id].ya && R.restos[id].pan) R.avisos.unshift({ html: `Se han comido el pan. <b>Y han dejado ${R.restos[id].monedas}.</b>`, cara: 'happy' }); cobraRestos(id); } R.reveal = []; mode = 'play'; if (lejos) { pan.x = 1.6; pan.z = -2.6; pan.yaw = pan.yawTo = 0; } frame.snap = true; save(); luego(); };
  if (!TOMAS || reduced()) { if (!TEST) R.avisos.push(...ids.map(id => ({ html: `Ya está: <b>${UPG[id].n.toLowerCase()}</b>.`, cara: 'happy' }))); return fin(false); }
  destapa({ ids, pan, S, R, miga: () => miga, cambia: (fn, o) => cambia(() => { fn(); frame.snap = true; }, o), vive: updateChar, restos: R.restos, veces: S.vueltas || 0, cobra: cobraRestos, fin });
}

// ---------- fin del día ----------
const masasAMedias = () => [R.carry, ...R.cart, ...R.ferm, ...R.oven, R.mix].filter(b => b && !['baked', 'wood', 'order'].includes(b.stage)).length;
const caraCartel = () => !R || R.ended ? CERRADO : R.brb ? VUELVO : R.open ? ABIERTO : CERRADO;
/** Al cartel de la puerta. `va` es la cara que se quiere ver; desde lejos, Pan sale a la puerta. */
function alCartel(va) {
  if (mode !== 'play' || R.ended || ocupada() || tweens.length) return;
  if (R.zone) return travel(null, () => setTimeout(() => alCartel(va), 60));
  nav.cancel(); pan.goto = null; ui.prompt(null); marker.visible = false;
  const day = R, lleva = pan.carry, abre = () => {
    if (R !== day) return; pan.carry = false; pan.carryAnchor.visible = false;
    abreCartel({
      W, cara: caraCartel(), abierta: !!R.open, va, encargos: R.orders.filter(o => !o.done), masas: masasAMedias(),
      pon(k) { setBrb(k === VUELVO, true); R.autoBrb = false; if (k === ABIERTO && !R.open) abreAntes(); save(); },
      cierra: endDay, fin() { save(); }, suelta() { pan.carry = lleva; pan.carryAnchor.visible = true; },
    });
  };
  if (pan.z > .9 && Math.hypot(pan.x + 2.2, pan.z - 2.4) < 4) abre();
  else cambia(() => { Object.assign(pan, { x: -2.9, z: 3.1, yaw: .5, yawTo: .5, speed: 0, goto: null }); frame.snap = true; abre(); }, { vel: 1.4 });
}
/** Abrir antes de las ocho: vienen dos o tres que madrugan, y los que madrugan dejan más propina. */
function abreAntes() {
  R.open = true; const l = ['ulular', 'tejo', 'zarza', 'lana'].filter(id => S.met[id]), n = Math.min(3, Math.floor((T_OPEN + 20 - R.time) / 22) + 1);
  for (let i = 0; i < n; i++) R.spawns.push({ t: R.time + 4 + i * 11, ...(l[i] ? { nb: l[i] } : { seed: S.day * 100 + 70 + i }), madruga: true }); R.spawns.sort((a, b) => a.t - b.t);
}
function endDay() {
  if (mode !== 'play' || R.ended) return; checkLogros(); R.ended = true; mode = 'summary'; ui.prompt(null);
  // lo ya horneado que quedara en las manos o en el carro cuenta como pan del día
  for (const b of [R.carry, ...R.cart]) if (b && (b.stage === 'baked' || b.stage === 'order')) (R.shelf[b.id] ||= []).push(...Array.from({ length: b.n }, () => ({ q: b.q, burnt: b.burnt })));
  const lostDough = [R.carry, ...R.cart, ...R.ferm, ...R.oven].filter(b => b && b.stage !== 'baked' && b.stage !== 'wood' && b.stage !== 'order').length; if (R.carry?.stage === 'wood') S.wood++; S.wood += R.spare || 0; R.spare = 0;
  releasePin();
  if(!S.fiesta&&S.recipes.includes('rosca'))keepRings(S,R);
  const left = shelfCount(), t = R.today, top = Object.entries(t.by).sort((a, b) => b[1] - a[1])[0];
  let stall = 0, gift = 0;
  let kept = 0; if (S.up.puesto) { for(const [id,a] of Object.entries(R.shelf)) for(const loaf of a){
    if(loaf.burnt) continue;
    const base=BREADS[id].price;
    stall+=Math.max(1,Math.floor(base*(loaf.old?.14:loaf.q===3?.42:loaf.q===2?.33:.22)));
  } S.money += stall; } else { const fresh = Object.entries(R.shelf).flatMap(([id, a]) => a.filter(x => !x.old && !x.burnt && id !== 'rosca').map(() => id)); S.ayer = fresh.slice(0, 6); kept = S.ayer.length; gift = Math.floor((left - kept) / 2); }
  S.rep += gift; const net0 = t.income + t.tips + (t.post||0) + (t.club || 0) + stall + (t.orders || 0) + (t.reparto || 0) + (t.zurron || 0) - t.spent; const tom = vidaTomorrow(); const inter = nocheLata(S); const wg = Math.min(S.money, wages()); S.money -= wg; delete S.mid; const net = t.opening==null ? net0-wg+(t.prizes||0)+(t.bank||0) : S.money-t.opening;
  const other=net-(net0-wg+(t.prizes||0)+(t.bank||0));
  const summary={day:S.day,today:t,net,other,wg,inter,stall,top,left,kept,gift,lostDough,tom,orders:R.orders.filter(o=>!o.done).length,sobras:sobras()};
  S.night=summary;
  S.lastTrade={day:S.day,sold:t.sold,left,by:t.by,miss:t.miss||{},demand:t.demand||{},idle:t.idle||0};
  delete S.celebrating;
  presentClose(summary);
  save();
}
function crew(role,count=1){
  const tally=R.today.crew||={};tally[role]=(tally[role]||0)+count;
}
// En las pruebas los cambios de sitio van en seco, salvo que se pidan las tomas.
const TOMAS=!TEST||Q.has('tomas');
function cambia(fn,o){ if(TOMAS)telon(fn,o);else setTimeout(fn,30); }
/** Por el arco de la plaza, o de memoria: el farolillo del bolsillo lleva derecho. */
function aLaVerbena(){
  if(!canNavigate()||enFeria()||tweens.length)return;
  ui.prompt(null);marker.visible=false;
  entraFeria({
    cambia,guarda:save,musica:()=>R.time>17.5*60?'eve':'day',
    quiere:gainPts,gasta(n){R.today.spent+=n;},
    alSalir(){
      syncProjects(S);showStars(S);cam.zoom=cam.zoomTo;frame.snap=true;
      if(starBook(S).sobre&&!S.recipes.includes('estrella'))setTimeout(()=>unlock('estrella','la Verbena'),700);
    },
  }).catch(e=>{console.warn('La Verbena no ha llegado',e);ui.toast('El arco aún está cerrado. Prueba en un momento.','bad');});
}
let noche=null;
// ---------- la velada ----------
/** Lo que se le puede dejar esta noche a quien pase: un pan de cada, los que tienen quien los quiera delante. */
function sobras(){
  const l=[];
  for(const id of BREAD_ORDER)if(id!=='rosca'){
    const a=R.shelf[id]||[],b=a.find(x=>!x.burnt);
    if(b)l.push({id,tono:Math.min(.9,b.tone||0)});
    if(a.some(x=>x.burnt))l.push({id,tono:1});
  }
  return l.sort((a,b)=>(quienPasa(a).nb==='patos')-(quienPasa(b).nb==='patos')).slice(0,8);
}
const regaloDeHoy=()=>S.post.visit?.stage==='won'?R.air.guest.gift:null;
function quienPasa(p){
  // Quien ya tiene su cena en un tajo no viene también al banco.
  const nb=visita(S,p.tono>=1?null:p.id,S.day,(S.build||[]).filter(id=>S.cena?.[id]).map(id=>VIENE[id])),n=S.velada?.n?.[nb]||0;
  return {nb,plan:ayuda(nb,S.day+1,regaloDeHoy()),sabe:n>0||!!S.post.won,primera:!n};
}
function apuntaCena(p){
  const {nb,plan}=quienPasa(p),v=S.velada||={vino:{},n:{}},i=p.id&&p.tono<1?(S.ayer||=[]).indexOf(p.id):-1;
  S.post.booking={day:S.day+1,plan,bonus:regaloDeHoy(),nb,pan:p.id};
  v.vino[nb]=S.day;v.n[nb]=(v.n[nb]||0)+1;cnt('veladas');if(i>=0)S.ayer.splice(i,1);
}
/** Lo último del día: un pan en el banco. Después, mañana. */
function aDormir(quedan=[]){
  const l=[...quedan,{id:null}],otro=()=>{S.day++;startDay();frame.snap=true;};let cual=0;
  if(!TOMAS)return cambia(()=>{noche?.suelta();noche=null;apuntaCena(l[0]);otro();},{dir:-1,vel:.8});
  cambia(()=>{
    noche?.suelta();noche=null;setCarry(null);
    velada({pan,sobras:l,cambia,quien:i=>quienPasa(l[i]),deja(i){cual=i;},
      madre(){
        if(novato('banco',1))consejo('Tu abuela dejaba uno aquí <b>todas las noches</b>.',5,'happy');
        else if(l.length===1&&novato('currusco',1))consejo('No ha sobrado nada. <b>El currusco</b> también vale.',5,'duda');
        else if(S.post.won&&novato('chivata',2))consejo('Con la postal, Zarza te cuenta <b>quién vendrá</b>.',5,'pillo');
      },
      fin(){apuntaCena(l[cual]);otro();}});
    frame.snap=true;
  },{dir:-1,vel:.8});
}
/** Lo que se encuentra Madre al despertar, según quién haya pasado. */
const ALBA={
  charm:['Te han cosido <b>una flor</b> al peto. Cada venta perfecta, dos monedas más.','wow'],bulk:['Alguien ha dejado harina molida. <b>Una pieza más por hornada.</b>','wow'],
  speed:['Cordones nuevos y con doble nudo. <b>Hoy corres.</b>','happy'],care:['Han templado el horno. <b>Hoy el pan te espera dorado.</b>','happy'],
  rise:['Me han cantado una nana. <b>Subo en la mitad.</b>','happy'],friends:['Han buzoneado todo el pueblo. <b>Hoy viene más gente.</b>','wow'],
  fuel:['Alguien ha velado la lumbre. <b>Hoy no se apaga.</b>','happy'],pride:['Dicen que los patos dan suerte. <b>Hoy, mejores propinas.</b>','pillo'],
};
const HUELLA={
  lana:'Una flor de ganchillo. <b>Y la servilleta, planchada.</b>',tejo:'Ni una miga. Ni una nota. <b>Muy hablador.</b>',brinco:'El plato aún <b>da vueltas</b>.',charca:'Le ha echado sal. <b>A tu pan.</b>',
  pua:'Me ha dibujado <b>con corona</b>. Por fin alguien.',zarza:'Ha fregado el plato y le ha puesto <b>un sello</b>.',ulular:'Ha dejado una nota al pie. <b>Del plato.</b>',patos:'Huellas mojadas y un huevo. <b>No hay más preguntas.</b>',
};
const PLATO_BANCO={x:3.14,z:1.95,activity:'plato',label:'El plato'};
/** El plato de anoche, en el banco hasta que se recoja. */
function platoDeAnoche(seguimos){
  const c=S.post.cena;if(!c||c.visto)return quitaResto();ponResto(c.nb);if(seguimos||!ALBA[S.post.plan])return;
  const [html,cara]=ALBA[S.post.plan];R.avisos.push({html,cara,...(novato('plato',2)?{senala:PLATO_BANCO}:{})});
}
function recogePlato(){
  if(R.senala?.activity==='plato')R.senala=null;
  const nb=S.post.cena.nb,dice=()=>RIN?.dice(HUELLA[nb],{cara:'pillo',ms:3600}),cerca=TOMAS&&!S.velada?.vio?.[nb];
  recogeResto(pan,()=>{S.post.cena.visto=1;((S.velada||={vino:{},n:{}}).vio||={})[nb]=1;if(nb==='patos')addRep(1);else gainPts(nb,2);if(!cerca)dice();save();},{cerca,madre:dice});
}
function presentClose(summary,yaVisto=false){
  const {today:t,net,other,wg,inter,stall,top,left,kept,gift,lostDough,tom,orders}=summary;
  music('eve'); ui.clearToasts();
  R.showSum = () => {
    if (ui.dialogOpen) return;
    const rows = [['Panes vendidos', t.sold], ['Ventas', '+' + t.income], ['Propinas', '+' + t.tips]]; if(t.post) rows.push(['Correo del cielo','+'+t.post]); if(t.club) rows.push(['Club de la Espiga','+'+t.club]); if (stall) rows.push(['Puesto de la plaza', '+' + stall]); rows.push(['Colmado, obras y casa', '−' + t.spent]); if (t.orders) rows.splice(3, 0, ['Encargos', '+' + t.orders]); if (t.reparto) rows.splice(3, 0, ['Reparto a la fonda', '+' + t.reparto]); if (t.zurron) rows.splice(3, 0, ['Zurrón y feria', '+' + t.zurron]); if (wg) rows.push(['Jornales del equipo', '−' + wg]); if (inter) rows.push(['La lata de la abuela', '+' + inter + ' dentro']);
    const hands=t.crew||{};
    const work=[['wood','Leñador','troncos'],['brasa','Brasa','bandejas'],['leva','Leva','panes'],['miga','Miga','ventas'],['chispa','Chispa','repartidos']]
      .filter(([id])=>hands[id]).map(([id,name,unit])=>name+' · '+hands[id]+' '+unit).join(' / ');
    if(t.prizes)rows.push(['Premios de logros','+'+t.prizes]);
    const signed=n=>n>0?'+'+n:String(n);
    if(t.bank)rows.push(['Movimiento de la lata',signed(t.bank)]);
    if(other)rows.push(['Otros movimientos',signed(other)]);
    rows.unshift(['Al abrir',S.money-net]);
    const miss=Object.entries(t.miss||{}).sort((a,b)=>b[1]-a[1])[0];
    const short=miss?'Faltó '+BREADS[miss[0]].n.toLowerCase()+' en '+miss[1]+' pedidos. ':'';
    let d = .04; const line = (a, b, cls = '') => `<div class="rl ${cls}" style="animation-delay:${(d += .065).toFixed(2)}s"><span>${a}</span><span>${b}</span></div>`;
    // Lo que se dice al cerrar: como mucho dos frases, las que más importan.
    const frases = [short.trim(), t.lost ? `${t.lost} ${t.lost === 1 ? 'persona se fue' : 'personas se fueron'} sin pan.` : '', orders ? `${orders === 1 ? 'Queda un encargo' : `Quedan ${orders} encargos`} sin entregar.` : '', lostDough ? 'La masa a medias no se conserva.' : '', left ? S.up.puesto ? `El puesto se queda ${left} por ${stall} monedas.` : `${kept ? `Guardas ${kept} para mañana.` : ''}${left > kept ? ` ${left - kept} en el banco de la plaza${gift ? `, +${gift} ♥` : ''}.` : ''}`.trim() : '', S.platter ? `En el mantel, ${S.platter} de 8 roscas.` : '', t.fullCart ? 'Brasa esperó a que vaciaras el carro.' : '', work ? work + '.' : ''].filter(Boolean);
    const note = frases.slice(0, 2).join(' ') || (t.sold ? 'Nadie se fue con las manos vacías.' : 'Hoy el mostrador ha estado tranquilo.');
    const entra = t.income + t.tips + (t.orders || 0) + (t.reparto || 0) + (t.zurron || 0) + (t.post || 0) + (t.club || 0) + stall, sale = t.spent + wg;
    const receipt = `<small class="rh">Día ${S.day}${top ? ` · más vendido, ${BREADS[top[0]].n.toLowerCase()}` : ''}</small><h2 class="neto">${net >= 0 ? '+' : '-'}${Math.abs(net)}</h2>
      ${line('Panes', t.sold)}${line('Entra', '+' + entra)}${line('Sale', '−' + sale)}${line('En la hucha', S.money + ' ' + coin, 'tot')}
      <div class="rl note" style="animation-delay:${(d += .09).toFixed(2)}s">${note}</div>
      <details class="cuenta"><summary>Toda la cuenta</summary>${rows.map(r => `<div class="rl"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}<div class="rl"><span>Cariño del pueblo</span><span>+${t.rep + gift} ♥</span></div>${starBook(S).earned||t.bestRun?`<div class="rl"><span>Verbena</span><span>+${starBook(S).earned} ${starBook(S).earned===1?'papeleta':'papeletas'}</span></div>`:''}${frases.slice(2).map(f => `<div class="rl note">${f}</div>`).join('')}</details>`;
    let gone = false; const go = () => { if (gone) return; gone = true; R.showSum = null; delete S.night; ui.closeModal(); sfx('whoosh',{g:.6}); aDormir(summary.sobras); };
    const sh=preview(S,R,receipt,go,tom); bindEvening(sh);
    for(let i=0;i<Math.min(6,rows.length);i++)setTimeout(()=>{
      if(sh.isConnected&&ui.modalOpen)sfx('tick');
    },130+i*76);
  };
  if(!TOMAS||yaVisto)return void setTimeout(R.showSum,TEST?60:500);
  noche=anochece({S,R,al:()=>R.showSum?.(),
    despeja(){for(const c of [...R.cust])removeCustomer(c);R.cust=[];for(const c of R.stroll||[])scene.remove(c.ch.root);R.stroll=[];setCarry(null);ui.clearWorld();RIN?.calla();},
    vecino});
}

// ---------- la Hornada ----------
function motif(){
  if(CFG.snd==='off'||recuerdoSonoro())return;
  [0,2,4].forEach((n,i)=>setTimeout(()=>note(n,.13),i===2?470:i*190));
}
function readyFiesta(){
  return !R.zone && S.recipes.includes('rosca') && R.time>=17.5*60 && roscas(S,R)>=8 && (!S.fiesta||S.day-S.lastFiesta>=7);
}
/** La Hornada se convoca en la puerta, con las ocho roscas al hombro. */
function convocar(){
  if(!canNavigate()||!readyFiesta()||tweens.length||ocupada())return;
  R.askedFiesta=true;if(!TOMAS)return startFiesta();
  const pide=R.orders.filter(x=>!x.done).length,masa=R.oven.filter(Boolean).length+R.ferm.filter(Boolean).length+(R.carry&&['dough','proofed'].includes(R.carry.stage)?1:0),keep=R.carry;
  const va=()=>convoca({pan,S,hora:R.time/60,primera:!S.fin,char:vecino,
    aviso:pide?`Queda${pide>1?'n':''} <b>${pide} encargo${pide>1?'s':''}</b>.`:masa?'Hay <b>masa a medias</b>.':'',
    carga(){setCarry(null);ui.clearWorld();RIN?.calla();},vuelve(){setCarry(keep);},
    fin(limpia){telon(()=>{limpia();setCarry(keep);startFiesta();},{vel:1.25});}});
  if(pan.z>.9&&Math.hypot(pan.x-PUERTA[0],pan.z-PUERTA[1])<4.5)va();
  else telon(()=>{Object.assign(pan,{x:PUERTA[0],z:PUERTA[1]-.5,yaw:0,yawTo:0,speed:0,goto:null});frame.snap=true;va();},{vel:1.4});
}
function startFiesta(resume=false) {
  if(!resume){
    if(roscas(S,R)<8)return;
    keepRings(S,R);S.platter=0;
    S.celebrating=S.day;
    S.fiesta = true; S.hornadas = (S.hornadas || 0) + 1; S.lastFiesta = S.day; save();
  }
  const guest=Object.keys(S.gave).find(k=>S.gave[k]&&NEIGH[k])||'lana',primera=!S.fin,keep=R.carry;
  R.today.honor=S.hornadas===1?guest:NEIGH_ORDER[(S.hornadas-2)%NEIGH_ORDER.length];
  mode='fiesta'; document.body.classList.add('in-hornada');
  $('#fiesta-ready')?.remove(); ui.clearToasts();motif(); ui.show('#hud', false); ui.prompt(null); ui.clearWorld(); music(null);
  const otros=[];
  const acaba=()=>{
    for(const c of otros)releaseCharacter(c);for(const id of NEIGH_ORDER)nbChar[id]?.root.removeFromParent();
    if(!S.up.farolillos)setUpgrade('farolillos',false);
    if(miga){miga.root.position.y=.48;miga.x=-1;miga.z=-3.85;miga.yaw=miga.yawTo=0;miga.action=null;miga.speed=0;}
    Object.assign(pan,{x:0,z:2.2,yaw:0,yawTo:0,action:null,speed:0,goto:null});setCarry(keep);
    S.fin||=S.day;templa(S,true);R.calor0=calorDe(S);fiesta=null;document.body.classList.remove('in-hornada');frame.snap=true;mode='play';endDay();
  };
  if(!TOMAS){fiesta={vivos:[]};return void setTimeout(acaba,60);}
  telon(()=>{
    for(const c of [...R.cust])removeCustomer(c);R.cust=[];for(const c of R.stroll)scene.remove(c.ch.root);R.stroll=[];
    R.time=19.2*60;setCarry(null);refreshBaskets();RIN?.calla();ui.clearWorld();
    for(let i=0;i<6;i++)otros.push(makeChar(randomLook(900+i)));
    fiesta=hornada({pan,S,miga,primera,otros,char:vecino,
      foto(){const c=retrata(1200,750);S.foto=achica(c,384,240);save();if(!TEST)saves.shot(slot,achica(c,320,200));return c;},
      copia:{titulo:primera?'Estamos todos':`La Hornada, día ${S.day}`,pie:primera?'Pantastic! · un juego de Pan para Pan':'',nombre:`Migas-dia-${S.day}.png`},
      fin:acaba});
  });
}
/** Lo que se está viendo, en un lienzo aparte. */
function retrata(w,h){
  render();const cv=document.getElementById('c'),o=document.createElement('canvas');o.width=w;o.height=h;
  const k=Math.max(w/cv.width,h/cv.height),a=w/k,b=h/k;o.getContext('2d').drawImage(cv,(cv.width-a)/2,(cv.height-b)/2,a,b,0,0,w,h);return o;
}
const achica=(c,w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,0,0,w,h);return o.toDataURL('image/jpeg',.74);};

// ---------- interacción ----------
const homeMark=new THREE.Vector3();
const retratos={},retratoDe=id=>{if(!retratos[id]){retratos[id]=new Image();retratos[id].src=portrait(id,'happy');}return retratos[id];};
const guardaFotos=()=>{if(!TEST)saves.fotos(slot,albumFotos);};
/** El álbum de Hogaza: lo que falta, lo que ha contestado, las fotos propias y las visitas. */
function openAlbum(luego){
  if(!canNavigate()||R.ended||ocupada()||tweens.some(w=>w.dir<0))return;
  if(R.carry)return void(ui.toast('Con la bandeja en las manos, no.'),sfx('no'));
  if(albumFuera(S)){sfx('no');return void RIN.dice(`Lo tiene Hogaza. <b>Vuelve el ${DIAS[(S.albumVa+1)%7].toLowerCase()}.</b>`,{cara:'idle'});}
  nav.cancel();if(tweens.length)updateTweens(.34);pan.goto=null;ui.prompt(null);marker.visible=false;W.esquina.album.visible=false;
  abreAlbum({
    S,fotos:albumFotos,visitas:S.table?.pages,cara:retratoDe,est:d=>SEASONS[Math.floor(((d-1)%28)/7)].n,salva:save,
    guardaVisita:p=>exportMemory(p,panLook(p.look)).catch(()=>ui.toast('No se pudo guardar la postal.')),
    come(i){const[f]=S.mias.splice(i,1);if(f){delete albumFotos[f.k];guardaFotos();save();}},
    destapa(){S.albumFin=S.day;checkLogros();save();},fin(ir){ponEsquina(S);save();if(ir==='camara')takePhoto();else luego?.();},
  });
}
function shakeTree(){
  const o=W.pickTree;
  if(!o.g.visible||S.orangeDay===S.day||R.carry)return;
  S.orangeDay=S.day;o.g.visible=false;
  pan.yawTo=Math.atan2(o.x-pan.x,o.z-pan.z);pan.act('give');
  giveItem('naranja',2);xp('monte',3);sfx('whoosh');
  if(!reduced()){
    burst('leaf',o.x,2.06,o.z+.54,19,{spread:1.27});
    for(const d of [-1,1]){
      const fruit=makeItem('naranja'),from=[o.x+d*.578,1.48+d*.082,o.z+1.16];
      fruit.position.set(...from);fruit.scale.setScalar(1.2);scene.add(fruit);
      flying.push({o:fruit,from,to:pan,off:d*.16,ty:.83,t:0,done:()=>sfx('pick')});
    }
  }
  pan.say('happy',1.31);sfx('good');ui.float('+2 naranjas',pan.x,1.91,pan.z,'star');
  ui.toast(ii('naranja')+' Ralladura de naranja · +'+Math.round(100*(toqueK('naranja')-1))+' % en panes dulces','gold');save();
}
function sayHello(){
  pan.act('wave');pan.yawTo=Math.atan2(12-pan.x,8.6-pan.z);
  sfx('quack');greetDucks(W,pan.x,pan.z);
}
function pondAction(){
  return {activity:'patos',text:'Saludar a los patos',pos:[pan.x,2.13,pan.z],fn:sayHello};
}
let sinOlor = false;
function findAction(wanted, wantedPlot) {
  const px = pan.x, pz = pan.z, c = R.carry; if (segando()) return accionSiega(pan, c);
  if(!R.zone&&!wantedPlot&&Math.hypot(px-PUERTA[0],pz-PUERTA[1])<1.7&&readyFiesta())return {text:'Llamar a la Hornada',pos:[PUERTA[0],2.35,PUERTA[1]],fn:convocar};
  if(!R.zone&&!wantedPlot&&cercaArco(px,pz))return {activity:'verbena',text:'Cruzar a la Verbena',pos:[ARCO.x,3.9,ARCO.z+.3],fn:aLaVerbena};
  const tree=W.pickTree;
  const nearbyTree=!R.zone&&!c&&tree.g.visible&&Math.hypot(px-tree.x,pz-tree.z)<1.64;
  const harvest=()=>({activity:'naranja',text:'Sacudir el naranjo',pos:[tree.x,3.72,tree.z+.45],fn:shakeTree});
  if(nearbyTree&&wantedPlot==='naranja')return harvest();
  const shore=!R.zone&&!c&&Math.hypot(px-W.pondPos[0],pz-W.pondPos[1])<3.68;
  if(shore&&wantedPlot==='patos')return pondAction();
  if(shore&&W.lagoon.watch&&!wantedPlot)return null;
  if(!R.zone&&!c&&restoCerca(px,pz)&&(!wantedPlot||wantedPlot==='plato'))return {activity:'plato',text:'Recoger el plato',pos:[3.14,1.30,1.2],fn:recogePlato};
  { const va = vidaAction(px, pz, c, wantedPlot); if (va) return va; if (R.zone === 'huerta') return null; }
  if (R.zone === 'rio') { const Z = W.zones.rio; if (Math.hypot(px - Z.st.muelle[0], pz - Z.st.muelle[1]) < 1.3) return { text: 'Echar la caña', pos: [Z.bob[0], 1.5, Z.bob[1] + 1.2], fn: startFish,activity:'muelle' }; if (Math.hypot(px - Z.st.salir[0], pz - Z.st.salir[1]) < 1.2) return { activity:'salir',text: 'Volver al pueblo', pos: [Z.st.salir[0], 2.88, Z.st.salir[1]-.59], fn: () => travel(null) }; return null; }
  if (R.zone === 'fonda' || R.zone === 'molino') {
    const Z = W.zones[R.zone], near = (k, d = 1.5) => Math.hypot(px - Z.st[k][0], pz - Z.st[k][1]) < d, n = zoneCh[R.zone]?.[0];
    if (R.zone === 'fonda' && near('charca')) return { activity:'charca',text: c?.stage === 'baked' ? 'Ofrecerle la bandeja a Charca' : 'Hablar con Charca', pos: [Z.npc[0], 2.3, Z.npc[1] + 0.8], fn: openFonda, cust: n && { ch: n } };
    if(R.zone==='molino'&&near('muela',1.45)){const hay=!R.milled||S.gavillas>0;return {text:hay?'Moler':'Sin trigo que moler',ok:hay,activity:'muela',pos:[Z.st.muela[0],1.6,Z.st.muela[1]],fn:useMill};}
    if (R.zone === 'molino' && R.weather === 'viento' && near('tolva', 1.15)) { const hay = S.gavillas > 0; return { activity: 'tolva', text: hay ? 'Dar de comer al molino' : 'Faltan gavillas', ok: hay, pos: [Z.st.tolva[0], 2.05, Z.st.tolva[1]], fn: daleDeComer }; }
    if (R.zone === 'molino' && near('tejo')) return { activity:'tejo',text: 'Hablar con Tejo', pos: [Z.npc[0], 2.3, Z.npc[1]], fn: openMolino, cust: n && { ch: n } };
    if (near('salir', 1.2)) return { activity:'salir',text: 'Volver al pueblo', pos: [Z.st.salir[0], 2.88, Z.st.salir[1]-.59], fn: () => travel(null) };
    return R.zone === 'molino' ? accionSiega(pan, c) : null;
  }
  if (R.zone === 'home') {
    const H = W.home.st, near = (k, d = 1.25) => (!wantedPlot||wantedPlot===k) && Math.hypot(px - H[k][0], pz - H[k][1]) < d;
    if(!R.rato&&(!wantedPlot||wantedPlot==='rato')){const q=ratoCerca(px,pz);if(q)return q;}
    if(!wantedPlot&&S.home.gramola){
      const g=W.home.fur.gramola;g.getWorldPosition(homeMark);
      if(Math.hypot(px-homeMark.x,pz-homeMark.z)<.98)return {text:'Cambiar el disco',pos:[homeMark.x,2.16,homeMark.z],fn:gramola};
    }
    for(const id of ['tetera','libros','cuadro','baul'])if(!wantedPlot&&S.home[id]&&hayAlbum(S)&&!albumFuera(S)){
      const o=W.home.fur[id];o.getWorldPosition(homeMark);
      if(Math.hypot(px-homeMark.x,pz-homeMark.z)<1.02)return {text:'Abrir el álbum',pos:[homeMark.x,1.8,homeMark.z],fn:()=>openAlbum()};
    }
    if (near('cama')) return R.time < 12 * 60 ? { text: 'Tu cama. Aún es pronto para acostarse', ok: false, pos: [62.4, 1.9, -4.7], fn: () => sfx('no') } : { text: 'Acostarse y cerrar el día', pos: [62.4, 1.9, -4.7], fn: endDay, hold: true };
    if (near('lata')) return { activity:'lata',text: 'La lata de la abuela', pos: [56.9, 2.0, -5.4], fn: openLata };
    if (near('vitrina')) return { activity:'vitrina',text: 'Vitrina y diario', pos: [59.4, 2.9, -5.8], fn: openVitrina };
    if (near('catalogo')) return { activity:'catalogo',text: 'Hojear el catálogo de muebles', pos: [63.2, 1.6, -1.5], fn: openCatalog };
    if (near('armario')) return { activity:'armario',text: 'Abrir el armario', pos: [56.6, 2.7, -3.55], fn: openWardrobe };
    if (near('salir', 1.1)) return { activity:'salir',text: 'Salir a la calle', pos: [60, 2.92, -0.86], fn: () => goHome(false) };
    return null;
  }
  if (c?.stage === 'order') { const o = R.orders[c.o], h = W.homes[o.who]; if (Math.hypot(px - h.out[0], pz - h.out[1]) < 1.9) return { text: `Entregar el encargo en casa de ${NEIGH[o.who].n}`, pos: [h.door[0], 2.3, h.door[1]], fn: () => deliverHome(o) }; if (Math.hypot(px - W.boardPos[0], pz - W.boardPos[1]) < 1.9) return { text: 'Dejarlo aquí: que pase a recogerlo (sin propina)', pos: [W.boardPos[0], 2.3, W.boardPos[1]], fn: () => finishOrder(o, false), hold: true }; }
  if (Math.hypot(px - W.boardPos[0], pz - W.boardPos[1]) < 1.9 && !R.zone) {
    const open = R.orders.filter(o => !o.done && !o.out), rdy = open.find(o => ordHave(o) >= o.n), pos = [W.boardPos[0], 2.3, W.boardPos[1]];
    if (rdy && (!c || (c.stage === 'baked' && c.id === rdy.bread && !c.burnt))) return { text: `Preparar el encargo de ${NEIGH[rdy.who].n}${rdy.late ? ' (tarde: media paga)' : ''}`, pos, fn: () => takeOrder(rdy) };
    if (S.tut >= 7 && !c) return { text: R.oferta ? 'Pintar en la pizarra' : 'Escribir la oferta del día', pos, fn: openOferta };
    if (open.length) { const o = open[0], have = ordHave(o); return { text: `Encargo de ${NEIGH[o.who].n}: llevas ${have} de ${o.n} ${BREADS[o.bread].pl}. Hornea lo que falta y vuelve`, ok: false, pos, fn: () => sfx('no') }; }
  }
  if (!R.zone && (wantedPlot === 'radio' || !wantedPlot && !c) && Math.hypot(px - W.radio.st[0], pz - W.radio.st[1]) < 1.15) return { activity: 'radio', text: c ? 'La radio. Deja antes la bandeja' : 'Girar el dial', ok: !c, pos: [W.radio.x, 2.05, W.radio.z], fn: useRadio };
  const behind = px > -1.5 && px < -0.35 && pz > -5.4 && pz < -0.4;
  if (behind && c && c.stage === 'baked') return { text: 'Dejar en el mostrador', pos: [-1.9, 1.75, pz], fn: placeBread };
  if (behind && !c) {
    let best = null, bd = 0.8; for (const cu of R.slots) if (cu && cu.st === 'wait') { const d = Math.abs(cu.ch.z - pz); if (d < bd) { bd = d; best = cu; } }
    if (!best) { let lg = null, ld = 1.1; for (const cu of R.slots) if (cu && cu.st === 'linger') { const d = Math.abs(cu.ch.z - pz); if (d < ld) { ld = d; lg = cu; } } if (lg) return { text: S.pistas?.[lg.nb] === 1 ? `Devolverle ${PRENDA[lg.nb]}` : `Charlar un momento con ${NEIGH[lg.nb].n}`, pos: [-1.9, 1.75, lg.ch.z], fn: () => lingerChat(lg), face: -Math.PI / 2 + 0.45, cust: lg }; }
    if (best) {
      const pin=diner(S,R,best)&&R.today.pin;
      if(pin)return {text:'Entregar la reserva · '+BREADS[pin.id].n,pos:[-1.9,1.75,best.ch.z],fn:()=>serve(best),face:-Math.PI/2+.45,cust:best};
      const has = R.shelf[best.want]?.length, mix = has && groupsOf(best.want).length > 1; return best.wish ? { text: 'Atender: pregunta por un pan que no conoces', pos: [-1.9, 1.75, best.ch.z], fn: () => serve(best), face: -Math.PI / 2 + 0.45, cust: best } : { pick: has ? best.want : null, text: has ? `Dar ${BREADS[best.want].n.toLowerCase()}${mix ? ' · Q elegir pieza' : ' · Q regalar'}` : (S.met[best.nb] || !best.nb ? `Falta ${BREADS[best.want].n.toLowerCase()} · Ver opciones` : 'Saludar'), pos: [-1.9, 1.75, best.ch.z], fn: () => serve(best), face: -Math.PI / 2 + 0.45, cust: best }; }
  }
  if (behind && !c) { const bk = W.basketGroups.find((b, i) => b.shown && R.shelf[b.shown]?.length && Math.abs(W.baskets[i].z - pz) < 0.42); if (bk) return { text: `Revisar la cesta de ${BREADS[bk.shown].pl}`, pos: [-1.9, 1.75, pz], fn: () => openBasket(bk.shown) }; }
  if (R.espino && Math.hypot(px - espino.x, pz - espino.z) < 1.8) return { text: S.metEspino && S.duckBag > 0 ? `Dar pan a los patos (${S.duckBag} en la bolsa)` : 'Hablar con Don Espino', pos: [espino.x, 2.3, espino.z], fn: espinoTalk, cust: { ch: espino } };
  // La harina del suelo espera; una masa subida o un pan dorado, no.
  const urge = (k, si) => si && Math.hypot(px - W.st[k].x, pz - W.st[k].z) < 1.35, listo = !c && (urge('ferm', R.ferm.some(b => b && b.t >= b.need)) || urge('horno', R.oven.some(b => b && b.t >= BAKE.gold0)));
  let bs = null, bd = 1.35; for (const [k, s] of Object.entries(W.st)) { if (k === 'mostrador') continue; const d = Math.hypot(px - s.x, pz - s.z); if (d < bd) { bd = d; bs = k; } }
  // Una mancha recién caída junto a la mesa no debe robar la siguiente hornada.
  if (!c && !R.zone && !wanted && !listo && R.dirt.length) {
    let suelo = bs === 'mesa' ? Math.min(.95, bd) : .95, mancha;
    for (const d of R.dirt) {
      const [x, z] = DIRT_AT[d], distancia = Math.hypot(px - x, pz - z);
      if (distancia < suelo) { suelo = distancia; mancha = DIRT_AT[d]; }
    }
    if (mancha) return { text: 'Barrer la harina', pos: [mancha[0], 1.2, mancha[1]], fn: sweep };
  }
  if (bs) {
    const s = W.st[bs], pos = [s.ox, bs === 'horno' ? 2.55 : bs === 'ferm' ? 3.05 : 1.9, s.oz + 0.4];
    if (bs === 'lena') return c?.stage === 'wood' ? { text: 'Devolver la leña a la leñera', pos: [8.0, 2.0, -2.9], fn: returnWood, st:s } : { text: c ? 'Leñera' : `Coger leña (${S.wood})`, ok: !c && S.wood > 0, pos: [8.0, 2.0, -2.9], fn: takeWood, st:s };
    if (bs === 'tocon') return { text: c ? 'Tocón' : 'Partir leña en el tocón', ok: !c, pos: [9.6, 1.6, -2.3], fn: startChop, st:s };
    if (bs === 'mesa') return { text: c ? 'Manos ocupadas: usa el carro' : 'Amasar', ok: !c, pos, fn: openRecipes, st: s };
    if (bs === 'despensa') return { text: 'Pedir al colmado', pos: [6.0, 2.2, -2.2], fn: openShop, st: s };
    if (bs === 'carro') { const any = R.cart.some(x => x); return { text: c ? 'Dejar la bandeja' : any ? 'Coger la bandeja' : 'Carro de bandejas', ok: !!c || any, pos: [5.9, 2.3, -0.45], fn: useCart, st: s }; }
    if (bs === 'ferm') { const rdy = R.ferm.some(x => x && x.t >= x.need); return { text: c?.stage === 'dough' ? 'Poner a fermentar' : rdy && !c ? 'Sacar la masa' : 'Fermentadora', ok: (c?.stage === 'dough') || (rdy && !c), pos, fn: useFerm, st: s }; }
    if (bs === 'horno') {
      if(c?.stage==='wood')return {text:R.fire>.92?'Dejar el tronco al pie del horno':'Echar leña',pos,fn:useOven,st:s};
      const i=nextTray(R.oven),b=R.oven[i],early=b&&b.t>=BAKE.raw&&b.t<BAKE.gold0;
      const take=S.up.horno2?'Sacar bandeja '+(i+1):'Sacar del horno';
      const text=c?.stage==='proofed'?'Meter al horno':!b||c?'Horno':b.t>=BAKE.gold0?take:early?'Sacar pálido':'Horneando…';
      return {text,ok:c?.stage==='proofed'||!!(b&&!c&&b.t>=BAKE.raw),hold:!!(!c&&early),pos,fn:useOven,st:s};
    }
  }
  if (!c && !R.zone && S.rec && px < -2.4 && pz < -4.5 && Object.keys(S.rec).length) return { text: 'Mirar la repisa', pos: [-4.4, 2.75, -5.4], fn: () => mirarRepisa(S) };
  if (!c && !R.zone && !sinOlor) {
    const ol = accionOlor(px, pz);
    if (ol) { // Lo que pasa una vez al día va por delante de lo que huele todo el rato.
      if (wantedPlot === 'olor') return ol;
      sinOlor = true; let o; try { o = findAction(wanted, wantedPlot); } finally { sinOlor = false; }
      if (!o || o.ok === false) return ol;
      return /brilla|buzón|gato|naranjo|Charlar|regalar|Hogaza/.test(o.text) || tengo(S).length > 2 || S.olor.includes(ol.olor) || Math.hypot(px - ol.f.x, pz - ol.f.z) > ol.f.r + .15 ? o : ol;
    }
  }
  if (!c || c.stage === 'baked') { const k = tajoCerca(px, pz), q = k && sitioTajo(k); if (q) return { activity: 'cena', text: 'Dejar un pan', pos: [q[0], 1.62, q[1]], fn: () => cena(k) }; }
  for (const st of R.stroll) if (S.pistas?.[st.nb] === 1 && Math.hypot(px - st.ch.x, pz - st.ch.z) < 1.7) return { activity: 'prenda', text: `Devolverle ${PRENDA[st.nb]}`, pos: [st.ch.x, 2.3, st.ch.z], fn: () => devuelvePrenda(st), cust: st };
  for (const st of R.stroll) if (!st.home && Math.hypot(px - st.ch.x, pz - st.ch.z) < 1.7) { const cg = canGift(st.nb), bd = R.bday === st.nb ? ' 🎂' : ''; if (!R.chatted[st.nb]) return { text: `Charlar con ${NEIGH[st.nb].n}${bd}${cg ? ' · Q regalar' : ''}`, pos: [st.ch.x, 2.3, st.ch.z], fn: () => chat(st), cust: st, gift: cg ? st : null }; if (cg) return { text: `Hacerle un regalo a ${NEIGH[st.nb].n}${bd}`, pos: [st.ch.x, 2.3, st.ch.z], fn: () => openGift(st), cust: st, gift: st }; }
  if (Math.hypot(px - PERCHA_AT[0], pz - PERCHA_AT[1] - 0.6) < 1.9) return { text: c ? 'La Percha: deja antes la bandeja' : 'Mirar en La Percha: ropa, peinados y gorros', ok: !c, pos: [PERCHA_AT[0], 2.9, PERCHA_AT[1]], fn: () => c ? sfx('no') : openWardrobe(false, true) };
  if (R.pipa && R.today.clave && !R.today.bailado && !c && Math.hypot(px - pipa.x, pz - pipa.z) < 2.4) return { activity: 'baile', text: 'Llegar bailando', pos: [pipa.x, 2.2, pipa.z], fn: bailaPipa };
  if (R.pipa && Math.hypot(px - pipa.x, pz - pipa.z) < 1.9) return { text: 'Comprar a Pipa, precio de amiga', pos: [pipa.x, 2.2, pipa.z], fn: () => openShop(0.85) };
  for (const f of R.finds) if (Math.hypot(px - f.x, pz - f.z) < 1.2) return { text: 'Mirar qué brilla', pos: [f.x, 2.26, f.z], fn: () => find(f) };
  if (R.mail && Math.hypot(px - 7.9, pz - 1.5) < 1.6) return { text: 'Abrir el buzón', pos: [7.9, 1.9, 1.5], fn: openMail };
  if (haySaca(S, R) && Math.hypot(px - 7.9, pz - 2.2) < 1.7) return { activity: 'saca', text: 'Mandarle un pan a Hogaza', pos: [8.1, 1.75, 1.8], fn: saca };
  if (Math.hypot(px - W.homeSpot[0], pz - W.homeSpot[1]) < 1.7) return { activity:'visita',text: c ? 'Tu casa. Deja antes la bandeja' : 'Entrar en casa', ok: !c, pos: [12.6, 2.2, -5.3], fn: () => c ? sfx('no') : goHome(true) };
  for (const id of NEIGH_ORDER) { const h = W.homes[id]; if (h && !h.edge && S.met[id] && Math.hypot(px - h.out[0], pz - h.out[1]) < 1.5 && !R.stroll.some(s2 => s2.nb === id && Math.hypot(s2.ch.x - h.out[0], s2.ch.z - h.out[1]) < 2)) return { text: `Llamar a casa de ${NEIGH[id].n}`, pos: [h.door[0], 2.2, h.door[1]], fn: () => knock(id) }; }
  if (Math.hypot(px - W.travel.rio[0], pz - W.travel.rio[1]) < 1.6) return { text: c ? 'Al río, con las manos libres' : 'Bajar al río', ok: !c, pos: [W.travel.rio[0], 1.9, W.travel.rio[1]], fn: () => c ? sfx('no') : travel('rio') };
  for (const [zn, who, name] of [['fonda', 'charca', 'la fonda de Charca'], ['molino', 'tejo', 'el molino de Tejo']]) if (Math.hypot(px - W.travel[zn][0], pz - W.travel[zn][1]) < 1.7) { const okc = zn === 'fonda' || !c; return S.met[who] ? { text: okc ? `Ir a ${name}` : 'Al molino, con las manos libres', ok: okc, pos: [W.travel[zn][0], 1.9, W.travel[zn][1]], fn: () => okc ? travel(zn) : sfx('no') } : { text: `Por ahí se va a ${name.split(' de ')[0]}. Aún no conoces a ${NEIGH[who].n}`, ok: false, pos: [W.travel[zn][0], 1.9, W.travel[zn][1]], fn: () => sfx('no') }; }
  if (Math.hypot(px + 2.2, pz - 2.4) < .95) return { activity: 'cartel', text: R.open || R.brb ? 'Girar el cartel' : 'Abrir antes de hora', pos: [-2.18, 2.42, 1.7], fn: () => alCartel() };
  if (cat.g.visible && (!R.petted||pz>3.5) && Math.hypot(px - cat.x, pz - cat.z) < 1.5 && !c) return { text: 'Acariciar al gato', pos: [cat.x, 1.4, cat.z], fn: acaricia };
  if(shore)return pondAction();
  { const q = !c && enEsquina(S, px, pz); if (q) return q.album ? { activity: 'album', text: q.fuera ? 'El álbum lo tiene Hogaza' : porLeer(S) ? 'Leer lo que ha escrito Hogaza' : 'Abrir el álbum', pos: q.pos, fn: () => openAlbum() } : { activity: 'foto', text: 'Hacer una foto', pos: q.pos, fn: takePhoto }; }
  if (!c && Math.hypot(px - W.banco.pan, pz - W.banco.z - .7) < (estaAbuela() ? 1.5 : .85)) return { activity: 'banco', text: estaAbuela() ? 'Sentarse con Hogaza' : 'Sentarse un rato', pos: [W.banco.x, 2.2, W.banco.z], fn: banco };
  if(nearbyTree)return harvest();
  if (S.up.fuente && Math.hypot(px - W.fountainPos[0], pz - W.fountainPos[1]) < 2.6) return { text: 'Echar una miga a la fuente', pos: [W.fountainPos[0], 2.3, W.fountainPos[1]], fn: () => { pan.act('give'); sfx('pop'); burst('crumb', W.fountainPos[0], 1.2, W.fountainPos[1], 5); burst('spark', W.fountainPos[0], 1.5, W.fountainPos[1], 8); if (!R.wished) { R.wished = true; addRep(1); ui.toast('Dicen que da suerte.'); } } };
  return null;
}
/** Piezas que valen para un encargo: las del mostrador y la bandeja recién horneada que lleve Pan en las manos. */
const ordHave = (o) => (R.shelf[o.bread]?.length || 0) + (R.carry?.stage === 'baked' && R.carry.id === o.bread && !R.carry.burnt ? R.carry.n : 0);
const ordPay = (o) => o.late ? Math.round(o.pay * 0.5) : o.pay;
const hhmm = (h) => Math.floor(h) + ':' + (h % 1 ? '30' : '00');
// Una cantidad intermedia no cambia el paquete del HUD. El desglose exacto
// se calcula al abrir la agenda y la pizarra.
function orderState(o){
  return o.done?'done':o.out?'out':ordHave(o)>=o.n?'ready':o.late?'late':'pending';
}
function drawOrders() {
  const box=$('#orders'),left=R.orders.filter(o=>!o.done);
  R.orderModes=R.orders.map(orderState); pincha(W.pizarra,left.filter(o=>!o.out));
  if(!left.length){box.replaceChildren();return;}
  const state=['out','ready','late'].find(key=>R.orderModes.includes(key))||'pending';
  const notice={out:'En reparto',ready:'Listo en la pizarra',late:'Fuera de hora'}[state]||
    'Antes de las '+hhmm(Math.min(...left.map(o=>o.by)));
  const count=left.length+(left.length===1?' encargo':' encargos');
  box.innerHTML=`<button class="deliveries ${state}" aria-label="${count} · ${notice}">${deskArt('parcel')}<span>${count}<small>${notice}</small></span></button>`;
}
function watchOrders() {
  let changed=R.orderModes?.length!==R.orders.length;
  for(let i=0;!changed&&i<R.orders.length;i++)changed=orderState(R.orders[i])!==R.orderModes[i];
  if(!changed)return;
  drawOrders();
  for (const o of R.orders) { if (o.out) continue; const rdy = !o.done && ordHave(o) >= o.n; if (rdy && !o.told) { o.told = true; sfx('ding'); ui.toast(`${face(o.who, 'happy')} Ya tienes el encargo de ${NEIGH[o.who].n}: prepáralo en la pizarra de la entrada`, 'gold'); } else if (!rdy) o.told = false; }
}
/** La primera vez que hay un encargo, quien lo pide explica cómo va; después basta un aviso. */
function orderIntro(o, tries = 0) {
  if (!R || R.ended || !R.orders.includes(o)) return; const N = NEIGH[o.who];
  if (S.ordTip) return ui.toast(`${face(o.who)} Hay encargos en la pizarra de la entrada`, 'good');
  if (!canNavigate() || R.zone || R.calma > R.time) { if (tries < 40) setTimeout(() => orderIntro(o, tries + 1), 1500); return; }
  S.ordTip = 1; sfx('page');
  ui.dialog(N.n, [`¡Pan! Te he dejado un encargo en la cuerda: ${o.n} ${BREADS[o.bread].pl}, antes de las ${hhmm(o.by)}.`, `La pizarra de la entrada hace el paquete. Y me lo traes a casa, que se paga mejor y me ahorro el paseo.`], { face: XI.face[o.who], speaker:o.who, friendship:hearts(o.who), byPost:true, onChar: (k) => { if (k % 2) blip(N.pitch); }, onDone: () => save() });
}
function setBrb(on, quiet) { if (R.brb === on) return; R.brb = on; $('#brb').classList.toggle('hide', !on); if (!quiet) sfx(on ? 'place' : 'bell'); }
/** En la pizarra se prepara el pedido: sale del mostrador (o de la bandeja) y Pan se lo lleva a casa de quien lo encargó. */
function takeOrder(o) {
  let need = o.n; const c = R.carry;
  if (c?.stage === 'baked' && c.id === o.bread && !c.burnt) { const take = Math.min(need, c.n); need -= take; S.baked[o.bread] = (S.baked[o.bread] || 0) + take; if (c.n > take) (R.shelf[o.bread] ||= []).push(...Array.from({ length: c.n - take }, () => ({ q: c.q, tone: c.tone || 0, s: 1 }))); }
  if (need > 0) R.shelf[o.bread].splice(-need, need); refreshBaskets(); sfx('stamp'); sfx('pick'); pan.pop(3);
  const h = W.homes[o.who]; if (!h || h.edge) { setCarry(null); return finishOrder(o, false); }
  o.out = true; setCarry({ id: o.bread, n: o.n, stage: 'order', q: 3, o: R.orders.indexOf(o) }); drawOrders();
  if (!R.brb) { setBrb(true, true); R.autoBrb = true; }
  ui.toast(`${face(o.who)} Pedido listo. Llévaselo a casa a ${NEIGH[o.who].n}: sigue la flecha${R.autoBrb ? '. El cartel queda colgado' : ''}`, 'good'); save();
}
const GRACIAS = ['¡A domicilio y todo! Así da gusto. Toma, y quédate con la vuelta.', 'Huele que alimenta. Justo a tiempo: ya tenía la mesa puesta.', '¡Mi pedido! Pasa, pasa… ah, que tienes el horno encendido. Otro día.', 'Calentito todavía. Tu abuela también me lo traía a casa, ¿sabes?'];
function deliverHome(o) {
  const id = o.who, rt = R.routine.find(x => x.nb === id), away = !rt || rt.state === 'out' || R.stroll.some(s2 => s2.nb === id) || R.cust.some(c => c.nb === id);
  setCarry(null); sfx('knock'); pan.act('give');
  if (away) { ui.toast(`Nadie abre en casa de ${NEIGH[id].n}: le dejas el pedido colgado de la puerta`); return finishOrder(o, false, true); }
  const wasBack = rt.state === 'back', st = outStroll(rt, false), h = W.homes[id]; st.ch.yawTo = st.ch.yaw = Math.atan2(pan.x - st.ch.x, pan.z - st.ch.z); st.t = 6; pan.yawTo = Math.atan2(st.ch.x - pan.x, st.ch.z - pan.z);
  talk(st, [o.late ? 'Más vale tarde que nunca. Gracias por acercarte hasta aquí.' : pick(GRACIAS)], () => { st.ch.act('joy'); finishOrder(o, true, true); if (wasBack) { st.home = true; st.to = [h.out[0], h.out[1]]; } });
}
/** Cobra el encargo. En mano hay propina y más cariño; dejado en la pizarra o en la puerta, lo justo. */
function finishOrder(o, inHand, atHome) {
  if (R.carry?.stage === 'order') setCarry(null); const h = W.homes[o.who], at = atHome && h ? [h.out[0], h.out[1]] : [W.boardPos[0], W.boardPos[1]];
  const tip = inHand && !o.late ? Math.max(2, Math.round(o.pay * 0.15)) : 0, pay = ordPay(o) + tip+(atHome&&S.specialty==='viaje'?5:0); o.done = true; o.out = false; S.money += pay; R.today.orders = (R.today.orders || 0) + pay; ui.setMoney(S.money, true); if (!o.late) gainPts(o.who, inHand ? 3 : 2); addRep(o.late ? 2 : o.n + 2 + (inHand ? 2 : 0)); cnt('orders'); if (inHand) cnt('repartos');
  sfx('stamp'); setTimeout(() => sfx('coin'), 160); pan.act('joy'); pan.say('happy', 2); burst('confetti', at[0], 1.6, at[1], 40); ui.float(`+${pay}${tip ? ` <small>propina ${tip}</small>` : ''}`, at[0], 2.2, at[1]);
  ui.toast(`${face(o.who, 'happy')} Encargo de ${NEIGH[o.who].n} entregado${inHand ? ' en mano' : ''}.${o.late ? '' : inHand ? ' +3 ♥' : ' +2 ♥'}`, 'gold'); drawOrders(); save();
}

// ---------- ratos libres: barrer, la oferta del día, charlas y recados ----------
function acaricia() {
  // En su banco se sienta a su lado; si anda siguiendo a alguien, en el suelo.
  const banco = Math.hypot(cat.x + 13.9, cat.z - 7) < .3, cara = banco ? Math.PI / 2 : 0, y = banco ? .47 : .05; cat.ocupado = true;
  mima({ gato: cat.C, banco, sitio: { x: cat.x + Math.cos(cara) * .36, y, z: cat.z - Math.sin(cara) * .36, cara }, fin() { if (!R.petted) { R.petted = true; addRep(1); cnt('pets'); checkLogros(); save(); } }, acaba() { cat.ocupado = false; cat.purr = 4; } });
}
const DIRT_AT = [[0.3, -3.8], [1.5, -3.4], [-0.2, -2.9], [2.4, -3.9], [0.9, -2.5]];
const refreshDirt = () => harina.pon(R ? R.dirt.map(i => [...DIRT_AT[i], i]) : []);
function addDirt() { const free = DIRT_AT.map((_, i) => i).filter(i => !R.dirt.includes(i)); if (!free.length || S.day < 2) return; const i = pick(free); R.dirt.push(i); R.clean = false; harina.derrama(...DIRT_AT[i], i); harina.sube(); burst('flour', DIRT_AT[i][0], 0.4, DIRT_AT[i][1], 14); }
function sweep() {
  const n = R.dirt.length;
  barrer({
    fin() { craftMark(S, 'barrer'); cnt('sweeps', n); R.dirt.length = 0; swept(n); },
    acaba(k) {
      if (!R.dirt.length) return refreshDirt();
      // A medias también cuenta: quedan las manchas que sigan ahí, y si solo se han movido, la más cercana.
      const quedan = R.dirt.filter(i => harina.queda(...DIRT_AT[i]) > 9); if (!quedan.length) { const l = harina.calle(); if (l) quedan.push(DIRT_AT.map((p, i) => [Math.hypot(p[0] - l.x, p[1] - l.z), i]).sort((a, b) => a[0] - b[0])[0][1]); }
      R.dirt = quedan; if (k > .3 && quedan.length < n) { cnt('sweeps', n - quedan.length); swept(n - quedan.length); } else save();
    },
  });
}
function swept(n) {
  addRep(n); ui.float('♥'.repeat(Math.min(3, n)), pan.x, 1.9, pan.z, 'heart');
  if (!R.dirt.length && !R.clean) { R.clean = true; setTimeout(() => ui.toast('El obrador, como una patena: a la gente se le va la mano con las propinas', 'good'), 1500); } save();
}

/** ¿Aún humea? Dura hora y media desde que se deja en la cesta. */
const humea = (l) => !!l && !l.old && !l.burnt && l.h != null && R.time - l.h < 95;
const precioOferta = (id, reclamo) => dealPrice(S, { antojo: R.antojo, fair: R.fair, oferta: reclamo ? id : null, reclamo }, id, {}, priceOf, toqueK);
/** La pizarra de la entrada, al día: la oferta si ya la hay y, si no, lo que toca hoy. */
function pintaPizarra() {
  const T = S.tiza, mia = R.oferta && T?.dia === S.day && T.id === R.oferta ? T : null, rec = R.reclamo || 'rebaja';
  escribe(W.pizarra, { dia: S.day, sem: DIAS[(S.day - 1) % 7], cielo: R.weather, antojo: R.antojo, notas: R.notas, ayer: T?.dia === S.day - 1 && BREADS[T.id] ? T.id : null, oferta: R.oferta ? { id: R.oferta, rec, antes: precioOferta(R.oferta), precio: precioOferta(R.oferta, rec), trazos: mia?.l } : null });
}
// Quien entra pasa por delante: la mira y, si está pintada a mano, algo dice.
const DE_TIZA = { lana: 'Qué mano con la tiza. Te la cambio por un gorro.', tejo: 'Hmf. Lo has pintado tú. Se nota. Está bien.', brinco: '¡Lo he visto corriendo y he vuelto para atrás!', charca: 'Se me ha hecho la boca charca. Croac.', pua: 'Yo también pinto. Pero en las paredes.', zarza: 'Te la compro. La pizarra, no el pan.', ulular: 'El trazo tiembla un poco. No lo corrija.' }, DE_PASO = ['¿Eso lo has pintado tú?', 'Iba de largo y me ha parado el dibujo.', 'En casa pintan igual. Es un cumplido.', 'He entrado por la pizarra.'];
function miraPizarra(c) {
  if (!c.visto) c.visto = c.ch.lookAt = { x: W.boardPos[0], z: W.boardPos[1] }; if (c.leida || c.ch.z > 1.7) return; c.leida = 1; if (c.olor || S.tiza?.dia !== S.day || !S.tiza.l?.length || (R.today.tiza || 0) >= 3) return;
  c.tiza = 1; R.today.tiza = (R.today.tiza || 0) + 1; say(c, c.nb ? DE_TIZA[c.nb] : DE_PASO[(S.day + R.today.tiza) % DE_PASO.length], 2300); c.ch.say('happy', 1.6); W.pizarra.salto = 1;
}
function openOferta() {
  if (mode !== 'play' || ocupada() || R.carry) return;
  if (R.oferta) { const mia = S.tiza?.dia === S.day && S.tiza.id === R.oferta ? S.tiza : S.tiza = { dia: S.day, id: R.oferta, rec: R.reclamo || 'rebaja', l: [] }; return oferta({ lista: [R.oferta], dia: S.day, rec: R.reclamo || 'rebaja', cesta: () => 0, precio: precioOferta, retoca: mia.l || [], pon(q) { S.tiza.l = q.l; save(); }, acaba: pintaPizarra }); }
  const lista = BREAD_ORDER.filter(id => S.recipes.includes(id) && (id !== 'rosca' || S.fiesta)), llena = lista.slice().sort((a, b) => (R.shelf[b]?.length || 0) - (R.shelf[a]?.length || 0))[0];
  oferta({
    lista, dia: S.day, antojo: R.antojo, rec: S.tiza?.rec, sel: R.shelf[llena]?.length ? llena : R.antojo || lista[0], cesta: id => R.shelf[id]?.length || 0, precio: precioOferta,
    pon(q) {
      R.oferta = q.id; R.reclamo = q.rec; S.tiza = { dia: S.day, ...q }; for (let i = 0; i < (q.rec === 'rebaja' ? 2 : 1); i++) R.spawns.push({ t: Math.min(T_LAST - 12, R.time + 6 + i * 40 + Math.random() * 60), seed: S.day * 100 + 80 + i, want: q.id });
      R.spawns.sort((a, b) => a.t - b.t); cnt('ofertas'); pintaPizarra(); refreshBaskets(); save();
    },
    acaba(d) { if (!d) pintaPizarra(); },
  });
}

const RECADOS = ['que le guardo sitio en la partida de dominó', 'que ya tengo sus tomates', 'que el jueves hay ensayo de la charanga', 'que le debo una y no se me olvida', 'que se dejó el paraguas en mi casa'];
/** Un vecino que se queda en el mostrador tras comprar: cuenta algo, da una pista de algo que brilla o pide un recado. */
function lingerChat(c) {
  if (S.pistas?.[c.nb] === 1) { ui.unanchor(c.bub); c.bub = null; c.t = 0; return devuelvePrenda(c); }
  const N = NEIGH[c.nb]; ui.unanchor(c.bub); c.bub = null; c.t = 0; R.chatted[c.nb] = true; let after = null, lines;
  const others = NEIGH_ORDER.filter(id => id !== c.nb && S.met[id]), free = W.findMesh.findIndex(m => !m.visible), x = Math.random();
  if (x < 0.34 && !R.recado && others.length) { const to = pick(others), what = pick(RECADOS); lines = [`¿Me haces un favor, Pan? Si ves a ${NEIGH[to].n}, dile ${what}.`, 'Cuando te pille de paso, sin prisa. ¡Te debo una!']; after = () => { R.recado = { from: c.nb, to, what }; ui.toast(`${face(to)} Recado para ${NEIGH[to].n}: díselo cuando le veas, en el mostrador, de paseo o en su casa`, 'good'); }; }
  else if (x < 0.68 && free >= 0) { const used = R.finds.map(f => f.x + ',' + f.z), sp = pick(W.findSpots.filter(p => !used.includes(p[0] + ',' + p[1]))); lines = [pick(['Viniendo para acá he visto brillar algo en el suelo. Yo no me agacho, que luego no me levanto.', 'Por cierto: algo relucía ahí fuera, entre la hierba. Igual es tuyo.', 'Se le ha debido de caer algo a alguien por la plaza. Brillaba. Ve a mirar cuando puedas.'])]; after = () => { if (!sp) return; W.findMesh[free].visible = true; W.findMesh[free].position.set(sp[0], 0.35, sp[1]); R.finds.push({ x: sp[0], z: sp[1], i: free }); ui.toast('Algo brilla por el pueblo: ve a mirar cuando tengas un rato', 'good'); }; }
  else lines = [pick(N.charla)];
  talk(c, lines, () => { gainPts(c.nb, 1); sfx('heart'); ui.float('♥', c.ch.x, 2.4, c.ch.z, 'heart'); c.ch.act('joy'); cnt('charlas'); after?.(); c.st = 'served'; c.t = 0.6; save(); });
}
function recadoDone(nb, who) {
  const r = R.recado; if (!r || r.to !== nb || ui.dialogOpen && false) return; R.recado = null; gainPts(r.to, 2); gainPts(r.from, 2); S.money += 6; ui.setMoney(S.money, true); cnt('recados'); sfx('heart'); sfx('coin');
  if (who?.ch) { emote(who.pos || [who.ch.x, 2.1, who.ch.z], '!'); who.ch.act('joy'); }
  ui.toast(`${face(nb, 'happy')} Recado dado: «${NEIGH[r.from].n} dice ${r.what}». +2 ♥ con cada uno y 6 de propina`, 'gold'); save();
}
// ---------- la firma ----------
const SIN_ESCENA = TEST && !Q.has('score') && !Q.has('tomas');
/** Lo bien que corta ya la mano: a los cuarenta tajos sale sola. */
const pulso = () => Math.min(1, .6 + .4 * (S.cnt.tajos || 0) / 40);
function corta(c) {
  const listo = () => { c.scored = true; c.score = pulso(); cnt('tajos'); earnStamp(S,R,'score'); craftMark(S,'score'); };
  const liso = !FIRMADOS.includes(c.id);
  if (!liso && !firmaVale(S.firma)) {
    if (SIN_ESCENA) { listo(); return useOven(); }
    mode='knead';nav.cancel();pan.goto=null;keys.clear();ui.prompt(null);document.body.classList.add('kneading');pan.carryAnchor.visible=false;
    K={firma:true,chef:firmar({pan,gente:()=>R.cust.filter(x=>['wait','find','toSlot','linger'].includes(x.st)).map(x=>x.ch),fin:t=>{
      document.body.classList.remove('kneading');mode='play';K=null;frame.snap=true;S.firma=t;firma(t);firmarTejado(1);pan.carryAnchor.visible=true;listo();save();useOven();
    }})};
    return;
  }
  if (TEST && SIN_ESCENA) { listo(); return useOven(); }
  // La bandeja se corta en las manos, de carrerilla.
  const tray = pan.carryAnchor.children.find(o => o.userData.punto), n = c.n, dura = .62 - .36 * (pulso() - .6) / .4, v = new THREE.Vector3();
  busyCut = zas(tray, (i, n) => { pan.carryAnchor.getWorldPosition(v); return [v.x + ((i % 3) - 1) * .22, v.y + .16, v.z + (i > 2 ? .1 : -.1)]; }, { n, dura, remate: liso && remate(c.id) }); pan.act(liso ? 'toss' : 'chop'); busyCut.c = c; busyCut.listo = listo;
}
let busyCut = null;

function goHome(inside) { travel(inside ? 'home' : null); }
function welcomePatch(zone){
  const fresh=!S.paseos?.[zone];(S.paseos??={})[zone]??=S.day;
  const count=countPatches(S),btn=$('#trail'),place=places[zone];
  for(const key of tours)W.home.badges[key].visible=!!S.paseos[key];
  W.home.mobile.visible=count===5;
  btn.innerHTML=`<img src="${patchURL(zone)}" alt=""><span><b>${place.title}</b><small>Explorar · ${count}/5</small></span><i>›</i>`;
  btn.style.setProperty('--local',place.color);
  btn.setAttribute('aria-label','Explorar '+place.title+' · '+count+' parches de 5');
  btn.classList.toggle('stitched',fresh);
  if(fresh){
    sfx('stamp');
    if(count===5)ui.toast('¡Cinco parches! Un sol de latón para tu ventana.','good');
    save();
  }
}
function openTrail(){
  if(!canNavigate()||!R.zone)return;
  const place=places[R.zone],marks=R.zone==='home'?W.home.st:W.zones[R.zone].st;
  const opts=Object.entries(place.actions).filter(([id])=>id!=='colmena'||W.hive.visible);
  const el=ui.modal(`<button class="x" aria-label="Cerrar">✕</button>
    <header><img src="${patchURL(R.zone)}" alt=""><div><small>Paseos por Migas · Día ${S.paseos[R.zone]}</small><h2>${place.title}</h2><p>${place.tip}</p></div></header>
    <nav>${opts.map(([id,n])=>`<button class="btn sm" data-stroll="${id}">${n}</button>`).join('')}</nav>
    ${scrapbook(S)}
    <footer><button class="btn sm" data-atlas>Ver mapa</button><button class="btn sm main" data-stroll="salir">Volver a la calle</button></footer>`,'paper trails');
  el.querySelector('.x').onclick=()=>ui.closeModal();
  el.querySelector('[data-atlas]').onclick=()=>nav.map(S);
  for(const btn of el.querySelectorAll('[data-stroll]'))btn.onclick=()=>{
    const activity=btn.dataset.stroll,[x,z]=marks[activity];ui.closeModal();
    nav.walk({x,z:activity==='muela'?z+1.06:z,activity});sfx('tick');
  };
  sfx('page');
}
const zoneCh = {};
// Los interiores viven lejos del pueblo. Solo se pintan estando dentro: a ras
// de suelo, la cámara suelta los vería asomar por detrás de las casas.
const CAPAS = { home: 3, fonda: 4, molino: 5, rio: 6, huerta: 7 }, PUEBLO = 8, lejanos = []; let lejos = null;
/** La zona a la que pertenece un punto apartado del pueblo. */
const zonaDe = (x, z) => Object.keys(CAPAS).reduce((m, k) => { const [a, b] = W.zones[k].enter, d = Math.hypot(x - a, z - b); return d < m[1] ? [k, d] : m; }, [null, 1e9])[0];
function aparta() {
  const b = new THREE.Box3(), c = new THREE.Vector3(), guarda = (o, k) => { lejanos.push({ o, k }); };
  for (const o of scene.children) {
    b.setFromObject(o); if (b.isEmpty()) continue; b.getCenter(c); if (c.y < -9) continue;
    // Las siembras del pueblo no se recortan solas: desde una zona, ni se miran.
    if (Math.abs(c.x) < 45 && c.z < 45) { o.traverse(q => { if (q.isInstancedMesh && !q.frustumCulled && q.layers.mask === 1) q.layers.set(PUEBLO); }); continue; } const k = zonaDe(c.x, c.z);
    if (o.bounds) { o.zona = k; continue; }
    // Un grupo con lámpara no se apaga entero: cambiar el número de luces obliga a rehacer los sombreadores.
    let luz = o.isMesh; o.traverse(q => { luz ||= q.isLight; });
    if (luz) o.traverse(q => { if (q.isMesh && q.layers.mask === 1) q.layers.set(CAPAS[k]); }); else guarda(o, k);
  }
  for (const [g, k] of [[W.home.trophies, 'home'], [W.home.g, 'home'], [W.fonda?.g, 'fonda'], [W.molino.g, 'molino']]) if (g && !lejanos.some(l => l.o === g)) guarda(g, k); acerca(null);
}
function acerca(z) { lejos = z; zonaALaVista(z); for (const l of [camera.layers, sun.shadow.camera.layers]) l[z ? 'disable' : 'enable'](PUEBLO); for (const [k, n] of Object.entries(CAPAS)) for (const l of [camera.layers, sun.shadow.camera.layers]) l[k === z ? 'enable' : 'disable'](n); for (const { o, k } of lejanos) o.visible = k === z; for (const [k, l] of Object.entries(zoneCh)) for (const c of l) c.root.visible = k === z; }
/** La vitrina: cada pan de la libreta en su blonda, más hecho cuanto más se domina. */
function llenaVitrina() {
  const T = W.home.trophies; releaseSprinkles(T); for (const b of [...T.children]) { b.userData.punto?.suelta(); b.removeFromParent(); }
  BREAD_ORDER.forEach((id, i) => { if (!S.recipes.includes(id)) return; const b = makeBread(id), m = mastery(id); b.scale.setScalar(.90); b.position.set(...enVitrina(i)); b.rotation.y = (i * 2.4) % .9 - .45; b.userData.i = i; T.add(b); if (m < 3) (b.userData.punto = conPunto(b, [.10, .55, .80][m])); });
  cuentas(W, BREAD_ORDER.map(id => S.recipes.includes(id) ? mastery(id) : -1));
}
function travel(to, after) {
  if (mode !== 'play') return;
  if (to && !W.hogar && (to === 'home' || to === 'fonda')) return void abreHogar(W).then(() => travel(to, after), () => ui.toast('La puerta se ha atascado. Prueba otra vez.'));
  if (to === 'molino' && !W.campo) return void abreMolino(W).then(() => travel(to, after), () => ui.toast('La cancela se ha atascado. Prueba otra vez.'));
  nav.cancel(); pan.goto=null; pan.vx=pan.vz=0; mode = 'move'; ui.prompt(null); const from = R.zone;
  if (from === 'molino') dejaHoz(), callaTejo();
  cambia(() => {
    R.zone = to; R.inHome = !!to; $('#hud').classList.toggle('away',!!to);
    $('#goal').title=to?'Agenda de hoy':'Agenda de hoy (I)';
    if (to) {
      const Z = W.zones[to]; if (!R.brb && !miga) { toggleBrb(); R.autoBrb = true; } pan.x = Z.enter[0]; pan.z = Z.enter[1]; pan.yaw = pan.yawTo = Z.enter[2]; cam.zoomTo = cam.zoom = Z.zoom;
      if (to === 'home') { applyHomePos(); hojas(W, S.ratos?.planta || 0); W.home.luz(R.rato === 'lampara' ? 1 : 0); W.home.retrato.rotation.z = R.rato === 'cuadro' ? 0 : .13; cuelgaFoto(W, S.foto); for (const id of MUE_ORDER) W.home.fur[id].visible = !!S.home[id]; llenaVitrina(); }
      else if (Z.npc && !zoneCh[to]) { const nb = to === 'fonda' ? 'charca' : 'tejo', ch = makeChar(NEIGH[nb].look); ch.root.position.y=to==='fonda'?.52:walkingHeight(Z.npc[0],Z.npc[1],to); ch.x = Z.npc[0]; ch.z = Z.npc[1]; ch.yaw = ch.yawTo = Z.npc[2]; scene.add(ch.root); zoneCh[to] = [ch]; if (to === 'fonda') [0, 3].forEach((si, k) => { const g = makeChar(randomLook(40 + k * 7)); const st = W.fondaSeats[si]; g.x = st[0]; g.z = st[1]; g.yaw = g.yawTo = st[2]; g.sit=true;g.seatHeight=.43;g.root.position.y=.1;scene.add(g.root);zoneCh[to].push(g); }); }
      if (to === 'fonda') W.fondaPizarra.pinta(cartaFonda());
      if (Z.npc) comoVa(zoneCh[to][0], to === 'fonda' ? 'charca' : 'tejo', S);
    } else { const Z = W.zones[from]; if (R.autoBrb && R.brb) toggleBrb(); R.autoBrb = false; pan.x = Z.back[0]; pan.z = Z.back[1]; pan.yaw = pan.yawTo = Z.back[2]; cam.zoomTo = cam.zoom = 0.72; }
    frame.snap = true; mode = 'play'; const nuevo = to && !S.paseos?.[to]; if(to)welcomePatch(to); if (TOMAS && !reduced()) { abreTapa(W, to); if (to && (nuevo || (R.vistos ||= {})[to] !== S.day)) { (R.vistos ||= {})[to] = S.day; llega(to, nuevo); } } after?.();
  }, {dir:(W.zones[to||from]?.back?.[0]??0)<0?-1:1,vel:1.25});
}
/** Lo que hay escrito hoy en la pizarra de la fonda. */
const cartaFonda = () => { const t = R.today, tides = R.air.rule === 'tide' && !t.dinner; return { guiso: [t.guiso, t.dinner, t.soup].filter(Boolean)[0] || 'Potaje, pan y flan', precio: 8, busca: { id: R.fondaWant, n: BREADS[R.fondaWant].pl }, lonja: R.wd === 4, marea: tides }; };
/** La olla de Charca: vender, traer una bandeja y comer, todo en la barra. */
function openFonda() {
  const c = R.carry, t = R.today, ch = zoneCh.fonda?.[0], tray = c && c.stage === 'baked' && !c.burnt && (c.id !== 'rosca' || S.fiesta); if (!ch) return;
  const tides = R.air.rule === 'tide' && !t.dinner, openPort = tides && R.time >= 840 && R.time < 1080, pay = tray ? Math.round(priceAt(c.id, 1) * c.n * .9 * (bond('charca', 5) ? 1.2 : 1) * (c.id === R.fondaWant ? 1.5 : 1)) : 0, boat = tray ? Math.round(priceAt(c.id, 1) * c.n * 1.35) + 4 : 0;
  const last = Object.keys(R.shelf).find(id => !BREADS[id].sweet && R.shelf[id].some(b => b.old && !b.burnt)), kf = fishK(), gana = (n) => { S.money += n; S.total.earned += n; ui.setMoney(S.money, true); }; sfx('bell');
  olla({
    ch, gente: zoneCh.fonda.slice(1), estacion: Math.floor(((S.day - 1) % 28) / 7), sabidos: S.guisos ||= {}, lonja: R.wd === 4, carta: cartaFonda(), comida: () => !!R.fed,
    bandeja: tray ? { id: c.id, n: c.n, tone: c.tone, finish: c, pay, quiere: c.id === R.fondaWant, barca: openPort ? boat : 0 } : null, ayer: last && !t.soup ? last : null,
    lista: () => bagIds().map(id => ({ id, n: bagN(id), p: sellPrice(id, kf(id)) })),
    echa(id) { const p = sellPrice(id, kf(id)); take(id, 1); gana(p); t.zurron = (t.zurron || 0) + p; return p; },
    vende(port) {
      const p = port ? boat : pay;
      if (tides && !t.dinner && R.time < 1080) { t.dinner = (port ? 'Sardinas del puerto con ' : 'Guiso de la plaza con ') + BREADS[c.id].n.toLowerCase(); if (!port) { gainPts('charca', 2); S.ing.harina = (S.ing.harina || 0) + 2; } }
      gana(p); t.reparto = (t.reparto || 0) + p; S.total.sold += c.n; S.baked[c.id] = (S.baked[c.id] || 0) + c.n; gainPts('charca', 1); addRep(c.n); setCarry(null); checkLogros(); save(); return p;
    },
    sopa() { const st = R.shelf[last], i = st.findIndex(b => b.old && !b.burnt); if (i < 0) return; st.splice(i, 1); refreshBaskets(); t.soup = 'Sopa de ' + BREADS[last].n.toLowerCase() + ' de ayer'; gainPts('charca', 2); save(); },
    come() { if (S.money < 8) return false; S.money -= 8; t.spent += 8; R.fed = true; ui.setMoney(S.money, true); save(); return true; },
    sirve({ n, clave, todo }) {
      const nuevo = !!clave && !S.guisos[clave], antes = R.fed, pts = (nuevo ? 3 : 0) + (t.guiso ? 0 : 1), extra = todo && !t.todo ? 10 : 0; if (nuevo) { S.guisos[clave] = S.day; cnt('guisos'); } if (extra) { t.todo = true; gana(extra); t.zurron = (t.zurron || 0) + extra; } if (pts) gainPts('charca', pts); t.guiso = n; R.fed = true; cnt('ollas'); checkLogros(); save(); return { pts, extra, nuevo, comida: !antes };
    },
    acaba() { W.fondaPizarra.pinta(cartaFonda()); checkLogros(); save(); },
  });
}
function openMolino() {
  const Z = W.zones.molino, casa = [...Z.npc];
  sacos({
    ch: zoneCh.molino[0], precio: (id) => Math.round(ingPrice(id) * 10 * .75), tiene: (id) => S.ing[id] || 0, dinero: () => S.money, molido: () => !!R.milled && !S.gavillas, muele: useMill,
    paga(id, p) { S.money -= p; R.today.spent += p; S.sup.tejo = (S.sup.tejo || 0) + p; ui.setMoney(S.money, true); },
    llega(id, n) { S.ing[id] = (S.ing[id] || 0) + n; if (n > 10) cnt('aupa'); gainPts('tejo', 1); save(); },
    acaba() { const c = zoneCh.molino[0]; Object.assign(c, { x: casa[0], z: casa[1], yaw: casa[2], yawTo: casa[2] }); c.root.position.set(c.x, 0, c.z); pan.z = Math.max(pan.z, -2.2); },
  });
}
/** Con viento, las gavillas del carro van a las aspas: rinden más y no hay que empujar. */
function daleDeComer() {
  const ch = zoneCh.molino?.[0], Z = W.zones.molino; if (!ch || !(S.gavillas > 0)) return;
  aspas({ ch, n: S.gavillas,
    entra() { S.gavillas--; S.ing.harina = (S.ing.harina || 0) + 4; S.recien = (S.recien || 0) + 4; },
    fin(n, bien) { cnt('milled'); if (bien) craftMark(S, 'molino'); ui.toast(iimg('harina') + ` +${n * 4} de harina`, 'good'); },
    acaba() { Object.assign(ch, { x: Z.npc[0], z: Z.npc[1], yaw: Z.npc[2], yawTo: Z.npc[2] }); ch.root.position.set(ch.x, 0, ch.z); carga(W, S.gavillas); ponRecien(); save(); },
  });
}
function useMill(type='harina'){
    if(type!=='integral')type='harina';
    // La gavilla de Tejo, una al día; las demás salen del carro.
    const suya=!R.milled,mias=Math.min(suya?2:3,S.gavillas||0),ch=zoneCh.molino?.[0];
    if(!suya&&!mias)return;
    const haces=[...(suya?[{de:()=>[ch?ch.x-.2:W.zones.molino.npc[0],1.0,ch?ch.z+.2:W.zones.molino.npc[1]],sale(){ch?.act('toss');if(ch&&novato('suya',2))comenta(ch,'Hmf. <b>La primera la pongo yo.</b>');}}]:[]),
      ...Array.from({length:mias},(_,i)=>({de:()=>huecoCarro(W,(S.gavillas||0)-1-i).toArray(),sale(){carga(W,(S.gavillas||0)-1-i);golpeCarro(W,1.6);}}))];
    let hecho=false;
    muele({integral:type==='integral',centro:W.zones.molino.st.muela,haces,acaba(){if(!hecho)carga(W,S.gavillas||0);},fin(por){
      if(hecho)return;hecho=true;
      const n=por*haces.length;
      if(por===3)craftMark(S,'molino');
      if(suya)R.milled=true;S.gavillas=(S.gavillas||0)-mias;carga(W,S.gavillas);S.ing[type]=(S.ing[type]||0)+n;S.recien=(S.recien||0)+n;ponRecien();cnt('milled');
      if(S.day===4&&R.today.visit?.choice===1){R.today.ribbon=true;ui.toast(face('tejo','happy')+' ¡Encontré el retal de Lana entre los sacos!','good');}
      ui.toast(iimg(type)+' +'+n+' de '+ING[type].n.toLowerCase(),'good');save();
    }});
}
// ---------- el aspecto: armario en casa y «La Percha» en la plaza ----------
// Cada prenda: [id, nombre, color de la muestra, precio]. Lo de precio 0 viene de casa.
const WEAR = {
  pelo: { n: 'Peinado', who: 'pan', items: [['melena', 'Melena', '#33211c', 0], ['media', 'Media melena', '#33211c', 60], ['recogido', 'Moño alto', '#33211c', 80], ['coletas', 'Dos coletas', '#33211c', 80]] },
  barba: { n: 'Barba', who: 'isart', items: [['corta', 'Barba corta', '#7a5238', 0], ['bigote', 'Bigote', '#7a5238', 40], ['nada', 'Afeitado', '#f1c9a8', 40]] },
  tinte: { n: 'Color del pelo', items: [['castano', 'Castaño', '#33211c', 0], ['negro', 'Azabache', '#17110f', 50], ['cobre', 'Cobrizo', '#8a3f22', 70], ['miel', 'Miel', '#b9843f', 70], ['fresa', 'Fresa', '#d9627a', 120], ['plata', 'Plata', '#b9b3b0', 120]] },
  head: { n: 'En la cabeza', items: [['diadema', 'Diadema de Pan', '#d52f34', 0], ['nada', 'Sin adorno', '#f4e6c8', 0], ['gorro', 'Gorro de obrador', '#fffdf7', 0], ['panuelo', 'Pañuelo rojo', '#e2664f', 45], ['gorra', 'Gorra beige', '#d8c4a0', 45], ['boina', 'Boina', '#3d3550', 60], ['paja', 'Sombrero de paja', '#e9cf8f', 90], ['flor', 'Flor', '#ff9ac1', 35], ['lazo', 'Lazo', '#ff7b9c', 35]] },
  gafas: { n: 'Gafas', items: [['nada', 'Sin gafas', '#f4e6c8', 0], ['redondas', 'Redondas', '#e9dcc2', 50], ['rojas', 'De pasta roja', '#c9455a', 50]] },
  peto: { n: 'El peto', items: [['denim', 'Vaquero', '#5f8fc4', 0], ['marino', 'Azul marino', '#34466b', 0], ['mostaza', 'Mostaza', '#d9a441', 60], ['verde', 'Verde huerto', '#6fa878', 60], ['frambuesa', 'Frambuesa', '#c9556b', 80], ['carbon', 'Carbón', '#4a4654', 80], ['lila', 'Lila', '#a58bc9', 80]] },
  tee: { n: 'La camiseta', items: [['crema', 'Crema', '#fbf3e3', 0], ['menta', 'Menta', '#bfe6d8', 30], ['rosa', 'Rosa', '#ffc2c8', 30], ['cielo', 'Cielo', '#bcdcf2', 30], ['rayas', 'De rayas', '#e2664f', 50]] },
  zap: { n: 'Zapatillas', items: [['blancas', 'Blancas', '#fdf8ee', 0], ['rojas', 'Rojas', '#e2664f', 35], ['menta', 'Menta', '#8fd0bd', 35], ['mostaza', 'Mostaza', '#e8b23c', 35], ['negras', 'Negras', '#3a3440', 35]] },
};
const WEAR_ORDER = ['pelo', 'barba', 'tinte', 'head', 'gafas', 'peto', 'tee', 'zap'];
const isI = () => S.hero === 'isart';
const wearDef = (slot) => ({ pelo: 'melena', barba: 'corta', tinte: 'castano', head: isI() ? 'gorro' : 'diadema', gafas: isI() ? 'redondas' : 'nada', peto: isI() ? 'marino' : 'denim', tee: 'crema', zap: 'blancas' }[slot]);
/** Lo que no le pega a cada cual: Isart no va sin nada en la cabeza ni con flor o lazo. */
const wearFits = (slot, id) => !(isI() && slot === 'head' && ['diadema', 'nada', 'flor', 'lazo'].includes(id));
const wearItems = (slot) => WEAR[slot].items.filter(it => wearFits(slot, it[0]));
const wearSlots = () => WEAR_ORDER.filter(sl => !WEAR[sl].who || WEAR[sl].who === (S.hero || 'pan'));
const wearOwn = (slot, id) => { const it = WEAR[slot].items.find(x => x[0] === id); return !it || it[3] === 0 || id === wearDef(slot) || !!S.own?.[slot + ':' + id] || S.look?.[slot] === id; };
const wearing = (slot, k = S.look || {}) => { const id = k[slot]; return id && WEAR[slot].items.some(x => x[0] === id) && wearFits(slot, id) ? id : wearDef(slot); };
function panLook(k = S.look || {}) {
  const w = (slot) => wearing(slot, k), col = (slot) => WEAR[slot].items.find(x => x[0] === w(slot))[2], tin = col('tinte'), acc = w('head');
  const beardC = w('tinte') === 'castano' ? '#7a5238' : tin;
  return { ...(isI() ? ISART_LOOK : PAN_LOOK), key: isI() ? `isart|${w('barba')}|${beardC}` : 'pan', peto: col('peto'), tee: w('tee') === 'rayas' ? '#fbf3e3' : col('tee'), stripes: w('tee') === 'rayas', acc: acc !== 'nada' ? acc : null, glasses: w('gafas'), shoe: col('zap'), hair: w('pelo'), hairC: tin, beard: w('barba'), beardC, browC: w('tinte') === 'castano' ? '#5e3d28' : tin };
}
function rebuildPan(k) { const n = makeChar(panLook(k)); pan.morral.quita();
  pan.carryAnchor.clear();
  releaseCharacter(pan);
  // Cambia el cuerpo entero, pero no dónde está ni lo que hacía.
  const { x, z, yaw, yawTo, action, at, posture, lookAt, speed, carry } = pan; Object.assign(pan, n, { x, z, yaw, yawTo, action, at, posture, lookAt, speed, carry }); pan.morral = morral(pan); scene.add(pan.root); see.m.value = ['gorro', 'gorra', 'paja', 'boina'].includes(pan.L.acc) ? 1.05 : 0.15; if (R) setCarry(R.carry); }
/** Armario (en casa: ponerse lo que se tiene) y tienda (en La Percha: probarse y comprar). */
let fittingRoom=null;
function openWardrobe(keep, shop = false, slotSel = null, tryOn = null) {
  if(!keep){
    fittingRoom={camera:{zoomTo:cam.zoomTo,pitchTo:cam.pitchTo},yaw:pan.yawTo,look:pan.lookAt};
    pan.yawTo=.13;
    pan.lookAt=null;
  }
  cam.pitchTo=.55;
  if (!keep) sfx(shop ? 'bell' : 'page'); pan.goto = null; cam.zoomTo = .31; S.own ||= {};
  const slots = wearSlots(), slot = slots.includes(slotSel) ? slotSel : slots[0], T = tryOn || {}, look = { ...S.look, ...T };
  const pend = Object.entries(T).filter(([sl, id]) => !wearOwn(sl, id)), total = pend.reduce((a, [sl, id]) => a + WEAR[sl].items.find(x => x[0] === id)[3], 0);
  const sh = ui.modal(`<button class="x" aria-label="Cerrar">✕</button>
    <div class="mirror"><h2>${shop ? 'La Percha' : 'El armario'}</h2>
      <button id="turn-look" title="Girar un cuarto de vuelta · Q / E">
        <svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15C-1 13 0 6 12 6S25 13 14 15M17 11l-4 4 5 3"/></svg>Girar
      </button>
    </div><div class="sub">${shop ? `Pruébate lo que quieras: no cuesta nada mirar. Llevas ${S.money} ${coin}` : 'Lo que ya es tuyo. Lo demás se compra en La Percha, el puesto de la plaza.'}</div>
    <div class="wtabs">${slots.map(sl => `<button class="wt ${sl === slot ? 'on' : ''}" data-sl="${sl}">${sl === 'tinte' && isI() ? 'Color de la barba' : WEAR[sl].n}${pend.some(p => p[0] === sl) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>
    <div class="ropa scroll">${wearItems(slot).map(([id, n, c, p]) => { const own = wearOwn(slot, id), on = wearing(slot, look) === id; return `<button class="rp ${on ? 'on' : ''} ${own ? '' : shop ? 'buy' : 'lock'}" data-id="${id}" ${own || shop ? '' : 'disabled'}><i style="background:${c}"></i><b>${n}</b>${own ? (on ? '<small>puesto</small>' : '') : `<small>${p} <span class="coin sm"></span></small>`}</button>`; }).join('')}</div>
    ${shop ? `<div class="wfoot">${pend.length ? `<span>${pend.length === 1 ? 'Una prenda nueva' : pend.length + ' prendas nuevas'}: <b>${total}</b> ${coin}</span><button class="btn main" id="w-buy" ${S.money < total ? 'disabled' : ''}>${S.money < total ? `Te faltan ${total - S.money}` : 'Me lo llevo puesto'}</button>` : '<span>Arrastra a tu personaje para girarlo.</span>'}</div>` : ''}`, 'paper side');
  const m = sh.parentElement; m.style.background = 'none'; m.style.backdropFilter = 'none'; m.style.placeItems = 'center end'; if (keep) sh.style.animation = 'none';
  const rotate=(dir=1)=>{
    if(pan.action==='spin'||pan.action==='joy')pan.action=null;
    pan.yawTo+=dir*Math.PI/2;
    sfx('tick');
  };
  sh.querySelector('#turn-look').onclick=()=>rotate();
  const restore=()=>{
    m.style.background=m.style.backdropFilter=m.style.placeItems='';
    fittingRoom.stopDrag?.();
    Object.assign(cam,fittingRoom.camera);
    pan.yawTo=fittingRoom.yaw;
    pan.lookAt=fittingRoom.look;
    fittingRoom=null;
  };
  ui.onClose = () => { restore(); if (pend.length) { rebuildPan(); ui.toast('Lo que no has comprado vuelve a la percha'); } };
  const again = (sl, t) => { ui.onClose = null; openWardrobe(true, shop, sl, t); };
  sh.querySelector('.wt.on')?.scrollIntoView({block:'nearest',inline:'nearest'});
  sh.querySelector('.x').onclick = () => ui.closeModal(); sh.querySelectorAll('.wt').forEach(b => b.onclick = () => { sfx('tick'); again(b.dataset.sl, T); });
  sh.querySelectorAll('.rp:not(.lock)').forEach(b => b.onclick = () => {
    const id = b.dataset.id, t = { ...T }; if (wearOwn(slot, id)) { delete t[slot]; S.look[slot] = id; save(); } else t[slot] = id;
    rebuildPan({ ...S.look, ...t }); pan.pop(4); pan.act(wearOwn(slot, id) ? 'joy' : 'spin'); pan.say('happy', 1.5); sfx('pop'); burst('spark', pan.x, 1.4, pan.z, 10); again(slot, t);
  });
  const buy = sh.querySelector('#w-buy'); if (buy) buy.onclick = () => { if (S.money < total) return sfx('no'); S.money -= total; R.today.spent += total; for (const [sl, id] of pend) { S.own[sl + ':' + id] = 1; S.look[sl] = id; } ui.setMoney(S.money, true); cnt('prendas', pend.length); rebuildPan(); pan.act('spin'); setTimeout(() => pan.act('joy'), 800); pan.say('wow', 2); sfx('buy'); sfx('fanfare'); burst('confetti', pan.x, 2, pan.z, 50); save(); checkLogros(); again(slot, {}); };
  ui.onKey = (k) => {
    if(k==='q'||k==='e')return rotate(k==='q'?-1:1);
    const i = slots.indexOf(slot); if (k === 'tab' || k === 'd' || k === 'arrowright') { sfx('tick'); again(slots[(i + 1) % slots.length], T); } else if (k === 'a' || k === 'arrowleft') { sfx('tick'); again(slots[(i + slots.length - 1) % slots.length], T); } };
}
// Un toque en el fondo sigue cerrando el probador. Un arrastre gira únicamente el modelo.
function dragLook(e){
  if(e.button!==0||fittingRoom.stopDrag)return;
  const layer=e.currentTarget, id=e.pointerId, yaw=pan.yawTo;
  layer.setPointerCapture(id);
  let dragged=false;
  const move=ev=>{
    if(ev.pointerId!==id)return;
    const dx=ev.clientX-e.clientX;
    if(!dragged&&Math.abs(dx)<6)return;
    dragged=true;
    if(pan.action==='spin'||pan.action==='joy')pan.action=null;
    pan.yawTo=yaw+dx*Math.PI/Math.min(250,innerWidth*.45);
  };
  const end=ev=>{
    if(ev.pointerId!==id)return;
    fittingRoom.stopDrag();
    if(!dragged&&ev.type==='pointerup')ui.closeModal();
  };
  fittingRoom.stopDrag=()=>{
    layer.removeEventListener('pointermove',move);
    layer.removeEventListener('pointerup',end);
    layer.removeEventListener('lostpointercapture',end);
    if(layer.hasPointerCapture(id))layer.releasePointerCapture(id);
    fittingRoom.stopDrag=null;
  };
  layer.addEventListener('pointermove',move);
  layer.addEventListener('pointerup',end);
  layer.addEventListener('lostpointercapture',end);
}
// El puesto: un perchero con toldo en el prado de la plaza, con espejo y lata para dejar las monedas.
const PERCHA_AT = [-0.5, 10.3];
function buildPercha() {
  const g = new THREE.Group(), wood = gmat('#b9794a', { rough: 0.85 }), [x, z] = PERCHA_AT;
  for (const sx of [-1.15, 1.15]) for (const sz of [-0.55, 0.55]) gmesh(GG.cyl(0.055, 0.065, 2.3, 8), wood, { parent: g, p: [sx, 1.15, sz] });
  const tex = canvasTex(256, 64, (c, W2, H2) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff6e2' : '#f2b84b'; c.fillRect(i * 32, 0, 32, H2); } c.fillStyle = 'rgba(120,70,20,.12)'; c.fillRect(0, H2 - 8, W2, 8); });
  const aw = gmesh(GG.box(2.7, 0.08, 1.6, 0.03), gmat(0xffffff, { map: tex, rough: 0.9 }), { parent: g, p: [0, 2.36, 0.08] }); aw.rotation.x = 0.16;
  for (let i = 0; i < 9; i++) gmesh(GG.sph(0.15, 10, 6), gmat(i % 2 ? '#fff6e2' : '#f2b84b', { rough: 0.9 }), { parent: g, p: [-1.2 + i * 0.3, 2.2, 0.86], s: [1, 0.55, 0.3] });
  gmesh(GG.cyl(0.03, 0.03, 2.3, 8), gmat('#cfd6da', { rough: 0.3, metal: 0.7 }), { parent: g, p: [0, 1.82, -0.2], r: [0, 0, Math.PI / 2] });
  [['#5f8fc4', -0.85], ['#d9a441', -0.5], ['#c9556b', -0.15], ['#6fa878', 0.2], ['#a58bc9', 0.55], ['#fbf3e3', 0.9]].forEach(([c, px], i) => { const h = new THREE.Group(); gmesh(GG.box(0.3, 0.52, 0.1, 0.05), gmat(c, { rough: 0.95 }), { parent: h, p: [0, -0.34, 0] }); gmesh(GG.box(0.1, 0.16, 0.08, 0.03), gmat(c, { rough: 0.95 }), { parent: h, p: [-0.09, -0.07, 0] }); gmesh(GG.box(0.1, 0.16, 0.08, 0.03), gmat(c, { rough: 0.95 }), { parent: h, p: [0.09, -0.07, 0] }); gmesh(GG.tor(0.05, 0.01, 6, 12), gmat('#8c7a66'), { parent: h, p: [0, 0.05, 0] }); h.position.set(px, 1.74, -0.2); h.rotation.y = (i % 2 ? 0.25 : -0.2); g.add(h); h.userData.sw = i; });
  gmesh(GG.box(2.3, 0.08, 0.7, 0.03), wood, { parent: g, p: [0, 0.82, 0.25] }); for (const sx of [-1, 1]) gmesh(GG.box(0.08, 0.8, 0.6, 0.02), wood, { parent: g, p: [sx, 0.42, 0.25] });
  gmesh(GG.cyl(0.26, 0.27, 0.02, 20), gmat('#e9cf8f', { rough: 1 }), { parent: g, p: [-0.7, 0.9, 0.3] }); gmesh(GG.cyl(0.13, 0.15, 0.12, 16), gmat('#e9cf8f', { rough: 1 }), { parent: g, p: [-0.7, 0.96, 0.3] }); gmesh(GG.cyl(0.155, 0.155, 0.035, 16), gmat('#e2664f'), { parent: g, p: [-0.7, 0.93, 0.3] });
  gmesh(GG.sph(0.17, 14, 8), gmat('#3d3550', { rough: 0.95 }), { parent: g, p: [-0.15, 0.9, 0.3], s: [1.15, 0.35, 1.1] });
  gmesh(GG.cyl(0.1, 0.1, 0.16, 14), gmat('#cfd6da', { rough: 0.35, metal: 0.6 }), { parent: g, p: [0.85, 0.94, 0.38] }); gmesh(GG.cyl(0.05, 0.05, 0.01, 12), gmat('#f2b84b', { metal: 0.6, rough: 0.3 }), { parent: g, p: [0.85, 1.03, 0.38] });
  const mir = new THREE.Group(); gmesh(GG.cyl(0.04, 0.05, 1.5, 8), wood, { parent: mir, p: [0, 0.75, 0] }); gmesh(GG.cyl(0.3, 0.3, 0.05, 24), wood, { parent: mir, p: [0, 1.55, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 1.35] }); gmesh(GG.cyl(0.25, 0.25, 0.06, 24), gmat('#cfe9f2', { rough: 0.15, metal: 0.4, emissive: '#bfe3ee', ei: 0.25 }), { parent: mir, p: [0, 1.55, 0.005], r: [Math.PI / 2, 0, 0], s: [1, 1, 1.35] }); gmesh(GG.cyl(0.22, 0.26, 0.05, 12), wood, { parent: mir, p: [0, 0.03, 0] }); mir.position.set(1.75, 0, 0.5); mir.rotation.y = -0.5; g.add(mir);
  const sg = canvasTex(256, 96, (c) => { c.fillStyle = '#fff3d8'; c.beginPath(); c.roundRect(4, 4, 248, 88, 20); c.fill(); c.strokeStyle = '#c98a5a'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#e2664f'; c.font = '900 46px "Baloo 2", ui-rounded, sans-serif'; c.textAlign = 'center'; c.fillText('La Percha', 128, 64, 226); });
  gmesh(GG.box(1.3, 0.48, 0.05, 0.02), gmat(0xffffff, { map: sg, rough: 0.8 }), { parent: g, p: [0, 2.72, 0.5], r: [-0.12, 0, -0.03] });
  clothBooth(g);packProp(g);
  g.position.set(x, groundY(x, z), z); scene.add(g); W.circles.push([x, z - 0.1, 1.25], [x + 1.75, z + 0.5, 0.35]); W.percha = percha = g;
}
// En una postal no queremos medio toldo flotando sobre la cara. Comprueba
// la línea de visión contra el volumen completo del puesto, incluido el espejo.
const boothBounds=new THREE.Box3(
  new THREE.Vector3(PERCHA_AT[0]-1.85,0,PERCHA_AT[1]-1.08),
  new THREE.Vector3(PERCHA_AT[0]+2.46,3.65,PERCHA_AT[1]+1.36));
const boothRay=new THREE.Ray(),hitPoint=new THREE.Vector3();
let boothHidden=false;
function clearPortrait(){
  if(mode==='fiesta'){boothHidden=true;percha.visible=false;return;}
  if(!fittingRoom){
    if(boothHidden){percha.visible=true;boothHidden=false;}
    return;
  }
  boothRay.origin.set(pan.x,1.05,pan.z);
  boothRay.direction.subVectors(camera.position,boothRay.origin).normalize();
  boothHidden=!!boothRay.intersectBox(boothBounds,hitPoint) &&
    (boothBounds.containsPoint(camera.position)||
      boothRay.origin.distanceToSquared(hitPoint)<boothRay.origin.distanceToSquared(camera.position));
  percha.visible=!boothHidden;
}
let percha = null; const groundY = () => 0.1;
const pmGain = () => Math.max(1, Math.floor(Math.sqrt(Math.max(0, S.total.earned - (S.runBase || 0)) / 250)));
function chooseWorkshop(){
  ui.closeModal();
  const sh=ui.modal(`<button class="x" aria-label="Cancelar">✕</button><h2>¿Qué obrador quieres abrir?</h2>
  <div class="sub">El traspaso reinicia caja, despensa, obras, taller, equipo y fama. Conservas tus recetas, amigos, casa y maestría.</div>
  <div class="grid scroll" style="grid-template-columns:repeat(auto-fit,minmax(182px,1fr))">
    ${[['barrio','De barrio','Cada reserva entregada da 5 monedas extra y tu visita espera el doble.','hogaza'],['viaje','De ruta','Cada mañana hay una bandeja de dos barras en el carro. Las entregas en casa ganan 5 monedas extra.','barra'],['libre','A tu aire','Sin especialidad. Solo el impulso de tu masa madre vieja.','trenza']].map(([k,n,desc,id])=>`<div class="mue"><img src="${ICON[id]}" alt=""><div class="nm">${n}</div><div class="ds">${desc}</div><button class="btn sm" data-path="${k}">Traspasar · ${n}</button></div>`).join('')}</div>
    <div class="btnrow"><button class="btn main" data-stay>Seguir con mi obrador</button></div>`,'paper market');
  sh.querySelector('.x').onclick=sh.querySelector('[data-stay]').onclick=()=>ui.closeModal();
  sh.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{S.specialty=b.dataset.path;prestige();});
}
function prestige() {
  const gain = pmGain(); S.pm = (S.pm || 0) + gain; S.runs = (S.runs || 0) + 1; S.runBase = S.total.earned; S.runHornadas = S.hornadas || 0;
  for (const id of UPG_ORDER) { setUpgrade(id, false); desmonta(id); } if (miga) { scene.remove(miga.root); miga = null; } if (brasa) { scene.remove(brasa.root); brasa = null; } if (leva) { scene.remove(leva.root); leva = null; } W.mixer.visible = false;
  Object.assign(S, { money: 30 + S.pm * 25, rep: 0, ing: { harina: 8, levadura: 4 }, up: {}, build: [], tr: {}, staff: {}, lata: 0, lataF: 0, lataN: 0, wood: 6, ayer: [], prices: {}, style: 'miel' }); delete S.mid; S.day++; R.ended=true;save();
  ui.closeModal(); ui.fade(1); sfx('fanfare');
  setTimeout(() => { R.zone = null; R.inHome = false; startDay(true); ui.fade(0); setTimeout(() => letter(['Has traspasado el obrador a Miga y a la cuadrilla, que lo llevarán como tú les enseñaste.', 'Te quedas lo que no se traspasa: las fichas de la abuela, la mano, los amigos, tu casa.', `Y un tarro de masa madre vieja, ${S.pm} ${S.pm === 1 ? 'cucharada' : 'cucharadas'}: todo tu pan vale un ${S.pm * 6} % más y las masas y el horno van un ${S.pm * 4} % más rápido.`, 'En la otra punta de la plaza hay un horno frío. Ya sabes qué hacer.'], `Obrador número ${S.runs + 1}`, () => amanece(false)), 500); }, 900);
}
// ---------- el ratito ----------
const ALTO_RATO={planta:1.95,alfombra:1.0,tetera:1.5,lampara:2.35,baul:1.5,cuadro:2.95,sillon:1.75,libros:2.2,gramola:2.2};
/** El mueble que se tiene más a mano. La alfombra solo cuando no hay otra cosa cerca. */
function ratoCerca(px,pz){
  let m=null,b=1;const H=W.home.st;
  for(const id of MUE_ORDER)if(S.home[id]){const g=W.home.fur[id].position,d=Math.hypot(px-60-g.x,pz+3-g.z)/(id==='alfombra'?.62:id==='cuadro'?1.25:1.08)+(id==='alfombra'?.25:0);if(d<b){b=d;m=id;}}
  if(!m||['cama','lata','vitrina','catalogo','armario'].some(k=>Math.hypot(px-H[k][0],pz-H[k][1])/1.25<b))return null;
  const g=W.home.fur[m].position;return {activity:'rato',text:RATOS[m].haz,pos:[60+g.x,ALTO_RATO[m],g.z-3+(m==='cuadro'?.4:0)],fn:()=>pasaRato(m)};
}
function libreEnCasa(x,z,r,salvo){
  const [a,b]=cabeEnCasa(x,z,r);if(Math.hypot(a-x,b-z)>.03)return false;
  if(W.home.obst.some(([x0,z0,x1,z1])=>x+60>x0-r&&x+60<x1+r&&z-3>z0-r&&z-3<z1+r))return false;
  return !MUE_ORDER.some(k=>{if(k===salvo||!S.home[k]||k==='alfombra'||k==='cuadro')return false;const p=W.home.fur[k].position;return Math.hypot(p.x-x,p.z-z)<(ANCHO_MUE[k]||.36)*.85+r;});
}
/** Lo que aparece en el baúl: siempre algo que sirva para la masa, y el mismo aunque se vuelva a cargar. */
const delBaul=()=>{const l=ITEM_ORDER.filter(id=>ITEMS[id].toque);return l[(S.day*7+(S.runs||0)*3)%l.length];};
/** Un gusto que aún no se sabe. Si ya se saben todos, el vecino con menos trato. */
function loQueCuenta(){
  const l=[];for(const nb of NEIGH_ORDER)for(const id of TASTE[nb].love)if(!S.taste[nb]?.[id])l.push([nb,id]);
  return l.length?l[(S.day*11)%l.length]:null;
}
function pasaRato(id){
  if(R.rato||R.carry)return R.carry?(ui.toast('Con la bandeja en las manos, no.'),sfx('no')):0;
  const n=S.ratos?.[id]||0,item=delBaul(),nuevo=loQueCuenta();nav.cancel();ui.prompt(null);
  ratito({id,g:W.home.fur[id],W,n,item,libre:libreEnCasa,fin(){
    if(R.rato)return;R.rato=id;S.rato={dia:S.day,id};S.ratos||={};S.ratos[id]=n+1;cnt('ratos');let dice=RATOS[id].hoy;
    if(id==='baul'){giveItem(item,1);dice=`<b>${ITEMS[item].n}</b>. ${dice}`;}
    if(id==='tetera')for(const c of R.cust)c.max*=1.35;
    if(id==='libros'){if(nuevo){(S.taste[nuevo[0]]||={})[nuevo[1]]='love';dice=`Con ${conArt(nuevo[1])} te ganas a ${NEIGH[nuevo[0]].n}. Quién lo diría.`;}else{const nb=NEIGH_ORDER.reduce((a,b)=>(S.pts[a]||0)<=(S.pts[b]||0)?a:b);gainPts(nb,2);dice=`En la página 40 hay una nota de <b>${NEIGH[nb].n}</b> para ti.`;}}
    checkLogros();save();setTimeout(()=>RIN?.dice(dice,{cara:'happy',ms:4600}),TEST?0:650);
  }});
}
const ARTIC={fresa:'las fresas',romero:'el romero',tomate:'el tomate',girasol:'el girasol',calabaza:'la calabaza',uva:'las uvas',col:'la col',ajo:'el ajo',esparrago:'los espárragos',menta:'la menta',mora:'las moras',seta:'los níscalos',castana:'las castañas',pinon:'los piñones',trucha:'la trucha',barbo:'el barbo',cangrejo:'el cangrejo',anguila:'la anguila',dorada:'la carpa dorada',miel:'la miel',naranja:'la naranja'};
const conArt=id=>`<b>${ARTIC[id]||ITEMS[id].n.toLowerCase()}</b>`;
function openLata() {
  if (R.carry) return void (ui.toast('Con la bandeja en las manos, no.'), sfx('no'));
  nav.cancel(); ui.prompt(null); S.lata ||= 0; const antes = S.lata;
  abreLata({ W, S, R, tocada0: S.lataT, fin() { ui.setMoney(S.money, S.lata !== antes); if (S.lata !== antes) checkLogros(); save(); } });
}
function openVitrina() {
  if (R.carry) return void (ui.toast('Con la bandeja en las manos, no.'), sfx('no'));
  nav.cancel(); ui.prompt(null); const album = hayAlbum(S) && !albumFuera(S);
  abreVitrina({
    W, S, R, maestria: mastery, progreso: logroProg, traspaso: { puede: (S.hornadas || 0) > (S.runHornadas || 0), cuanto: pmGain() },
    datos: { cariño: hearts, renombre: '★'.repeat(renown()), obras: `${UPG_ORDER.filter(x => S.up[x]).length} de ${UPG_ORDER.length}`, comodo: comfort(), recuerdos: album },
    fin(luego) { save(); if (luego === 'album') openAlbum(); if (luego === 'traspaso') chooseWorkshop(); },
  });
}
const ANCHO_MUE={alfombra:1.04,sillon:.518,libros:.61,baul:.51,lampara:.298};
// La casa es una hogaza: las esquinas son redondas y el zócalo de soletilla se come un palmo.
function cabeEnCasa(x,z,r){
  const hx=3.80-r,z0=-2.86+r,z1=3.02-r,c=Math.max(0,.62-r);
  x=clamp(x,-hx,hx);z=clamp(z,z0,z1);
  const ex=Math.abs(x)-(hx-c),ez=z<(z0+z1)/2?(z0+c)-z:z-(z1-c);
  if(c&&ex>0&&ez>0){const d=Math.hypot(ex,ez);if(d>c){const k=c/d;x=Math.sign(x)*(hx-c+ex*k);z=z<(z0+z1)/2?z0+c-ez*k:z1-c+ez*k;}}
  return [x,z];
}
function applyHomePos() { for (const id of MUE_ORDER) { const g = W.home.fur[id], p = (S.homePos || {})[id] || g.userData.home, [x, z] = id === 'cuadro' ? [clamp(p[0], -3.3, 3.3), p[1]] : cabeEnCasa(p[0], p[1], ANCHO_MUE[id] || .39); g.position.x = x; g.position.z = z; g.rotation.y = p[2]; g.scale.setScalar(1); } }
/** El sitio corregido donde cabe un mueble, o nada si estorba. */
function cabeMueble(id,x,z){
  if(id==='cuadro'){x=clamp(x,-3.3,3.3);return [x>-2.35&&x<1.15?x>-.6?1.15:-2.35:x,W.home.fur.cuadro.position.z];}
  const r=ANCHO_MUE[id]||.39;[x,z]=cabeEnCasa(x,z,r);
  if(id==='alfombra')return [x,z];
  const dentro=(a,b,c,d)=>x>a&&x<c&&z>b&&z<d;
  if(dentro(-.68,2.1,.68,3)||W.home.obst.some(([a,b,c,d])=>dentro(a-60.16,b+2.84,c-59.84,d+3.16)))return null;
  if(MUE_ORDER.some(k=>{if(k===id||!S.home[k]||k==='alfombra'||k==='cuadro')return false;const p=W.home.fur[k].position;return Math.hypot(p.x-x,p.z-z)<.264+r*.73;}))return null;
  return [x,z];
}
function openCatalog(sel) {
  if (R.carry) return void (ui.toast('Con la bandeja en las manos, no.'), sfx('no'));
  nav.cancel(); ui.prompt(null); applyHomePos();
  abreCatalogo({
    W, S, sel: MUE_ORDER.includes(sel) ? sel : undefined, ancho: id => ANCHO_MUE[id] || .39, cabe: cabeMueble, libre: libreEnCasa, guarda: save,
    paga(id) { const p = MUEBLES[id].p; S.money -= p; R.today.spent += p; S.home[id] = true; ui.setMoney(S.money); checkLogros(); save(); },
    fin() { applyHomePos(); hojas(W, S.ratos?.planta || 0); W.home.retrato.rotation.z = R.rato === 'cuadro' ? 0 : .13; save(); },
  });
}
/** La tostadora de la abuela. Lo que se ve por ella, y a quién, sale de aquí. */
function takePhoto() {
  if (!canNavigate() || R.ended || ocupada() || tweens.some(w => w.dir < 0)) return;
  nav.cancel(); if (tweens.length) updateTweens(.34); pan.goto = null; ui.prompt(null); marker.visible = false;
  W.esquina.tosta.visible = false; seHuele(false); const lleva = pan.carry, z = R.zone, dentroOb = !z && pan.z < .8 && Math.abs(pan.x) < 6.6, casa = z === 'home' || z === 'fonda', calle = !z && !dentroOb, vistos = R.retratos ||= {};
  pan.carry = false; pan.carryAnchor.visible = false;
  const nombre = c => c === miga ? 'Miga' : c === brasa ? 'Brasa' : c === leva ? 'Leva' : c === pipa ? 'Pipa' : c === espino ? ESPINO.n || 'Espino' : c === buhonero() ? 'Don Trasto' : c === abuelaCh() ? 'Hogaza' : '';
  const gente = () => {
    const l = [], pon = (ch, id, nb, m = {}) => ch?.root.parent && ch !== pan && l.push({ ch, id, nb, n: nb ? NEIGH[nb].n : nombre(ch), ...m }); if (z) { for (const c of zoneCh[z] || []) pon(c, c.nb || z, z === 'fonda' && c === zoneCh[z][0] ? 'charca' : z === 'molino' && c === zoneCh[z][0] ? 'tejo' : null); return l; }
    for (const c of R.cust) pon(c.ch, c.nb || 'cliente', c.nb, { cola: ['wait', 'toSlot', 'find'].includes(c.st), come: c.st === 'sit' || c.st === 'served' && c.mordisco?.paso > 0, techo: c.ch.z < .8 && Math.abs(c.ch.x) < 6.7 });
    for (const t of R.stroll) { const e = R.exchange; pon(t.ch, t.nb || 'paseo', t.nb, { habla: !!e && (e.a === t || e.b === t), quieto(s) { t.to = null; t.t = Math.max(t.t, s); } }); }
    for (const c of [espino, pipa, miga, brasa, leva, buhonero(), abuelaCh()]) pon(c, c === miga ? 'miga' : 'otro', null, { techo: c === miga || c === brasa || c === leva }); return l;
  };
  abreCamara({
    W, S, R, zona: z, dentro: casa, hora: R.time / 60, lluvia: R.weather === 'lluvia' && !z, heroe: isI() ? 'Isart' : 'Pan', est: season().n, sitio: { home: 'En casa', fonda: 'La fonda', molino: 'El molino', rio: 'El río', huerta: 'La huerta' }[z] || (dentroOb ? 'El obrador' : 'Migas'), gente,
    ctx: { calle: !z, horno: !z && R.oven.some(Boolean), abierto: !z && R.open, miga: !!miga && !z, lluvia: R.weather === 'lluvia', noche: R.time > 20 * 60 },
    gato: () => !z && cat.g.visible ? { x: cat.g.position.x, y: cat.g.position.y, z: cat.g.position.z, duerme: cat.C.base === 'duerme' && !(cat.purr > 0) } : null,
    patos: () => z ? [] : W.ducks.map(d => { const p = d.g.getWorldPosition(new THREE.Vector3()); return [p.x, p.y + .22, p.z]; }), gorriones: () => z ? [] : alVuelo(), grita: (x, y) => { if (!z) espanta(x, y); },
    // Quien está de cháchara no se va mientras le apuntan.
    espera(v, t) { const e = R.exchange; if (e && (v?.chachara || t < 9)) { e.left = Math.max(e.left, 1); e.a.t = Math.max(e.a.t, 2); e.b.t = Math.max(e.b.t, 2); } },
    puntos: () => z ? {} : { horno: { p: [5.05, 1.35, -4.0, 1.5], lleno: R.oven.some(Boolean) }, banco: { p: [W.banco.x, .62, W.banco.z, .9] }, ...(pan.z > 3.2 ? { tejado: { p: [0, 4.35, -.6, 2.4] } } : {}) },
    retrato(l) { for (const id of l) { if (vistos[id] || !S.met[id]) continue; vistos[id] = 1; gainPts(id, 1); } },
    album: hayAlbum(S) && !albumFuera(S), completo: () => !S.albumFin && ESTAMPAS.every(e => S.album?.[e.id]),
    cuenta() { cnt('fotos'); }, guarda(id, f) { (S.album ||= {})[id] = { p: f.p, d: f.d, t: f.t, n: 1 }; albumFotos[id] = f.u; guardaFotos(); checkLogros(); save(); },
    guardaMia: hayAlbum(S) && !albumFuera(S) ? (f) => { if ((S.mias ||= []).length >= CABEN) return false; const k = 'm' + Date.now().toString(36); S.mias.push({ k, p: f.p, d: f.d, t: f.t, n: 1 }); albumFotos[k] = f.u; guardaFotos(); save(); return true; } : null,
    fin() { pan.carry = lleva; pan.carryAnchor.visible = true; W.esquina.tosta.visible = true; seHuele(true); save(); R.trasFoto = this.completo() && !R.zone; },
  });
}
function openPause() {
  if (tweens.length) updateTweens(.34);
  snap(); saveMid();
  const saveCfg = () => {
    applyComfort(); setVolume(CFG.mus, CFG.sfx, CFG.amb);
    try { localStorage.setItem('pantastic-cfg', JSON.stringify(CFG)); }
    catch { ui.toast('Los ajustes solo se aplicarán durante esta sesión.'); }
  };
  const can = mode === 'play' && !R.ended, shot = saves.getShot(slot);
  const sh = ui.modal(`<button class="x">✕</button><header class="folio-head">${emblem('book')}<div><small>Día ${S.day} · ${$('#dc-time').textContent}</small><h2>Pausa</h2></div><b>${S.money} ${coin}</b></header>
    <div class="settings-body">
    <section class="save-panel">
    <div class="psave lib-c${slot}"><div class="ph">${shot ? `<img src="${shot}" alt="">` : emblem('book')}</div><div class="pi"><b id="p-name"></b><small id="p-when">Se guarda sola. Recién guardada</small><div class="pb"><button class="btn sm" id="p-save">Guardar ahora</button><button class="btn sm" id="p-redo" ${can ? '' : 'disabled'}>Repetir el día</button></div></div></div>
    </section><section class="sound-panel"><h3>Imagen y sonido</h3>
    <div class="set"><label for="v-m">Música</label><input type="range" min="0" max="1" step="0.05" value="${CFG.mus}" id="v-m"><label for="v-s">Efectos</label><input type="range" min="0" max="1" step="0.05" value="${CFG.sfx}" id="v-s"><label for="v-a">Ambiente</label><input type="range" min="0" max="1" step="0.05" value="${CFG.amb ?? CFG.sfx}" id="v-a"><span>Gráficos</span><span class="seg"><button data-q="auto" title="Adapta la resolución y los efectos a la fluidez de la partida" class="btn sm ${CFG.q === 'auto' ? 'main' : ''}">Auto</button> <button data-q="alta" class="btn sm ${CFG.q === 'alta' ? 'main' : ''}">Nítidos</button> <button data-q="media" class="btn sm ${CFG.q === 'media' ? 'main' : ''}">Ligeros</button></span><span>Sonido</span><span class="seg"><button data-snd="real" class="btn sm ${CFG.snd !== 'synth' ? 'main' : ''}">Grabado</button> <button data-snd="synth" class="btn sm ${CFG.snd === 'synth' ? 'main' : ''}">De sintetizador</button></span></div>
    </section><section class="play-panel"><h3>A tu ritmo</h3>
    <label class="ease"><input type="checkbox" id="p-relax" ${CFG.relax ? 'checked' : ''}><span><b>Modo tranquilo</b>Más tiempo para amasar. El horno mantiene el pan dorado y los clientes esperan sin perder la paciencia.</span></label>
    <label class="classic"><input id="p-fast" type="checkbox" ${CFG.fastSale?'checked':''}>Venta directa</label>
    <details class="fine-control"><summary>Controles y comodidad</summary>
    ${Object.entries({fullServe:'Jugar cada venta al detalle',patient:'Paciencia ilimitada',safeHeat:'Proteger el dorado',easyHands:'La masa nunca se rompe',toggleHold:'Alternar al tocar en vez de mantener',southpaw:'Movimiento a la derecha',bigPrint:'Letra grande en mensajes y diálogos',gentle:'Movimiento reducido'}).map(([id,name])=>`<label class="classic"><input data-setting="${id}" type="checkbox" ${CFG[id]?'checked':''}>${name}</label>`).join('')}</details>
    </section><section class="tools-panel">
    <div class="extra"><button class="btn sm" id="p-brb">${R.brb?'Quitar cartel':'Vuelvo enseguida'}</button><button class="btn sm" id="p-radio">Radio</button><button class="btn sm" id="p-photo">Cámara · C</button></div>
    <details><summary>Controles y atajos</summary><div class="ctl"><span><kbd>I</kbd></span><span>agenda o explorar el lugar</span><span><kbd>U</kbd></span><span>reservas y recuerdos</span><span><kbd>Z</kbd> / <kbd>X</kbd></span><span>acabado de la masa</span><span><kbd>H</kbd><kbd>P</kbd></span><span>correo · verbena</span><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>andar · Mayús para correr</span><span><kbd>E</kbd></span><span>acción o confirmar</span><span><kbd>F</kbd></span><span>mantener para adelantar el reloj</span><span><kbd>L</kbd></span><span>libreta</span><span><kbd>B</kbd></span><span>cartel «Vuelvo enseguida»</span><span><kbd>M</kbd></span><span>silenciar</span><span><kbd>R</kbd></span><span>radio</span><span><kbd>G</kbd> <kbd>J</kbd></span><span>mapa · retos del día</span><span><kbd>O</kbd></span><span>mirar el horno · ↑ ↓ para mover la pala</span><span><kbd>V</kbd></span><span>vapor cerca del horno</span></div></details>
    </section></div>
    <div class="bfoot"><button class="btn" id="p-title">Cambiar de tarro</button><button class="btn main" id="p-go">Seguir horneando</button></div>`, 'paper pause');
  sh.querySelector('#p-name').textContent = saves.nameOf(S,slot);
  const help=sh.querySelector('.tools-panel details');
  help.ontoggle=()=>{if(help.open)help.scrollIntoView({block:'nearest'});};
  sh.querySelector('#p-fast').onchange=e=>{CFG.fastSale=e.target.checked;if(CFG.fastSale){CFG.fullServe=false;sh.querySelector('[data-setting=fullServe]').checked=false;}saveCfg();};
  const fine=sh.querySelector('.fine-control');
  fine.ontoggle=()=>{if(fine.open)fine.scrollIntoView({block:'nearest'});};
  fine.querySelectorAll('input').forEach(el=>el.onchange=()=>{
    CFG[el.dataset.setting]=el.checked;
    if(CFG.fullServe){CFG.fastSale=false;sh.querySelector('#p-fast').checked=false;}
    saveCfg();sfx('tick');
  });
  sh.querySelector('#p-relax').onchange = e => { CFG.relax=e.target.checked; saveCfg(); sfx('tick'); };
  if (R.mix) sh.querySelector('#p-photo').disabled=true;
  sh.querySelector('#p-photo').onclick = () => { ui.closeModal(); takePhoto(); };
  sh.querySelector('#p-brb').onclick = () => { ui.closeModal(); toggleBrb(); };
  sh.querySelector('#p-radio').onclick = () => { ui.closeModal(); useRadio(); };
  sh.querySelector('.x').onclick = sh.querySelector('#p-go').onclick = () => ui.closeModal(); sh.querySelector('#p-title').onclick = (e) => {
    const b = e.currentTarget;
    if (saveMid() === false && !b.dataset.sure) {
      b.dataset.sure = 1; b.textContent = '¿Salir sin guardar?'; sfx('no'); return;
    }
    jump(null);
  };
  sh.querySelector('#p-save').onclick = (e) => { if (saveMid() === false) { sfx('no'); ui.toast('No se pudo guardar. Comprueba el espacio disponible.'); return; } snap(); sfx('stamp'); ui.saved('Guardada'); const b = e.currentTarget; b.textContent = '¡Guardada!'; sh.querySelector('#p-when').textContent = 'Guardada ahora mismo, con foto nueva'; const im = sh.querySelector('.ph'); if(saves.getShot(slot))im.innerHTML = `<img src="${saves.getShot(slot)}" alt="">`; setTimeout(() => { if (b.isConnected) b.textContent = 'Guardar ahora'; }, 1400); };
  const redo = sh.querySelector('#p-redo'); redo.onclick = () => { if (!redo.dataset.sure) { redo.dataset.sure = 1; redo.textContent = '¿Seguro? Se pierde lo de hoy'; redo.classList.add('main'); sfx('tick'); return; } if (saves.rewind(slot, S.day)) { sfx('page'); ui.fade(1); setTimeout(() => jump(slot), 350); } else { sfx('no'); redo.textContent = 'No hay mañana guardada de hoy'; } };
  CFG.amb ??= CFG.sfx;
  sh.querySelector('#v-a').oninput = e => { CFG.amb = Number(e.target.value); saveCfg(); };
  sh.querySelector('#v-m').oninput = (e) => { CFG.mus = Number(e.target.value); saveCfg(); }; sh.querySelector('#v-s').oninput = (e) => { CFG.sfx = Number(e.target.value); saveCfg(); sfx('pop'); };
  sh.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { CFG.q = b.dataset.q; setQuality(CFG.q); saveCfg(); sh.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('main', x === b)); });
  sh.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { CFG.snd = b.dataset.snd; saveCfg(); setSound(CFG.snd !== 'synth'); sh.querySelectorAll('[data-snd]').forEach(x => x.classList.toggle('main', x === b)); sfx('bell'); });
  ui.onKey = (k) => { if (k === 'e' || k === 'enter') ui.closeModal(); }; sfx('page');
}
function snapshotDay() {
  apuntaCampo(S);
  // Los que ya estaban haciendo cola vuelven a entrar con el mismo pedido.
  const pending=R.cust.filter(c=>['enter','vuela','find','toSlot','wait'].includes(c.st)).map((c,i)=>({
    t:R.time+.01+i*.45,olor:c.olor,party:c.party,visit:c.visit,madruga:c.madruga,limit:c.limit,counted:c.counted,extraPatience:c.extraPatience,deferred:c.deferred,max:c.max,nb:c.nb,seed:c.seed,bell:true,want:c.want,wish:c.wish,request:c.request,wait:c.wait
  }));
  const strip = (b) => b && { id: b.id, signature:b.signature, finish:b.finish,cut:b.cut,fast:b.fast, n: b.n, stage: b.stage, knead: b.knead, q: b.q, burnt: b.burnt, tone: b.tone, t: b.t, need: b.need, tq: b.tq, ol: b.ol, fm: b.fm, score: b.score, scored: b.scored, steam: b.steam, depth:b.depth, crisp: b.crisp, o: b.o };
  S.mid = { day: S.day,olidos:R.olidos,antojos:R.antojos,repT:R.repT,leva:R.leva,levaT:R.levaT,brasaT:R.brasaT,migaT:R.migaT,askedFiesta:R.askedFiesta, time: R.time, forage:R.forage?.map(({id,x,z,zone})=>({id,x,z,zone})), hotRun:R.hotRun, bell:R.bell, spawns:[...R.spawns,...pending].sort((a,b)=>a.t-b.t), petted:R.petted, fed:R.fed, fedDucks:R.fedDucks, milled:R.milled, brb:R.brb && !R.autoBrb, open:!!R.open, mix:R.mix, shelf: R.shelf, ferm: R.ferm.map(strip), oven: R.oven.map(strip), cart: R.cart.map(strip), carry: strip(R.carry), fire: R.fire, spare: R.spare, dirt: R.dirt, clean: R.clean, oferta: R.oferta, reclamo: R.reclamo, recado: R.recado, lingered: R.lingered, today: R.today, orders: R.orders, chatted: R.chatted, streak: R.streak, mail: R.mail };
}
function saveMid() {
  if (mode !== 'play' || !R || R.ended) return;
  if (tweens.some(w=>w.dir<0)) updateTweens(.34);
  const ok = save();
  if (ok && !R.zone && Date.now() - lastShot > 40000 && !ui.modalOpen && !ui.dialogOpen) snap();
  return ok;
}
function loadMid() {
  const m = S.mid; if (!m || m.day !== S.day) return; R.petted=m.petted; R.fed=m.fed; R.fedDucks=m.fedDucks; R.milled=m.milled;
  if (m.brb) setBrb(true,true);
  R.olidos=m.olidos||{};if(m.antojos)R.antojos=m.antojos;R.repT=m.repT||R.repT.filter(t=>t>=m.time);R.leva=m.leva;R.levaT=m.levaT;R.brasaT=m.brasaT??0;R.migaT=m.migaT??0;
  R.mix=m.mix || null;
  if (R.mix) W.mixerSpin=R.mix.left;
  R.askedFiesta=m.askedFiesta;R.time = m.time; R.shelf = m.shelf || {}; R.fire = m.fire ?? 0.7; R.today = m.today; R.orders = m.orders || []; R.chatted = m.chatted || {}; R.streak = m.streak || 0; R.mail = m.mail; R.open = m.open || R.time >= T_OPEN; R.spare = m.spare || 0; refreshSpare(); R.dirt = m.dirt || []; R.clean = !!m.clean; R.oferta = m.oferta || null; R.reclamo = m.reclamo || null; pintaPizarra(); R.recado = m.recado || null; R.lingered = m.lingered || {}; refreshDirt(); if (m.carry?.stage === 'order' && !R.brb) { setBrb(true, true); R.autoBrb = true; }
  m.ferm.forEach((b, i) => { if (b) { R.ferm[i] = b; holderTray(W.fermSlots[i], b); } }); m.oven.forEach((b, i) => { if (b) { R.oven[i] = { ...b, look: -1 }; holderTray(W.ovenSlots[i], R.oven[i]); } });
  m.cart.forEach((b, i) => { if (b && b.stage !== 'wood') { R.cart[i] = b; W.cartSlots[i].holder.add(makeTray(b.id, b.n, b.stage, b.burnt ? 1 : b.tone || 0)); } }); if (m.carry) setCarry(m.carry);
  R.hotRun=m.hotRun||0; R.bell=m.bell; R.spawns = m.spawns || R.spawns.filter(sp => sp.t > R.time + 2); R.repT = R.repT.filter(t => t > R.time); refreshBaskets(); drawOrders(); ui.setTime(R.time);
}
/** Lo que pasó mientras el juego estaba cerrado. */
function awayReport(previous) {
  const h = Math.min(8, (Date.now() - (previous || Date.now())) / 3600000); if (h < 0.17) return;
  let coins = 0; if (S.up.puesto || S.staff.chispa) coins = Math.round(h * ((lvl() + 1) * 3 + renown() * 2) * (S.up.puesto && S.staff.chispa ? 1.5 : 1));
  const madre = h >= 1, miel = vidaAway(h); if (madre) S.madreBuff = S.day; if (!coins && !madre && !miel) return; S.money += coins; R.madre = madre || R.madre; ui.setMoney(S.money, true); save();
  const txt = Math.floor(h) ? `${Math.floor(h)} h${Math.round((h % 1) * 60) > 5 ? ' y ' + Math.round((h % 1) * 60) + ' min' : ''}` : `${Math.round(h * 60)} min`;
  letter([`Has estado fuera ${txt}.`, coins ? `El ${S.up.puesto ? 'puesto de la plaza' : 'reparto'} siguió vendiendo: +${coins} monedas en la caja.` : 'El obrador ha estado tranquilo.', madre ? 'La masa madre ha tenido tiempo de sobra: hoy las masas suben un 20 % más rápido.' : 'Con una hora fuera, la masa madre coge fuerza y las masas suben antes.', miel].filter(Boolean), 'Mientras no estabas', () => sfx('coin'));
}

/** Por dónde va cada logro: [llevas, hacen falta], o nada si no se puede contar. */
function logroProg(id) {
  const C = S.cnt, T = S.total, H = NEIGH_ORDER.map(hearts), M = {
    venta1: [T.sold, 1], v50: [T.sold, 50], v200: [T.sold, 200], v1000: [T.sold, 1000], e500: [T.earned, 500], e3000: [T.earned, 3000], e15000: [T.earned, 15000], s10: [C.star3 || 0, 10], s100: [C.star3 || 0, 100],
    rec5: [S.recipes.length, 5], rec10: [S.recipes.length, 10], rec16:[S.recipes.length,BREAD_ORDER.length], h2: [H.filter(h => h >= 2).length, H.length], h5: [Math.max(...H), 5], ob6: [UPG_ORDER.filter(x => S.up[x]).length, 6], ob12: [UPG_ORDER.filter(x => S.up[x]).length, UPG_ORDER.length], casa: [comfort(), MUE_ORDER.length], ratos: [MUE_ORDER.filter(id=>S.ratos?.[id]).length, MUE_ORDER.length], lata: [S.lata || 0, 200],
    racha: [C.tillBest || 0, 10], hacha: [C.chop5 ? 5 : C.chopRun || 0, 5], gato: [C.pets || 0, 5], brillo: [C.finds || 0, 20], patos: [C.ducks || 0, 12], patitos: [S.ducklings || 0, 6], anio: [S.day - 1, 28], hornada: [S.hornadas || 0, 1], hornada3: [S.hornadas || 0, 3],
    m3: [Math.max(0, ...BREAD_ORDER.map(b => S.baked[b] || 0)), 120], equipo: [STAFF_ORDER.filter(x => S.staff[x]).length + (S.up.miga ? 1 : 0), STAFF_ORDER.length + 1],
    album: [ESTAMPAS.filter(e => S.album?.[e.id]).length, ESTAMPAS.length], aupa: [C.aupa || 0, 12], espalda: [C.sorpresas || 0, 5], cestas: [C.cestas || 0, 3], guisos: [sabidos(), GUISO_ORDER.length], toque: [C.toque || 0, 20], dial: [RADIO.filter(st => stOpen(st) && S.radio?.found[st.id]).length, RADIO.length],
  };
  return M[id] || null;
}
function checkLogros() {
  const C = S.cnt, T = S.total, H = NEIGH_ORDER.map(hearts), ok = {
    venta1: T.sold >= 1, v50: T.sold >= 50, v200: T.sold >= 200, v1000: T.sold >= 1000, e500: T.earned >= 500, e3000: T.earned >= 3000, e15000: T.earned >= 15000, s10: (C.star3 || 0) >= 10, s100: (C.star3 || 0) >= 100,
    rec5: S.recipes.length >= 5, rec10: S.recipes.length >= 10, rec16:S.recipes.length===BREAD_ORDER.length, h2: H.every(h => h >= 2), h5: H.some(h => h >= 5), ob6: UPG_ORDER.filter(x => S.up[x]).length >= 6, ob12: UPG_ORDER.every(x => S.up[x]), casa: comfort() >= MUE_ORDER.length, ratos: MUE_ORDER.every(id=>S.ratos?.[id]), lata: (S.lata || 0) >= 200,
    racha: (C.tillBest || 0) >= 10, hacha: !!C.chop5, gato: (C.pets || 0) >= 5, brillo: (C.finds || 0) >= 20, patos: (C.ducks || 0) >= 12, patitos: (S.ducklings || 0) >= 6, anio: S.day > 28, hornada: (S.hornadas || 0) >= 1, hornada3: (S.hornadas || 0) >= 3, m3: BREAD_ORDER.some(b => mastery(b) >= 3), equipo: STAFF_ORDER.every(x => S.staff[x]) && S.up.miga,
  };
  ok.foto1 = ESTAMPAS.some(e => S.album?.[e.id]); ok.album = !!S.albumFin;
  Object.assign(ok, vidaLogros()); ok.dial = RADIO.every(st => stOpen(st) && S.radio?.found[st.id]);
  let k = 0; for (const [id, name, , prize] of LOGROS) if (ok[id] && !S.ach[id]) { S.ach[id] = true; S.money += prize; if(R&&!R.ended) R.today.prizes=(R.today.prizes||0)+prize;
    if(id==='venta1'){ui.setMoney(S.money,true);k++;continue;}
    const day=R;setTimeout(() => { if(day!==R||R.ended||mode==='fiesta')return;sfx('fanfare'); ui.setMoney(S.money, true); ui.toast(`★ Logro: ${name} · +${prize} <span class="coin sm"></span>`, 'gold'); }, 900 + 2700 * k++); const st = RADIO.find(x => x.need === id); if (st) setTimeout(() => { sfx('ding'); ui.toast(`<kbd>R</kbd> Una emisora nueva llega a Migas: búscala en el dial, cerca del ${Math.round(st.f)}`, 'good'); }, 900 + 2700 * k++); }
  if (k) save();
}
function toggleBrb() { R.autoBrb = false; R.brb = !R.brb; $('#brb').classList.toggle('hide', !R.brb); sfx(R.brb ? 'place' : 'bell'); ui.toast(R.brb ? (miga ? 'Cartel puesto. Miga se queda al mando.' : 'Cartel puesto: nadie entra ni se impacienta. A pasear.') : 'Cartel fuera: ¡abierto otra vez!'); }
function chat(st) {
  if (R.recado?.to === st.nb) setTimeout(() => recadoDone(st.nb, st), 600);
  if (S.pistas?.[st.nb] === 1) return devuelvePrenda(st);
  const N = NEIGH[st.nb], b = S.cenado?.[st.nb]; R.chatted[st.nb] = true; st.to = null; st.ch.speed=0; st.t = 6; pan.yawTo = Math.atan2(st.ch.x - pan.x, st.ch.z - pan.z);
  const story = hearts(st.nb) >= 4 && !S.story[st.nb]; if (story) S.story[st.nb] = true;
  talk(st, story ? STORY[st.nb] : [b ? lapsus(st.nb, BREADS[b]) : pick(N.charla)], () => { if (b && !story) { delete S.cenado[st.nb]; gainPts(st.nb, 2); } if (story) { addRep(3); ui.toast(`${face(st.nb, 'happy')} ${N.n} te ha contado algo que no cuenta a cualquiera. +3 ♥`, 'gold'); } const h0 = hearts(st.nb); gainPts(st.nb, 1); sfx('heart'); ui.float('♥', st.ch.x, 2.4, st.ch.z, 'heart'); st.ch.act('joy'); if (hearts(st.nb) >= 2 && !S.gave[st.nb]) { S.gave[st.nb] = true; setTimeout(() => talk(st, N.receta, () => unlock(N.gives, N.n)), 900); } save(); });
}
function find(f) {
  cnt('finds'); R.finds.splice(R.finds.indexOf(f), 1); W.findMesh[f.i].visible = false; sfx('perfect'); burst('spark', f.x, 0.6, f.z, 14); pan.act('joy');
  if (Math.random() < 0.5) { const n = 2 + Math.floor(Math.random() * 5); S.money += n; ui.setMoney(S.money, true); ui.float(`+${n}`, f.x, 1.4, f.z); ui.toast(`<span class="coin sm"></span> ${pick(HALLAZGO)}`); }
  else { const g = pick(['nueces', 'aceitunas', 'semillas', 'levadura']); S.ing[g] = (S.ing[g] || 0) + 1; ui.float(`+1 ${ING[g].n.toLowerCase()}`, f.x, 1.4, f.z, 'star'); ui.toast(`${iimg(g)}${pick(HALLAZGO)}`); }
  save();
}
/** Lo que hay de nuevo en el álbum esta mañana: que ha llegado o que viene escrito. */
function avisaAlbum(first) {
  const n = contestaHogaza(S, R.fair && S.fin < S.day); if (first || !hayAlbum(S)) return; ponEsquina(S);
  if (!(S.hecho ||= {}).albumllega) { S.hecho.albumllega = 1; if (!Object.keys(S.album || {}).length) return luego(7600, { html: 'Zarza ha dejado algo <b>junto al banco.</b> Es de tu abuela.', cara: 'wow', senala: ESQUINA }); }
  if (n) luego(7600, { html: S.fin ? 'Hogaza ha estado mirando el álbum. <b>Y escribiendo.</b>' : 'Ha vuelto el álbum. <b>Viene escrito.</b>', cara: 'wow', senala: ESQUINA });
}
/** Donde se para Madre a señalar el buzón. */
const BUZON = { x: 7.7, z: 2.6, station: 'buzon', label: 'El buzón' };
/** Los domingos: elegir un pan y mandárselo a Hogaza. */
function saca() {
  const panes = panesAMano();
  if (!panes.length) { sfx('no'); return RIN.dice('Primero hay que <b>hornear uno</b>.', { cara: 'sad' }); }
  R.senala = null; conBandeja((coge, suelta) =>
  mandaPan({ pan, S, panes, coge(id) { coge(id); S.sacas = (S.sacas || 0) + 1; S.sacaDia = S.day; if (sinVer(S)) S.albumVa = S.day; cnt('domingos'); save(); },
    fin(ok) { suelta(); if (!ok) return; ponEsquina(S); setTimeout(() => RIN.dice(S.albumVa === S.day ? 'Va con <b>el álbum.</b> Que las vea.' : S.sacas === 1 ? 'Tarda <b>dos días</b> en llegar. A ver qué dice.' : 'Va calentito. <b>Llega duro.</b> Le gusta igual.', { cara: 'happy' }), 500); } }));
}
/** El banco de la puerta: solo, o los domingos con ella. */
function banco() {
  sentarse({ pan, S, tx: (h) => S.hero === 'isart' ? heroTx(h) : h, coge() { const id = [...BREAD_ORDER].reverse().find(x => x !== 'rosca' && R.shelf[x]?.length); if (!id) return null; R.shelf[id].pop(); refreshBaskets(); return id; }, hablado() { S.domingos = (S.domingos || 0) + 1; S.domDia = S.day; save(); } });
}
function openMail() {
  const m = R.mail, N = NEIGH[m.from], g = m.gift; R.mail = null; sfx('page');
  if (m.propia != null) { S.propias = m.propia + 1; S.propiaDia = S.day; save(); return letter(PROPIAS[m.propia], 'Una carta de Hogaza para Hogaza', () => RIN.dice(m.propia ? 'Esta también <b>era para ella</b>.' : 'Es su letra. <b>Y es para ella.</b>', { cara: 'huele' }), false, { papel: 'cuaderno' }); }
  if (m.disco) { S.radio.carta = S.day; save(); return letter(CARTA_DISCO, 'Hogaza ha oído la radio', () => { sfx('good'); pan.act('abraza'); RIN.dice('El salto <b>también es la canción.</b>', { cara: 'happy' }); }, false, { papel: 'postal', pliegues: 1, corte: S.firma?.length ? S.firma : null }); }
  if (m.resp != null) { (S.resp ||= []).push(m.resp); save(); return letter(RESPUESTAS[m.resp], 'Ha contestado la abuela', () => { sfx('good'); pan.act('abraza'); }, false, { papel: 'postal', pliegues: 1, corte: S.firma?.length ? S.firma : null }); }
  letter(['Pan:', m.text, g.coins ? `Dentro hay ${g.coins} monedas envueltas en papel de periódico.` : `Dentro hay ${g.n} de ${ING[g.ing].n.toLowerCase()}.`, { t: N.n, firma: 1 }], 'Una carta en el buzón', () => { if (g.coins) { S.money += g.coins; ui.setMoney(S.money, true); sfx('coin'); } else { S.ing[g.ing] = (S.ing[g.ing] || 0) + g.n; sfx('good'); ui.toast(`${iimg(g.ing)}+${g.n} ${ING[g.ing].n.toLowerCase()}`, 'good'); } save(); }, false, { papel: m.from, sello: XI.face[m.from]?.happy });
}
// ---------- la radio del obrador ----------
const stOpen = (st) => !st.need || !!S.ach[st.need];
/** Pone en el aire lo que marque el dial de la partida. */
function applyRadio() { const r = S.radio, aqui = RADIO.find(s => s.id === R?.zone); if (aqui) { setStation(aqui.id, aqui.tracks); setTune(1, 0); return; } if (r.off) { setStation('off'); setTune(1, 0); return; } const a = radioAt(r.f, stOpen); if (a.st) { setStation(a.st.id, a.st.tracks); setTune(a.sig, 1 - a.sig); } else { setStation('none'); setTune(0, 1); } }
/** La contraseña de la radio: quien llega bailando al puesto de Pipa se lleva algo. */
function bailaPipa() {
  const [id, n] = punadoDe(S.day), day = R; nav.cancel(); pan.goto = null; ui.prompt(null); marker.visible = false; if (R.senala?.activity === 'baile') R.senala = null;
  llegaBailando({ pipa, id, n, da() { if (R !== day || R.today.bailado) return; R.today.bailado = 1; S.ing[id] = (S.ing[id] || 0) + n; ui.float(`+${n} ${ING[id].n.toLowerCase()}`, pan.x, 2.2, pan.z, 'star'); sfx('good'); cnt('bailes'); save(); } });
}
/** Lo que suena de verdad en el obrador ahora mismo: su emisora, si entra limpia. */
const suena = () => { const r = S?.radio; if (!r || r.off) return null; const a = radioAt(r.f, stOpen); return a.sig > .9 ? a.st.id : null; };
/** Se va hasta la radio y se pone a los mandos. En casa, la gramola pasa de un disco a otro. */
function useRadio() {
  if (mode !== 'play' || !R || R.ended || ocupada() || tweens.length) return; if (R.zone === 'home' && S.home.gramola) return gramola();
  if (R.zone) return sfx('no', { v: .5 }), RIN.dice('La radio está <b>en el obrador.</b>', { cara: 'duda' }); if (R.carry) return sfx('no', { v: .5 }), RIN.dice('Con la bandeja en las manos <b>no se gira nada.</b>', { cara: 'enfado' });
  const [x, z] = W.radio.st; if (Math.hypot(pan.x - x, pan.z - z) > 1.25) return nav.walk({ x, z, activity: 'radio' });
  nav.cancel(); pan.goto = null; ui.prompt(null); marker.visible = false; R.today.tocada = 1; if (S.radio.prest != null) { comoEstaba(S.radio); for (const c of R.cust) if (c.st === 'alDial') { c.ch.action = null; leave(c); } } let foto = null; const day = R;
  abreRadio({ S, R, abierta: stOpen, clima: climaDe, aplica: applyRadio, clave() { R.today.clave = true; }, encontrada() { cnt('emisoras'); save(); },
    dedicado(nb, bien, st) { foto = { nb, bien }; if (nb !== 'hogaza') { gainPts(nb, bien ? 3 : 1); if (bien) (S.radio.sabe ||= {})[nb] = st; } cnt('discos'); sfx('heart'); save(); },
    acaba() { checkLogros(); save(); if (R !== day || !foto) return; const c = R.cust.find(c => c.nb === foto.nb && ['wait', 'served', 'linger'].includes(c.st)); if (c) alOir(c); else if (foto.nb === 'hogaza') setTimeout(() => R === day && RIN.dice('Ese no se oye aquí. <b>Se oye allí.</b>', { cara: 'huele' }), 700); } });
}
/** Se entera de que en la radio ha sonado algo para ella o para él. */
function alOir(c) { const a = acuse(S, c.nb); if (!a) return; c.disco = a.bien ? 2 : 1; say(c, a.tx.replace(/<[^>]*>/g, ''), 3600); c.ch.act(a.bien ? 'joy' : 'nod'); c.ch.say('happy', 2.6); sfx('heart'); save(); }
/** La música de cada cual se nota: quien oye la suya mientras espera, la baila y no mira el reloj. */
function alSon(c, dt, st) {
  const ch = c.ch, su = !!st && !!c.nb && GUSTO[c.nb] === st; ch.son = su ? 1 : st ? .26 : 0; if (!su || ch.action || parada()) return;
  c.extraPatience = (c.extraPatience || 0) + dt * .5; if ((c.nota = (c.nota ?? 1) - dt) > 0) return; c.nota = 1.3 + Math.random() * 1.1; tararea(ch.x + (Math.random() - .5) * .3, 1.55 * ch.scale, ch.z); if (Math.random() < .6) ch.say('canta', 1.1); (S.radio.sabe ||= {})[c.nb] ||= st;
}
function gramola() {
  const r = S.radio, l = RADIO.filter(s => r.found[s.id] && stOpen(s)), s = l[(l.findIndex(s => s.id === suena()) + 1) % l.length], g = W.home.fur.gramola, p = g.getWorldPosition(homeMark).toArray(); nav.cancel(); pan.goto = null; pan.yawTo = Math.atan2(p[0] - pan.x, p[2] - pan.z); pan.act('give'); sfx('tiza', { pitch: .8, v: .5 });
  setTimeout(() => { if (!R?.inHome) return; r.off = false; r.f = s.f; r.last = s.id; applyRadio(); sfx('place', { pitch: 1.4 }); ui.float(s.n, p[0], 2.0, p[2], 'star'); for (let i = 0; i < 2; i++) tararea(p[0] + (i - .5) * .3, 1.3, p[2]); if (l.length === 1) RIN.dice('Los demás discos se encuentran <b>en el dial del obrador.</b>', { cara: 'pillo' }); save(); }, 300);
}

// ---------- quién lleva el obrador ----------
const heroTx = (() => { const T = [[/Querida Pan/g, 'Querido Isart'], [/mi niña/g, 'mi niño'], [/(, |¡|>|^)Pan(?=[!.?,:»<]|$)/g, '$1Isart'], [/despacha Pan/g, 'despacha Isart'], [/la nieta/g, 'el nieto'], [/La niña del lazo/g, 'El niño'], [/es tu nieta\. Se llama Pan, como el pan/g, 'es tu nieto. Se llama Isart'], [/Mi nieta/g, 'Mi nieto'], [/Es pequeña/g, 'Es pequeño'], [/Buena chica/g, 'Buen chico'], [/^Pan\. Qué cosa\. Pues/g, 'Isart. Pues'], [/\bhija\b/g, 'hijo'], [/chiquilla/g, 'chiquillo'], [/de niña/g, 'de niño'], [/Querida por/g, 'Querido por'], [/Amiga del/g, 'Amigo del'], [/Leñadora fina/g, 'Leñador fino'], [/Maestra panadera/g, 'Maestro panadero'], [/Maestra de/g, 'Maestro de'], [/Buena jefa/g, 'Buen jefe'], [/Jefa\b/g, 'Jefe'], [/jefa\b/g, 'jefe'], [/panadera a la que/g, 'panadero al que'], [/señora panadera/g, 'señor panadero'], [/la panadera/g, 'el panadero'], [/panadera/g, 'panadero'], [/más ligera/g, 'más ligero'], [/precio de amiga/g, 'precio de amigo']]; return (s) => { for (const [a, b] of T) s = s.replace(a, b); return s; }; })();
// ---------- la portada ----------
/** El primer día empieza con el horno abriendo los ojos y Madre preguntando por alguien. */
function primeraManana() {
  startDay(true); ui.show('#hud', false);
  despertar({ pan, listo() { ui.show('#hud', true); music('day'); sfx('day'); save(); setTimeout(() => { if (mode === 'play') RIN.dice('Barra u hogaza. <b>Tú eliges.</b>', { cara: 'happy' }); }, 900); } });
}
/** El primer paso fuera del obrador. */
function asomaMigas() { S.umbral = 1; umbral({ pan, listo: save }); }
let empieza = null;
/** Viste a quien se asoma como en esa partida, sin empezarla. */
function visteDe(s) { const a = S; S = { look: {}, ...s, hero: s.hero || 'pan' }; rebuildPan(); S = a; }
function portada() {
  return abrePortada({ ui, caras: XI.face, pan, viste: visteDe, otro: (hero) => hero === 'isart' ? ISART_LOOK : PAN_LOOK, calla: () => ui.toast(toggleMute() ? 'Sin sonido' : 'Con sonido'),
    juega: (i, s) => empieza(i, s), carta: (hero, listo) => { ui.tx = hero === 'isart' ? heroTx : null; letter(CARTA, 'Una carta dentro del horno', listo, false, { hero }); },
    nuevo: (i, hero) => empieza(i, { ...fresh(), hero, intro: true }, true) });
}

// ---------- lo que cuelga por delante ----------
const veces = matchMedia('(pointer:coarse)');
function montarCapa() {
  montar({ get S() { return S; }, get R() { return R; }, get pan() { return pan; }, ui, hora: () => R ? R.time / 60 : 9.5, tactil: () => veces.matches,
    sitio: (o) => toScreen(o.x, 1.1, o.z), pedido: orderState, joy: () => joy, teclas: keys,
    visible: () => mode === 'play' && !!R && !$('#hud').classList.contains('hide') && !document.body.matches('.panel-open,.in-talk,.at-work,.arranging,.in-hornada') && !fittingRoom && !toma.a && !document.body.classList.contains('faena-limpia') });
  montarOficio({ get S() { return S; }, get R() { return R; }, get pan() { return pan; }, ui, hit, guarda: save, get relax() { return CFG.relax; }, get conmuta() { return CFG.toggleHold; } });
  montaOlores({ anda: (p) => nav.walk(p), andado: 0, get S() { return S; }, get R() { return R; }, pan, ui, hit, guarda: save, get relax() { return CFG.relax; }, get conmuta() { return CFG.toggleHold; }, get busca() { return S.tut >= 7 && canNavigate() && !R.carry && !R.zone; }, fin: finOler });
  montarEnseres(); montarBocadillos(); montarRincon(); montarAromas(() => S); montarVaho(); montarRepisa(); montarLetrero(); montarTelon(); montarVestidor(); pintarCapa.quieta=reposo; porEncima(pintarCapa);
  Object.assign(capa, { sube, sello, migas, monedas: (n, de) => EN.hucha.lluvia(n, de), dice: RIN.dice, madre: MADRE, charla: montarCharla() });
  $('#btn-madre').onclick = () => { const p = canNavigate() && guidance(S, R); if (p) { nav.walk(p); MADRE.act('si'); } else if (canNavigate()) avisa(pista(S, R, pan)); else MADRE.act('no'); };
}

/** Madre dice dónde y, si hace falta, señala el sitio un rato. */
function avisa(p) { if (!p) return; RIN.dice(p.html, { cara: p.cara }); MADRE.act(p.senala ? 'si' : 'no'); if (p.senala) R.senala = { ...p.senala, hasta: R.time + 70 }; }
const COMENTA = ['Era <b>Hogaza</b>. Con su pañuelo y todo.', 'Olía igual. <b>Igual.</b>', 'Siempre con la cabeza en otra parte. <b>Qué mujer.</b>', 'Yo eso lo vi. No dije nada. <b>A nadie.</b>', 'Se me ha empañado el cristal. <b>No es nada.</b>', 'Seis. Queda <b>un hueco</b> en la repisa.', 'Ya están <b>todas</b>.'];
/** Alguien se ha acordado: queda en la repisa y en la partida. */
function acordado(id) { R.calma = R.time + 16; if ((S.rec ||= {})[id]) return; S.rec[id] = S.day; gainPts(id, 3); const n = Object.keys(S.rec).length; cnt('recuerdos'); checkLogros(); save();
  if (n === 7 && TOMAS && !S.siete) { S.siete = S.day; save(); return void setTimeout(() => siete({ pan, S }), 60); }
  setTimeout(() => RIN.dice(COMENTA[min7(n) - 1], { cara: n === 5 ? 'lagrima' : 'happy' }), 700); }
const min7 = (n) => Math.min(7, n);
/** Lo que espera su momento: un recuerdo a medias, la primera vez que huele a algo. */
let tAntojo = 0;
function pasoAntojos(dt) {
  if (R.porAcordar && MESA.libre()) { const p = R.porAcordar; R.porAcordar = null; return acordarse(p.id, p.c?.ch.root.parent ? p.c : null, MESA); }
  if ((tAntojo -= dt) > 0 || !canNavigate()) return; tAntojo = .5;
  if (R.senala && (R.senala.hasta < R.time || R.senala.activity === 'olor' && !R.senala.f?.on)) R.senala = null;
  if (!R.avisos.length && !R.zone && !R.slots.some(c => c?.st === 'wait')) avisa(leccion(S, R, pan));
}
/** Lo que Madre trae pensado para hoy: de una en una y cuando se la puede oír. */
function pasoAvisos(dt) {
  if (!R.avisos.length || !canNavigate() || RIN.hablando()) return void (R.tAviso = .8); if ((R.tAviso -= dt) > 0) return;
  const p = R.avisos.shift(); avisa(typeof p === 'function' ? p() : p);
}

// ---------- bucle ----------
const canNavigate = () => mode === 'play' && R && !enFeria() && !ui.dialogOpen && !ui.modalOpen && !R.mix && !toma.a && !ocupada();
function guideFrame() {
  const guide = $('#next-stop'), can = canNavigate();
  const gp = can && !pan.moveTo && !pan.goto && !tweens.length ? guidance(S,R) : null;
  let visible = !!gp && Math.hypot(pan.x-gp.x, pan.z-gp.z) > 1.24;
  if (visible) {
    const p = toScreen(gp.ox ?? gp.x, gp.station==='horno' ? 2.45 : gp.station==='ferm' ? 2.38 : 1.75, gp.oz ?? gp.z);
    const x = clamp(p.x, 70, innerWidth-70), y = clamp(p.y-22, 100, innerHeight-124);
    if (guide.textContent !== gp.label) guide.textContent = gp.label;
    guide.style.left = x.toFixed(1)+'px'; guide.style.top = y.toFixed(1)+'px';
    ui.guia={x,y,label:gp.label};
  }else ui.guia=null;
  guide.classList.toggle('hide', !visible);
  if (mode === 'play') {
    timers(S,R,byOven(),CFG.relax||CFG.safeHeat||R.air.keep);
    $('#bell').classList.toggle('hide',!((R.bell||sonando()) && R.spawns.length && R.time<T_LAST && !R.brb && !R.zone && shelfCount()));
    const run=$('#run'),count=R.hotRun||0;
    run.classList.toggle('hide',!count);
    if(run.dataset.n!==String(count)){
      run.dataset.n=count;
      run.innerHTML='Racha ×'+count+' '+[1,2,3].map(i=>`<i class="${i<=(count%3||3)?'ok':''}">★</i>`).join('');
      if(count)pulse(run);
    }
  }
  nav.draw(tSec);
}
/** Lo que cae del cielo. También mientras se hace otra cosa: la lluvia no espera. */
function tiempoFuera(dt) {
  const techo = R.zone === 'home' || R.zone === 'fonda', L = cam.libre, cx = L ? (L.x + L.mx) / 2 : camTarget.x, cz = L ? (L.z + L.mz) / 2 : camTarget.z;
  // La densidad de la lluvia es por segundo, también en monitores de 120 Hz.
  if(R.weather==='lluvia'&&!techo){
    // Con la cámara suelta se mira de cerca: caen en menos sitio y se ven más.
    const ax=L?11:30,az=L?11:18;R.rainDrops=(R.rainDrops||0)+dt*(L?900:840);
    while(R.rainDrops>=1){
      R.rainDrops--;
      const x=cx+(Math.random()-.5)*ax,z=cz+(Math.random()-(L?.5:.72))*az;
      if(!(Math.abs(x)<7&&z>-6.6&&z<.9))drizzle(x+1.2,z,L?.0072:.0082);
    }
  }
  { const fxk = season().fx; R.fxT -= dt; if (fxk && R.fxT < 0 && !techo && R.weather !== 'lluvia') { R.fxT = fxk === 'snow' ? 0.05 : 0.5; const x = cx - 14 + Math.random() * 28, z = cz - 11 + Math.random() * 18; if (!(Math.abs(x) < 7 && z > -6.6 && z < 0.9)) burst(fxk === 'snow' ? 'snow' : 'leaf', x, fxk === 'snow' ? 7 : 3.5 + Math.random() * 2, z, 1, { color: fxk === 'petal' ? 0xffc2d4 : [0xe9a03b, 0xd9714e, 0xf2c14e][Math.floor(Math.random() * 3)] }); } }
  if (R.weather === 'viento' && !techo) { R.leafT -= dt; if (R.leafT < 0) { R.leafT = 0.25; burst('leaf', cx - 12 + Math.random() * 8, 3 + Math.random() * 3, cz - 4 + Math.random() * 10, 1, { color: [0xffb7c9, 0xffd98a, 0xb9e38a][Math.floor(Math.random() * 3)] }); } }
}
function updatePlay(dt) {
  const manos = ocupada(), quieto = parada(), busy = ui.modalOpen || ui.dialogOpen || !!toma.a || !!busyCut || quieto;
  if (busyCut) { if (R.carry !== busyCut.c) busyCut = null; else if (busyCut(dt)) { const b = busyCut; busyCut = null; b.listo(); useOven(); } }
  // movimiento
  let mx = 0, mz = 0, arrived;
  if (!busy && !manos && mode === 'play' && !pan.goto) {
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (keys.has('w') || keys.has('arrowup')) mz -= 1; if (keys.has('s') || keys.has('arrowdown')) mz += 1;
  }
  if (pan.goto) {
    const g = pan.goto, dx = g.x - pan.x, dz = g.z - pan.z, d = Math.hypot(dx, dz);
    pan.vx = pan.vz = 0; if (d < 0.06) { pan.yawTo = g.yaw; pan.speed = 0; pan.goto = null; } else { const s = Math.min(d, 4 * dt); pan.x += dx / d * s; pan.z += dz / d * s; pan.yawTo = Math.atan2(dx, dz); pan.speed = 2.2; }
  } else {
    if (joy.on && !busy && !manos && mode === 'play') { mx = joy.x; mz = joy.y; }
    if (mx || mz || pressE) nav.cancel();
    else if (pan.moveTo && !busy && mode === 'play') {
      arrived = nav.advance();
      if (pan.moveTo) { mx = pan.moveTo.x - pan.x; mz = pan.moveTo.z - pan.z; }
    }
    const l = Math.hypot(mx, mz), sprint = keys.has('shift') || (pan.moveTo && pan.z > .7);
    const pace = (R.air.fast?1.3:1) * (R.carry ? 4 : 4.5) * (1 + comfort() * .03) * (R.rato === 'alfombra' ? 1.12 : 1) * (bond('brinco', 5) ? 1.06 : 1) * (R.fed ? 1.08 : 1) * (joy.on ? Math.min(1,l) : 1) * (sprint ? 1.44 : 1) * (segando() ? .62 : 1);
    const sp = pan.moveTo ? Math.min(pace,l/Math.max(.0001,dt)) : pace;
    const tx = l ? mx/l*sp : 0, tz = l ? mz/l*sp : 0;
    const k = pan.moveTo || busy ? 1 : 1 - Math.exp(-dt * (l ? 16 : 22));
    pan.vx = (pan.vx || 0) + (tx - (pan.vx || 0)) * k; pan.vz = (pan.vz || 0) + (tz - (pan.vz || 0)) * k;
    const v = Math.hypot(pan.vx, pan.vz);
    if (v > 0.06) {
      const p = collide(pan.x + pan.vx * dt, pan.z + pan.vz * dt, 0.3, R.zone ? W.zones[R.zone] : null), moved = Math.hypot(p[0] - pan.x, p[1] - pan.z) / dt; pan.x = p[0]; pan.z = p[1];
      if (l) pan.yawTo = Math.atan2(mx, mz); pan.speed = moved > 0.4 ? moved : 0; pan.stuck = moved < v * 0.35 ? (pan.stuck || 0) + dt : 0; if (moved < v * 0.35) { pan.vx *= 0.7; pan.vz *= 0.7; }
      if (pan.action === 'wave') pan.action = null;
      pan.stepT = (pan.stepT || 0) - dt * (moved / 3.4); if (pan.stepT < 0 && pan.speed) { pan.stepT = 0.27; setSurface(R.inHome || R.zone === 'fonda' || (!R.zone && pan.z < 0.8 && Math.abs(pan.x) < 6.6) ? 'wood' : R.zone ? 'grass' : pan.z > 0.8 && pan.z < 6.2 ? 'stone' : 'grass'); sfx('step'); if (!R.zone && !R.inHome && harina.pisa(pan.x + Math.cos(pan.yaw) * (pan.pie = -(pan.pie || .09)), pan.z - Math.sin(pan.yaw) * pan.pie, pan.yaw)) burst('flour', pan.x, .14, pan.z, 1, { tam: .5 }); if (Math.random() < 0.5) burst('dust', pan.x, 0.08, pan.z, 1, { color: pan.z > 0.7 ? 0xe9dcc0 : 0xf6ead6 }); }
    } else { pan.speed = 0; pan.vx = pan.vz = 0; }
  }
  turnMill(dt);mueveArco(dt,R.zone||R.inHome?null:pan);
  updateChar(pan, dt); updateFlying(dt); if (!R.zone) { updateEspino(dt); vidaUpdate(dt); }
  if (R.zone && zoneCh[R.zone]) for (const zc2 of zoneCh[R.zone]) { if (!zc2.posa) zc2.lookAt = zc2.sit ? null : pan; updateChar(zc2, dt); }
  if (quieto && !ui.modalOpen && !ui.dialogOpen && !toma.a) { updateCustomers(dt); if (!enFeria()) tiempoFuera(dt); pressE = false; ui.prompt(null); marker.visible = false; return; }
  if (busy) {
    if(speaking && speaking.ch!==espino)updateChar(speaking.ch,dt);
    if(toma.a){for(const v of toma.a.vivos)if(v!==pan)updateChar(v,dt);if(!toma.a.quieto)for(const c of R.cust)if(!toma.a.vivos.has(c.ch))updateChar(c.ch,dt);}
    ui.prompt(null);pressE=false;return;
  }
  // amasado
  if (mode === 'knead') {
    updateCustomers(dt); K.chef.tick(dt); pressE = false; ui.prompt(null);
    return;
  }
  if (R.autoBrb && R.carry?.stage !== 'order' && pan.z < 0.8 && Math.abs(pan.x) < 6.6) { R.autoBrb = false; setBrb(false); ui.toast('Cartel fuera: ¡abierto otra vez!'); }
  postStep(S,R,pan,tSec);
  // reloj
  R.time += dt * MIN_PER_SEC * (R.rato === 'sillon' ? .86 : 1); if(!frame.sub)ui.setTime(R.time);
  if (!R.open && R.time >= T_OPEN) { R.open = true; sfx('bell'); ui.float('¡Abierto!', -2.2, 2.5, 1.7, 'star'); }
  if (R.time > 17.5 * 60) music('eve');
  // El trabajo de la amasadora sobrevive a una pausa o una recarga.
  if (R.mix) {
    R.mix.left -= dt;
    if (R.mix.left<=0 && !R.carry && !tweens.length) {
      const {left,...batch}=R.mix;
      R.mix=null; setCarry(batch);
      sfx('tray'); burst('flour',1.65,1.3,-5.2,12);
      ui.toast(`<img src="${ICON._masa}" alt="">La amasadora ha hecho su parte`);
    }
  }
  if(R.crackle>0){
    R.crackle-=dt;
    if(R.crackle<=0&&R.carry?.stage==='baked'&&pan.action==='aroma'){
      sfx('cruje');note(isI()?1:3,.08);
      if(!reduced())burst('crumb',pan.x-.41,.86,pan.z+.44,4);
    }
  }
  // fermentadora y horno
  R.fermOpen = Math.max(0, (R.fermOpen || 0) - dt); updateTweens(dt);
  R.ferm.forEach((b, i) => { const led = W.fermLed[i]; if (!b) { led.emissive.set('#000000'); led.color.set('#6a6a6a'); return; } led.color.set(b.t >= b.need ? '#7bd389' : '#ffd166'); led.emissive.set(b.t >= b.need ? '#3fdc6a' : '#ffb020'); led.emissiveIntensity = b.t >= b.need ? 1.6 + Math.sin(tSec * 8) * 0.8 : 0.9; const was = b.t >= b.need; b.t += dt; const f = Math.min(1, b.t / b.need); const pt = W.fermSlots[i].holder.children[0]?.userData.punto; if (pt) pt.leva = f * f * (3 - 2 * f) * (1 + .05 * Math.sin(tSec * 2.4 + i)); if (!was && b.t >= b.need) { sfx('leva', { pan: (i - 1) * .22 }); burst('steam', 3.0, W.fermSlots[i].p[1] + 0.3, -4.95, 5); ui.toast(`${img(b.id)}La masa de ${BREADS[b.id].n.toLowerCase()} ha subido`, 'good'); } });
  if(R.fermG&&!frame.sub){
    const gauge=R.fermG,any=R.ferm.some(Boolean);
    gauge.style.visibility=any?'visible':'hidden';
    if(any){
      const dots=gauge.dots ||= gauge.querySelectorAll('.fb');
      R.ferm.forEach((b,i)=>{
        const e=dots[i],cls='fb'+(b?(b.t>=b.need?' ok':' on'):'');
        if(e.className!==cls)e.className=cls;
        e.firstChild.style.transform=`scale(${b?0.25+Math.min(1,b.t/b.need)*.75:0})`;
      });
    }
  }
  const bakingNow = R.oven.some(x => x);
  if(!bakingNow&&R.open)R.today.idle=(R.today.idle||0)+dt; R.fire = Math.max(R.air.active.includes('fuel')?.8:S.day < 3 ? 0.6 : 0, R.fire - dt * (R.air.power>=14?.75:1) * (bakingNow ? 0.004 : 0.0006) / (1 + trk('lena') * 0.12)); const heat = heatOf(R.fire);
  if (R.spare > 0 && R.fire < 0.5) { R.spare--; refreshSpare(); R.fire = Math.min(1, R.fire + 0.4); R.fireWarn = false; sfx('fire'); burst('spark', 5.1, 1.5, -4.3, 14, { color: 0xffa040 }); ui.float('El tronco de reserva, al fuego', 5.1, 2.6, -4.3, 'star'); }
  if (R.fire < 0.2 && !R.fireWarn) { R.fireWarn = true; ui.toast('El fuego del horno flojea. Hay leña en la leñera, fuera a la derecha.'); sfx('brasas'); }

  R.oven.forEach((b, i) => {
    if (!b) return;
    const t0 = b.t;
    bakeStep(b,dt,heat*(R.soplo||1),speedOf(S),CFG.relax||CFG.safeHeat||R.air.keep);
    const look = b.t < BAKE.raw ? 0 : b.t < BAKE.gold0 ? 1 : b.t <= BAKE.gold1 ? 2 : b.t < BAKE.burnt ? 3 : 4;
    if (b.look !== look) {
      if (b.look == null || b.look < 0 || !W.ovenSlots[i].holder.children[0]?.userData.punto) holderTray(W.ovenSlots[i], b);
      b.look = look;
      if (look === 3) W.horno.susto(1.6);
      if (look === 4) { burst('crumb', 5, 1.4, -3.8, 8); sfx('quemado'); W.horno.susto(2.4); }
    }
    const tray=W.ovenSlots[i].holder.children[0];
    if(tray){
      const offset=boca.i===i?0:-(b.depth||0)*.15;
      tray.position.z+=(offset-tray.position.z)*Math.min(1,dt*16);
      // Crece de golpe al entrar y se dora sin saltos.
      const pt=tray.userData.punto,su=clamp(b.t/(BAKE.raw*.8),0,1);
      if(pt){pt.v=puntoDe(b.t);pt.leva=1+.45*su*(2-su);if(pt.abre>=0)pt.abre=.12+.88*clamp((b.t-1.2)/6,0,1);}
    }
    if (boca.i<0 && t0 < 4 && b.t >= 4 && !S.steamTip) {
      S.steamTip = true;
      ui.toast('Pulsa V o toca la bandeja al ver «¡Vapor ya!»', 'good');
    }
    if(!b.steam&&t0<steamStart(R)&&perfect(b,R)){sfx('brasa', { pan: i ? .24 : -.24 });}
    if (t0 < BAKE.gold0 && b.t >= BAKE.gold0) { sfx('ding', { pan: i ? .24 : -.24 }); W.horno.contento(2.4); if (boca.i<0) burst('steam', W.ovenSlots[i].p[0], W.ovenSlots[i].p[1] + 0.4, W.ovenSlots[i].p[2] + 0.7, 6); }
    if (b.t !== t0 && b.t > BAKE.gold1 - 2.5 && b.t < BAKE.burnt && Math.floor(b.t * 2) !== Math.floor(t0 * 2)) sfx('tick');
    if (boca.i<0 && Math.random() < dt * 2) burst('steam', W.ovenSlots[i].p[0], W.ovenSlots[i].p[1] + 0.5, W.ovenSlots[i].p[2] + 0.7, 1);
  });
  updateCustomers(dt);
  // ambiente
  tiempoFuera(dt);
  for (const o of R.orders) if (!o.done && !o.late && R.time > o.by * 60) { o.late = true; drawOrders(); ui.toast(`${face(o.who, 'sad')} Se pasó la hora del encargo de ${NEIGH[o.who].n}. Aún puedes entregarlo, a media paga`); } watchOrders();
  // ratos muertos: la primera vez que no hay nada que hacer, se enseña a dejar correr el reloj
  { const idle = R.open && !pan.speed && !R.carry && !R.zone && !R.cust.some(c => c.st === 'wait' || c.st === 'toSlot') && !R.oven.some(x => x); R.idleT = idle ? R.idleT + dt / (ffOn ? FF : 1) : 0; if (R.idleT > 20 && !S.ffTip && S.tut >= 5 && !ffOn) { S.ffTip = 1; sfx('ding'); ui.toast('<kbd>F</kbd> ¿Un rato muerto? Mantén F, o el reloj de arriba, y las horas corren hasta que pase algo', 'good'); } }
  // acción
  cur = findAction(arrived?.station,arrived?.activity);
  // Al llegar comprueba de nuevo las manos y el destinatario. No sacar
  // una hornada a medio hacer ni servir a quien ya ha abandonado la cola.
  if(arrived?.bake){
    if(!R.carry&&byOven()&&R.oven[arrived.slot]===arrived.bake&&arrived.bake.t>=BAKE.gold0&&!tweens.length){
      selectTray(arrived.slot,arrived.bake);
    }
  }else if (arrived && cur && cur.ok !== false && !cur.hold && arrived.hands === R.carry && !tweens.length) {
    const id = arrived.station;
    const same = arrived.activity ? cur.activity===arrived.activity : id === 'mostrador' ? (arrived.cust ? cur.cust === arrived.cust : cur.fn === placeBread)
                                  : id && cur.st === W.st[id];
    const early = id === 'horno' && !R.carry && !R.oven.some(b => b && b.t >= BAKE.gold0);
    if (same && !early) pressE = true;
  }
  pan.lookAt = cur?.cust ? cur.cust.ch : (pan.x > -1.6 && pan.x < -0.3 ? (R.slots.find(c => c && c.st === 'wait')?.ch || null) : null);
  if (manos || R.mix || tweens.some(w => w.dir < 0)) { pressE = false; eBuf = 0; cur = null; }
  if (pressE) { eBuf = 0.2; IND?.aprieta(); } else eBuf -= dt;
  if(cur?.cust!==lastCust){
    lastCust?.bub?.classList.remove('selected');
    if(cur?.cust){cur.cust.ch.pop(2);cur.cust.bub?.classList.add('selected');}
    lastCust=cur?.cust;
  }
  if(cur?.st===W.st.horno && !R.carry && !R.oven.some(b=>b&&b.t>=BAKE.gold0) && R.oven.some(b=>steamable(b)&&perfect(b,R))) {
    cur={...cur,ok:true,hold:false,text:'Dar vapor',fn:()=>vapor()};
  }
  if (cur) {
    const ok = cur.ok !== false, run = () => { nav.cancel(); eBuf = 0; holdT = 0; if (cur.st && cur.fn !== openRecipes) { pan.goto = { x: cur.st.x, z: cur.st.z, yaw: cur.st.yaw }; } if (cur.face != null) pan.yawTo = cur.face;
      if(cur.fn===openRecipes && arrived?.recipe)return openRecipes(arrived.recipe);
      cur.fn(); };
    if(cur.hold&&ok&&CFG.toggleHold&&pressE)run();
    else if (cur.hold && ok) { const down = keys.has('e') || keys.has(' ') || keys.has('enter') || joy.e; holdT = down ? holdT + dt / 0.8 : Math.max(0, holdT - dt * 3); if (down && Math.floor(holdT * 8) !== Math.floor((holdT - dt / 0.8) * 8)) sfx('tick'); ui.prompt(cur.text + ' (mantén)', cur.pos, true, Math.min(1, holdT)); if (holdT >= 1) run(); }
    else {
      holdT=0;
      const inClock=cur.st===W.st.horno&&!R.carry&&R.oven.some(Boolean);
      ui.prompt(inClock||llegando()?.L.mezcla>.4?null:cur.text,cur.pos,ok);
      if(ok?eBuf>0:pressE)run();
    }
    marker.visible = ok && !!cur.text; marker.position.set(cur.pos[0], cur.pos[1] - 0.52 + Math.sin(tSec * 6) * 0.05, cur.pos[2]); marker.rotation.y = tSec * 2;
  } else { ui.prompt(null); holdT = 0; marker.visible = false; }
  pressE = false;
  if(S.tut>0 && !R.keysGone){$('#keys').classList.add('gone');R.keysGone=true;}
  // fiesta y cierre
  if(canNavigate()&&!tweens.length){
    if(!S.umbral && TOMAS && S.day===1 && !R.zone && pan.z>1.3 && !R.carry && !toma.a && !ocupada())return asomaMigas();
    if(R.letterReady && !S.roscaLetter)return roscaLetter();
    if(readyFiesta()){
      if(!R.askedFiesta){R.askedFiesta=true;if(!TEST||TOMAS)avisa({html:'Están las ocho. <b>Sal a la puerta.</b>',cara:'wow',senala:{x:PUERTA[0],z:PUERTA[1],label:'Llamar a la Hornada'}});}
      else if(!R.tardeFiesta&&R.time>T_CLOSE-14){R.tardeFiesta=true;avisa({html:'Se hace de noche. <b>¿Los llamas?</b>',cara:'duda',senala:{x:PUERTA[0],z:PUERTA[1],label:'Llamar a la Hornada'}});}
      if(!$('#fiesta-ready')){
        const el=document.createElement('button');el.id='fiesta-ready';el.innerHTML=img('rosca')+' Llamar a la Hornada';el.onclick=convocar;
        $('#hud').append(el);
      }
    }else $('#fiesta-ready')?.remove();
  }
  if (!busy && !ui.modalOpen && !ui.dialogOpen && !tweens.length && R.time >= T_CLOSE && (R.time > T_CLOSE + 25 || !TOMAS || !readyFiesta()) && (!R.cust.some(c => c.st === 'wait' || c.st === 'toSlot' || c.st === 'find') || R.time > T_CLOSE + 30)) endDay();
}
/** El reloj solo corre si Pan está quieta y no hay nada que atender: se para solo al llegar alguien o al dorarse el pan. */
function ffWhy() {
  if (mode !== 'play' || !R || R.ended || ui.modalOpen || ui.dialogOpen) return 'x';
  if (pan.speed > 0.2 || pan.goto || pan.moveTo) return 'x';
  if (R.slots.some(c => c && (c.st === 'wait' || c.st === 'toSlot')) && !R.brb) return 'Hay gente esperando en el mostrador';
  if (S.tut===2 && R.ferm.some(b=>b && b.t>=b.need)) return 'La masa está lista';
  if(byOven()&&R.oven.some(b=>steamable(b)&&perfect(b,R)))return '¡Vapor ya! Toca la bandeja o pulsa V';
  if (R.oven.some(b => b && b.t >= BAKE.gold0 - 1.2 && !(CFG.relax && b.t>=BAKE.gold0 && b.t<=BAKE.gold1))) return 'El pan está a punto: ¡al horno!';
  if (R.time >= T_CLOSE - 12) return 'x';
  return '';
}
let drawTime=0;
function stillMenu(){
  return (mode==='play'||mode==='summary') && ui.modalOpen && ui.holdWorld && !ui.dialogOpen;
}
function drawFrame(){
  moverCapa(drawTime);
  const frozenView=stillMenu(),active=boca.i>=0||!!PORTADA||pan.speed>.1;
  const lead=speaking?.ch;
  if(!frozenView&&mode!=='knead'){
    const distance=camera.position.distanceTo(camTarget);
    const pixels=renderer.domElement.height*camera.projectionMatrix.elements[5]/(2*distance);
    displayDetail(W.basketGroups,cam.zoom,pixels);
  }
  if(!lead)present(drawTime,frozenView,active);
  else {
    // Solo se retira la cola para el primer plano, sin modificar sus turnos.
    const hidden=[];
    for(const c of R.cust)if(c.ch!==lead && c.ch.root.visible)hidden.push(c.ch.root);
    if(speaking?.solo && pan.root.visible)hidden.push(pan.root);
    if(speaking && !speaking.shop){
      for(const {ch} of R.stroll)if(ch!==lead && ch.root.visible && Math.hypot(ch.x-lead.x,ch.z-lead.z)<1.9)hidden.push(ch.root);
    }else{
      if(miga?.root.visible)hidden.push(miga.root);
      if(W.stool.visible)hidden.push(W.stool);
      if(W.reg.visible)hidden.push(W.reg);
      if(speaking)for(const {tag} of W.basketGroups)if(tag.visible)hidden.push(tag);
    }
    for(const o of hidden)o.visible=false;
    try{present(drawTime,frozenView,active);}finally{for(const o of hidden)o.visible=true;}
  }
  drawTime=0;
}
function frame(dt) {
  drawTime+=dt;
  if(stillMenu()){
    pressE=false;ui.prompt(null);return;
  }
  if (hitstop > 0) { hitstop -= dt; dt *= 0.06; }
  if (S && (mode === 'play' || mode === 'knead') && !frame.sub && !ui.modalOpen) S.played = (S.played || 0) + dt;
  { const k = caraCartel(); if (faena.a?.nombre !== 'cartel' && W.cartel.cara !== k) giraCartel(W, k); pasoCartel(W, dt, R && !R.zone && mode === 'play' ? clamp(1 - Math.hypot(pan.x + 2.2, pan.z - 1.7) / 9, 0, 1) : 0, R?.weather === 'viento' ? 1 : .35); }
  toma.a?.tick(dt); faena.a?.tick(dt); if(enFeria())vigilaFeria(); pasoOficio(dt); pan.morral.ver(!!S&&mode!=='title'&&!R?.sinMorral&&Object.keys(S.bag||{}).length>0); pan.morral.paso(dt); harina.pasoHarina();
  tSec += dt; windU.value = tSec * (R?.weather === 'viento' ? 2.2 : 1);
  if (mode === 'play' || mode === 'knead') updatePlay(dt);
  else if (mode === 'reveal') { updateChar(pan, dt); if (miga) updateChar(miga, dt); if (leva) updateChar(leva, dt); ui.prompt(null); }
  else if (mode === 'fiesta') { const v = fiesta?.vivos || []; for (const c of v) updateChar(c, dt); for (const c of [pan, miga]) if (c && !v.includes(c)) updateChar(c, dt); }
  else if (mode === 'title') updateChar(pan, dt);
  else { updateChar(pan, dt); if (R) for (const c of R.cust) updateChar(c.ch, dt); }
  if (mode === 'summary' && R?.ended && !toma.a && !ui.modalOpen && !ui.dialogOpen) { frame.sw = (frame.sw || 0) + dt; if (frame.sw > 2.2) { frame.sw = 0; R.showSum?.(); } } else frame.sw = 0;
  { const want = 9.5; frame.hr = frame.hr == null ? want : frame.hr + clamp(want - frame.hr, -dt * 9, dt * 9); }
  const hour = PORTADA?.hora ?? toma.a?.hora ?? faena.a?.hora ?? (R ? R.time / 60 : frame.hr), wd = R ? { lluvia: 0.85, nubes: 0.45 }[R.weather] || 0 : 0;
  const inside = pan.z < 0.8 && Math.abs(pan.x) < 6.6, inHome = R?.inHome && mode !== 'reveal';
  pan.root.position.y=walkingHeight(pan.x,pan.z,R?.zone)+(pan.peana||0);
  const zc = inHome ? W.zones[R.zone].cam : null;
  // En La Percha dejamos libre el lado de la prenda. En vertical la hoja va debajo.
  const fittingPortrait=fittingRoom && innerWidth<=760 && innerHeight>=innerWidth;
  const tm=toma.a?.activa?toma.a:null;
  const focus = tm ? { ...tm.foco } : fittingRoom ? (fittingPortrait
    ? {x:pan.x,z:pan.z+1.15,y:-.88}
    : {x:pan.x+Math.min(1.45,innerWidth/innerHeight*.84),z:pan.z,y:-.04})
    : speaking ? speaking.focus : inHome ? { x: clamp(pan.x, zc[0], zc[1]), z: clamp(pan.z - 0.5, zc[2], zc[3]) } : mode === 'reveal' && R.reveal[0] ? { x: clamp(UPG[R.reveal[0]].at[0], -11, 11), z: clamp(UPG[R.reveal[0]].at[2], -3.4, 8) } : mode === 'title' ? { x: 0, z: 0.5 } : mode === 'knead' ? { x: 0.0, z: -4.5 } : ui.dialogOpen && cur?.cust ? { x: -2, z: cur.cust.ch.z + 0.3 } : { x: clamp(pan.x + (pan.vx || 0) * 0.32, -18.5, 18.5), z: clamp(pan.z + (pan.vz || 0) * 0.22 + (inside ? -0.6 : 0.2), -3.4, 10.5) };
  if(inside && !ui.dialogOpen && !ui.modalOpen && mode==='play' && innerWidth<innerHeight*.9 && R.slots.some(c=>c?.bub)){
    // En vertical, dejar un margen junto al mostrador para el pedido.
    focus.x-=1.39*clamp((.9-pan.x)/1.5,0,1)*clamp((pan.x+4.8)/1.8,0,1);
  }
  const pool=W.lagoon;
  if(pool.watch){
    if(mode!=='play'||!R||R.zone||pan.moveTo||ui.dialogOpen||ui.modalOpen||pan.speed>.22||
       Math.hypot(pan.x-pool.fromX,pan.z-pool.fromZ)>.32||pool.wave<.44)pool.watch=false;
    else if(!reduced()){
      const wide=innerWidth>innerHeight;
      focus.x=12+pool.dx*(wide?.613:.26);
      focus.z=8.84+.53*pool.dz;
      focus.y=-.295;
      focus.zoom=clamp(.69*innerHeight/innerWidth,.487,.819);
    }
  }
  // Segando, la cámara se mete en el trigo.
  if (R?.zone === 'molino' && !tm && !speaking && segando()) { focus.zoom = innerWidth > innerHeight ? .70 : .82; focus.x = clamp(pan.x, zc[0] - 1.6, zc[1] + 1.6); focus.z = clamp(pan.z - .3, zc[2], zc[3] + .7); }
  // Bajo techo: la corteza del obrador se levanta y la cámara mira desde arriba.
  const bajo = cam.libre?.cerrado ? false : tm ? tm.bajo : !R?.zone && (mode === 'fiesta' ? false : mode === 'knead' ? true : mode === 'reveal' && R?.reveal?.[0] ? UPG[R.reveal[0]].at[2] < .6 && Math.abs(UPG[R.reveal[0]].at[0]) < 6.6 : speaking ? speaking.ch.z < 1.3 && Math.abs(speaking.ch.x) < 6.9 : pan.z < (W.corteza.abierta ? 1.85 : 1.35) && Math.abs(pan.x) < 6.95);
  frame.bajo = bajo;
  cam.fueraTo = tm ? tm.fuera : R && !R.zone && !bajo && mode === 'play' && !speaking && !fittingRoom ? 1 : 0;
  if (cam.fueraTo && !tm) { focus.x = clamp(focus.x, -20.5, 20.5); focus.z = Math.min(focus.z, 9.4) - .9; }
  if(toma.a?.corte){frame.snap=true;toma.a.corte=false;}
  updateCamera(dt, focus, frame.snap); if (frame.snap) W.corteza.seco = true; frame.snap = false;
  moverTejado(W, dt, bajo, pan.x, pan.z); moverCalor(dt, reduced());
  clearPortrait();
  {
    const on=R&&!inHome&&!inside&&mode==='play'?1:0;
    frame.see=frame.see==null?on:frame.see+(on-frame.see)*Math.min(1,dt*6);
    const subject=speaking?.ch||pan, portrait=fittingRoom;
    const center=speaking?1.12:portrait?1.05+pan.root.position.y:.75;
    const ver=cam.libre?.ver;
    if(ver)setSee(ver[0],ver[1],ver[2],cam.libre.mezcla,ver[3]);
    else setSee(subject.x,center,subject.z,cam.libre?0:portrait?1:frame.see,fittingRoom?6:1.7);
  }
  // En la Verbena nunca llueve: allí siempre es la misma noche.
  const alli=enFeria(),llueve=R?.weather==='lluvia'&&!alli;
  cam.verbena=alli;
  setTimeOfDay(hour, alli?0:wd);
  if(fittingRoom){hemi.intensity+=.52;fill.intensity+=.65;}
  updateWorld(dt, hour, { rain:llueve,lluvia:llueve,gentle:reduced(),wind: R?.weather === 'viento'&&!alli, baking: R ? [!!R.oven[0], !!R.oven[1]] : null, fire: PORTADA?.lumbre ?? R?.fire, zone: R?.zone, fermOpen: R?.fermOpen > 0, fermBusy: R?.ferm.some(x => x), panEn: R && !R.zone ? [pan.x, 1.1 + pan.root.position.y, pan.z] : null });
  pasoLlegada(dt, pan.speed > .3 || ocupada());
  if (R?.zone === 'huerta') pasoHuerta(W, dt, tSec, { hora: hour, pan, plots: S.plots, lluvia: llueve, viento: R.weather === 'viento', noche: light.night > .5, suave: reduced(), ocupa: OF.bancal, sfx });
  if (R?.zone === 'molino') pasoMolino(W, dt, tSec, { pan, viento: R.weather === 'viento', lluvia: llueve, noche: light.night > .5, suave: reduced(), sfx }), pasoSiega(dt, { baja: keys.has('e') || keys.has(' ') || keys.has('enter') || !!joy.e, libre: canNavigate() && !R.carry, ch: zoneCh.molino?.[0] });
  // flecha del tutorial sobre el sitio al que toca ir, sonido ambiente y música más baja al hablar
  if(!frame.sub)guideFrame(); if (lejos !== (R?.zone || null)) acerca(R?.zone || null);
  if(ui.dialogOpen || K || cam.libre) marker.visible=false;
  if (ui.dialogOpen !== frame.dk) { frame.dk = ui.dialogOpen; duck(frame.dk); }
  { const z = R?.zone || null, town = R && !z, free = !R || ['title', 'fiesta', 'letter'].includes(mode);
    if (R && frame.zr !== z) { frame.zr = z; applyRadio(); } // En la fonda y en el molino suena lo que emiten desde allí.
    const gr = z === 'home' ? !!S.home?.gramola : z === 'fonda' || z === 'molino';
    let waiting = 0;
    if (town) for (const c of R.slots) if (c?.st === 'wait') waiting++;
    let leva = 0, corteza = 0, horneando = false;
    if (town) {
      for (const b of R.ferm) if (b && b.t < b.need) leva++;
      for (const b of R.oven) if (b && b.t < BAKE.burnt) {
        horneando = true;
        corteza = Math.max(corteza, clamp((b.t - BAKE.raw) / (BAKE.gold0 - BAKE.raw), 0, 1));
      }
    }
    const vista = camera.matrixWorld.elements;
    audioScene({ free, place: z, fair: alli, mixer: town && R.mix?.left > 0 && inside, summary: mode === 'summary', hour: R?.time / 60, waiting,
      inside: inside && !z || gr, home: z === 'home', zone: gr ? null : z, pegado: faena.a?.nombre === 'radio',
      rain: llueve, wind: R?.weather === 'viento' && !alli, night: light.night, fire: R?.fire, doorD: Math.hypot(pan.x, pan.z - .9),
      hora: hour, x: pan.x, z: pan.z, dx: vista[0], dz: vista[2], mapa: W, estacion: W.estacion?.n,
      nubes: R?.weather === 'nubes', mojado: R?.mojado, oscuro: light.night > .5, hornada: mode === 'fiesta',
      tarea: faena.a?.nombre, ocupado: ui.modalOpen || ui.dialogOpen || !!toma.a, manos: !!K,
      fuente: !!S?.up?.fuente, abierto: R?.open, ausente: R?.brb, festivo: R?.fair, paseantes: R?.stroll.length,
      horneando, corteza, leva, lampara: R?.rato === 'lampara', aspas: W.molino?.vel, giro: faena.a?.giro,
      acequia: W.sprinkler?.visible, abejas: W.hive?.visible, flor: z === 'huerta' && S.plots?.some(p => p?.r) });
    pasoRadio(dt, tSec, { S, cerca: !z && (!R || inside || !!cam.libre || Math.hypot(pan.x + 5.6, pan.z + 3.5) < 6.8), quieto: reduced(), escena: faena.a?.nombre === 'radio' }); pan.son = town && inside && mode === 'play' && !pan.carry && !faena.a && suena() ? .22 : 0; }
  if (R && mode === 'play' && !R.inHome) { frame.amb = (frame.amb || 2) - dt; if (frame.amb < 0) { frame.amb = 0.25 + Math.random() * 0.5; const outside = pan.z > 0.9 || Math.abs(pan.x) > 6.8; if (outside && R.weather !== 'lluvia' && light.night < 0.5 && Math.random() < 0.3) ambient('chirp'); if (Math.hypot(pan.x - 5.1, pan.z + 3.8) < 4 && Math.random() < 0.45 + R.fire * 0.4) ambient('crackle'); if (S.up.fuente && Math.hypot(pan.x + 10.2, pan.z - 7) < 5) ambient('water'); } }
  updateLife(dt, tSec, pan, { follow:R?.petted&&!R?.zone,away:R?.zone,rain: R?.weather === 'lluvia', night: light.night > 0.6 || (R && season().n === 'invierno'), onFlush: () => sfx('whoosh') });
  if (R && mode !== 'title') { hornoHuele(); humean(dt); pasoOlores(dt); if (!toma.a) pasoRepisa(dt, tSec); pasoResto(dt); pasoCampana(dt); pasoSaca(dt, tSec); pasoEsquina(dt, tSec, porLeer(S)); if (R.trasFoto && !faena.a && canNavigate()) { R.trasFoto = false; openAlbum(); } pasoAbuela(dt, pan, !R.zone && mode !== 'fiesta'); if (mode === 'play') pasoAvisos(dt), pasoAntojos(dt), pasoFalta(dt), pasoSueno(dt); }
  updateParticles(dt,!frame.sub);
  if(!frame.sub){
    if(speaking)ui.reaction?.(speaking.ch);
    ui.update(inside&&!R?.zone&&mode==='play');
  }
}
let last = performance.now(), sinImagen = false;
function loop(now) {
  if (sinImagen || document.hidden) { last = now; requestAnimationFrame(loop); return; }
  const elapsed=(now-last)/1000; last=now;
  if (!(elapsed>0)) { requestAnimationFrame(loop); return; }
  const dt=Math.min(.05,elapsed);
  trackFrame(elapsed,(mode==='play'||mode==='knead')&&!ui.modalOpen&&!ui.dialogOpen&&!ffOn);
  const want = keys.has('f') || ffHold, why = want ? ffWhy() : 'x', on = want && why === '';
  if (on !== ffOn) { ffOn = on; document.body.classList.toggle('ff', on); if (on) sfx('whoosh'); }
  if (want && why && why !== 'x' && why !== loop.why) { ui.toast(why); if(!why.includes('Vapor'))sfx('no'); } loop.why = want ? why : null;
  frame(dt); if (on) { frame.sub = true; for (let i = 1; i < FF && ffWhy() === ''; i++) frame(dt); frame.sub = false; if (Math.floor(now / 140) !== Math.floor((now - dt * 1000) / 140)) sfx('tick'); }
  drawFrame(); requestAnimationFrame(loop);
}

// ---------- arranque ----------
function prepareUI(art){
  if(art?.extra?.face?.pan&&BREAD_ORDER.every(k=>art.bread?.[k])){
    ui.init(art.bread,art.extra);
    return;
  }
  // Ruta de desarrollo y de recuperación si falta la caché de ilustraciones.
  const furniture=Object.fromEntries(Object.entries(W.home.fur).map(([id,g])=>{
    const c=g.clone(true);c.visible=true;c.position.set(0,0,0);
    c.rotation.set(0,id==='sillon'?.5:0,0);return [id,c];
  }));
  ui.init(renderIcons(),renderExtras(200,furniture,itemModels()));
}
async function boot(art) {
  const opening=document.getElementById('boot');
  const progress=opening.querySelector('[role=progressbar]');
  const steps={
    assets:'Ilustraciones',graphics:'Luces',ground:'Prados',bakery:'Obrador',
    village:'Pueblo',cast:'Vecinos',ready:'Todo listo'
  };
  const names=Object.keys(steps);
  let sliceStart=performance.now();
  function checkpoint(key){
    const n=names.indexOf(key)+1;
    opening.dataset.state=key;
    progress.setAttribute('aria-valuenow',n);
    progress.setAttribute('aria-valuetext',steps[key]);
    opening.style.setProperty('--k',(n/names.length).toFixed(3));for(let i=0;i<n;i++)progress.children[i].classList.add('on');
    performance.mark('opening-'+key);
    // Deja que se pinte el progreso entre bloques costosos. No hay un
    // temporizador de carga ni esperas de animación para entrar en el juego.
    if(key!=='ready'&&!document.hidden&&(key==='cast'||performance.now()-sliceStart>=14)){
      return new Promise(resolve=>requestAnimationFrame(()=>{
        sliceStart=performance.now();
        resolve();
      }));
    }
  }
  await checkpoint('assets');
  opening.dataset.problem='graphics';
  setQuality(CFG.q);
  initGfx(document.getElementById('c')); initParticles();
  delete opening.dataset.problem;
  await checkpoint('graphics');
  await buildWorld(checkpoint);
  aparta();
  const agrupa = batchVillage(scene, renderer, lejanos);
  abreHogar(W).then(() => {
    agrupa?.(W.home.g, 'home');
    if (W.fonda?.g) agrupa?.(W.fonda.g, 'fonda');
  }, () => {});
  abreMolino(W).then(() => agrupa?.(W.molino.g, 'molino'), () => {});
  if(!art?.extra?.face?.pan)await abreHogar(W).catch(()=>{});
  prepareUI(art);
  initVida({ get relax(){return CFG.relax;}, get S() { return S; }, get R() { return R; }, pan, face, pick, lvl, hit, emote, vecino: (nb) => nbChar[nb], talk, letter, travel, gainPts, addRep, cnt, save, checkLogros, refreshBaskets, takeE: () => { const e = pressE; pressE = false; return e; }, eDown: () => keys.has('e') || keys.has(' ') || keys.has('enter') || !!joy.e });
  scene.add(pan.root, marker); nav = walker(pan, () => R, travel); initLife();
  await checkpoint('cast');
  connectGame();
  montarCapa();
  // La postal protege el primer dibujo, que espera a los sombreadores de la escena.
  frame(1/30);
  if(!Q.has('sinprecalentar'))precalienta([[escenaCapa,lenteCapa]]);
  if(TEST)render();else drawFrame();
  checkpoint('ready');
  opening.dispatchEvent(new Event('opened'));
  opening.classList.add('out');
  const release=()=>opening.remove();
  opening.addEventListener('transitionend',e=>{if(e.target===opening)release();});
  setTimeout(release,620);
  if(!TEST){last=performance.now();requestAnimationFrame(loop);}
}
function connectGame(){
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if(ocupada()&&!ui.modalOpen&&!ui.dialogOpen&&!toma.a){if([' ','enter','tab','arrowup','arrowdown'].includes(k))e.preventDefault();initAudio();resumeAudio();if(!e.repeat&&['e',' ','enter'].includes(k))keys.add(k);return faena.a.tecla(k,true,e.repeat);}
    if(toma.a&&!ui.modalOpen&&!ui.dialogOpen){if(['e',' ','enter','escape'].includes(k)){e.preventDefault();if(!e.repeat)saltaToma(k==='escape');}return;}
    if(ui.modalOpen && panelInput(e,k))return;
    if (k === 'tab' || ((k === ' ' || k === 'enter') && mode !== 'title' && !e.target.matches?.('input,textarea'))) e.preventDefault(); if (e.repeat) return; initAudio(); resumeAudio();
    if(mode==='fiesta')return;
    if (k === 'm') return ui.toast(toggleMute() ? 'Sin sonido' : 'Con sonido');
    if (ui.dialogOpen) {
      if(k==='arrowleft')ui.dlgBack?.();
      if(['e',' ','enter','arrowright'].includes(k))ui.dlgNext?.();
      return;
    }
    if (ui.modalOpen) { if (k === 'escape' && mode!=='summary') return ui.onBack?ui.onBack():ui.closeModal(); ui.onKey?.(k==='tab'&&e.shiftKey&&$('#modal .book')?'prev-tab':k); return; }
    if(k==='o'&&canNavigate()&&byOven())return peekOven();
    keys.add(k); if (mode === 'knead') return kneadKey(k);
    if (k === 'e' || k === ' ' || k === 'enter') pressE = true;
    if ((k === 'l' || k === 'tab') && mode === 'play') openBook();
    if (k === 'b' && mode === 'play') toggleBrb();
    if (k === 'r' && mode === 'play') useRadio();
    if (k === 'escape' && mode === 'play') openPause();
    if (k === 'p') aLaVerbena();
    if(k==='y'&&canNavigate()&&readyFiesta())convocar();
    if (k === 'h') seePost();
    if(k==='i')return R.zone?openTrail():openAgenda();if(k==='u')openThread();
    if (k === 'j' && canNavigate()) openClub(S);
    if (k === 'g' && canNavigate()) nav.map(S);
    if((k==='1'||k==='2')&&canNavigate()&&R.oven[+k-1])return selectTray(+k-1);
    if (k === 'v' && canNavigate()) vapor();
    if (k === 'c') takePhoto();
    if (k === 't' && canNavigate()) ringBell();
    if (k === 'q' && mode === 'play' && cur?.pick && cur.cust) openBasket(cur.pick, cur.cust);
    if (k === 'q' && mode === 'play' && cur?.gift) openGift(cur.gift);

  });
  addEventListener('keyup', (e) => {const k=e.key.toLowerCase();keys.delete(k);faena.a?.tecla(k,false);K?.chef?.lift(k);});
  function sueltaMandos() {
    keys.clear();
    if (faena.a) {
      faena.a.teclas.clear(); faena.a.dedo = null; faena.a.suelta();
    }
    if (K) { K.dedo = null; K.chef.interrumpe(); }
    ffHold = joy.e = joy.on = pressE = false;
    joy.x = joy.y = holdT = eBuf = 0;
    $('#stick i').style.transform = '';
  }
  addEventListener('blur', sueltaMandos);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sueltaMandos();
    else last = performance.now();
  });
  // Al perder WebGL tampoco avanzan el horno, los pedidos ni los tirones.
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault(); sinImagen = true; sueltaMandos(); if (mode === 'play') save();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    last = performance.now(); sinImagen = false; frame.snap = true;
  });
  { const ck = document.querySelector('#cal .clock'); ck.addEventListener('pointerdown', (e) => { e.stopPropagation(); ffHold = true; }); addEventListener('pointerup', () => { ffHold = false; }); addEventListener('pointercancel', () => { ffHold = false; }); }
  setInterval(() => { if (!TEST && S && mode === 'play' && !ui.modalOpen) saveMid(); }, 5000); addEventListener('visibilitychange', () => { if (document.hidden && S && !TEST) saveMid(); }); addEventListener('pagehide', () => { if (S && !TEST) saveMid(); });
  addEventListener('pointerdown', () => { initAudio(); resumeAudio(); });
  setVolume(CFG.mus, CFG.sfx, CFG.amb); setSound(CFG.snd !== 'synth'); montaRadio(stOpen); buildPercha();
  const fit = () => { const st = document.documentElement.style, base = Math.min(innerWidth / 1280, innerHeight / 720), small = base < 0.8;
    // en pantallas pequeñas la interfaz no encoge con la ventana: se queda en un tamaño que se lee y las hojas se recolocan
    const z = small ? clamp(Math.min(0.8, innerWidth / 600), 0.5, 0.8) : Math.min(base, 1.3), zs = small ? clamp(Math.min(innerWidth / 900, innerHeight / 470), 0.5, 0.82) : Math.min(base, 1.3);
    st.setProperty('--title-size', Math.min(innerHeight/(innerWidth<=innerHeight?799:718),innerWidth/(innerWidth<=innerHeight?450:915)).toFixed(3));
    st.setProperty('--z', z.toFixed(3)); st.setProperty('--zs', zs.toFixed(3)); st.setProperty('--vh', (innerHeight / zs / 100).toFixed(3) + 'px'); st.setProperty('--vw', (innerWidth / zs / 100).toFixed(3) + 'px'); document.body.classList.toggle('small', small); }; fit(); addEventListener('resize', fit);
  initDesk();
  $('#money').insertAdjacentHTML('afterbegin',purse);
  $('#rep .rosette').insertAdjacentHTML('afterbegin',medal);
  $('#money').onclick=$('#rep').onclick=openLedger;
  $('#cal .sunarc').insertAdjacentHTML('beforeend',hills);
  function openThread(fromAgenda=false){
    if(!canNavigate())return;
    openTable(S,R,{toggle:togglePin,outfit:panLook,save,storeRings:()=>{keepRings(S,R);refreshBaskets();save()},back:fromAgenda?()=>openAgenda('visit'):null,serve:c=>nav.town({station:'mostrador',cust:c,x:-.92,z:c.ch.z}),oven:id=>nav.town({...W.st.mesa,station:'mesa',recipe:id}),party:readyFiesta()?convocar:null});
  }
  function openAgenda(focus=''){
    if(!canNavigate()||tweens.length)return;
    daybook(S,R,{nav,thread:()=>openThread(true),post:seePost,book:()=>openBook(),basket:openBasket,ordHave,ordPay,hhmm,focus,explore:openTrail});
  }
  $('#goal').onclick=()=>openAgenda();$('#orders').onclick=()=>openAgenda('orders');
  $('#shelf').onclick=e=>{
    if(!canNavigate()||tweens.length)return;
    const id=e.target.closest('[data-stock]')?.dataset.stock;
    if(id)openBasket(id);
    else if(e.target.closest('.more-stock'))openAgenda('stock');
  };
  $('#bell').onclick=ringBell;
  $('#btn-fair').onclick=aLaVerbena;
  $('#btn-club').onclick=()=>{if(canNavigate())openClub(S);};
  function seePost(){
    if(!canNavigate()||tweens.length)return;
    openPost(S,R,{town:nav.town,end:endDay,save,refresh:refreshBaskets,relax:CFG.relax,
      price:(id,loaf)=>dealPrice(S,R,id,loaf,priceOf,toqueK)});
  }
  $('#air-day').onclick=seePost;
  $('#trail').onclick = openTrail;
  $('#btn-map').onclick = () => { if(canNavigate()) nav.map(S); };
  $('#btn-pause').onclick = () => { if(mode==='play' && !ui.dialogOpen && !ui.modalOpen) openPause(); };
  $('#next-stop').onclick = () => { const p=canNavigate() && guidance(S,R); if(p) nav.walk(p); };
  $('#batches').onclick = e => {
    const btn=e.target.closest('button');
    if (!btn || !canNavigate()) return;
    if(btn.dataset.st==='horno')return selectTray(+btn.dataset.slot,btn.tray);
    nav.town(W.st[btn.dataset.st]);
  };
  const cv = document.getElementById('c'); if (touchScreen) $('#touch').classList.remove('hide');
  $('#prompt').addEventListener('pointerdown', (e) => { e.stopPropagation(); pressE = true; joy.e = true; });
  cv.addEventListener('pointerdown', (e) => {
    if (ui.dialogOpen) return ui.dlgNext?.(); if (ui.modalOpen) return;
    if(toma.a)return saltaToma();
    if (ocupada() || mode === 'knead') {
      // Mantener el gesto al salir del lienzo. El segundo dedo no roba el primero.
      if ((ocupada() ? faena.a.dedo : K.dedo) != null) return;
      if (e.isTrusted) {
        try { cv.setPointerCapture?.(e.pointerId); }
        catch { /* Si el puntero ya se ha soltado, aún quedan los eventos de la ventana. */ }
      }
      if (ocupada()) return faena.a.puntero('down', e);
      K.dedo = e.pointerId; K.chef.toca(e.clientX, e.clientY); return;
    }

    if (mode === 'reveal') return;
    if (mode !== 'play') return;
    if (e.pointerType === 'touch' && (CFG.southpaw?e.clientX>innerWidth*.5:e.clientX<innerWidth*.5)&&e.clientY>innerHeight*.57) { joy.on = true; joy.id = e.pointerId; joy.dragged=false; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; return; }
    if(!R.zone&&!R.carry&&Math.hypot(pan.x-12,pan.z-8.6)<3.68&&pickTarget(R,e.clientX,e.clientY)?.activity==='patos'){
      nav.cancel();return sayHello();
    }
    if(byOven()&&R.oven.some(b=>steamable(b)&&perfect(b,R))){
      const p=toScreen(5.14,1.04,-3.94);
      if(Math.hypot(p.x-e.clientX,p.y-e.clientY)<Math.min(83,innerWidth*.13))return vapor();
    }
    if(byOven()&&!R.carry&&R.oven.some(Boolean)){
      for(let i=0;i<2;i++)if(R.oven[i]){
        const p=toScreen(5.1,i?.46:1.55,-3.9);
        if(Math.hypot(p.x-e.clientX,p.y-e.clientY)<Math.min(56,innerWidth*.11))return peekOven(i);
      }
    }
    nav.click(e.clientX, e.clientY);
  });
  cv.addEventListener('pointermove', e=>{ if(e.pointerType==='mouse') cv.style.cursor=canNavigate() && pickTarget(R,e.clientX,e.clientY) ? 'pointer' : ''; });
  addEventListener('pointermove', (e) => { if (joy.on && e.pointerId === joy.id) { const dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, d = Math.hypot(dx, dy), m = Math.min(1, d / 46); joy.dragged ||= d>6; joy.x = d > 6 ? dx / d * m : 0; joy.y = d > 6 ? dy / d * m : 0; $('#stick i').style.transform = `translate(${joy.x * 34}px, ${joy.y * 34}px)`; } });
  addEventListener('pointermove', (e) => { faena.a?.puntero('move', e); });
  addEventListener('pointermove', (e) => { if (K && (e.pointerId === K.dedo || K.firma && K.dedo == null)) K.chef.mueve(e.clientX, e.clientY); });
  const up = (e) => { faena.a?.puntero('up', e); if (K && e.pointerId === K.dedo) { K.dedo = null; if (e.type === 'pointerup') K.chef.suelta(); else K.chef.interrumpe(); } if (joy.on && e.pointerId === joy.id) { if(e.type==='pointerup' && !joy.dragged && canNavigate()) nav.click(joy.ox,joy.oy); joy.on = false; joy.x = joy.y = 0; $('#stick i').style.transform = ''; } keys.delete('e'); joy.e = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', e => {
    if (K?.dedo === e.pointerId || faena.a?.dedo === e.pointerId) up(e);
  });
  $('#tapE').addEventListener('pointerdown', (e) => { e.stopPropagation(); initAudio(); resumeAudio(); if (ui.dialogOpen) return ui.dlgNext?.();  if (mode === 'knead') return kneadKey('e'); if (ocupada()) return faena.a.puntero('down', e); pressE = true; joy.e = true; });
  $('#btn-lib').onclick = () => { if (mode === 'play' && !ui.modalOpen && !ui.dialogOpen) openBook(); };
  $('#modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal' && mode === 'play') fittingRoom?dragLook(e):ui.closeModal(); });

  saves.migrate();
  const begin = empieza = (i, s, nueva) => {
    mode = 'play';
    slot = i; saves.setCur(i); albumFotos = Q.has('probar') || nueva ? {} : saves.getFotos(i); S = s || fresh(); S.name ||= saves.defName(i); S.look ||= {}; S.radio ||= { f: 89.3, off: false, found: { migas: 1 }, last: 'migas' }; applyRadio(); S.hero ||= 'pan'; ui.tx = S.hero === 'isart' ? heroTx : null; W.homeSign?.(S.hero === 'isart' ? 'Isart' : 'Pan'); S.own ||= {}; for (const sl of WEAR_ORDER) if (S.look[sl] && WEAR[sl].items.some(x => x[0] === S.look[sl])) S.own[sl + ':' + S.look[sl]] = 1; if (Object.keys(S.look).length || S.hero === 'isart') rebuildPan(); S.build ||= []; S.baked ||= {}; S.wood ??= 6; S.lata ??= 0; S.home ||= {}; S.sup ||= {}; S.tr ||= {}; S.staff ||= {}; S.hornadas ??= 0; S.bond ||= {}; S.ach ||= {}; S.cnt ||= {}; S.look ||= {}; S.story ||= {}; S.homePos ||= {}; S.pm ??= 0; S.ayer ||= []; S.years ??= 0; S.style ||= 'miel'; vidaDefaults(S); applyUpgrades(); cam.yawTo = 0; cam.pitchTo = 0; cam.zoomTo = 0.72;
    if (!S.intro) { S.intro = true; mode = 'letter'; R = null; music('title'); pan.x = 1.6; pan.z = -2.6; letter(CARTA, 'Una carta dentro del horno', () => { startDay(true); amanece(false); }); }
    else if (nueva) primeraManana();
    else { const previous=S.last; startDay(); if(!R.ended&&mode!=='fiesta')awayReport(previous); }
  };
  if (TEST) { S = fresh(); vidaDefaults(S); S.intro = true; S.radio ||= { f: 89.3, off: false, found: { migas: 1 }, last: 'migas' }; if (Q.has('rich')) { S.money = 3000; S.rep = 700; S.recipes = BREAD_ORDER.filter(x => x !== 'rosca'); NEIGH_ORDER.forEach(id => { S.met[id] = true; S.pts[id] = 20; S.gave[id] = true; }); S.tut = 7; S.roscaLetter = true; S.recipes.push('rosca'); for (const k in ING) S.ing[k] = 40; if (Q.has('up')) UPG_ORDER.forEach(id => S.up[id] = true); S.day = Number(Q.get('day') || 5); } if(Q.has('firma'))S.firma=FACIL.map(t=>t.map(p=>[...p])); applyUpgrades(); cam.zoom = cam.zoomTo = 0.72; startDay(true); frame.snap = true; }
  else if (Q.has('probar')) partidaDePrueba(begin);
  else {
    mode = 'title'; cam.zoom = cam.zoomTo = 1.0; frame.snap = true; music('title');
    let go = null;
    try { go = sessionStorage.getItem('pantastic-go'); sessionStorage.removeItem('pantastic-go'); }
    catch { /* También se puede jugar sin almacenamiento persistente. */ }
    const rec = go != null ? saves.read(Number(go)) : null;
    if (rec) { cam.zoom = cam.zoomTo = 0.72; begin(Number(go), rec.S); }
    else portada();
  }
  // API de pruebas
  window.game = { scene, faena, saveMid, get rodando() { return toma.a; }, get FUENTES() { return FUENTES; }, oler, accionOlor, viaja, recetas: openRecipes, recuerda, RECUERDOS, acuerda: (id, c) => acordarse(id, c, MESA), repisa: () => mirarRepisa(S), ponRepisa: () => ponRepisa(S), pista: () => avisa(pista(S, R, pan)), amasa: startKnead, BREADS, toma: rueda, habla: talk, templa: (seco) => templa(S, seco), ponCalor, onda, calor, firmarTejado,
    ready: true, gana: gainPts, siete: () => siete({ pan, S }), reabuela: () => ponAbuela(S, R), resaca: () => ponSaca(S, R), cartaDeHoy: () => cartaDeHoy(S), primeraManana, openMail, asomaMigas, portada: () => { mode = 'title'; return portada(); }, get PORTADA() { return PORTADA; }, get S() { return S; }, get R() { return R; }, get mode() { return mode; }, get K() { return K; }, pan, W, ui, cam,
    // Un fotograma real para el perfilador, incluidas las sombras y una sola pasada de la interfaz.
    fotograma(dt = 1 / 60) { frame(dt); drawFrame(); },
    step(sec, h = 1 / 30) { for (let t = 0; t < sec; t += h) { frame(h); moverCapa(h); } drawTime = 0; drawFrame(); }, capa, get EN() { return EN; }, get RIN() { return RIN; }, get MADRE() { return MADRE; },
    tp(x, z, yaw) { nav.cancel(); pan.goto = null; pan.x = x; pan.z = z; if (yaw != null) pan.yaw = pan.yawTo = yaw; frame.snap = true; },
    key(k) { if (ui.dialogOpen) return ui.dlgNext?.(); if (ui.modalOpen) return ui.onKey?.(k); if (k === 'e') pressE = true; else if (k === 'l') openBook(); },
    stock(id, n = 4, q = 3) { (R.shelf[id] ||= []).push(...Array.from({ length: n }, () => ({ q }))); refreshBaskets(); },
    time(h) { R.time = h * 60; }, carry(id, stage = 'baked', q = 3) { setCarry({ id, n: batchN(), stage, q, knead: 1 }); },
    spawn(nb) { spawn(nb ? { nb } : { seed: Math.floor(Math.random() * 999) }); }, openBasket, espinoTalk, get espino() { return espino; },
    sim: {
      buy(id, n = 1) { const c = ingPrice(id) * n; if (S.money < c) return false; S.money -= c; R.today.spent += c; S.ing[id] = (S.ing[id] || 0) + n; return true; },
      dough(id) { if (R.carry || !canMake(id)) return false; for (const [k, n] of Object.entries(BREADS[id].ing)) S.ing[k] -= n; setCarry({ id, n: batchN(), stage: 'dough', knead: 0.8 }); return true; },
      track(id) { const c = trCost(id); if (S.money < c || trk(id) >= TRACKS[id].max) return false; S.money -= c; R.today.spent += c; S.tr[id] = trk(id) + 1; return true; },
      staff(id) { const P = STAFF[id]; if (S.staff[id] || P.lvl > lvl() || S.money < P.p) return false; S.money -= P.p; R.today.spent += P.p; S.staff[id] = true; applyUpgrades(); return true; },
      work(id) { const u = UPG[id]; if (S.up[id] || S.build.includes(id) || (u.lvl || 0) > lvl() || S.money < u.p) return false; S.money -= u.p; R.today.spent += u.p; S.build.push(id); return true; },
      fire() { R.fire = 1; }, info() { return { money: S.money, lvl: lvl(), day: S.day, time: R.time, n: batchN(), wages: wages(), rep: S.rep, recipes: S.recipes, shelf: Object.fromEntries(Object.entries(R.shelf).map(([k, a]) => [k, a.length])), ing: S.ing, today: R.today, tr: S.tr, up: Object.keys(S.up), staff: Object.keys(S.staff) }; },
      cost(kind, id) { return kind === 'track' ? (trk(id) >= TRACKS[id].max ? Infinity : trCost(id)) : kind === 'staff' ? (S.staff[id] || STAFF[id].lvl > lvl() ? Infinity : STAFF[id].p) : (S.up[id] || S.build.includes(id) || (UPG[id].lvl || 0) > lvl() ? Infinity : UPG[id].p); },
      price: (id) => priceOf(id), ingPrice: (id) => ingPrice(id), tracks: TRACK_ORDER, staffs: STAFF_ORDER, works: UPG_ORDER, breads: BREADS,
    }, vida: { pasea(nb, x, z) { const ch = vecino(nb); Object.assign(ch, { x, z, sit: false, action: null, speed: 0 }); ch.root.position.y = walkingHeight(x, z); scene.add(ch.root); const st = { nb, ch, t: 60, to: null, pos: [x, 2.1, z], hang: [[x, z]] }; R.stroll = R.stroll.filter(q => q.nb !== nb); R.stroll.push(st); return st; }, accion: () => findAction(), coge: picked, obra: applyUpgrades, sitio: sitioTajo, devuelve: (nb) => devuelvePrenda(R.stroll.find(q => q.nb === nb)), give: giveItem, bagN, apply: applyVida, gift: openGift, next: () => { S.day++; startDay(); } }, destapa(ids, luego = () => {}) { R.reveal = [...ids]; mode = 'reveal'; destapaObras(luego); }, openBook, openShop, openLib: openBook, openWardrobe, abre: { radio: useRadio, baile: bailaPipa, caja: openLedger, oferta: openOferta, sendero: openTrail, cierra: () => alCartel(CERRADO), cartel: alCartel, fiesta: convocar, oficio: chooseWorkshop, semillas: openSeeds, trasto: openTrasto, cestas: openFeria, foto: takePhoto }, rebuildPan, goHome, travel, openFonda, openMolino, openLata, openVitrina, openCatalog, openAlbum, get fotos() { return albumFotos; }, endDay, startFiesta, unlock, startKnead, serve, letter,
  };
}
const previews=typeof __PANTASTIC_OFFLINE__!=='undefined'&&__PANTASTIC_OFFLINE__?PANTASTIC_ART:
  TEST&&Q.has('generate')?null:fetch('./src/previews.json').then(r=>r.ok?r.json():null).catch(()=>null);
const typeReady=Promise.allSettled([document.fonts.load('800 20px "Baloo 2"'),document.fonts.load('20px "Patrick Hand"')]);
Promise.all([previews,TEST&&Q.has('generate')?portraitReady:null,Promise.race([typeReady,new Promise(r=>setTimeout(r,2500))])])
  .then(([art])=>boot(art))
  .catch(error=>{
    if(window.game)window.game.ready=false;
    document.getElementById('boot')?.dispatchEvent(new Event('opening-failed'));
    console.error('Pantastic!',error);
  });
