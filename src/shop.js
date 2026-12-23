// Compra por producto y por receta. Ambas vistas editan el mismo tique.
import { ING, BREADS } from './data.js';
import { coin, XI } from './ui.js';

export function productCard(id,price,market,have){
  const name=ING[id].n, deal=market<=.7?'OFERTA':market>=1.35?'CARO':'';
  return `<div class="prod" role="group" aria-label="${name}" data-id="${id}">
    <button class="pick-piece" aria-label="Añadir ${name} por ${price} ${price===1?'moneda':'monedas'}. En casa ${have}" title="Añadir una unidad">
      <span class="ptag">${price} ${coin}</span>
      <span class="havej"><span>En casa</span> <b>${have}</b></span>
      ${deal?`<span class="ribbon ${market>=1.35?'up':''}">${deal}</span>`:''}
      <img class="pi" src="${XI.ing[id]}" alt=""><span class="pn">${name}</span>
    </button>
    <div class="shelf-step">
      <button class="minus" aria-label="Quitar una unidad de ${name}">−</button>
      <button class="qty" title="Escribir cantidad" aria-label="Cantidad de ${name} en la cesta">0</button>
      <button class="plus" aria-label="Añadir una unidad de ${name}">+</button>
    </div>
  </div>`;
}

export function shoppingPlan(ids,recipes,recipe){
  return `<div class="market-plan">
    <div class="buy-method" role="group" aria-label="Forma de comprar">
      <button data-method="item" aria-controls="by-item">Por producto</button>
      <button data-method="recipe" aria-controls="by-recipe">Por receta</button>
    </div>
    <section id="by-item">
      <div class="item-info">
        <img alt=""><select id="market-item" aria-label="Producto">${ids.map(id=>`<option value="${id}">${ING[id].n}</option>`).join('')}</select>
        <span class="each"></span>
      </div>
      <div class="quantity-edit">
        <label for="item-count">Cesta</label>
        <button data-adjust="-1" aria-label="Quitar una unidad">−</button>
        <input id="item-count" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" aria-label="Unidades en la cesta" value="0">
        <button data-adjust="1" aria-label="Añadir una unidad">+</button>
        <button data-adjust="5" aria-label="Añadir cinco unidades">+5</button>
        <button data-adjust="max">Máx.</button>
      </div>
    </section>
    <section id="by-recipe">
      <select id="market-recipe" aria-label="Receta">${recipes.map(id=>`<option value="${id}" ${recipe===id?'selected':''}>${BREADS[id].n}</option>`).join('')}</select>
      <div><button data-lots="-1" aria-label="Una hornada menos">−</button><output></output><button data-lots="1" aria-label="Una hornada más">+</button><button class="write-list">Apuntar</button></div>
    </section>
  </div>`;
}

// El producto activo cambia al tocar un estante o el tique, nunca al mover
// el ratón hacia los controles. Máx. respeta el coste del resto del pedido.
export function itemPicker(plan,{ids,cart,recipe,price,remaining,change,select,tick}){
  const field=plan.querySelector('#item-count'), item=plan.querySelector('#market-item');
  const each=plan.querySelector('.each'),picture=plan.querySelector('.item-info img');
  const tabs=plan.querySelectorAll('[data-method]'),adjust=plan.querySelectorAll('[data-adjust]');
  const count=()=>cart[item.value]||0;
  const limit=()=>Math.max(0,count()+Math.floor(remaining()/price(item.value)));
  function method(key){
    plan.dataset.method=key;
    for(const tab of tabs){
      const on=tab.dataset.method===key;
      tab.setAttribute('aria-pressed',String(on));
      plan.querySelector('#'+tab.getAttribute('aria-controls')).hidden=!on;
    }
  }
  function sync(id=item.value){
    const changed=id!==item.value;
    item.value=id;
    const n=count(),max=limit(),p=price(id);
    if(picture.dataset.id!==id){
      picture.dataset.id=id;picture.src=XI.ing[id];
      field.setAttribute('aria-label','Unidades de '+ING[id].n+' en la cesta');
      each.innerHTML=`${p} ${coin} <small>/ ud.</small>`;
    }
    if(changed||document.activeElement!==field)field.value=n;
    field.title='En la cesta · '+n+' unidades de '+ING[id].n+' · '+(n*p)+' monedas';
    for(const b of adjust){
      const step=b.dataset.adjust;
      b.disabled=step==='max'?n>=max:step==='-1'?!n:n+Number(step)>max;
      if(step==='max'){
        b.title='Máximo con tu saldo · '+max;
        b.setAttribute('aria-label','Poner el máximo posible, '+max+' unidades');
      }
    }
  }
  function edit(id){
    method('item');sync(id);field.focus({preventScroll:true});field.select();
  }
  for(const tab of tabs)tab.onclick=()=>{method(tab.dataset.method);tick();};
  item.onchange=()=>{
    sync();select(ids.indexOf(item.value));item.blur();tick();
  };
  for(const b of adjust)b.onclick=()=>{
    const step=b.dataset.adjust;
    change(ids.indexOf(item.value),step==='max'?limit()-count():Number(step));
  };
  field.onfocus=()=>field.select();
  field.oninput=()=>{
    if(!/^\d*$/.test(field.value)){field.value=count();field.select();return;}
    const raw=field.value;
    const before=count(), max=limit(), next=Math.min(Number(raw),Math.max(max,before));
    field.value=raw?String(next):'';
    if(next!==before)change(ids.indexOf(item.value),next-before,true);
    if(Number(raw)>Math.max(max,before))tick();
  };
  field.onblur=()=>{field.value=count();};
  field.onkeydown=e=>{
    if(e.key==='Tab')return;
    e.stopPropagation();
    if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();field.blur();}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      const step=e.key==='ArrowUp'?1:-1;
      if(step>0?count()<limit():count()>0)change(ids.indexOf(item.value),step);
      field.value=count();field.select();
    }
  };
  method(recipe?'recipe':'item');
  return {sync,edit};
}

