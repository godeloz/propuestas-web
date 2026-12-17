/* ============================================================
   Visor de propuestas: navegar, cambiar de dispositivo y paleta,
   y evaluar cada pieza.
   ============================================================ */
SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG, D = S.d;
  const q = new URLSearchParams(location.search);
  const angosta = () => window.innerWidth < 860;
  const E = {
    prop: CF.propuestas.some((p) => p.id === q.get('p')) ? q.get('p') : D.prefs.prop || CF.propuestas[0].id,
    disp: q.get('d') || (angosta() ? 'movil' : D.prefs.disp || 'escritorio'),
    pal: D.prefs.pal || 'leemialma',
    evaluar: true,
    vista: 'prop',
    pieza: null,
    visibles: [],
    escala: 1,
    listo: false
  };
  const $ = (id) => document.getElementById(id);
  const iframe = () => $('marco').querySelector('iframe');
  const enviar = (m) => { const f = iframe(); if (f && f.contentWindow) f.contentWindow.postMessage(Object.assign({ de: 'sala' }, m), '*'); };
  const ETQ_EST = ['', 'No funciona', 'Le falta', 'Está bien', 'Muy bien', 'Excelente'];

  /* ---------- Barra ---------- */
  function barra() {
    $('props').innerHTML = CF.propuestas.map((p) => {
      const x = S.progreso().props.find((y) => y.id === p.id);
      return `<button type="button" data-p="${p.id}" aria-pressed="${p.id === E.prop}"><span class="punto" style="background:${p.color}"></span>${p.nombre}<span class="mini ${x.hechas === x.total ? 'ok' : ''}">${x.hechas}/${x.total}</span></button>`;
    }).join('');
    $('disp').innerHTML = [['escritorio', 'Escritorio'], ['movil', 'Celular']].map(([d, t]) => `<button type="button" data-d="${d}" aria-pressed="${d === E.disp}" title="${t}">${S.ic(d, 17)}<span class="ocultable">${t}</span></button>`).join('');
    const pal = CF.paletas.find((p) => p.id === E.pal);
    $('palBtn').innerHTML = `${S.sw(pal)}<span class="ocultable">${pal.nombre}</span>`;
    $('palMenu').innerHTML = `<p class="ceja" style="padding:6px 8px 8px">Probar con otra paleta</p>` + CF.paletas.map((p) => `<button class="pal-op" type="button" data-pal="${p.id}" aria-pressed="${p.id === E.pal}">${S.sw(p)}<span><b>${p.nombre}${p.id === 'leemialma' ? ' · la de la marca' : ''}</b><small>${p.nota}</small></span></button>`).join('');
    $('evalBtn').setAttribute('aria-pressed', String(E.evaluar));
    const panelOn = !$('panel').hidden;
    $('panelBtn').setAttribute('aria-pressed', String(panelOn));
    $('panelBtn').querySelector('[data-ic-panel]').innerHTML = S.ic('panel', 17);
  }
  $('props').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b && b.dataset.p !== E.prop) cambiarProp(b.dataset.p); });
  $('disp').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b && b.dataset.d !== E.disp) { E.disp = b.dataset.d; D.prefs.disp = E.disp; S.guardar(); cargar(); } });
  $('palBtn').addEventListener('click', (e) => { e.stopPropagation(); const m = $('palMenu'); const on = !m.classList.contains('on'); m.classList.toggle('on', on); $('palBtn').setAttribute('aria-expanded', String(on)); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#palMenu')) { $('palMenu').classList.remove('on'); $('palBtn').setAttribute('aria-expanded', 'false'); } });
  $('palMenu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pal]'); if (!b) return;
    E.pal = b.dataset.pal; D.prefs.pal = E.pal; S.guardar();
    enviar({ tipo: 'paleta', id: E.pal });
    barra();
    S.aviso(E.pal === 'leemialma' ? 'Volviste a la paleta de Lee mi alma.' : `Probando la paleta «${CF.paletas.find((p) => p.id === E.pal).nombre}». Puedes volver cuando quieras.`);
  });
  $('evalBtn').addEventListener('click', () => { E.evaluar = !E.evaluar; enviar({ tipo: 'modo', evaluar: E.evaluar }); barra(); });
  $('panelBtn').addEventListener('click', () => { $('panel').hidden = !$('panel').hidden; barra(); encajar(); });

  function cambiarProp(id) {
    E.prop = id; D.prefs.prop = id; S.guardar();
    E.vista = 'prop'; E.pieza = null;
    cargar(); panel();
  }

  /* ---------- Escenario ---------- */
  function cargar() {
    E.listo = false;
    history.replaceState(null, '', `?p=${E.prop}&d=${E.disp}`);
    S.visita(E.prop, E.disp);
    const nv = S.nav(E.prop); nv.visitas++; nv.ultima = new Date().toISOString();
    const m = $('marco');
    const p = S.prop(E.prop);
    const pantalla = E.disp === 'movil' && angosta();
    m.className = 'marco ' + (pantalla ? 'pantalla' : E.disp);
    const src = `lienzo.html?p=${E.prop}&pal=${E.pal}&eval=${E.evaluar ? 1 : 0}`;
    m.innerHTML = E.disp === 'escritorio'
      ? `<div class="navegador" aria-hidden="true"><span class="pt"></span><span class="pt"></span><span class="pt"></span><span class="url">${CF.sitio} · propuesta ${p.nombre}</span></div><iframe title="Propuesta ${p.nombre} en escritorio" src="${src}"></iframe>`
      : pantalla ? `<iframe title="Propuesta ${p.nombre} en celular" src="${src}"></iframe>` : `<div class="estado" aria-hidden="true"><span>9:41</span><span class="isla"></span><span class="ics"><i></i><i></i></span></div><iframe title="Propuesta ${p.nombre} en celular" src="${src}"></iframe>`;
    encajar();
    barra();
  }
  function encajar() {
    const esc = $('escenario'), m = $('marco'), f = iframe();
    if (!f) return;
    const pad = angosta() ? 0 : 18;
    const W = esc.clientWidth - pad * 2, H = esc.clientHeight - pad * 2;
    let s = 1;
    if (m.classList.contains('pantalla')) {
      f.style.width = esc.clientWidth + 'px'; f.style.height = esc.clientHeight + 'px';
      m.style.transform = 'none';
      $('nota').textContent = '';
    } else if (E.disp === 'escritorio') {
      s = Math.min(1, W / 1440);
      f.style.width = '1440px';
      f.style.height = Math.floor(H / s - 36) + 'px';
      m.style.width = '1440px';
      m.style.transform = `scale(${s})`;
      $('nota').textContent = `Escritorio · 1440 px · al ${Math.round(s * 100)} %`;
    } else {
      s = Math.min(1, H / 868, W / 414);
      f.style.width = '390px'; f.style.height = '800px';
      m.style.width = '';
      m.style.transform = `scale(${s})`;
      $('nota').textContent = `Celular · 390 px${s < 1 ? ` · al ${Math.round(s * 100)} %` : ''}`;
    }
    E.escala = s;
    enviar({ tipo: 'escala', s });
  }
  window.addEventListener('resize', () => { const era = $('marco').classList.contains('pantalla'); if ((E.disp === 'movil' && angosta()) !== era) cargar(); else encajar(); });

  /* ---------- Mensajes del lienzo ---------- */
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.de !== 'lienzo') return;
    const f = iframe();
    if (!f || e.source !== f.contentWindow) return;
    if (d.tipo === 'listo') {
      const antes = E.visibles.join();
      E.visibles = (d.piezas || []).map((x) => x.comp);
      const cambio = antes !== E.visibles.join();
      if (!E.listo) {
        E.listo = true;
        enviar({ tipo: 'escala', s: E.escala });
        enviar({ tipo: 'modo', evaluar: E.evaluar });
        mandarEstado();
        if (E.vista === 'pieza' && E.pieza) enviar({ tipo: 'ir', comp: E.pieza });
      }
      if (E.vista === 'prop' && cambio && !document.activeElement.matches('textarea')) panel();
    } else if (d.tipo === 'evaluar') {
      abrirPieza(d.comp, false);
    } else if (d.tipo === 'atencion') {
      const nv = S.nav(E.prop);
      Object.entries(d.piezas || {}).forEach(([k, seg]) => { const c = k.split(':')[1]; nv.piezas[c] = Math.round(((nv.piezas[c] || 0) + seg) * 10) / 10; });
      nv.profundidad[E.disp] = Math.max(nv.profundidad[E.disp] || 0, d.profundidad || 0);
      S.guardar();
    } else if (d.tipo === 'clic') {
      const nv = S.nav(E.prop);
      nv.clics.push({ c: d.comp, t: d.texto, d: d.destino, disp: E.disp, f: new Date().toISOString() });
      if (nv.clics.length > 80) nv.clics.splice(0, nv.clics.length - 80);
      S.guardar();
    }
  });
  function mandarEstado() {
    const ev = {};
    Object.entries(D.piezas).forEach(([k, v]) => { if (k.startsWith(E.prop + ':')) ev[k] = { estrellas: v.estrellas, reaccion: v.reaccion, comentario: v.comentario }; });
    enviar({ tipo: 'estado', evals: ev });
  }

  /* ---------- Panel ---------- */
  function panel() {
    if (E.vista === 'pieza') return panelPieza();
    const p = S.prop(E.prop), i = CF.propuestas.indexOf(p);
    const ev = S.evProp(E.prop);
    const sinImpresion = !(ev.palabras || []).length && !ev.estrellas;
    const piezas = p.piezas;
    const hechas = piezas.filter((c) => S.hecha(S.evPieza(E.prop, c))).length;
    $('pscroll').innerHTML = `
<div style="display:flex;flex-direction:column;gap:8px">
<div style="display:flex;justify-content:space-between;align-items:center"><p class="ceja">Propuesta ${i + 1} de ${CF.propuestas.length}</p><button class="bt chico fantasma v-cerrar-panel" type="button" data-cerrar>${S.ic('cerrar', 16)} Cerrar</button></div>
<h2><span class="punto" style="background:${p.color};width:14px;height:14px;vertical-align:middle;margin-right:8px"></span>${p.nombre}</h2>
<p style="font:italic 400 19px/1.2 var(--f-disp);color:var(--s-suave)">«${p.lema}»</p>
<p style="font-size:14px">${p.resumen}</p>
</div>

<section class="bloque ${sinImpresion ? 'destacado' : ''}" aria-labelledby="b1">
<div class="tit"><span class="n">1</span><h3 id="b1">Primera impresión</h3></div>
<p class="ayuda">Recorre la página completa, de arriba abajo, antes de evaluar. ¿Con qué palabras la describirías? Elige hasta cinco.</p>
<div class="chips" data-palabras>${CF.palabras.buenas.map((w) => chipPalabra(w, ev, '')).join('')}</div>
<div class="chips" data-palabras>${CF.palabras.malas.map((w) => chipPalabra(w, ev, 'mala')).join('')}</div>
<div><p class="campo" style="margin-bottom:4px">En general, ¿qué tanto te gusta?</p>${estrellas(ev.estrellas, 'prop')}</div>
</section>

<section class="bloque" aria-labelledby="b2">
<div class="tit"><span class="n">2</span><h3 id="b2">Evalúa las piezas</h3><span class="etq ${hechas === piezas.length ? 'ok' : ''}" style="margin-left:auto">${hechas} de ${piezas.length}</span></div>
<p class="ayuda">Toca una pieza de la lista o la etiqueta <b style="background:var(--s-lima);padding:1px 6px;border-radius:99px;border:1px solid var(--s-marca);color:var(--s-tinta)">+ Evaluar</b> que aparece sobre cada parte de la página.</p>
<div class="lista-piezas">${piezas.map((c) => itemPieza(c)).join('')}</div>
</section>

<section class="bloque" aria-labelledby="b3">
<div class="tit"><span class="n">3</span><h3 id="b3">¿Cómo se siente?</h3></div>
<p class="ayuda">Ubica la propuesta entre cada par de palabras. El punto del medio es «ni lo uno ni lo otro».</p>
${CF.escalas.map((x) => escala(x, (ev.escalas || {})[x.id])).join('')}
</section>

<section class="bloque" aria-labelledby="b4">
<div class="tit"><span class="n">4</span><h3 id="b4">Comentario general</h3></div>
<textarea data-coment-prop placeholder="Lo que quieras decir de ${p.nombre} como un todo: lo que te emociona, lo que te preocupa, lo que le falta…">${S.esc(ev.comentario || '')}</textarea>
<span class="guardado" data-guardado>${S.ic('check', 14)} Guardado</span>
</section>`;
    const ant = CF.propuestas[i - 1], sig = CF.propuestas[i + 1];
    $('ppie').innerHTML = `${ant ? `<button class="bt chico fantasma" type="button" data-ir-prop="${ant.id}">${S.ic('atras', 16)} ${ant.nombre}</button>` : '<a class="bt chico fantasma" href="index.html">' + S.ic('atras', 16) + ' Sala</a>'}
${sig ? `<button class="bt chico lleno" type="button" data-ir-prop="${sig.id}">Seguir con ${sig.nombre} ${S.ic('flecha', 16)}</button>` : `<a class="bt chico lima" href="banco.html">Ir al banco de componentes ${S.ic('flecha', 16)}</a>`}`;
  }
  function chipPalabra(w, ev, cls) { return `<button type="button" class="chip ${cls}" data-palabra="${w}" aria-pressed="${(ev.palabras || []).includes(w)}">${w}</button>`; }
  function estrellas(n, clave) {
    let h = `<div style="display:flex;align-items:center"><div class="estrellas" role="radiogroup" aria-label="Calificación de 1 a 5" data-estrellas="${clave}">`;
    for (let i = 1; i <= 5; i++) h += `<button type="button" role="radio" aria-checked="${n === i}" aria-label="${i} de 5: ${ETQ_EST[i]}" data-v="${i}" class="${n >= i ? 'on' : ''}">${S.ic('estrella', 28)}</button>`;
    return h + `</div><span class="estrellas-txt">${n ? ETQ_EST[n] : 'Sin calificar'}</span></div>`;
  }
  function escala(x, v) {
    return `<div class="escala ${v ? 'on' : ''}" data-escala="${x.id}"><span class="izq">${x.izq}</span><span class="puntos">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-v="${i}" aria-pressed="${v === i}" aria-label="${i === 3 ? 'En el medio' : i < 3 ? 'Más ' + x.izq.toLowerCase() : 'Más ' + x.der.toLowerCase()}"></button>`).join('')}</span><span class="der">${x.der}</span></div>`;
  }
  function itemPieza(c) {
    const ev = S.evPieza(E.prop, c);
    const ok = S.hecha(ev);
    const solo = (CF.piezas[c] || {}).solo;
    const otro = E.listo && !E.visibles.includes(c);
    const r = CF.reacciones.find((x) => x.id === ev.reaccion);
    const res = ok ? `${ev.estrellas ? '★'.repeat(ev.estrellas) : ''} ${r ? r.emoji : ''}`.trim() : otro ? (E.disp === 'escritorio' ? 'en el celular' : 'en escritorio') : '';
    return `<button type="button" class="lp ${ok ? 'hecho' : ''} ${otro ? 'otro' : ''}" data-pieza="${c}"><span class="ck">${ok ? '✓' : ''}</span>${S.nombrePieza(c)}${(CF.piezas[c] || {}).propia ? ' <span class="etq" style="font-size:10.5px;padding:2px 7px">solo aquí</span>' : ''}<span class="res">${res}</span></button>`;
  }

  function abrirPieza(c, mover = true) {
    E.vista = 'pieza'; E.pieza = c;
    if (E.listo && !E.visibles.includes(c)) {
      E.disp = E.disp === 'escritorio' ? 'movil' : 'escritorio';
      S.aviso(`«${S.nombrePieza(c)}» se ve en ${E.disp === 'movil' ? 'el celular' : 'escritorio'}: cambié la vista.`);
      cargar();
    } else if (mover) enviar({ tipo: 'ir', comp: c }); else enviar({ tipo: 'marcar', comp: c });
    if ($('panel').hidden) { $('panel').hidden = false; barra(); encajar(); }
    panelPieza();
    $('pscroll').scrollTop = 0;
  }

  function panelPieza() {
    const p = S.prop(E.prop), c = E.pieza, info = CF.piezas[c] || {};
    const ev = S.evPieza(E.prop, c);
    const i = p.piezas.indexOf(c);
    $('pscroll').innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center"><button class="volver" type="button" data-volver>${S.ic('atras', 16)} Todas las piezas de ${p.nombre}</button><button class="bt chico fantasma v-cerrar-panel" type="button" data-cerrar>${S.ic('cerrar', 16)}</button></div>
<div style="display:flex;flex-direction:column;gap:6px"><p class="ceja"><span class="punto" style="background:${p.color};width:8px;height:8px;margin-right:6px"></span>${p.nombre} · pieza ${i + 1} de ${p.piezas.length}</p>
<h2>${S.nombrePieza(c)}</h2><p style="font-size:14px;color:var(--s-suave)">${info.que || ''}</p>
${info.propia ? '<p class="etq lima" style="align-self:flex-start">Solo la tiene esta propuesta</p>' : ''}</div>

<section class="bloque"><h3>¿Qué te produce?</h3>
<div class="reacciones" role="radiogroup" aria-label="Reacción">${CF.reacciones.map((r) => `<button type="button" class="reac" role="radio" data-reac="${r.id}" aria-pressed="${ev.reaccion === r.id}" aria-checked="${ev.reaccion === r.id}"><span class="e" aria-hidden="true">${r.emoji}</span>${r.nombre}</button>`).join('')}</div></section>

<section class="bloque"><h3>¿Qué tan bien resuelve lo que tiene que hacer?</h3>${estrellas(ev.estrellas, 'pieza')}</section>

<section class="bloque"><h3>¿Qué te gusta?</h3>
<div class="chips" data-asp="gusta">${CF.aspectos.map((a) => `<button type="button" class="chip lima" data-a="${a}" aria-pressed="${(ev.gusta || []).includes(a)}">${a}</button>`).join('')}</div>
<h3 style="margin-top:4px">¿Qué cambiarías?</h3>
<div class="chips" data-asp="cambiar">${CF.aspectos.map((a) => `<button type="button" class="chip mala" data-a="${a}" aria-pressed="${(ev.cambiar || []).includes(a)}">${a}</button>`).join('')}</div></section>

<section class="bloque"><h3>Cuéntanos con tus palabras</h3>
<textarea data-coment-pieza placeholder="Por ejemplo: me gusta el cuaderno, pero el naranja me parece fuerte; preferiría ver fotos de verdad…">${S.esc(ev.comentario || '')}</textarea>
<span class="guardado" data-guardado>${S.ic('check', 14)} Guardado</span></section>`;
    const ant = p.piezas[i - 1], sig = p.piezas[i + 1];
    const sigProp = CF.propuestas[CF.propuestas.indexOf(p) + 1];
    $('ppie').innerHTML = `${ant ? `<button class="bt chico fantasma" type="button" data-pieza="${ant}">${S.ic('atras', 16)} Anterior</button>` : `<button class="bt chico fantasma" type="button" data-volver>${S.ic('atras', 16)} Lista</button>`}
${sig ? `<button class="bt chico lleno" type="button" data-pieza="${sig}">${S.nombrePieza(sig)} ${S.ic('flecha', 16)}</button>` : sigProp ? `<button class="bt chico lima" type="button" data-ir-prop="${sigProp.id}">Seguir con ${sigProp.nombre} ${S.ic('flecha', 16)}</button>` : `<a class="bt chico lima" href="banco.html">Ir al banco ${S.ic('flecha', 16)}</a>`}`;
  }

  /* ---------- Eventos del panel ---------- */
  let guardadoT;
  function marcaGuardado() {
    const g = document.querySelector('[data-guardado]');
    if (g) { g.classList.add('on'); clearTimeout(guardadoT); guardadoT = setTimeout(() => g.classList.remove('on'), 1400); }
  }
  function refrescar() { mandarEstado(); barra(); }
  $('panel').addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-cerrar]')) { $('panel').hidden = true; barra(); encajar(); return; }
    if (t.closest('[data-volver]')) { E.vista = 'prop'; E.pieza = null; enviar({ tipo: 'soltar' }); panel(); return; }
    const ip = t.closest('[data-ir-prop]'); if (ip) { cambiarProp(ip.dataset.irProp); return; }
    const pz = t.closest('[data-pieza]'); if (pz) { abrirPieza(pz.dataset.pieza); return; }
    const pw = t.closest('[data-palabra]');
    if (pw) {
      const ev = S.evProp(E.prop, true);
      const w = pw.dataset.palabra; const l = ev.palabras || [];
      if (l.includes(w)) ev.palabras = l.filter((x) => x !== w);
      else if (l.length >= 5) { S.aviso('Elige máximo cinco palabras. Quita una para cambiarla.'); return; }
      else ev.palabras = [...l, w];
      S.guardar(); pw.setAttribute('aria-pressed', String(ev.palabras.includes(w))); barra(); return;
    }
    const st = t.closest('[data-estrellas] [data-v]');
    if (st) {
      const v = +st.dataset.v, clave = st.closest('[data-estrellas]').dataset.estrellas;
      if (clave === 'prop') { const ev = S.evProp(E.prop, true); S.setProp(E.prop, { estrellas: ev.estrellas === v ? 0 : v }); panel(); }
      else { const ev = S.evPieza(E.prop, E.pieza); S.setPieza(E.prop, E.pieza, { estrellas: ev.estrellas === v ? 0 : v }); panelPieza(); marcaGuardado(); refrescar(); }
      return;
    }
    const es = t.closest('[data-escala] [data-v]');
    if (es) {
      const ev = S.evProp(E.prop, true); ev.escalas = ev.escalas || {};
      const id = es.closest('[data-escala]').dataset.escala, v = +es.dataset.v;
      ev.escalas[id] = ev.escalas[id] === v ? null : v; S.guardar();
      const fila = es.closest('[data-escala]');
      fila.classList.toggle('on', !!ev.escalas[id]);
      fila.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === ev.escalas[id])));
      return;
    }
    const rc = t.closest('[data-reac]');
    if (rc) { const ev = S.evPieza(E.prop, E.pieza); S.setPieza(E.prop, E.pieza, { reaccion: ev.reaccion === rc.dataset.reac ? null : rc.dataset.reac }); panelPieza(); marcaGuardado(); refrescar(); return; }
    const as = t.closest('[data-asp] [data-a]');
    if (as) {
      const tipo = as.closest('[data-asp]').dataset.asp, a = as.dataset.a;
      const ev = S.evPieza(E.prop, E.pieza, true); const l = ev[tipo] || [];
      S.setPieza(E.prop, E.pieza, { [tipo]: l.includes(a) ? l.filter((x) => x !== a) : [...l, a] });
      as.setAttribute('aria-pressed', String(!l.includes(a))); marcaGuardado(); refrescar(); return;
    }
  });
  $('panel').addEventListener('input', (e) => {
    if (e.target.matches('[data-coment-prop]')) { S.setProp(E.prop, { comentario: e.target.value }); marcaGuardado(); }
    if (e.target.matches('[data-coment-pieza]')) { S.setPieza(E.prop, E.pieza, { comentario: e.target.value }); marcaGuardado(); clearTimeout(e.target._t); e.target._t = setTimeout(refrescar, 500); }
  });

  /* ---------- Tiempo de lectura ---------- */
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const nv = S.nav(E.prop);
    nv.seg[E.disp] = (nv.seg[E.disp] || 0) + 10;
    nv.paletas[E.pal] = (nv.paletas[E.pal] || 0) + 10;
    nv.ultima = new Date().toISOString();
    S.sumarTiempo(E.prop, 10);
  }, 10000);

  /* ---------- Arranque ---------- */
  if (angosta()) $('panel').hidden = true;
  cargar();
  panel();
  if (!S.perfil && !D.revisor.nombre) setTimeout(() => S.pedirNombre(), 600);
});
