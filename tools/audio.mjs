// Prueba del sonido sin ventana: juega un rato con el audio encendido y comprueba que carga las muestras, que los bucles suenan y que la radio obedece.
import { chromium } from 'playwright'; import { spawn } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), port = 5190 + Math.floor(Math.random() * 300);
const srv = spawn('node', [path.join(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 400));
const cacheDir = process.env.HOME + '/Library/Caches/ms-playwright';
const exe = fs.readdirSync(cacheDir).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cacheDir}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop();
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); let bad = 0; const miss = [];
page.on('console', m => { if (m.type() === 'error') { bad++; console.log('[error]', m.text()); } }); page.on('pageerror', e => { bad++; console.log('[pageerror]', e.message); });
page.on('response', r => { if (r.url().includes('/snd/') && r.status() >= 400) miss.push(r.url().split('/snd/')[1]); });
const loaded = new Set(); page.on('requestfinished', r => { if (r.url().includes('/snd/')) loaded.add(new URL(r.url()).pathname.split('/snd/')[1]); });
const check = (ok, what) => { console.log((ok ? '  ok  ' : ' FALLO ') + what); if (!ok) bad++; };
const pulsa = async (k, ms = 300) => { await page.keyboard.press(k); await page.waitForTimeout(ms); };
// El título, con su música; un gesto cualquiera despierta el sonido.
// Las fuentes de Web Audio permiten distinguir una descarga de un inicio real.
await page.addInitScript(() => {
  const start = AudioBufferSourceNode.prototype.start;
  window.inicios = [];
  AudioBufferSourceNode.prototype.start = function (...args) {
    const res = start.apply(this, args);
    if (this.buffer?.duration > 25) window.inicios.push([this.buffer.duration, args[1] || 0]);
    return res;
  };
});
await page.goto(`http://127.0.0.1:${port}/`); await page.waitForFunction('window.game && window.game.ready'); await page.waitForTimeout(900); await pulsa('Shift', 1600);
check(loaded.has('mus_title.mp3'), 'la música del título se pide');
await page.goto(`http://127.0.0.1:${port}/?probar=obrador&dia=6`); await page.waitForFunction(() => window.game?.mode === 'play', null, { timeout: 20000 }).catch(() => {});
for (let i = 0, q = 0; i < 60 && q < 4; i++) { await page.waitForTimeout(250); const lio = await page.evaluate(() => !!(window.game.rodando || window.game.ui.dialogOpen || window.game.faena.a || window.game.mode !== 'play')); q = lio ? 0 : q + 1; if (lio) await page.keyboard.press('e'); }
check(await page.evaluate(() => window.game.mode) === 'play', 'se llega a jugar con el audio encendido');
await page.keyboard.down('a'); await page.waitForTimeout(900); await page.keyboard.up('a'); await page.waitForTimeout(2200);
check([...loaded].filter(f => /_[abc]\.mp3/.test(f)).length >= 35, `efectos cargados: ${[...loaded].filter(f => /_[abc]\.mp3/.test(f)).length}`);
check(loaded.has('mus_day.mp3') || loaded.has('mus_lluvia.mp3'), 'la de la radio también'); check(loaded.has('amb_day.mp3') && loaded.has('amb_fire.mp3'), 'ambiente de pueblo y fuego del horno se piden');
check(!miss.length, 'ningún sonido falta' + (miss.length ? ': ' + miss.join(', ') : ''));
await pulsa('r'); await page.waitForFunction(() => window.game.faena.a?.nombre === 'radio', null, { timeout: 9000 }).catch(() => {}); check(await page.evaluate(() => window.game.faena.a?.nombre) === 'radio', 'R lleva a la radio'); await page.waitForTimeout(1200);
const late = () => page.evaluate(async () => { const { nivelRadio } = await import('./src/audio.js'); let a = 1, b = 0; for (let i = 0; i < 24; i++) { const v = nivelRadio() || 0; a = Math.min(a, v); b = Math.max(b, v); await new Promise(r => setTimeout(r, 50)); } return [a, b]; });
{ const [a, b] = await late(); check(b > .05 && b - a > .01, `la radio late con lo que suena (${a.toFixed(2)} a ${b.toFixed(2)})`); }
await pulsa('x', 1500); { const [, b] = await late(); check(b < .05, `apagada, no late (${b.toFixed(2)})`); } await pulsa('x'); await pulsa('q', 900);
await page.evaluate(() => window.game.travel('fonda')); await page.waitForTimeout(3200); check(loaded.has('mus_fonda.mp3'), 'en la fonda suena lo que emite la fonda');
await page.goto(`http://127.0.0.1:${port}/?test=1&rich&day=2`);
await page.waitForFunction(()=>window.game?.ready);
await pulsa('Shift');
await page.evaluate(()=>{ game.R.spawns=[]; game.R.weather='sol'; game.tp(0,-3); game.time(8); game.step(.2); });
const suena = async (dur, offset = 0) => {
  const ok = await page.waitForFunction(([d,o])=>inicios.some(([t,pos])=>Math.abs(t-d)<.1 && pos>=o),[dur,offset],{timeout:4500}).catch(()=>null);
  return !!ok;
};
check(await suena(92.9) && loaded.has('amb_mesa.mp3'), 'primer disco y ambiente de mesa');
await page.evaluate(()=>{ game.tp(0,7); game.step(.1); });
await page.waitForTimeout(350);
await page.evaluate(()=>{ game.tp(0,-3); game.step(.1); });
check(!loaded.has('mus_plaza.mp3'), 'cruzar la puerta y volver no cambia la música');
await page.evaluate(()=>{ game.time(12.1); game.step(.1); });
check(await suena(76.88), 'la cola de mediodía');
await page.waitForTimeout(2200);
await page.evaluate(()=>{ game.time(15); game.step(.1); });
check(await suena(92.9,1), 'tras el cambio se recupera la posición de escucha');
await page.evaluate(()=>{ game.R.weather='lluvia'; game.step(.1); });
check(await suena(73.76) && loaded.has('amb_rain.mp3'), 'lluvia y música del piano');
await page.evaluate(()=>{ game.R.weather='sol'; game.time(18); game.step(.1); });
check(await suena(72.07), 'atardecer');
await page.evaluate(()=>{game.endDay();game.step(.2);});
check(await suena(63.45,13), 'la cuenta entra directamente con el violonchelo');
const errs = await page.evaluate(async () => {
  const {createScore} = await import('./src/score.js'), {RADIO} = await import('./src/data.js');
  const score = createScore(), errors = [];
  function test(t, props, result, mood='day', station='migas'){
    const tracks = RADIO.find(s=>s.id===station)?.tracks;
    const files = score(mood, station, tracks?.[mood] || tracks?.day, {hour:9,inside:true,...props}, t);
    if ((files?.join(',') || '') !== result) errors.push([t,result,files]);
  }
  const dia = 'mus_day,mus_day2', lejos = {inside:false,doorD:8};
  test(0,{},dia); test(.1,{waiting:2},dia); test(3.2,{waiting:2},'mus_cola');
  test(18,{waiting:0},'mus_cola'); test(36,{},dia);
  test(40,lejos,dia); test(42,lejos,'mus_plaza'); test(43,{...lejos,doorD:3},'mus_plaza');
  test(44,{},'mus_plaza'); test(45,{},dia); test(46,{rain:true},'mus_swing','day','swing');
  test(47,{place:'home',zone:'home'},''); test(48,{place:'home'},dia);
  test(49,{place:'rio',zone:'rio'},'mus_rio'); test(50,{place:'huerta',zone:'huerta'},'mus_huerta');
  test(51,{fair:true},'mus_fiesta','fiesta'); test(52,{},'mus_charanga','fiesta');
  test(53,{rain:true},'','day','off'); test(54,{summary:true},'','eve','none');
  test(55,{},'',null); test(56,{rain:true},'','day','abuela');
  return errors;
});
check(!errs.length,'escenas, prioridad del dial, pausa y colas '+JSON.stringify(errs));
await page.goto(`http://127.0.0.1:${port}/escucha.html#mus_molino`); await page.waitForTimeout(1200); fs.mkdirSync(path.join(root, 'shots'), {recursive:true}); await page.screenshot({ path: path.join(root, 'shots/escucha.png') });
check(await page.locator('.snd').count() >= 40, 'la sala de escucha lista los sonidos');
check(['mus_firma','mus_vuelta','tensa_a','cruje_a','vapor_b','espiga_c','stone_b'].every(id=>loaded.has(id+'.mp3')), 'el motivo de Hogaza, el obrador y el molino tienen sus tomas');
const pistas = page.locator('#pistas button');
check(await pistas.count() === 18, 'dieciséis temas y dos fragmentos en la sala de escucha');
await page.setViewportSize({width:360,height:800});
check(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), 'el disco cabe en vertical');
check(await page.locator('#tema').textContent() === 'Las aspas de Tejo', 'enlace directo al tema del molino');
await page.locator('#pistas [aria-current]').click();
await page.waitForFunction(()=>document.querySelector('#tocadiscos').currentTime > .1);
await page.evaluate(()=>{ const a=document.querySelector('#tocadiscos'); a.currentTime=a.duration-.3; });
const siguiente = await page.waitForFunction(()=>new URL(document.querySelector('#tocadiscos').src).pathname.endsWith('mus_fonda.mp3') && !document.querySelector('#tocadiscos').paused, null, {timeout:5000}).catch(()=>null);
check(!!siguiente, 'adelantar y pasar a la pista siguiente');
check(!miss.length, 'todas las pistas solicitadas están disponibles');
console.log(bad ? `${bad} problema(s)` : 'todo bien'); await browser.close(); srv.kill(); process.exit(bad ? 1 : 0);
