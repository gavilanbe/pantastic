// Los cinco parches del paseo. La misma ilustración se cose al álbum y a la vitrina.
export const places={
  home:{title:'Mi casa',short:'Casa',color:'#b55039',tip:'Cambia de ropa, abre la lata o decora la casa.',actions:{catalogo:'Catálogo',vitrina:'Diario',armario:'Armario',lata:'La lata',cama:'Cama'}},
  molino:{title:'Molino de Tejo',short:'Molino',color:'#ab662c',tip:'Muele un puñado de trigo gratis cada día y habla con Tejo.',actions:{muela:'Moler trigo',tejo:'Hablar con Tejo'}},
  rio:{title:'Orilla del río',short:'Río',color:'#276987',tip:'En el extremo del muelle puedes echar la caña.',actions:{muelle:'Ir a pescar'}},
  fonda:{title:'Casa Charca',short:'Fonda',color:'#347261',tip:'Llévale una bandeja a Charca o pide algo para comer.',actions:{charca:'Hablar con Charca'}},
  huerta:{title:'La huerta',short:'Huerta',color:'#637c39',tip:'Toca la tierra para sembrar, regar o recoger la cosecha.',actions:{caseta:'Semillero',colmena:'Colmena'}}
};
export const tours=Object.keys(places);
export const countPatches=S=>tours.filter(k=>S.paseos?.[k]).length;
const embroidery={};
export function patchCanvas(key){
  if(embroidery[key])return embroidery[key];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const g=canvas.getContext('2d');g.scale(2,2);
  const gold='#ffbd40',ivory='#fff4c9',red='#d85c37',green='#396953',brown='#763e2a',blue='#377f88';
  function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  function bar(x,y,w,h,c,r=1){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
  function path(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill();}
  disk(64,65,62,brown);disk(64,63,61,places[key].color);disk(64,63,54,gold);
  g.save();disk(64,63,50,'#8ed0d5');g.clip();disk(90,36,13,'#ffe177');
  bar(9,43,32,5,ivory,4);bar(16,39,19,6,ivory,4);bar(88,56,35,6,ivory,4);
  disk(30,149,84,'#779b4f');disk(97,148,72,'#b1bd52');disk(39,180,89,green);
  if(key==='home'){
    bar(36,55,57,38,ivory,3);bar(76,31,9,23,brown);
    path(red,24,58,63,23,103,58);bar(25,57,76,6,brown,3);disk(63,47,7,ivory);disk(63,47,4,gold);
    bar(44,71,15,23,blue,4);bar(67,69,18,15,blue);bar(75,69,2,15,ivory);bar(67,76,18,2,ivory);
    for(let i=0;i<5;i++)disk(68+i*4,85,3,i%2?red:gold);
  }else if(key==='molino'){
    path(ivory,40,94,50,45,77,45,87,94);path(red,43,46,63,26,84,46);
    bar(57,78,13,16,brown,5);
    g.save();g.translate(63,53);g.rotate(.66);
    for(let i=0;i<4;i++){g.rotate(Math.PI/2);bar(0,-2,40,4,brown,2);bar(13,0,27,9,red,2);for(let j=0;j<4;j++)bar(15+6*j,1,4,6,ivory);}
    disk(0,0,6,brown);disk(0,0,3,gold);g.restore();
  }else if(key==='fonda'){
    bar(5,73,118,48,brown);bar(5,84,120,23,red);
    for(let i=0;i<10;i++)bar(6+i*13,84,7,26,'#ffdea377');
    for(let i=0;i<3;i++){bar(45+i*16,31-i%2*6,5,16,ivory,3);bar(41+i*16,39,6,11,ivory,3);}
    disk(63,59,35,'#f9c970');bar(27,30,72,29,'#8ed0d5');
    bar(24,56,78,8,ivory,4);bar(34,68,58,7,red,4);bar(45,88,36,7,ivory,4);
    for(let i=0;i<5;i++)disk(43+i*10,71,2,ivory);
  }else if(key==='rio'){
    bar(4,64,120,54,blue);for(let j=0;j<12;j++)bar(j*17%90+15,72+(j*13%36),15,3,'#9bdbd8',2);
    bar(57,24,4,54,brown);path(red,63,26,85,31,63,39);path(ivory,55,34,32,65,55,65);path(gold,63,41,90,65,63,65);
    path(red,23,70,100,70,88,84,36,84);bar(22,69,79,5,ivory,3);disk(69,78,8,ivory);disk(69,78,4,red);
  }else{
    bar(60,49,7,64,green);path(green,65,97,32,88,26,73,50,77);path(green,65,99,81,77,99,75,92,92);
    for(let i=0;i<11;i++)disk(63+Math.sin(i*.5712)*22,51+Math.cos(i*.5712)*22,10,gold);
    disk(63,51,18,brown);for(let i=0;i<8;i++)disk(63+Math.sin(i*.7854)*11,51+Math.cos(i*.7854)*11,2,'#d58437');
  }
  g.restore();g.strokeStyle=ivory;g.lineWidth=1.6;g.setLineDash([4,3]);g.beginPath();g.arc(64,63,57,0,Math.PI*2);g.stroke();
  return embroidery[key]=canvas;
}
const pngs={};
export const patchURL=k=>pngs[k]||=patchCanvas(k).toDataURL();

export function scrapbook(S){
  const n=countPatches(S);
  return `<section class="trail-strip"><b>Parches de Migas · ${n}/5</b>
  <div>${tours.map(k=>`<figure class="${S.paseos?.[k]?'stitched':''}"><img alt="" src="${patchURL(k)}"><figcaption>${places[k].short}</figcaption></figure>`).join('')}</div>
  <small>${n<5?'Visita los cinco rincones para colgar un sol de latón junto a la ventana.':'¡Colección completa! El sol de latón ya cuelga en casa.'}</small></section>`;
}

