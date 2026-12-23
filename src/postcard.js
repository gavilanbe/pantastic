// La foto sale directamente del lienzo 3D. La fecha es la del juego.
import { cam, renderer, render } from './gfx.js';
import { ui } from './ui.js';
import { sfx } from './audio.js';

export let photo = null;

function download(day, season) {
  const view = renderer.domElement;
  const paper = document.createElement('canvas');
  const w=view.width, h=view.height, unit=Math.min(w, h*1.5)/1000;
  const edge=Math.round(24*unit);
  paper.width=w+2*edge;
  paper.height=h+edge+Math.round(88*unit);
  const x = paper.getContext('2d');
  x.fillStyle='#fffae9';
  x.fillRect(0,0,paper.width,paper.height);
  render();
  x.drawImage(view,edge,edge);
  x.translate(edge,h+edge);
  x.scale(unit,unit);
  const span=w/unit;
  x.fillStyle='#703f29';
  x.font='44px "Patrick Hand", cursive';
  x.fillText('Un abrazo desde Migas',4,57);
  x.translate(span-4,0);
  x.textAlign='right';
  x.fillStyle='#7d6448';
  x.font='700 21px "Baloo 2"';
  x.fillText(season.toUpperCase()+'    /    DÍA '+day,0,52);
  x.translate(-330,40);
  x.rotate(-.05);
  x.strokeStyle=x.fillStyle='#bf4e33';
  x.lineWidth=2.3;
  x.beginPath();
  x.roundRect(-87,-23,174,46,9);
  x.stroke();
  x.font='800 28px "Baloo 2"';
  x.textAlign='center';
  x.fillText('Pantastic!',0,9);
  paper.toBlob(blob=>{
    if(!blob) return;
    const link=document.createElement('a');
    link.download='Migas-dia-'+day+'.jpg';
    link.href=URL.createObjectURL(blob);
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  },'image/jpeg',.965);
}

export function openPhoto(pan,day,season) {
  const {zoomTo,yawTo,pitchTo} = cam;
  const yaw=pan.yawTo, look=pan.lookAt;
  const sh = ui.modal(`
    <div class="exposure" aria-label="Luz de la postal">
      <button data-hour="" class="on">Ahora</button>
      <button data-hour="8.5">Mañana</button>
      <button data-hour="18.2">Atardecer</button>
      <button data-hour="21">Noche</button>
    </div>
    <button class="x" aria-label="Cerrar cámara">✕</button>
    <div class="lens">
      <label>Giro<input type="range" min="-73" max="73" value="0" id="yaw"></label>
      <label>Altura<input type="range" min="-50" max="130" value="65" id="pitch"></label>
      <label>Zoom<input type="range" min="0" max="85" value="72" id="zoom"></label>
      <button class="btn sm" id="pose">Saludar</button>
      <button class="btn main" id="capture">Guardar postal</button>
    </div>`, 'postcard');
  photo={hour:null};
  document.body.classList.add('shoot');
  const find=s=>sh.querySelector(s);
  function adjust() {
    cam.yawTo = Number(find('#yaw').value)*Math.PI/180;
    cam.pitchTo = Number(find('#pitch').value)/100;
    cam.zoomTo = 1.05 - Number(find('#zoom').value)/100;
    pan.yawTo=cam.yawTo;
    pan.lookAt=null;
  }
  adjust();
  sh.querySelectorAll('input').forEach(el=>el.oninput=adjust);
  const hours=sh.querySelectorAll('[data-hour]');
  hours.forEach(el=>el.onclick=()=>{
    photo.hour=el.dataset.hour ? Number(el.dataset.hour) : null;
    hours.forEach(b=>b.classList.toggle('on',b===el));
    sfx('tick');
  });
  const poses=['wave','cheer','surprise',null], labels=['Celebrar','Asombrarse','Reposar','Saludar'];
  let nextPose=0;
  const pose=()=>{
    pan.posture=poses[nextPose];
    pan.act(pan.posture?'postal':null);
    find('#pose').textContent=labels[nextPose];
    nextPose=(nextPose+1)%poses.length;
    sfx('pop');
  };
  find('#pose').onclick=pose;
  const capture=()=>{
    sfx('stamp');
    download(day,season);
    sh.animate([{background:'#fff9'},{background:'transparent'}],{duration:280});
  };
  find('#capture').onclick=capture;
  find('.x').onclick=()=>ui.closeModal();
  ui.onKey=k=>{
    if(k==='c') ui.closeModal();
    if(k==='e'||k==='enter') capture();
    if(k===' ') pose();
  };
  ui.onClose=()=>{
    photo=null;
    document.body.classList.remove('shoot');
    Object.assign(cam,{zoomTo,yawTo,pitchTo});
    if(pan.action==='postal') pan.action=null;
    pan.posture=null;
    pan.yawTo=yaw; pan.lookAt=look;
  };
}
