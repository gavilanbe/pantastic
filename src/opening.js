// La carga pasa ya dentro del horno, con el rótulo en la bandeja: las letras son la
// barra. Con partidas, el fuego las va dorando; sin ellas, el horno está frío y la
// masa sube al calor de una vela. Todo son fotos del propio juego (tools/arranque-fotos.mjs)
// con el encuadre de la portada, así que al abrirse el juego nada cambia de sitio.
(() => {
  const panel = document.getElementById('boot'), H = globalThis.__HORNO__ || { luz: 'vela', pide: () => Promise.reject() }; let cfg = {};
  try { cfg = JSON.parse(localStorage.getItem('pantastic-cfg') || '{}') || {}; } catch { /* El almacenamiento puede estar desactivado. */ }
  if (cfg.gentle) panel.classList.add('still');
  panel.dataset.horno = H.luz === 'horno' ? 'fuego' : 'vela';
  // Este aviso existe antes que el módulo del juego, incluso si falla su descarga.
  const label = document.getElementById('kiln-label'), retry = panel.querySelector('button'); retry.onclick = () => { cuenta(0); location.reload(); };
  // Son cientos de archivos y alguna vez el servidor niega uno. Los que llegaron están guardados, así que volver a
  // cargar pide solo el que falta: se intenta tres veces, con el horno todavía encendiéndose, antes de decir nada.
  const cuenta = (n) => { try { if (n) sessionStorage.setItem('pantastic-arranque', n); else sessionStorage.removeItem('pantastic-arranque'); return true; } catch { return false; } };
  const otraVez = () => { let n = 3; try { n = +sessionStorage.getItem('pantastic-arranque') || 0; } catch { /* Sin memoria no hay cuenta que llevar. */ } if (n >= 3 || location.protocol === 'file:' || !cuenta(n + 1)) return false; setTimeout(() => location.reload(), 400 + 900 * n); return true; };
  // Una hoja de estilo que no llegó se pide otra vez (con otro nombre: Safari se guarda la negativa). Aquí ya han acabado todas, bien o mal.
  const vacia = (l) => { try { return !l.sheet?.cssRules.length; } catch { return false; } };
  for (const l of document.querySelectorAll('link[rel=stylesheet]')) if (vacia(l)) { const q = l.cloneNode(); q.href += '?otra'; l.replaceWith(q); }
  const stopped = (event) => {
    if (panel.classList.contains('out') || panel.dataset.state === 'failed') return;
    if (event.target !== panel && event.target !== window && event.target?.type !== 'module') return;
    if (event.target?.type === 'module' && otraVez()) return;
    panel.dataset.state = 'failed'; label.textContent = 'El horno no enciende'; const reason = panel.querySelector('p'); reason.hidden = retry.hidden = false; apaga();
    reason.textContent = panel.dataset.problem === 'graphics' ? 'Este navegador no ha podido iniciar los gráficos 3D. Prueba con uno que tenga WebGL 2.' :
      location.protocol === 'file:' && location.pathname.endsWith('/index.html') ? 'Para jugar sin servidor, abre el archivo Pantastic.html.' : 'Prueba a cargar el juego de nuevo.';
  };

  // ---------- el dibujo ----------
  /** Va entero en un hilo aparte: montar el pueblo ocupa el principal y así el fuego no se para. No puede usar nada de fuera. */
  const abreFoto = (f, i) => createImageBitmap(f, { premultiplyAlpha: i ? 'premultiply' : 'none', colorSpaceConversion: 'none' });
  function escena(lienzo, MED, di, quieto, ligero, decodifica) {
    const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, depth: false }); if (!gl) throw new Error('sin WebGL');
    const { sin, cos, min, max, exp, PI, random, abs, hypot } = Math, lim = (v, a = 0, b = 1) => min(b, max(a, v)), sua = (k) => (k = lim(k), k * k * (3 - 2 * k));
    const RUIDO = `float az(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} const float K=215./255.; float hondo(vec4 c){return c.a>.985?9.:(c.a-40./255.)/K*1.7+.3;} float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
      // Cada cosa se aparta con el puntero según lo cerca que esté: la bandeja más que la boca.
      vec2 lejos(vec2 u,vec2 par){return par*mix(1.,.22,smoothstep(-.62,.15,u.y));}
      float vin(vec2 u,vec2 pan){vec2 q=u/pan*.5;return pow(1.-.48*dot(q,q),.4545);}`;
    const programa = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(h); gl.attachShader(p, h); } ['a', 'b', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('carga: ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    const fondo = programa(`in vec2 a; uniform vec2 pan; out vec2 u; void main(){u=a*pan;gl_Position=vec4(a,0,1);}`, `in vec2 u; out vec4 o; uniform sampler2D foto; uniform vec2 pan,med,par; uniform float t,luz,fuego,mimo; uniform vec3 vela; ${RUIDO}
      void main(){ vec2 q=u-lejos(u,par); float lado=smoothstep(.45,1.15,abs(q.x)/med.x*1.73);
        // El aire tiembla encima de las brasas.
        q.x+=fuego*(.0016+.0034*lado)*sin(q.y*46.-t*7.+q.x*9.)*smoothstep(-.5,-.1,q.y);
        vec3 c=texture(foto,vec2(q.x,-q.y)/med*.5+.5).rgb;
        // Las vetas encendidas laten, y la luz del fuego (o de la vela) nunca está quieta.
        float veta=smoothstep(.30,.75,c.r-c.b)*smoothstep(.35,.8,c.g*.6+c.r*.4), on=ru(q*vec2(7.,5.)+vec2(0.,-t*.9))*.65+ru(q*17.+vec2(t*.5,-t*1.7))*.35;
        c+=fuego*veta*(on-.42)*vec3(.40,.24,.05); c*=1.+fuego*(luz-1.)*(.35+lado);
        vec2 e=(q-vela.xy)*vec2(1.,.9); float cer=exp(-dot(e,e)*3.2); c*=1.+(1.-fuego)*(luz-1.)*(.25+1.6*cer); c+=(1.-fuego)*vec3(.20,.09,.02)*exp(-dot(e,e)*46.)*luz; c*=1.+mimo*vec3(.42,.20,-.02)*exp(-dot(e,e)*1.5);
        o=vec4(c*vin(u,pan),1.); }`);
    // Las mismas llamas que horno.js, con la cuenta de color de la última pasada del juego.
    const llama = programa(`in vec3 a; in vec3 b; in vec4 c; in vec2 d; uniform vec2 pan,par,giro; uniform float t,F,dis; out float al,fa; out vec3 no,oj; out vec2 u; out float hon; ${RUIDO}
      void main(){ vec3 p=a; al=a.y; fa=d.y; float ho=F*(.78+.22*sin(t*7.3+fa*5.)+.14*sin(t*17.+fa*9.)); p.y*=max(.06,ho); p.xz*=(1.-.22*al*sin(t*9.+fa*3.+al*6.))*(.62+.38*min(1.,F));
        p.x+=(sin(t*5.7+fa*4.-al*2.6)*.12+sin(t*11.+fa*7.-al*4.6)*.045)*al*al; p.z+=cos(t*6.4+fa*6.-al*2.8)*.08*al*al; vec3 e=vec3(c.w,d.x,c.w); p=p*e+c.xyz; vec3 n=b*e;
        p=vec3(p.x,p.y*giro.x+p.z*giro.y,p.z*giro.x-p.y*giro.y); no=normalize(vec3(n.x,n.y*giro.x+n.z*giro.y,n.z*giro.x-n.y*giro.y)); oj=normalize(-p); vec2 bas=vec2(c.x,c.y*giro.x+c.z*giro.y)*dis/-(c.z*giro.x-c.y*giro.y); u=p.xy*dis/-p.z+lejos(bas,par); hon=-p.z; gl_Position=vec4(u/pan*-p.z,0.,-p.z); }`,
      `in float al,fa; in vec3 no,oj; in vec2 u; in float hon; out vec4 o; uniform sampler2D foto; uniform float t; uniform vec2 pan,med,par; ${RUIDO}
      void main(){ vec2 q=u-lejos(u,par); float ve=smoothstep(-.012,.012,hondo(texture(foto,vec2(q.x,-q.y)/med*.5+.5))-hon); if(ve<.01)discard; float cen=pow(clamp(abs(dot(normalize(no),normalize(oj))),0.,1.),1.7),su=cen*(1.16-.50*al)-.30*al+.09*sin(t*8.+fa*6.+al*9.); vec3 c=mix(vec3(.93,.17,.03),vec3(1.,.44,.05),smoothstep(.16,.42,su)); c=mix(c,vec3(1.02,.70,.14),smoothstep(.44,.62,su)); c=mix(c,vec3(1.12,.98,.56),smoothstep(.72,.92,su));
        c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.12)*vec3(1.035,1.015,1.); vec3 hi=max(c-.68,0.); c=min(c,vec3(.68))+hi/(1.+hi*2.7); o=vec4(pow(max(c,0.),vec3(.4545))*vin(u,pan),1.)*ve; }`);
    // Una letra: su recorte de la lámina sobre una rejilla que se estira, tiembla y se hunde donde se toca.
    const letra = programa(`in vec2 a; uniform vec2 pan,pie,esc,par,lam; uniform vec4 caja,rec; uniform vec3 toca; uniform float t,lean,gel,sal; out vec2 uv,u; out float al,hun; ${RUIDO}
      void main(){ vec2 s=caja.xy+a*vec2(caja.z,-caja.w),d=s-pie; al=1.-a.y; vec2 e=s-toca.xy; hun=exp(-dot(e,e)/(caja.w*caja.w*.030))*toca.z; d-=e*exp(-dot(e,e)/(caja.w*caja.w*.075))*toca.z*.62;
        d*=esc; d.x+=lean*d.y+gel*caja.w*sin(al*6.-t*26.)*.09*al; d.y+=gel*caja.w*sin(a.x*7.+t*23.)*.05*al; u=pie+d+lejos(pie,par)+vec2(0.,sal); uv=(rec.xy+a*rec.zw)/lam; gl_Position=vec4(u/pan,0.,1.); }`,
      `in vec2 uv,u; in float al,hun; out vec4 o; uniform sampler2D masa,foto; uniform vec2 pan,med,par; uniform float dor,tu,luz,mimo,hon; uniform vec2 vela; ${RUIDO}
      void main(){ vec2 q=u-lejos(u,par); float ve=smoothstep(-.02,.02,hondo(texture(foto,vec2(q.x,-q.y)/med*.5+.5))-hon+.14); vec4 c=texture(masa,uv)*ve; if(dor>0.){ vec4 h=texture(masa,uv+vec2(0.,.5))*ve; float n=ru(uv*vec2(70.,110.))*.6+ru(uv*vec2(170.,260.))*.4, k=smoothstep(-.11,.11,tu*1.62-.28-al+(n-.5)*.34); c=mix(c,h,k); c.rgb+=c.a*4.*k*(1.-k)*vec3(.16,.02,-.10); }
        c.rgb*=(1.-hun*.30)*(1.+(luz-1.)*.8)*vin(u,pan)*(1.+mimo*vec3(.42,.20,-.02)*exp(-dot(u-vela,u-vela)*1.5)); o=c; }`);
    const mota = programa(`in vec4 a; in vec4 b; uniform vec2 pan,par; uniform float px; out vec4 k; ${RUIDO} void main(){k=b;vec2 u=a.xy+lejos(a.xy,par)*step(a.w,2.);gl_Position=vec4(u/pan,0.,1.);gl_PointSize=a.z*px;}`,
      // El alfa dice qué es: opaco si suma harina o vapor, cero si suma luz.
      `in vec4 k; out vec4 o; void main(){float r=length(gl_PointCoord-.5)*2.,s=smoothstep(1.,k.a<0.?0.:.35,r);s*=k.a<0.?s:1.;o=vec4(k.rgb*abs(k.a)*s,k.a<0.?0.:k.a*s);}`);
    const bufer = (d, tipo = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, tipo); return b; }, lista = (hace) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); hace(); return v; }, attr = (p, n, k, paso, de, cada) => { const l = gl.getAttribLocation(p.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, paso * 4, de * 4); if (cada) gl.vertexAttribDivisor(l, 1); };
    const plano = lista(() => { bufer(new Float32Array([-1, -1, 3, -1, -1, 3])); attr(fondo, 'a', 2, 2, 0); });
    const NX = 9, NY = 11, tri = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) tri.push((i + x) / NX, (j + y) / NY); const rejilla = lista(() => { bufer(new Float32Array(tri)); attr(letra, 'a', 2, 2, 0); });
    const bPol = gl.createBuffer(), polvo = lista(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bPol); attr(mota, 'a', 4, 8, 0); attr(mota, 'b', 4, 8, 4); });
    // El perfil de la llama, torneado.
    const PE = [[0, 0], [.10, .015], [.155, .09], [.168, .19], [.146, .33], [.104, .49], [.063, .67], [.030, .83], [0, 1]], G = 12, tor = []; { const nor = PE.map((_, i) => { const p = PE[max(0, i - 1)], q = PE[min(PE.length - 1, i + 1)], x = q[1] - p[1], y = p[0] - q[0], m = hypot(x, y); return [x / m, y / m]; }), v = (i, j) => { const w = j / G * 2 * PI; tor.push(PE[i][0] * sin(w), PE[i][1], PE[i][0] * cos(w), nor[i][0] * sin(w), nor[i][1], nor[i][0] * cos(w)); }; for (let i = 0; i < PE.length - 1; i++) for (let j = 0; j < G; j++) { v(i, j); v(i, j + 1); v(i + 1, j); v(i, j + 1); v(i + 1, j + 1); v(i + 1, j); } } const bTor = bufer(new Float32Array(tor));
    let M = null, fuego = 1, W = 1, HH = 1, dpr = 1, hw = 1, hh = 1, T0 = 0, tex = [], L = [], fl = [], motas = [], t = 0, tf = 0, luz = 1, meta = 0, techo = .1, p = 0, pv = 0, fin = false, rx = 0, ry = 0, px = 0, py = 0, dedo = null, solo = 2.4, mimo = 1, pintado = false, vivo = true, pide = 0;
    const muelle = (v, k, c) => ({ v, t: v, a: 0, k, c, paso(dt) { this.a += ((this.t - this.v) * this.k - this.a * this.c) * dt; this.v += this.a * dt; } });
    function encuadra() { if (!M) return; const [an, al] = M.v, as = W / HH; hh = max(al, an / as); hw = hh * as; const k = min(1, M.m[0] / hw, M.m[1] / hh); hw *= k; hh *= k; const w = Math.round(W * dpr), h = Math.round(HH * dpr); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } }
    async function pon(id, fotos) {
      const n = ++pide, im = fotos[0] instanceof ImageBitmap ? fotos : await Promise.all(fotos.map(decodifica));
      if (n !== pide || !vivo) { im.forEach(b => b.close()); return; } M = MED[id]; fuego = id.startsWith('horno') ? 1 : 0;
      for (const q of tex) gl.deleteTexture(q); tex = im.map((b, i) => { const q = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); if (i) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); b.close(); return q; });
      L = M.l.map((l, i) => ({ i, rec: l.slice(0, 4), caja: [l[4], l[5], l[2] / M.k, l[3] / M.k], pie: [l[6], l[7]], hon: l[8], h: L[i]?.h || muelle(plana(), 150, 9), s: muelle(1, 260, 10), r: muelle(0, 170, 8), g: 0, tu: L[i]?.tu || 0, ap: 0, api: 0, toca: [0, 0], y: 0, vy: 0, hecha: L[i]?.hecha || false }));
      // De atrás adelante; las que pasan por delante de la bandeja se dibujan después de las letras.
      const fu = M.f.map((f, i) => [...f, (i * 2.399) % 6.28]).sort((a, b) => a[2] - b[2]); fl = [fu.filter(f => f[1] > -.9), fu.filter(f => f[1] <= -.9)].map(q => ({ n: q.length, q, v: lista(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bTor); attr(llama, 'a', 3, 6, 0); attr(llama, 'b', 3, 6, 3); bufer(new Float32Array(q.flat())); attr(llama, 'c', 4, 6, 0, 1); attr(llama, 'd', 2, 6, 4, 1); }) })); encuadra();
    }
    const plana = () => fuego ? .40 : .46;
    /** Dónde cae en la pantalla el pie de una llama. */
    const cae = (f, y = 0) => { const c = cos(M.i), s = sin(M.i), Y = f[1] + y, z = f[2] * c - Y * s; return [f[0] * M.d / -z, (Y * c + f[2] * s) * M.d / -z]; };
    const echa = (x, y, vx, vy, d, tam, c, a, o = {}) => { if (motas.length < 260) motas.push({ x, y, vx, vy, d, t: 0, tam, c, a, ...o }); };
    const harina = (l, n) => { const x = l.toca[0], y = l.toca[1]; for (let i = 0; i < n; i++) { const w = random() * 6.28, v = .1 + random() * .3; echa(x + cos(w) * .02, y + sin(w) * .02, cos(w) * v, sin(w) * v * .7 + .16, .5 + random() * .4, .010 + random() * .018, fuego ? [1, .93, .80] : [.86, .80, .90], .75, { g: .9 }); } };
    function toca(i, x, y, flojo) { const l = L[i]; if (!l) return; l.toca = [x, y]; l.api = 1; l.s.a -= flojo ? 1.6 : 4.6; l.r.a += (random() - .5) * 2.4 + (l.pie[0] - x) * 16; l.g = max(l.g, flojo ? .35 : 1); if (!quieto && !flojo) harina(l, 12); if (!flojo) di({ nota: i }); }
    function bajo(x, y) { let q = -1, d0 = 1; L.forEach((l, i) => { const w = l.caja[2] * .5, h = l.caja[3] * .5, cx = l.caja[0] + w, cy = l.pie[1] + (l.caja[1] - h - l.pie[1]) * l.h.v, d = hypot((x - cx) / (w * .95), (y - cy) / (h * 1.0)); if (d < d0) { d0 = d; q = i; } }); return q; }
    function paso(dt) {
      t += dt; tf += dt * (quieto ? .35 : 1); luz = 1 + (quieto ? .25 : 1) * (fuego ? .05 * sin(tf * 9) + .035 * sin(tf * 21.3 + 1) + .03 * sin(tf * 3.1) : .06 * sin(tf * 11) + .05 * sin(tf * 23));
      // Entre un aviso y el siguiente el avance se acerca al que viene sin llegar a él, y nunca retrocede.
      p = fin ? 1 : max(p, meta); if (!fin) p += (techo - p) * (1 - exp(-dt / 2.8)) * .9; const v0 = pv; pv = max(pv, pv + (p - pv) * (1 - exp(-dt * (fin ? 9 : 3.6)))); if (fin) pv = min(1, max(pv, v0 + dt * 3));
      // La vela da un calor de más mientras la masa sube; al acabar queda la luz justa de la portada.
      mimo += ((fuego || fin ? 0 : 1) - mimo) * (1 - exp(-dt * 7)); const k = 1 - exp(-dt * 5), am = quieto || fin ? 0 : 1; px += (rx * .030 * am - px) * k; py += (ry * .014 * am - py) * k;
      const D = min(dt, .025); for (const l of L) {
        const va = lim((pv * 11 - l.i) / 1.7); l.tu += (va - l.tu) * (1 - exp(-dt * (fin ? 16 : 6))); if (fin && pv >= 1) l.tu = min(1, l.tu + dt * 2); l.h.t = plana() + (1 - plana()) * sua(l.tu * 1.25); if (quieto) { l.h.v = l.h.t; l.g = 0; } else { l.h.paso(D); l.s.paso(D); l.r.paso(D); }
        if (!l.hecha && l.tu > .93) { l.hecha = true; di({ sube: l.i }); if (!quieto) { l.vy = .62; l.s.a += 3.2; l.g = max(l.g, .45); const x = l.pie[0], y = l.caja[1] - l.caja[3] * .3; if (fuego) for (let i = 0; i < (fin ? 1 : 5); i++) echa(x + (random() - .5) * l.caja[2] * .5, y, (random() - .5) * .08, .16 + random() * .16, .9 + random() * .6, .07 + random() * .06, [1, .95, .88], .20, { crece: 1.5, sube: 1 }); else { l.toca = [x, l.pie[1] + .02]; harina(l, 9); } } }
        if (l.vy || l.y > 0) { l.vy -= 5.6 * dt; l.y += l.vy * dt; if (l.y <= 0) { l.y = 0; l.vy = 0; l.s.a -= 3.4; } } l.g *= exp(-dt * 4.2); l.ap += (l.api - l.ap) * (1 - exp(-dt * (l.api ? 26 : l.hecha && fuego ? 7 : 2.4))); if (l.api && dedo !== l.i && l.ap > .85) l.api = 0;
      }
      // Quien no ha tocado nada ve cómo se hunde sola alguna: están blandas.
      if (!fin && !quieto && L.length && (solo -= dt) < 0) { solo = 1.7 + random() * 1.4; const l = L[Math.floor(random() * 10)]; toca(l.i, l.caja[0] + l.caja[2] * (.4 + random() * .2), l.caja[1] - l.caja[3] * .45, true); }
      if (M && !quieto) { if (fuego && random() < dt * 15) { const f = fl[0].q[Math.floor(random() * fl[0].n)], [x, y] = cae(f, .1); if (abs(x) < hw) echa(x + (random() - .5) * .12, y, (random() - .5) * .12 - x * .10, .22 + random() * .30, 1 + random() * 1.1, .007 + random() * .008, [1, .55 + random() * .2, .18], -1, { on: random() * 9, dep: 1 }); } if (!fuego && motas.length < 26 && random() < dt * 9) echa((random() - .5) * 1.4, -.35 + random() * .8, (random() - .5) * .02, .008 + random() * .02, 5 + random() * 3, .005 + random() * .006, [1, .82, .60], -.5, { on: random() * 9, dep: 1 }); }
      for (let i = motas.length; i--;) { const m = motas[i]; m.t += dt; if (m.t >= m.d) { motas.splice(i, 1); continue; } if (m.g) m.vy -= m.g * dt; if (m.crece) m.tam += m.tam * m.crece * dt; if (m.on) m.x += sin(t * 3 + m.on) * .03 * dt; m.x += m.vx * dt; m.y += m.vy * dt; }
    }
    function pinta() {
      gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!M) return; const usa = (q) => { gl.useProgram(q.p); gl.uniform2f(q.u.pan, hw, hh); gl.uniform2f(q.u.par, px, py); if (q.u.t) gl.uniform1f(q.u.t, tf); return q.u; }; gl.activeTexture(gl.TEXTURE0); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      let u = usa(fondo); const c0 = cae(fl[0].q[0] || [0, 0, -2], .06); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.uniform1i(u.foto, 0); gl.uniform2f(u.med, ...M.m); gl.uniform1f(u.luz, luz); gl.uniform1f(u.fuego, fuego); gl.uniform3f(u.vela, c0[0], c0[1], 0); gl.uniform1f(u.mimo, mimo); gl.bindVertexArray(plano); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const llamas = (f, brio) => { if (!f.n) return; const u = usa(llama); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.uniform1i(u.foto, 0); gl.uniform2f(u.med, ...M.m); gl.uniform2f(u.giro, cos(M.i), sin(M.i)); gl.uniform1f(u.dis, M.d); gl.uniform1f(u.F, brio); gl.enable(gl.CULL_FACE); gl.bindVertexArray(f.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, tor.length / 6, f.n); gl.disable(gl.CULL_FACE); };
      // Halos: lo que en el juego hace el resplandor de la última pasada.
      const halos = (f) => f.q.map(q => { const [x, y] = cae(q, q[4] * .5), z = -q[2]; return [x, y, (fuego ? 1.5 : 1.6) * q[4] * M.d / z, 0, ...(fuego ? [1, .42, .08, -.16 * luz] : [1, .60, .24, -.42 * luz])]; });
      const puntos = (q) => { if (!q.length) return; const u = usa(mota); gl.uniform1f(u.px, lienzo.height / hh / 2); gl.bindVertexArray(polvo); gl.bindBuffer(gl.ARRAY_BUFFER, bPol); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q.flat()), gl.STREAM_DRAW); gl.drawArrays(gl.POINTS, 0, q.length); };
      const vida = (m) => { const k = m.t / m.d, a = m.a * min(1, k * (m.crece ? 5 : 12)) * (1 - k) * (m.on ? .75 + .25 * sin(t * 17 + m.on) : 1); return [m.x, m.y, m.tam * 2 * (m.dep ? 1 - .5 * k : 1), 0, ...m.c, a]; }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const brio = fuego ? 1.015 * (.62 + .38 * sua(pv * 1.4)) : luz; puntos(halos(fl[0])); llamas(fl[0], brio);
      u = usa(letra); gl.bindTexture(gl.TEXTURE_2D, tex[1]); gl.uniform1i(u.masa, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.foto, 1); gl.uniform2f(u.med, ...M.m); gl.uniform2f(u.lam, ...M.t); gl.uniform1f(u.dor, fuego); gl.uniform1f(u.luz, luz); gl.uniform1f(u.mimo, mimo); gl.uniform2f(u.vela, c0[0], c0[1]); gl.bindVertexArray(rejilla);
      for (const l of L) { const s = quieto ? 1 : l.s.v, re = quieto || fin ? 0 : .012 * sin(t * 2.1 + l.i * 1.3), sy = l.h.v * s * (1 + re), sx = (1 + .16 * (1 - l.h.v)) * (1 + (1 - s) * .5) * (1 - re * .5); gl.uniform4f(u.caja, ...l.caja); gl.uniform4f(u.rec, ...l.rec); gl.uniform2f(u.pie, ...l.pie); gl.uniform2f(u.esc, sx, sy); gl.uniform3f(u.toca, ...l.toca, l.ap); gl.uniform1f(u.lean, quieto ? 0 : l.r.v * .5); gl.uniform1f(u.gel, l.g); gl.uniform1f(u.sal, l.y); gl.uniform1f(u.hon, l.hon); gl.uniform1f(u.tu, l.tu); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2); }
      puntos(halos(fl[1])); llamas(fl[1], brio); puntos(motas.map(vida)); if (!pintado) { pintado = true; di({ pinta: 1 }); }
    }
    const tic = globalThis.requestAnimationFrame?.bind(globalThis) || ((f) => setTimeout(() => f(performance.now()), 16)); let antes = 0, tapado = false;
    const cuadro = (n) => { if (!vivo) return; if (ligero && antes && n - antes < 32) { tic(cuadro); return; } const dt = min(.05, antes ? (n - antes) / 1000 : .016); antes = n; if (M && !tapado) { paso(dt); pinta(); } tic(cuadro); }; tic(cuadro);
    return (m) => {
      if (m.mide) { [W, HH, dpr] = m.mide; encuadra(); } if (m.fotos) pon(m.id, m.fotos).catch(e => di({ roto: String(e) })); if ('va' in m) { meta = max(meta, m.va); techo = max(techo, m.hasta); } if (m.fin) fin = true; if (m.fuera) { vivo = false; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
      if (m.raton) { rx = m.raton[0]; ry = -m.raton[1]; const x = rx * hw, y = ry * hh; if (m.pulsa) { const i = bajo(x, y); dedo = i; if (i >= 0) { solo = 5; toca(i, x, y); } } else if (dedo != null) { const i = bajo(x, y); if (i >= 0 && i !== dedo) { dedo = i; toca(i, x, y); } else if (i >= 0) { L[i].toca = [x, y]; L[i].api = 1; } } } if (m.suelta) dedo = null; if (m.tecla >= 0 && L[m.tecla]) { const l = L[m.tecla]; solo = 5; toca(m.tecla, l.caja[0] + l.caja[2] * .5, l.caja[1] - l.caja[3] * .45); }
      if (m.estado) di({ estado: { p, pv, tu: L.map(l => l.tu), hw, hh, letras: L.map(l => [l.caja[0] + l.caja[2] / 2, l.pie[1] + (l.caja[1] - l.caja[3] / 2 - l.pie[1]) * l.h.v]), toque: L.map(l => l.ap) } });
    };
  }
  // Las escribe tools/arranque-fotos.mjs: v, el encuadre de la portada; m, lo que abarca la foto; f, las llamas; l, el recorte y el sitio de cada letra.
  const MEDIDAS = /* medidas */{"horno-h":{v:[1.42,.8],m:[1.73,1.13],d:1.9761,i:-.1627,k:620,t:[1260,1112],f:[[1,-.58,-1.06,1.2,.499],[.86,-.58,-1.32,.9,.5],[1.04,-.58,-1.5,1.2,.269],[.72,-.58,-1.56,.7,.38],[.9,-.58,-1.74,.9,.181],[.66,-.58,-1.8,.5,.26],[-1,-.58,-1.06,1.2,.499],[-.86,-.58,-1.32,.9,.5],[-1.04,-.58,-1.5,1.2,.269],[-.72,-.58,-1.56,.7,.38],[-.9,-.58,-1.74,.9,.181],[-.66,-.58,-1.8,.5,.26]],l:[[0,0,261,289,-1.0758,-.2452,-.8402,-.585,1.251],[261,0,242,256,-.8097,-.2435,-.6095,-.5472,1.306],[503,0,237,257,-.5855,-.2194,-.3838,-.5213,1.346],[740,0,232,242,-.3532,-.221,-.1653,-.5072,1.369],[972,0,226,242,-.1403,-.2145,.046,-.5042,1.373],[0,289,225,243,.0694,-.221,.2462,-.5111,1.362],[225,289,239,247,.25,-.2355,.4543,-.5282,1.335],[464,289,143,249,.4968,-.2468,.6039,-.5464,1.307],[607,289,242,254,.5565,-.2645,.7541,-.5694,1.273],[849,289,158,267,.7839,-.271,.9156,-.599,1.232]]},"horno-v":{v:[.52,.9],m:[.72,1.15],d:1.7455,i:-.3816,k:780,t:[900,2324],f:[[1,-.81,-.86,1.2,.499],[.86,-.81,-1.12,.9,.5],[1.04,-.81,-1.3,1.2,.269],[.72,-.81,-1.36,.7,.38],[.9,-.81,-1.54,.9,.181],[.66,-.81,-1.6,.5,.26],[-1,-.81,-.86,1.2,.499],[-.86,-.81,-1.12,.9,.5],[-1.04,-.81,-1.3,1.2,.269],[-.72,-.81,-1.36,.7,.38],[-.9,-.81,-1.54,.9,.181],[-.66,-.81,-1.6,.5,.26],[.4,-.95,-.7,.62,.33],[.28,-.95,-.64,.48,.25],[.15,-.95,-.62,.4,.19],[.03,-.95,-.61,.34,.16],[-.09,-.95,-.61,.36,.17],[-.2,-.95,-.62,.42,.21],[-.31,-.95,-.64,.5,.27],[-.42,-.95,-.7,.64,.36]],l:[[0,0,310,340,-.4679,-.0846,-.2446,-.4053,1.357],[310,0,313,330,-.2141,-.0667,-.011,-.388,1.379],[0,340,328,328,.0282,-.0808,.2335,-.4038,1.359],[328,340,257,248,-.559,-.4064,-.3837,-.6286,1.13],[585,340,247,244,-.3744,-.3897,-.2112,-.6106,1.146],[0,668,238,241,-.2026,-.3821,-.0516,-.6032,1.152],[238,668,251,243,-.0641,-.3872,.1092,-.6049,1.151],[489,668,155,240,.1282,-.3897,.2212,-.6114,1.145],[644,668,244,242,.1731,-.4013,.3302,-.6219,1.136],[0,911,161,251,.3385,-.4051,.4434,-.6371,1.123]]},"vela-h":{v:[1.42,.8],m:[1.73,1.13],d:1.9761,i:-.1627,k:620,t:[1260,468],f:[[0,-.365,-2.42,.34,.15]],l:[[0,0,250,246,-1.0532,-.2952,-.8404,-.5797,1.251],[250,0,237,219,-.8065,-.2887,-.6097,-.5425,1.306],[487,0,232,220,-.5758,-.2629,-.3839,-.5168,1.346],[719,0,228,201,-.3565,-.2661,-.1653,-.5028,1.369],[947,0,222,206,-.1371,-.2581,.046,-.4998,1.374],[0,246,215,204,.0742,-.2645,.2463,-.5067,1.362],[215,246,235,205,.2565,-.2806,.4544,-.5237,1.335],[450,246,130,210,.5048,-.2935,.6041,-.5418,1.307],[580,246,233,214,.5677,-.3113,.7543,-.5646,1.274],[813,246,139,222,.8,-.3242,.9159,-.5941,1.233]]},"vela-v":{v:[.52,.9],m:[.72,1.15],d:1.7455,i:-.3816,k:780,t:[900,1013],f:[[0,-.595,-2.22,.34,.15]],l:[[0,0,297,294,-.4526,-.1244,-.245,-.4004,1.357],[297,0,305,285,-.2115,-.1077,-.011,-.3831,1.378],[0,294,323,287,.0346,-.1218,.2338,-.3988,1.359],[323,294,253,218,-.5577,-.4256,-.3839,-.6252,1.13],[576,294,241,220,-.3692,-.4077,-.2113,-.6073,1.146],[0,581,230,214,-.1987,-.4013,-.0516,-.5999,1.152],[230,581,247,213,-.0577,-.4077,.1093,-.6016,1.151],[477,581,143,212,.1346,-.4128,.2213,-.6081,1.145],[620,581,235,212,.1808,-.4231,.3304,-.6186,1.136],[0,795,145,218,.35,-.4295,.4437,-.6337,1.123]]}}/* fin */;

  // ---------- los hilos ----------
  const quieto = !!cfg.gentle || matchMedia('(prefers-reduced-motion:reduce)').matches, alta = () => innerWidth < innerHeight * .9; let manda = null, hilo = null, lienzo = null, forma = '', tocado = false;
  // El horno y el juego comparten GPU durante la carga. En equipos pequeños
  // mantener el rótulo interactivo a 30 Hz sin reservar otro lienzo de 2,6 Mpx.
  const ligero = cfg.q === 'tostadora' || cfg.q === 'media' ||
    (cfg.q !== 'alta' && (navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4));
  const mide = () => { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2, Math.sqrt((ligero ? 921600 : 2600000) / (w * h))); return [w, h, d]; };
  const nuevoLienzo = () => { lienzo?.remove(); lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true'); panel.querySelector('.boveda').after(lienzo); return lienzo; };
  const oye = (m) => { if (m.pinta) panel.classList.add('viva'); if ('nota' in m) suena(m.nota, .15); if ('sube' in m) suena(m.sube, .05); if (m.roto) quita(); if (m.estado) globalThis.__HORNO__.estado = m.estado; };
  /** Sin dibujo quedan la foto quieta y las siete ascuas. La foto guarda las distancias en su transparencia: apilada se vuelve opaca. */
  function quita() { hilo?.terminate(); hilo = manda = null; lienzo?.remove(); panel.classList.remove('viva'); H[forma]?.then(([f]) => { const u = URL.createObjectURL(f); panel.querySelector('.boveda').style.cssText = `background-image:${Array(12).fill(`url(${u})`)};filter:none;inset:0`; }, () => {}); }
  function aqui() { try { hilo?.terminate(); hilo = null; const c = nuevoLienzo(), [w, h, d] = mide(); c.width = w * d; c.height = h * d; manda = escena(c, MEDIDAS, oye, quieto, ligero, abreFoto); prepara(); } catch { quita(); } }
  function aparte() {
    const c = nuevoLienzo(), o = c.transferControlToOffscreen(), url = URL.createObjectURL(new Blob([`let r;const e=${escena};onmessage=({data:m})=>{if(m.lienzo)r=e(m.lienzo,m.MED,postMessage.bind(self),m.quieto,m.ligero,${abreFoto});else r(m);};`], { type: 'text/javascript' }));
    hilo = new Worker(url); hilo.onmessage = (e) => oye(e.data); hilo.onerror = (e) => { e.preventDefault(); aqui(); }; hilo.postMessage({ lienzo: o, MED: MEDIDAS, quieto, ligero }, [o]); manda = (m) => hilo?.postMessage(m); prepara();
  }
  function prepara() { manda?.({ mide: mide() }); manda?.({ va, hasta }); pideFotos(true); }
  async function pideFotos(ya) {
    const f = alta() ? 'v' : 'h';
    if (f === forma && !ya) return;
    forma = f;
    try {
      const fotos = await H.pide(f), id = H.luz + '-' + f;
      if (f !== forma || !manda) return;
      // En file:// WebKit no puede abrir los blobs de la página en otro
      // hilo. Transferir las dos imágenes ya decodificadas sin copiarlas.
      if (hilo && location.protocol === 'file:') {
        const destino = hilo, im = await Promise.all(fotos.map(abreFoto));
        if (f !== forma || destino !== hilo || !manda) { im.forEach(b => b.close()); return; }
        try { destino.postMessage({ id, fotos: im }, im); }
        catch { im.forEach(b => b.close()); aqui(); }
      } else manda({ id, fotos });
    } catch { if (forma === f) quita(); }
  }

  // ---------- el avance ----------
  // Mientras se descarga cuentan los archivos que ya han llegado; después, cada parte del mundo montada.
  const FASES = { assets: [.60, .66, 'Se encienden las luces'], graphics: [.67, .74, 'Crece la hierba'], ground: [.75, .82, 'Se barre el obrador'], bakery: [.83, .88, 'Se levantan las casas'], village: [.89, .94, 'Se despiertan los vecinos'], cast: [.95, .99, 'Se abren las ventanas'] };
  let va = 0, hasta = .14, fase = '', mira = null; const pon = (a, b) => { va = Math.max(va, a); hasta = Math.max(hasta, b); manda?.({ va, hasta }); };
  // En la web el motor es un solo archivo, y pesa como catorce libros de figuras.
  const sueltos = document.querySelectorAll('link[rel=modulepreload]').length, total = Object.keys({ ...globalThis.__ADELANTO__, ...globalThis.__PREPARADOS__ }).length + (sueltos > 5 ? sueltos : 14); let llegados = 0;
  function cuentaLlegados(l) { if (fase) return; for (const e of l) if (/\.(m?js|bin|json)(\?|$)/.test(e.name)) llegados += sueltos <= 5 && /juego\.js/.test(e.name) ? 14 : 1; const k = Math.min(1, llegados / total); pon(.02 + .54 * k, Math.min(.59, .16 + .54 * k)); if (panel.dataset.state === 'dark') label.textContent = k < .5 ? 'Llega el reparto' : 'Se descargan los sacos'; }
  try { mira = new globalThis.PerformanceObserver(l => cuentaLlegados(l.getEntries())); mira.observe({ type: 'resource', buffered: true }); } catch { /* Sin observador sube igual, más a ciegas. */ }
  const cambia = new MutationObserver(() => { const f = FASES[panel.dataset.state]; if (!f || fase === panel.dataset.state) return; fase = panel.dataset.state; pon(f[0], f[1]); label.textContent = f[2]; }); cambia.observe(panel, { attributeFilter: ['data-state'] });

  // ---------- las manos ----------
  let ac = null; const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  const voz = () => { if (ac || cfg.sfx === 0) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { cfg.sfx = 0; } };
  /** La misma nota que da cada letra en la portada. */
  function suena(i, g) { if (!ac || ac.state === 'closed') return; const f = 440 * 2 ** ((3 + PENTA[i]) / 12), v = g * (cfg.sfx ?? .8); for (const [k, d, q] of [[1, .35, v], [2, .18, v * .35]]) { const o = ac.createOscillator(), n = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.value = f * k; n.gain.setValueAtTime(.0001, t); n.gain.linearRampToValueAtTime(q, t + .006); n.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(n).connect(ac.destination); o.start(t); o.stop(t + d + .05); } }
  const donde = (e) => [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1], ON = [
    ['pointerdown', (e) => { if (e.target === retry) return; voz(); tocado = true; panel.classList.add('tocada'); manda?.({ raton: donde(e), pulsa: 1 }); }], ['pointermove', (e) => manda?.({ raton: donde(e) })], ['pointerup', () => manda?.({ suelta: 1 })], ['pointercancel', () => manda?.({ suelta: 1 })],
    ['keydown', (e) => { const i = 'pantastic!'.indexOf(e.key.toLowerCase()); if (e.repeat || e.key.length > 1 || i < 0 || e.metaKey || e.ctrlKey) return; voz(); manda?.({ tecla: i }); }], ['resize', () => { manda?.({ mide: mide() }); pideFotos(); }]];
  for (const [n, f] of ON) addEventListener(n, f, { passive: true });
  /** Al abrirse el juego (o al fallar) no queda nada de esto en marcha. */
  function apaga() { for (const [n, f] of ON) removeEventListener(n, f); mira?.disconnect(); cambia.disconnect(); }
  panel.addEventListener('opened', () => { manda?.({ fin: 1 }); apaga(); setTimeout(() => { manda?.({ fuera: 1 }); manda = null; setTimeout(() => { hilo?.terminate(); ac?.close(); }, 60); }, 700); }, { once: true });
  panel.addEventListener('opening-failed', stopped, { once: true }); window.addEventListener('error', stopped, true);
  panel.addEventListener('opened', () => { cuenta(0); window.removeEventListener('error', stopped, true); }, { once: true });
  // Solo para las pruebas: dónde está cada letra y cuánto lleva.
  H.pregunta = () => manda?.({ estado: 1 }); H.enHilo = () => !!hilo;
  // Safari antiguo no presta lienzos a otro hilo: ahí se dibuja en este.
  if (globalThis.Worker && lienzoFuera()) try { aparte(); } catch { aqui(); } else aqui();
  function lienzoFuera() { return 'OffscreenCanvas' in globalThis && 'transferControlToOffscreen' in HTMLCanvasElement.prototype; }
})();
