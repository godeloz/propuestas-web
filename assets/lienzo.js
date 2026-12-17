/* ============================================================
   Motor del lienzo
   Dibuja una propuesta completa, una pieza sola o una mezcla de
   piezas de varias propuestas, y le pone encima la capa para
   evaluar. Habla con la sala de revisión por postMessage.
   Parámetros de la dirección:
     p=superr            propuesta
     c=hero,rec          solo esas piezas
     m=portadas          una muestra (portadas, botones, tipografia)
     mix=superr:nav,fable:hero   mezcla de piezas
     pal=leemialma       paleta
     tipo=fable          en la mezcla, la tipografía de esa propuesta
     eval=1              capa de evaluación encendida
     solo=1              pieza aislada (lo fijo deja de ser fijo)
     escala=0.6          escala a la que se ve, para el tamaño de las etiquetas
   ============================================================ */
(function () {
  const LMA = (window.LMA = { propuestas: {}, orden: [] });

  LMA.registrar = function (prop) {
    LMA.propuestas[prop.id] = prop;
    LMA.orden.push(prop.id);
    if (prop.css) {
      const st = document.createElement('style');
      st.dataset.prop = prop.id;
      st.textContent = prop.css;
      document.head.appendChild(st);
    }
  };

  /* ---------- Íconos ---------- */
  const P = {
    inicio: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    clubes: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    gente: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14.7c2.6.1 4.1 1.9 4.5 5.3"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    album: '<rect x="3.5" y="4" width="6" height="16" rx="1.2"/><rect x="10.5" y="4" width="4.5" height="16" rx="1.2"/><path d="M16.4 5.6l3.2-.8 2.6 13.6-3.2.8z"/>',
    libro: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6.5c2.5-2 5.5-2 8-1v13c-2.5-1-5.5-1-8 1-2.5-2-5.5-2-8-1z"/><path d="M12 6.5v13"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.8 3.9-5.8 7.5-5.8s6.5 2 7.5 5.8"/>',
    voto: '<path d="M4 12.5l4.5 4.5L20 6"/><path d="M4 20h16" opacity=".5"/>',
    buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    chevIzq: '<path d="M15 6l-6 6 6 6"/>',
    abajo: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    lugar: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor"/>',
    panelCerrar: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9 4.5v15M15.5 9.5 13 12l2.5 2.5"/>',
    panelAbrir: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9 4.5v15M13 9.5l2.5 2.5-2.5 2.5"/>',
    mas: '<circle cx="9" cy="8" r="3.6"/><path d="M3 20c.7-3.7 3.1-5.6 6-5.6s5.3 1.9 6 5.6M18 8v6M15 11h6"/>',
    campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    estrella: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>'
  };
  LMA.ic = function (n, t = 20, g = 1.75, extra = '') {
    return `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n] || ''}</svg>`;
  };
  LMA.estrellas = function (n, t = 14, lleno = 'var(--c1)', vacio = 'var(--linea)') {
    let s = '';
    for (let i = 1; i <= 5; i++) s += `<svg width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P.estrella.match(/d="([^"]+)"/)[1]}" style="fill:${i <= n ? lleno : vacio}"/></svg>`;
    return `<span role="img" aria-label="Calificación del club: ${n} de 5" style="display:inline-flex;gap:2px;align-items:center">${s}</span>`;
  };

  /* ---------- Logo provisional (no cambia con la paleta) ---------- */
  LMA.logo = function (t = 46) {
    return `<span aria-hidden="true" style="width:${t}px;height:${t}px;flex:none;border-radius:50%;background:#C8D94A;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;color:#3B1F16;font-family:system-ui,sans-serif"><span style="font-weight:800;font-size:${Math.round(t * 0.3)}px;letter-spacing:-.02em">Lee</span><span style="font-weight:500;font-size:${Math.max(7, Math.round(t * 0.18))}px;letter-spacing:.08em">ALMA</span></span>`;
  };

  /* ---------- Portada como dibujo ---------- */
  LMA.arte = function (libro, o = {}) {
    const a = libro.arte;
    const formas = a.formas.map((f) => `<span class="f" style="${f}"></span>`).join('');
    const tag = o.href ? 'a' : 'span';
    const href = o.href ? ` href="${o.href}" data-ir="la ficha de «${libro.titulo}»"` : '';
    return `<${tag} class="arte ${o.clase || ''}"${href} aria-label="${libro.titulo}, de ${libro.autor}" style="background:${a.fondo};color:${a.tinta};${o.estilo || ''}">${formas}<span class="t">${libro.titulo}</span><span class="a">${libro.autor}</span></${tag}>`;
  };

  /* ---------- Escenas ilustradas en lugar de fotos ---------- */
  const piel = ['#C68B6B', '#8D5A40', '#E0B394', '#A86F52', '#6B4231'];
  LMA.escena = function (tipo, pie = 'Ilustración provisional · aquí va una foto real del club') {
    let svg = '';
    if (tipo === 'mesa') {
      svg = `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="400" height="480" style="fill:var(--trama)"/>
<rect x="232" y="34" width="132" height="176" rx="10" style="fill:var(--superficie);opacity:.75"/>
<path d="M298 34v176M232 122h132" style="stroke:var(--linea);stroke-width:6"/>
<rect x="0" y="300" width="400" height="180" style="fill:color-mix(in srgb,var(--c3) 45%,var(--superficie))"/>
<rect x="0" y="296" width="400" height="10" style="fill:color-mix(in srgb,var(--c3f) 55%,var(--c3))"/>
<path d="M58 300c-4-40 2-70 14-96M72 300c10-44 26-66 44-82M64 300c-22-30-34-46-50-54" style="fill:none;stroke:var(--c3f);stroke-width:4;stroke-linecap:round"/>
<ellipse cx="74" cy="206" rx="13" ry="28" transform="rotate(10 74 206)" style="fill:var(--c3f)"/>
<ellipse cx="114" cy="222" rx="12" ry="26" transform="rotate(52 114 222)" style="fill:var(--comp3)"/>
<ellipse cx="18" cy="244" rx="11" ry="24" transform="rotate(-58 18 244)" style="fill:var(--c3)"/>
<path d="M36 300h60l-8 52H44z" style="fill:var(--c1)"/>
<g transform="rotate(-6 200 380)">
<path d="M110 360c40-14 80-14 90 0v76c-12-12-50-12-90 0z" style="fill:#FFFDF8"/>
<path d="M290 360c-40-14-80-14-90 0v76c12-12 50-12 90 0z" style="fill:#FFFDF6"/>
<path d="M200 360v76" style="stroke:var(--linea);stroke-width:2"/>
<path d="M124 380c22-6 44-6 64-2M124 394c22-6 44-6 64-2M124 408c22-6 44-6 64-2M212 378c22-4 44-4 64 2M212 392c22-4 44-4 64 2M212 406c18-4 36-4 50 0" style="fill:none;stroke:var(--linea);stroke-width:3;stroke-linecap:round"/>
<path d="M104 438c40-12 84-12 96 2 12-14 56-14 96-2" style="fill:none;stroke:var(--marca);stroke-width:5;stroke-linecap:round"/>
</g>
<g transform="rotate(-28 300 330)"><rect x="236" y="324" width="120" height="12" rx="3" style="fill:var(--acento)"/><path d="M356 324l20 6-20 6z" style="fill:#E9CFA6"/><path d="M370 328l6 2-6 2z" style="fill:var(--tinta)"/><rect x="230" y="324" width="10" height="12" rx="2" style="fill:var(--sec)"/></g>
<ellipse cx="334" cy="440" rx="44" ry="10" style="fill:color-mix(in srgb,var(--tinta) 12%,transparent)"/>
<path d="M304 396h58v28c0 14-12 22-29 22s-29-8-29-22z" style="fill:var(--sec)"/>
<path d="M362 404c14 0 16 20 0 22" style="fill:none;stroke:var(--sec);stroke-width:6"/>
<path d="M322 380c-6-8 6-12 0-20M340 380c-6-8 6-12 0-20" style="fill:none;stroke:var(--suave);stroke-width:3;stroke-linecap:round;opacity:.6"/>
<path d="M150 70l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" style="fill:var(--acento)"/>
<path d="M60 120l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" style="fill:var(--sec)"/>
</svg>`;
    } else {
      const gente = [
        { x: 110, ropa: 'var(--c1)', pelo: '#2A1A14', p: 0 },
        { x: 210, ropa: 'var(--c2)', pelo: '#4A2E20', p: 1 },
        { x: 300, ropa: 'var(--marca)', pelo: '#1A1210', p: 2, alto: 1 },
        { x: 395, ropa: 'var(--sec)', pelo: '#5B3A26', p: 3 },
        { x: 490, ropa: 'var(--c3f)', pelo: '#2A1A14', p: 4 }
      ];
      const personas = gente.map((g) => {
        const y = g.alto ? 150 : 168;
        return `<g><path d="M${g.x - 44} 330c0-70 20-${g.alto ? 128 : 112} 44-${g.alto ? 128 : 112}s44 42 44 ${g.alto ? 128 : 112}z" style="fill:${g.ropa}"/>
<circle cx="${g.x}" cy="${y}" r="26" style="fill:${piel[g.p]}"/>
<path d="M${g.x - 27} ${y - 2}c0-22 14-32 27-32s27 10 27 30c-8-8-22-14-36-10-8 2-14 6-18 12z" style="fill:${g.pelo}"/></g>`;
      }).join('');
      svg = `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="600" height="400" style="fill:var(--trama)"/>
<rect x="40" y="36" width="150" height="120" rx="8" style="fill:var(--superficie);opacity:.7"/>
<rect x="410" y="36" width="150" height="120" rx="8" style="fill:var(--superficie);opacity:.7"/>
<path d="M115 36v120M40 96h150M485 36v120M410 96h150" style="stroke:var(--linea);stroke-width:5"/>
<path d="M560 230c-10-40-4-80 12-110M574 230c8-40 20-60 30-70" style="fill:none;stroke:var(--c3f);stroke-width:4;stroke-linecap:round"/>
<ellipse cx="570" cy="122" rx="11" ry="24" style="fill:var(--c3)"/><ellipse cx="596" cy="162" rx="10" ry="22" transform="rotate(40 596 162)" style="fill:var(--comp3)"/>
${personas}
<rect x="40" y="300" width="520" height="100" rx="14" style="fill:color-mix(in srgb,var(--c3) 45%,var(--superficie))"/>
<rect x="40" y="296" width="520" height="12" rx="6" style="fill:color-mix(in srgb,var(--c3f) 50%,var(--c3))"/>
<g transform="rotate(-8 150 330)"><rect x="112" y="318" width="76" height="20" rx="3" style="fill:var(--c1)"/><rect x="118" y="304" width="70" height="16" rx="3" style="fill:var(--acento)"/></g>
<g transform="rotate(5 300 330)"><path d="M250 326c20-8 42-8 50 0v24c-8-6-30-6-50 0z" style="fill:#FFFDF8"/><path d="M350 326c-20-8-42-8-50 0v24c8-6 30-6 50 0z" style="fill:#FFFDF6"/></g>
<g transform="rotate(10 440 330)"><rect x="410" y="318" width="64" height="18" rx="3" style="fill:var(--c2)"/></g>
<path d="M486 330h30v16c0 8-6 12-15 12s-15-4-15-12z" style="fill:var(--sec)"/>
<path d="M200 334h26v14c0 7-6 10-13 10s-13-3-13-10z" style="fill:var(--superficie)"/>
<path d="M300 60l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" style="fill:var(--acento)"/>
</svg>`;
    }
    return `<div class="escena" role="img" aria-label="${tipo === 'mesa' ? 'Un libro del club sobre la mesa, con un lápiz y un tinto' : 'Un encuentro del club alrededor de una mesa'}">${svg}${pie ? `<span class="pie-foto">${pie}</span>` : ''}</div>`;
  };

  /* ---------- Mensajes al usuario ---------- */
  let avisoT;
  LMA.aviso = function (txt) {
    let el = document.querySelector('.x-aviso');
    if (!el) {
      el = document.createElement('div');
      el.className = 'x-aviso';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = txt;
    el.classList.add('on');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => el.classList.remove('on'), 2600);
  };

  /* ---------- Estado de la dirección ---------- */
  const q = new URLSearchParams(location.search);
  const E = (LMA.estado = {
    p: q.get('p') || 'superr',
    c: q.get('c') ? q.get('c').split(',') : null,
    m: q.get('m'),
    mix: q.get('mix') ? q.get('mix').split(',').map((x) => { const [p, c] = x.split(':'); return { p, c }; }) : null,
    pal: q.get('pal') || 'leemialma',
    tipo: q.get('tipo'),
    eval: q.get('eval') === '1',
    solo: q.get('solo') === '1',
    escala: parseFloat(q.get('escala') || '1') || 1,
    evals: {}
  });
  const enMarco = window.parent && window.parent !== window;
  function enviar(msg) { if (enMarco) window.parent.postMessage(Object.assign({ de: 'lienzo' }, msg), '*'); }

  /* ---------- Dibujar ---------- */
  function pieza(prop, comp) {
    const fn = prop.piezas[comp];
    if (!fn) return '';
    const nombre = (CONFIG.piezas[comp] || {}).nombre || comp;
    return `<div class="p-${prop.id} x-pieza x-${comp}" data-comp="${comp}" data-prop="${prop.id}" data-nombre="${nombre}">${fn(prop)}</div>`;
  }

  function armar(items, layout) {
    // items: [{prop, comp}] o arreglos para filas
    const plano = items.flat();
    const navItem = plano.find((i) => i.comp === 'nav');
    const lateral = navItem && navItem.prop.layout === 'lateral';
    const tieneTabs = plano.some((i) => i.comp === 'tabs');
    const html = (lista) => lista.map((it) => Array.isArray(it)
      ? `<div class="p-${it[0].prop.id} x-fila">${it.map((x) => pieza(x.prop, x.comp)).join('')}</div>`
      : pieza(it.prop, it.comp)).join('');
    if (lateral) {
      const resto = items.filter((i) => i !== navItem);
      return `<div class="x-pagina lateral${tieneTabs ? ' con-tabs' : ''}">${pieza(navItem.prop, 'nav')}<div class="x-cuerpo">${html(resto)}</div></div>`;
    }
    return `<div class="x-pagina${tieneTabs ? ' con-tabs' : ''}">${html(items)}</div>`;
  }

  function dibujar() {
    const raiz = document.getElementById('lienzo');
    document.body.className = `pal-${E.pal}${E.solo ? ' solo' : ''}${E.eval ? ' evaluando' : ''}`;
    document.documentElement.style.setProperty('--escala', E.escala);
    let usadas = [];
    if (E.m) {
      const prop = LMA.propuestas[E.p];
      raiz.innerHTML = `<div class="x-pagina"><div class="p-${prop.id} x-pieza x-muestra" data-comp="${E.m}" data-prop="${prop.id}">${prop.muestras[E.m](prop)}</div></div>`;
      usadas = [prop];
      document.body.classList.add('fondo-' + prop.id);
    } else if (E.mix) {
      const orden = ['nav', 'hero', 'rec', 'momento', 'app', 'cifras', 'clubes', 'encuentro', 'autores', 'ins', 'pie', 'tabs'];
      const items = E.mix.filter((x) => LMA.propuestas[x.p]).map((x) => ({ prop: LMA.propuestas[x.p], comp: x.c }))
        .sort((a, b) => orden.indexOf(a.comp) - orden.indexOf(b.comp));
      raiz.innerHTML = armar(items);
      usadas = [...new Set(items.map((i) => i.prop))];
      document.body.classList.add('mezcla');
      if (E.tipo && LMA.propuestas[E.tipo]) {
        const t = LMA.propuestas[E.tipo].tipos;
        const st = document.createElement('style');
        st.textContent = `.mezcla .x-pieza,.mezcla .x-fila{--f-tit:${t.tit};--f-txt:${t.txt};--f-mano:${t.mano}}`;
        document.head.appendChild(st);
      }
    } else {
      const prop = LMA.propuestas[E.p];
      const lista = E.c ? prop.orden.flat().filter((c) => E.c.includes(c)).map((c) => ({ prop, comp: c }))
        : prop.orden.map((c) => Array.isArray(c) ? c.map((x) => ({ prop, comp: x })) : { prop, comp: c });
      raiz.innerHTML = armar(lista);
      usadas = [prop];
      document.body.classList.add('fondo-' + prop.id);
    }
    // Capa de evaluación
    raiz.querySelectorAll('[data-comp]').forEach((el) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'x-eval';
      b.dataset.comp = el.dataset.comp;
      b.dataset.prop = el.dataset.prop;
      el.appendChild(b);
      pintarEtiqueta(b);
    });
    usadas.forEach((p) => p.iniciar && p.iniciar(raiz));
    comunes(raiz);
    avisarListo();
  }

  function pintarEtiqueta(b) {
    const k = b.dataset.prop + ':' + b.dataset.comp;
    const ev = E.evals[k];
    const nombre = (CONFIG.piezas[b.dataset.comp] || {}).nombre || b.dataset.comp;
    const r = ev && ev.reaccion ? (CONFIG.reacciones.find((x) => x.id === ev.reaccion) || {}).emoji : '';
    const hecho = ev && (ev.estrellas || ev.reaccion || ev.comentario);
    b.classList.toggle('hecho', !!hecho);
    b.setAttribute('aria-label', (hecho ? 'Editar evaluación de ' : 'Evaluar ') + nombre);
    b.innerHTML = hecho
      ? `<span class="pt">✓</span>${nombre}${ev.estrellas ? ' · ' + '★'.repeat(ev.estrellas) : ''}${r ? ' ' + r : ''}`
      : `<span class="pt">+</span>${nombre}`;
  }

  function visibles() {
    return [...document.querySelectorAll('#lienzo [data-comp]')]
      .filter((el) => el.getClientRects().length && getComputedStyle(el).display !== 'none')
      .map((el) => ({ comp: el.dataset.comp, prop: el.dataset.prop }));
  }
  let listoT;
  function avisarListo() {
    clearTimeout(listoT);
    listoT = setTimeout(() => { const r = document.getElementById('lienzo'); enviar({ tipo: 'listo', piezas: visibles(), alto: Math.ceil(r ? r.getBoundingClientRect().height : document.documentElement.scrollHeight) }); }, 60);
  }

  /* ---------- Comportamientos comunes ---------- */
  function comunes(raiz) {
    raiz.addEventListener('click', (e) => {
      const ev = e.target.closest('.x-eval');
      if (ev) {
        e.preventDefault(); e.stopPropagation();
        document.querySelectorAll('.x-eval.activo').forEach((x) => x.classList.remove('activo'));
        ev.classList.add('activo');
        enviar({ tipo: 'evaluar', comp: ev.dataset.comp, prop: ev.dataset.prop });
        return;
      }
      const t = e.target.closest('[data-alterna]');
      if (t) {
        const g = t.dataset.grupo;
        if (g) {
          raiz.querySelectorAll(`[data-grupo="${g}"]`).forEach((x) => { if (x !== t) { x.setAttribute('aria-pressed', 'false'); x.classList.remove('on'); } });
        }
        const on = t.getAttribute('aria-pressed') !== 'true';
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
        t.classList.toggle('on', on);
        if (t.dataset.aviso && on) LMA.aviso(t.dataset.aviso);
        return;
      }
      const car = e.target.closest('[data-carrusel]');
      if (car) {
        const pista = raiz.querySelector(car.dataset.carrusel);
        if (pista) pista.scrollBy({ left: (car.dataset.dir === 'prev' ? -1 : 1) * pista.clientWidth * 0.8, behavior: 'smooth' });
        return;
      }
      const toque = e.target.closest('a,button,input[type=checkbox],[data-alterna]');
      if (toque && E.p !== null) {
        const pz = toque.closest('[data-comp]');
        const txt = (toque.getAttribute('aria-label') || toque.textContent || toque.value || '').replace(/\s+/g, ' ').trim().slice(0, 48);
        enviar({ tipo: 'clic', comp: pz ? pz.dataset.comp : '', prop: pz ? pz.dataset.prop : '', texto: txt || toque.tagName.toLowerCase(), destino: toque.dataset ? toque.dataset.ir || '' : '' });
      }
      const a = e.target.closest('a[href="#"],a[data-ir]');
      if (a && !a.closest('[data-propio]')) {
        e.preventDefault();
        LMA.aviso(`En el sitio final, esto lleva a ${a.dataset.ir || 'otra página'}.`);
      }
      const ancla = e.target.closest('a[href^="#"]:not([href="#"])');
      if (ancla) {
        e.preventDefault();
        const dest = raiz.querySelector(`[data-ancla="${ancla.getAttribute('href').slice(1)}"]`);
        if (dest) dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else LMA.aviso('En el sitio final, esto lleva a otra página.');
      }
    });
    raiz.addEventListener('submit', (e) => {
      e.preventDefault();
      LMA.aviso('Es un prototipo: en el sitio final aquí se crea tu perfil lector.');
    });
    if ('ResizeObserver' in window) new ResizeObserver(avisarListo).observe(document.body);
    if (enMarco && !E.solo) medirAtencion(raiz);
    window.addEventListener('resize', avisarListo);
  }

  /* ---------- Diagnóstico de navegación ----------
     Cada 5 segundos cuenta qué piezas estuvieron a la vista
     (al menos un tercio en pantalla) y hasta dónde bajó la persona. */
  function medirAtencion(raiz) {
    const vista = new Map();
    const io = new IntersectionObserver((ents) => ents.forEach((en) => vista.set(en.target, en.isIntersecting && en.intersectionRatio >= 0.33 || (en.isIntersecting && en.intersectionRect.height >= window.innerHeight * 0.5))), { threshold: [0, 0.33, 0.6, 1] });
    raiz.querySelectorAll('[data-comp]').forEach((el) => io.observe(el));
    let acum = {}, prof = 0, ultimo = Date.now();
    const tick = () => {
      const ahora = Date.now(), dt = Math.min(2, (ahora - ultimo) / 1000); ultimo = ahora;
      if (document.visibilityState !== 'visible') return;
      vista.forEach((v, el) => { if (v) { const k = el.dataset.prop + ':' + el.dataset.comp; acum[k] = (acum[k] || 0) + dt; } });
    };
    setInterval(tick, 1000);
    const alScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      prof = Math.max(prof, h > 0 ? Math.round(((window.scrollY) / h) * 100) : 100);
    };
    window.addEventListener('scroll', alScroll, { passive: true });
    alScroll();
    setInterval(() => {
      const piezas = acum; acum = {};
      if (Object.keys(piezas).length || prof) enviar({ tipo: 'atencion', piezas, profundidad: prof });
    }, 5000);
  }

  /* ---------- Mensajes desde la sala ---------- */
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.de !== 'sala') return;
    if (d.tipo === 'paleta') {
      E.pal = d.id;
      document.body.className = document.body.className.replace(/pal-\S+/, 'pal-' + d.id);
    } else if (d.tipo === 'modo') {
      E.eval = !!d.evaluar;
      document.body.classList.toggle('evaluando', E.eval);
      if (!E.eval) document.querySelectorAll('.marcado').forEach((x) => x.classList.remove('marcado'));
    } else if (d.tipo === 'estado') {
      E.evals = d.evals || {};
      document.querySelectorAll('.x-eval').forEach(pintarEtiqueta);
    } else if (d.tipo === 'escala') {
      E.escala = d.s;
      document.documentElement.style.setProperty('--escala', d.s);
    } else if (d.tipo === 'ir' || d.tipo === 'marcar') {
      document.querySelectorAll('.marcado').forEach((x) => x.classList.remove('marcado'));
      document.querySelectorAll('.x-eval.activo').forEach((x) => x.classList.remove('activo'));
      const el = document.querySelector(`[data-comp="${d.comp}"]${d.prop ? `[data-prop="${d.prop}"]` : ''}`);
      if (el) {
        if (d.tipo === 'ir') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (E.eval) el.classList.add('marcado');
        const b = el.querySelector(':scope > .x-eval');
        if (b) b.classList.add('activo');
      }
    } else if (d.tipo === 'soltar') {
      document.querySelectorAll('.marcado').forEach((x) => x.classList.remove('marcado'));
      document.querySelectorAll('.x-eval.activo').forEach((x) => x.classList.remove('activo'));
    }
  });

  LMA.arrancar = function () {
    const listo = () => dibujar();
    if (document.fonts && document.fonts.ready) {
      listo();
      document.fonts.ready.then(avisarListo);
    } else listo();
  };
})();
