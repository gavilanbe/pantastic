// De boca en boca: quien se va contento lo cuenta, y mañana viene alguien de su parte. Quien se va sin nada, también.
const B=`window.B={pasa(s){const g=game;for(let t=0;t<s;t+=.05){g.step(.05,.05,false);for(let k=0;k<4&&(g.ui.dialogOpen||g.ui.modalOpen);k++){if(g.ui.modalOpen)g.ui.closeModal();else g.key('e');g.step(.03,.03,false);}}},
 solo(h=10){const g=game;for(const c of g.R.cust)c.ch.root.removeFromParent();g.R.cust.length=0;g.R.slots.fill(null);g.R.spawns=[];g.R.routine=[];g.R.orders=[];g.R.migaT=1e9;g.R.open=true;g.time(h);g.tp(-1,-4.4,0);},
 trae(sp){game.stock(sp.want,2);const c=game.llega(sp);for(let i=0;i<80&&c.st!=='wait';i++)B.pasa(.5);return c;},
 di:[],oye(){new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.textContent?.trim()&&B.di.push(n.textContent.trim())))).observe(document.body,{childList:true,subtree:true});}}`;
export async function debocaChecks({p,load,check}){
  await load('?test&rich&up&day=8');await p.evaluate(B);await p.evaluate(async()=>{B.D=await import('./src/deboca.js');B.oye();B.solo();B.azar=Math.random;});
  await p.evaluate(()=>{const {S}=game;S.prices.mollete=0;
    // Lo cuenta nueve de cada diez veces, y ese dado no se puede trucar desde aquí: se le atiende hasta que toque.
    for(let i=0;i<8;i++){S.corre=undefined;const c=B.trae({nb:'lana',want:'mollete'});game.serve(c,true);B.pasa(1);if(S.corre?.l.length)break;B.solo();}});
  await check('Quien se va contento lo va contando',()=>JSON.stringify(game.S.corre)===JSON.stringify({d:8,l:[['lana','mollete']],mal:0})||JSON.stringify(game.S.corre));
  await check('Barato se cuenta más que caro, dos al día como mucho y nadie dos veces',()=>{
    const {D}=B,n=lv=>{let k=0;for(let i=0;i<400;i++)k+=!!D.corre({day:9,recipes:[]},'tejo','hogaza',lv);return k/400;},a=n(0),b=n(1),c=n(2),mal=[];let llenos=0;
    for(let i=0;i<200;i++){const S={day:9},di=nb=>!!D.corre(S,nb,'barra',0),t1=di('tejo'),t2=di('tejo'),p=di('pua'),z=di('zarza'),n=[t1||t2,p,z].filter(Boolean).length;if(t1&&t2)mal.push('tejo dos veces');if(n>2||n!==S.corre.l.length)mal.push('van '+n);if((t1||t2)&&p){llenos++;if(z)mal.push('tres');}}
    return a>.8&&b>.38&&b<.62&&c<.32&&!mal.length&&llenos>100||[a,b,c,llenos,...new Set(mal)].join();});
  await check('El primer día aún no hay a quién contárselo',()=>{Math.random=()=>0;const r=B.D.corre({day:1},'tejo','hogaza',0);Math.random=B.azar;return r==='';});
  await p.evaluate(()=>{const {S}=game;S.corre={d:S.day,l:[['tejo','hogaza'],['charca','barra']],mal:1};game.vida.next();});
  await check('Al día siguiente vienen de su parte, cada uno a por ese pan',()=>{const v=game.R.spawns.filter(s=>s.recom);B.v=v;return v.map(s=>s.recom+s.want).join()==='tejohogaza,charcabarra'&&v.every(s=>s.t>=570&&s.t<1100)||JSON.stringify(v);});
  await check('Por cada dos que se fueron sin nada, uno menos',()=>{const S={day:9,recipes:['hogaza','barra'],corre:{d:8,l:[['tejo','hogaza'],['charca','barra']],mal:2}},R={spawns:[]};B.D.deSuParte(S,R);const uno=R.spawns.length;R.spawns=[];S.corre.mal=5;B.D.deSuParte(S,R);return uno===1&&R.spawns.length===0||[uno,R.spawns.length].join();});
  await p.evaluate(async()=>{for(let i=0;i<80&&game.mode!=='play';i++){game.key('e');B.pasa(.3);await new Promise(r=>setTimeout(r,15));}B.solo();B.pts=game.S.pts.tejo||0;B.di.length=0;B.c=B.trae({...B.v[0]});B.pasa(1.6);await new Promise(r=>setTimeout(r,30));});
  await check('Lo dice nada más llegar',()=>B.di.some(t=>/Tejo/.test(t)&&t===B.D.recado(B.c))||JSON.stringify(B.di.slice(0,9)));
  await p.evaluate(()=>{game.serve(B.c,true);B.pasa(.5);});
  await check('Y si le gusta, quien lo mandó queda bien',()=>game.S.pts.tejo===B.pts+1||[B.pts,game.S.pts.tejo].join());
}
