// El Taller en el obrador: ir de cosa en cosa, pagar una vez, ponerlo y contratar.
import assert from 'node:assert/strict';

export async function tallerChecks({p,load,press,step,check}){
  const est=()=>p.evaluate(()=>game.faena.a?.nombre==='taller'?game.faena.a.estado():null),hasta=async(f,s=6)=>{for(let i=0;i<s*10;i++){const e=await est();if(e&&f(e))return e;await step(.1);await p.waitForTimeout(8);}return null;};
  const fase=(m,s)=>hasta(e=>e.fase===m,s),pon=(o)=>p.evaluate(o=>{Object.assign(game.S,o);game.ui.setMoney(game.S.money);},o),cuentas=()=>p.evaluate(()=>[game.S.money,game.R.today.spent]);
  const fuera=async(s=4)=>{for(let i=0;i<s*10;i++){if(!await p.evaluate(()=>!!game.faena.a))return true;await step(.1);}return false;};
  await load('?test&rich&day=9');await p.evaluate(()=>{game.time(11);game.R.spawns=[];game.R.dirt=[];Object.assign(game.S,{tut:9,tr:{},staff:{},money:3000});game.ui.setMoney(3000);game.tp(1.4,-1.9);game.step(.4);});
  // Desde la libreta: no hay página, se va al obrador.
  await press('l');await step(.4);await p.click('[data-tab=taller]');await p.waitForTimeout(150);
  const e0=await fase('mira',8);assert.ok(e0,'El Taller es el obrador, no una hoja');await check('La libreta se cierra y no queda ninguna lista',()=>!game.ui.modalOpen&&!document.querySelector('.book,.pips'));
  assert.ok(e0.lista.includes('horno')&&e0.lista.includes('amasadora')&&e0.lista.includes('lenador'),'Están las cosas y la gente: '+e0.lista);assert.equal(e0.obj,e0.sel,'Lleva en las manos lo que toca');
  // Se recorre con las flechas y siempre hay algo en las manos.
  const n=e0.lista.filter(id=>!['lenador','brasa','chispa','leva'].includes(id)).length,vistas=new Set([e0.sel]);for(let i=1;i<n;i++){await press('ArrowRight');const e=await fase('mira',4);assert.equal(e.obj,e.sel,'Con '+e.sel+' en las manos');vistas.add(e.sel);}assert.equal(vistas.size,n,'Todas: '+[...vistas]);
  // Sin dinero no se cobra ni se pone.
  await p.evaluate(()=>game.faena.a.ve('horno'));await fase('mira',4);await pon({money:20});const c0=await cuentas();await press('e');await step(.6);assert.deepEqual(await cuentas(),c0,'Sin dinero no se cobra');assert.equal((await est()).fase,'mira');
  // Pagar una vez, aunque se siga pulsando, y que se quede puesto.
  await pon({money:3000});const precio=await p.evaluate(()=>50),c1=await cuentas();await press('e');assert.equal((await est()).fase,'pone','Se pone a ello');await step(.3);for(let i=0;i<4;i++){await press('e');await step(.12);}
  await fase('mira',8);assert.deepEqual(await cuentas(),[c1[0]-precio,c1[1]+precio],'Se paga una vez');await check('Un azulejo en la cornisa',()=>game.S.tr.horno===1&&game.faena.a.estado().puestos.horno===1||JSON.stringify(game.faena.a.estado()));
  // Cada cosa se puede poner y deja su huella.
  for(const id of ['ferment','bandejas','lena','mostrador','amasadora']){await p.evaluate(id=>game.faena.a.ve(id),id);assert.ok(await hasta(e=>e.sel===id&&e.fase==='mira',5),'Llega a '+id);await press('e');assert.equal((await est()).fase,'pone',id);assert.ok(await fase('mira',9),'Termina '+id);}
  await check('Todo queda puesto donde se ve',()=>{const q=game.faena.a.estado().puestos;return q.ferment&&q.mostrador&&q.bandejas===1&&q.lena===1&&game.W.mixer.visible&&game.S.staff.amasadora===true||JSON.stringify(q);});
  assert.ok(!(await est()).lista.includes('amasadora'),'Lo que ya está no se vuelve a ofrecer');
  // Al máximo no se paga más.
  await p.evaluate(()=>{game.S.tr.horno=10;game.faena.a.ve('horno');});await hasta(e=>e.sel==='horno'&&e.fase==='mira',5);const c2=await cuentas();await press('e');await step(.4);assert.deepEqual(await cuentas(),c2,'Al máximo no se cobra');await p.evaluate(()=>{game.S.tr.horno=1;});
  // Contratar: entra, choca la mano y ocupa su puesto.
  await p.evaluate(()=>game.faena.a.ve('brasa'));await hasta(e=>e.sel==='brasa'&&e.fase==='mira'&&e.gente>1,6);await step(1.2);const c3=await cuentas();await press('e');assert.ok(await hasta(e=>!e.lista.includes('brasa'),8),'Contratada');assert.equal((await cuentas())[0],c3[0]-380,'Su precio, una vez');
  await step(3);await check('Brasa se queda en el obrador',()=>{const l=Object.values(game.vida.equipo()).filter(Boolean),b=l.find(c=>c.root?.visible&&Math.hypot(c.x-5.95,c.z+3.2)<.5);return game.S.staff.brasa===true&&!!b||JSON.stringify(l.map(c=>[c.x,c.z]));});
  await press('Escape');assert.ok(await fuera(),'Se sale');await step(2.2);await check('Quienes no se contratan se van y Pan queda libre',()=>!game.faena.a&&!game.pan.manosA&&!game.pan.mirada&&!document.querySelector('#hands button')||'queda algo');
  // La oferta sale junto al horno, sin aceptarse sola al llegar.
  await p.evaluate(()=>{game.S.money=3000;game.R.carry=null;game.R.oven=game.R.oven.map(()=>null);game.R.ferm=game.R.ferm.map(()=>null);game.tp(4.35,-3.2);game.step(.3);});
  await check('Junto al horno frío se ofrece mejorarlo',()=>/Mejorar el horno/.test(document.querySelector('#prompt')?.textContent||'')||document.querySelector('#prompt')?.textContent);assert.equal(await est(),null,'Pero no se abre solo');
  await press('e');assert.equal((await fase('mira',6))?.sel,'horno','Y empieza por el horno');
  // Vertical y con el dedo.
  await p.setViewportSize({width:390,height:844});await step(1.4);await check('Los botones y la etiqueta caben',()=>{const b=[...document.querySelectorAll('#hands button')].map(b=>b.getBoundingClientRect()),c=game.faena.a.estado().caja;return b.length>=3&&b.every(r=>r.left>=0&&r.right<=391&&r.bottom<=845&&r.height>=40)&&c[0]>=0&&c[2]<=391&&c[1]>=0||JSON.stringify([b.map(r=>[r.left,r.right,r.bottom,r.height]),c]);});
  const otra=(await est()).sel;await p.mouse.move(300,520);await p.mouse.down();await step(.05);await p.mouse.move(180,524);await step(.05);await p.mouse.up();await step(.1);assert.notEqual((await est()).sel,otra,'Deslizando se pasa a otra cosa');await fase('mira',5);
  await p.click('#hands .a0');await step(.1);assert.equal((await est()).fase,'pone','El botón la pone');await fase('mira',9);await press('q');assert.ok(await fuera(),'Q sale');
  // Con las manos ocupadas no se abre.
  await p.evaluate(()=>{game.carry('barra','raw');game.step(.1);game.openBook('taller');});await p.waitForTimeout(80);await step(.3);assert.equal(await est(),null,'Con las manos ocupadas, no');
}
