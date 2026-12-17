/* ============================================================
   Banco de componentes: las versiones de cada pieza, una al lado
   de la otra, para votar. Termina con la combinación elegida.
   ============================================================ */
SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG, D = S.d;
  const $ = (id) => document.getElementById(id);
  const cats = CF.banco.concat([{ id: 'combinacion', tipo: 'final', nombre: 'Tu combinación', que: 'Así se vería el sitio con lo que escogiste. Si en alguna pieza no elegiste, usamos la que mejor calificaste en el recorrido.' }]);
  const q = new URLSearchParams(location.search);
  D.prefs.banco = D.prefs.banco || { ciego: false, disp: {} };
  const P = D.prefs.banco;
  let idx = Math.max(0, cats.findIndex((c) => c.id === (q.get('c') || P.ultima)));
  const marcos = new Map(); // ventana -> {caja, iframe, ancho}
  const nombreCat = (c) => c.nombre || S.nombrePieza(c.id);
  const queCat = (c) => c.que || (CF.piezas[c.id] || {}).que || '';
  const dispDe = (c) => c.dispositivo || P.disp[c.id] || (window.innerWidth < 860 ? 'movil' : 'escritorio');
  const palVista = () => D.prefs.pal || 'leemialma';
  const LETRAS = 'ABCDE';

  // Orden barajado y estable por categoría (para comparar sin nombres)
  function barajar(lista, semilla) {
    let h = 0; for (const ch of semilla) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return lista.map((x, i) => ({ x, k: ((h ^ (i * 2654435761)) >>> 0) % 1000 })).sort((a, b) => a.k - b.k).map((o) => o.x);
  }

  /* ---------- Riel ---------- */
  function riel() {
    $('rail').innerHTML = `<p class="ceja">${cats.length - 1} decisiones</p>` + cats.map((c, i) => {
      const fin = c.tipo === 'final';
      const ok = !fin && S.bancoHecho(c);
      const b = D.banco[c.id] || {};
      const gano = !fin && b.fav && !P.ciego ? (c.tipo === 'paleta' ? (CF.paletas.find((x) => x.id === b.fav) || {}).nombre : (S.prop(b.fav) || {}).nombre) : '';
      return `<button type="button" class="b-cat ${ok ? 'hecho' : ''} ${fin ? 'final' : ''}" data-i="${i}" aria-current="${i === idx}"><span class="ck">${fin ? '★' : ok ? '✓' : i + 1}</span>${nombreCat(c)}<span class="quien-gano">${gano || ''}</span></button>`;
    }).join('');
  }
  $('rail').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) ir(+b.dataset.i); });

  function ir(i) {
    idx = Math.max(0, Math.min(cats.length - 1, i));
    P.ultima = cats[idx].id; S.guardar();
    history.replaceState(null, '', '?c=' + cats[idx].id);
    pintar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- Vista previa en tarjeta ---------- */
  function vista(src, disp, titulo) {
    return `<div class="op-vista ${disp === 'movil' ? 'movil-v' : ''}" data-vista data-disp="${disp}" data-src="${src}" data-t="${S.esc(titulo)}" style="height:${disp === 'movil' ? 420 : 220}px"><iframe src="${src}" title="${S.esc(titulo)}" tabindex="-1" aria-hidden="true" style="height:${disp === 'movil' ? 700 : 900}px"></iframe></div>`;
  }
  function medir() {
    document.querySelectorAll('[data-vista]').forEach((v) => {
      const f = v.querySelector('iframe');
      const ancho = v.dataset.disp === 'movil' ? 390 : 1440;
      const w = v.clientWidth;
      const s = Math.min(1, w / ancho);
      f.style.width = ancho + 'px';
      f.style.transform = `scale(${s})`;
      if (v.dataset.disp === 'movil') f.style.left = Math.max(0, (w - ancho * s) / 2) + 'px';
      marcos.set(f.contentWindow, { v, f, s });
      if (f._alto) ajustarAlto(v, f, s, f._alto);
    });
  }
  function ajustarAlto(v, f, s, alto) {
    f.style.height = alto + 'px';
    const tope = v.dataset.disp === 'movil' ? 600 : 460;
    const h = Math.min(alto * s, tope);
    v.style.height = Math.max(60, Math.ceil(h)) + 'px';
    v.classList.toggle('recorte', alto * s > tope + 2);
  }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.de !== 'lienzo' || d.tipo !== 'listo') return;
    const m = marcos.get(e.source);
    if (m) { m.f._alto = d.alto; ajustarAlto(m.v, m.f, m.s, d.alto); }
  });
  window.addEventListener('resize', medir);

  /* ---------- Lupa ---------- */
  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lupa],[data-vista]');
    if (l && !e.target.closest('#lupa')) {
      const v = l.matches('[data-vista]') ? l : l.closest('.op').querySelector('[data-vista]');
      abrirLupa(v.dataset.src, v.dataset.disp, v.dataset.t);
    }
    if (e.target.closest('[data-cerrar-lupa]') || e.target.id === 'lupa') cerrarLupa();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarLupa(); });
  function abrirLupa(src, disp, t) {
    D.diag = D.diag || { lupas: 0 }; D.diag.lupas = (D.diag.lupas || 0) + 1; S.guardar();
    $('lupa-t').textContent = t;
    const caja = $('lupa-caja');
    caja.innerHTML = `<iframe src="${src.replace('solo=1', 'solo=0')}" title="${S.esc(t)}" style="border:0;background:#fff;display:block;margin:0 auto;transform-origin:top left"></iframe>`;
    $('lupa').classList.add('on');
    const f = caja.querySelector('iframe');
    const ancho = disp === 'movil' ? 390 : 1440;
    const s = Math.min(1, (caja.clientWidth - 2) / ancho);
    f.style.width = ancho + 'px';
    f.style.height = Math.floor(caja.clientHeight / s) + 'px';
    f.style.transform = `scale(${s})`;
    if (disp === 'movil') { f.style.transformOrigin = 'top center'; f.style.height = Math.min(844, caja.clientHeight) + 'px'; f.style.marginTop = '0'; f.style.transform = 'none'; }
    else f.style.margin = '0';
  }
  function cerrarLupa() { $('lupa').classList.remove('on'); $('lupa-caja').innerHTML = ''; }

  /* ---------- Pintar la categoría ---------- */
  function cabecera(c) {
    const disp = dispDe(c);
    const fija = !!c.dispositivo;
    return `<div class="b-cab"><div><p class="ceja">${c.tipo === 'final' ? 'Cierre del banco' : `Pieza ${idx + 1} de ${cats.length - 1}`}</p><h1 class="disp" style="margin-top:8px">${nombreCat(c)}</h1><p>${queCat(c)}</p></div>
<div class="b-herr">${fija ? `<span class="etq">${S.ic('movil', 14)} Solo en el celular</span>` : `<div class="seg" role="group" aria-label="Dispositivo">${[['escritorio', 'Escritorio'], ['movil', 'Celular']].map(([d, t]) => `<button type="button" data-disp="${d}" aria-pressed="${d === disp}">${S.ic(d, 16)}${t}</button>`).join('')}</div>`}
${c.tipo !== 'final' && disp === 'escritorio' ? `<div class="seg" role="group" aria-label="Cómo mostrar las opciones">${[['fila', 'Una debajo de otra'], ['lado', 'Lado a lado']].map(([v, t]) => `<button type="button" data-vistab="${v}" aria-pressed="${(P.vista || 'fila') === v}">${t}</button>`).join('')}</div>` : ''}
${c.tipo !== 'final' && c.tipo !== 'paleta' ? `<button class="bt chico ${P.ciego ? 'lleno' : ''}" type="button" data-ciego title="Esconde de qué propuesta viene cada opción y cambia su orden, para elegir solo por lo que ves">${S.ic(P.ciego ? 'ojoNo' : 'ojo', 16)} ${P.ciego ? 'Comparando sin nombres' : 'Comparar sin nombres'}</button>` : ''}</div></div>`;
  }
  function recorridoTxt(p, c) {
    const ev = S.evPieza(p, c);
    if (!S.hecha(ev)) return '';
    const r = CF.reacciones.find((x) => x.id === ev.reaccion);
    return `En el recorrido: ${ev.estrellas ? '★'.repeat(ev.estrellas) : ''} ${r ? r.emoji : ''}`.trim();
  }
  function votos(c, id) {
    const b = S.evBanco(c.id);
    const fav = b.fav === id, sirve = (b.sirve || []).includes(id), nova = (b.nova || []).includes(id);
    return `<div class="op-acc"><button type="button" class="voto fav" data-voto="fav" data-op="${id}" aria-pressed="${fav}">${S.ic(fav ? 'estrella' : 'estrella', 15)} ${fav ? 'Mi favorita' : 'Es mi favorita'}</button><button type="button" class="voto sirve" data-voto="sirve" data-op="${id}" aria-pressed="${sirve}">${S.ic('check', 15)} Me sirve</button><button type="button" class="voto nova" data-voto="nova" data-op="${id}" aria-pressed="${nova}">${S.ic('cerrar', 15)} No va</button></div>`;
  }
  function clasesOps(disp) { return disp === 'movil' ? 'movil' : (P.vista || 'fila') === 'fila' ? 'fila' : ''; }
  function claseOp(c, id) { const b = S.evBanco(c.id); return b.fav === id ? 'fav' : (b.nova || []).includes(id) ? 'descartada' : ''; }

  function pintar() {
    riel();
    S.cabecera('banco');
    marcos.clear();
    const c = cats[idx];
    const disp = dispDe(c);
    const pal = palVista();
    let cuerpo = '';
    if (c.tipo === 'pieza' || c.tipo === 'muestra') {
      let ops = c.tipo === 'pieza' ? S.quienTiene(c.id) : CF.propuestas.map((p) => p.id);
      if (P.ciego) ops = barajar(ops, c.id);
      cuerpo = `<div class="b-ops ${clasesOps(disp)}">${ops.map((id, i) => {
        const p = S.prop(id);
        const src = c.tipo === 'pieza' ? `lienzo.html?p=${id}&c=${c.id}&solo=1&pal=${pal}` : `lienzo.html?p=${id}&m=${c.id}&solo=1&pal=${pal}`;
        const titulo = P.ciego ? `Opción ${LETRAS[i]}` : `${nombreCat(c)} · ${p.nombre}`;
        const prev = P.ciego || c.tipo !== 'pieza' ? '' : recorridoTxt(id, c.id);
        return `<article class="op ${claseOp(c, id)}"><div class="op-cab">${P.ciego ? `<span class="letra">${LETRAS[i]}</span><b>Opción ${LETRAS[i]}</b>` : `<span class="punto" style="background:${p.color}"></span><b>${p.nombre}</b>`}<span class="prev">${prev}</span><button class="bt chico fantasma" type="button" data-lupa style="min-height:30px;padding:0 10px;margin-left:6px">${S.ic('lupa', 14)} Ver en grande</button></div>${vista(src, disp, titulo)}${votos(c, id)}</article>`;
      }).join('')}</div>`;
    } else if (c.tipo === 'propias') {
      const b = S.evBanco(c.id);
      const pr = b.propias || {};
      cuerpo = `<div class="b-ops ${clasesOps(disp)}">${S.piezasPropias().map((x) => {
        const p = S.prop(x.p), k = x.p + ':' + x.c, v = pr[k];
        return `<article class="op ${v === 'si' ? 'fav' : v === 'no' ? 'descartada' : ''}"><div class="op-cab"><span class="punto" style="background:${p.color}"></span><b>${S.nombrePieza(x.c)}</b><span class="prev">de ${p.nombre}</span><button class="bt chico fantasma" type="button" data-lupa style="min-height:30px;padding:0 10px;margin-left:6px">${S.ic('lupa', 14)} Ver en grande</button></div>
<p style="padding:10px 14px 0;font-size:13px;color:var(--s-suave)">${(CF.piezas[x.c] || {}).que || ''}</p>
${vista(`lienzo.html?p=${x.p}&c=${x.c}&solo=1&pal=${pal}`, disp, S.nombrePieza(x.c) + ' · ' + p.nombre)}
<div class="op-acc" style="grid-template-columns:1fr 1fr 1fr"><button type="button" class="voto fav" data-propia="${k}" data-v="si" aria-pressed="${v === 'si'}">La quiero</button><button type="button" class="voto sirve" data-propia="${k}" data-v="talvez" aria-pressed="${v === 'talvez'}">Tal vez</button><button type="button" class="voto nova" data-propia="${k}" data-v="no" aria-pressed="${v === 'no'}">No</button></div></article>`;
      }).join('')}</div>`;
    } else if (c.tipo === 'paleta') {
      const comb = S.combinacion();
      const hero = (comb.piezas.find((x) => x.c === 'hero') || {}).p || 'superr';
      const clubes = (comb.piezas.find((x) => x.c === 'clubes') || {}).p || hero;
      cuerpo = `<p class="suave" style="margin-top:-8px">Mostramos tu módulo principal (${S.prop(hero).nombre}) y tus tarjetas de clubes (${S.prop(clubes).nombre}) con cada paleta.</p>
<div class="b-ops ${clasesOps(disp)}">${CF.paletas.map((pl) => `<article class="op ${claseOp(c, pl.id)}"><div class="op-cab">${S.sw(pl)}<b>${pl.nombre}</b><span class="prev">${pl.id === 'leemialma' ? 'la de la marca' : pl.nota}</span><button class="bt chico fantasma" type="button" data-lupa style="min-height:30px;padding:0 10px;margin-left:6px">${S.ic('lupa', 14)} Ver en grande</button></div>${vista(`lienzo.html?mix=${hero}:hero,${clubes}:clubes&solo=1&pal=${pl.id}`, disp, 'Paleta ' + pl.nombre)}${votos(c, pl.id)}</article>`).join('')}</div>`;
    } else {
      cuerpo = combinacion(disp);
    }
    const b = S.evBanco(c.id);
    const ant = cats[idx - 1], sig = cats[idx + 1];
    $('main').innerHTML = `${cabecera(c)}${cuerpo}
${c.tipo !== 'final' ? `<label class="campo" style="max-width:760px">¿Por qué elegiste así? <span class="suave" style="font-weight:400">Opcional, pero nos ayuda mucho.</span><textarea data-coment placeholder="Por ejemplo: me quedo con el cuaderno de Superr, pero con la foto grande de Bookory…">${S.esc(b.comentario || '')}</textarea></label>` : ''}
<div class="b-pie">${ant ? `<button class="bt" type="button" data-ir="${idx - 1}">${S.ic('atras', 16)} ${nombreCat(ant)}</button>` : '<a class="bt" href="visor.html">' + S.ic('atras', 16) + ' Volver a las propuestas</a>'}
${sig ? `<button class="bt lleno" type="button" data-ir="${idx + 1}">${sig.tipo === 'final' ? 'Ver mi combinación' : 'Siguiente: ' + nombreCat(sig)} ${S.ic('flecha', 16)}</button>` : `<a class="bt lima" href="resumen.html">Cerrar y enviar ${S.ic('flecha', 16)}</a>`}</div>`;
    requestAnimationFrame(medir);
  }

  /* ---------- La combinación ---------- */
  function combinacion(disp) {
    const comb = S.combinacion();
    const cb = D.banco.combinacion || {};
    const origen = { elegida: '', recorrido: ' · según tu recorrido', provisional: ' · provisional' };
    const src = S.urlMezcla(comb);
    const falta = comb.piezas.filter((x) => x.origen !== 'elegida').length;
    return `<div class="tarjeta" style="display:flex;flex-direction:column;gap:12px">
<div class="mezcla-lista">${comb.piezas.map((x) => `<span class="etq" style="background:var(--s-blanco);border:1px solid var(--s-linea)"><span class="punto" style="background:${S.prop(x.p).color}"></span>${S.nombrePieza(x.c)}: ${S.prop(x.p).nombre}<span class="suave" style="font-weight:500">${origen[x.origen] || ''}</span></span>`).join('')}
<span class="etq lima">Letra: ${comb.tipo ? S.prop(comb.tipo).nombre : '—'}</span><span class="etq lima">Paleta: ${(CF.paletas.find((p) => p.id === comb.pal) || {}).nombre}</span></div>
${falta ? `<p class="suave" style="font-size:13.5px">En ${falta} ${falta === 1 ? 'pieza' : 'piezas'} todavía no elegiste. Puedes volver a ellas desde la lista de la izquierda.</p>` : ''}
</div>
<div class="mezcla-vista"><div id="mezcla-caja" style="flex:1 1 560px;min-width:0;height:72vh;background:var(--s-escenario);border-radius:18px;overflow:hidden;position:relative;display:flex;justify-content:${disp === 'movil' ? 'center' : 'flex-start'};padding:${disp === 'movil' ? '16px' : '0'}">
<iframe id="mezcla" src="${src}" title="Tu combinación" style="flex:none;border:0;background:#fff;transform-origin:top ${disp === 'movil' ? 'center' : 'left'};${disp === 'movil' ? 'border-radius:28px;box-shadow:0 20px 50px rgba(0,0,0,.2)' : ''}"></iframe></div>
<aside style="flex:1 1 280px;max-width:380px;display:flex;flex-direction:column;gap:14px">
<div class="bloque"><h3>¿Cómo te parece tu sitio?</h3>
<div class="reacciones" role="radiogroup" aria-label="Reacción a la combinación">${CF.reacciones.map((r) => `<button type="button" class="reac" data-reac-comb="${r.id}" aria-pressed="${cb.reaccion === r.id}"><span class="e" aria-hidden="true">${r.emoji}</span>${r.nombre}</button>`).join('')}</div>
<textarea data-coment-comb placeholder="¿Las piezas conviven bien? ¿Algo choca? ¿Qué le cambiarías?">${S.esc(cb.comentario || '')}</textarea></div>
<a class="bt" href="${src}" target="_blank" rel="noopener">${S.ic('abrir', 16)} Abrir en una pestaña nueva</a>
<p class="suave" style="font-size:13px">Las piezas conservan la letra de su propuesta, salvo que hayas elegido una tipografía en el banco. Es un borrador para conversar, no el diseño final.</p>
</aside></div>`;
  }
  function medirMezcla() {
    const f = $('mezcla'); if (!f) return;
    const caja = $('mezcla-caja');
    const disp = dispDe(cats[idx]);
    if (disp === 'movil') {
      const s = Math.min(1, (caja.clientHeight - 32) / 844);
      f.style.width = '390px'; f.style.height = '844px'; f.style.transform = `scale(${s})`;
    } else {
      const s = Math.min(1, caja.clientWidth / 1440);
      f.style.width = '1440px'; f.style.height = Math.floor(caja.clientHeight / s) + 'px'; f.style.transform = `scale(${s})`;
    }
  }
  // la combinación también se mide
  window.addEventListener('resize', medirMezcla);

  /* ---------- Eventos ---------- */
  $('main').addEventListener('click', (e) => {
    const t = e.target;
    const vb = t.closest('[data-vistab]'); if (vb) { P.vista = vb.dataset.vistab; S.guardar(); pintar(); return; }
    const d = t.closest('[data-disp]');
    if (d && !d.closest('[data-vista]')) { P.disp[cats[idx].id] = d.dataset.disp; S.guardar(); pintar(); return; }
    if (t.closest('[data-ciego]')) { P.ciego = !P.ciego; D.diag = D.diag || {}; if (P.ciego) D.diag.ciego = (D.diag.ciego || 0) + 1; S.guardar(); pintar(); S.aviso(P.ciego ? 'Ahora las opciones no dicen de qué propuesta vienen.' : 'Las opciones vuelven a mostrar su propuesta.'); return; }
    const irB = t.closest('[data-ir]'); if (irB) { ir(+irB.dataset.ir); return; }
    const v = t.closest('[data-voto]');
    if (v) {
      const c = cats[idx], id = v.dataset.op, tipo = v.dataset.voto;
      const b = S.evBanco(c.id, true);
      b.sirve = b.sirve || []; b.nova = b.nova || [];
      if (tipo === 'fav') { b.fav = b.fav === id ? null : id; if (b.fav) { b.sirve = b.sirve.filter((x) => x !== id); b.nova = b.nova.filter((x) => x !== id); } }
      if (tipo === 'sirve') { b.sirve = b.sirve.includes(id) ? b.sirve.filter((x) => x !== id) : [...b.sirve, id]; if (b.fav === id) b.fav = null; b.nova = b.nova.filter((x) => x !== id); }
      if (tipo === 'nova') { b.nova = b.nova.includes(id) ? b.nova.filter((x) => x !== id) : [...b.nova, id]; if (b.fav === id) b.fav = null; b.sirve = b.sirve.filter((x) => x !== id); }
      S.guardar();
      actualizarVotos();
      if (tipo === 'fav' && b.fav) S.aviso('Anotada tu favorita. Cuando quieras, sigue con la próxima pieza.');
      return;
    }
    const pv = t.closest('[data-propia]');
    if (pv) {
      const b = S.evBanco('propias', true); b.propias = b.propias || {};
      b.propias[pv.dataset.propia] = b.propias[pv.dataset.propia] === pv.dataset.v ? undefined : pv.dataset.v;
      if (!b.propias[pv.dataset.propia]) delete b.propias[pv.dataset.propia];
      S.guardar(); pintar(); return;
    }
    const rc = t.closest('[data-reac-comb]');
    if (rc) { const cb = D.banco.combinacion = D.banco.combinacion || {}; cb.reaccion = cb.reaccion === rc.dataset.reacComb ? null : rc.dataset.reacComb; S.guardar(); document.querySelectorAll('[data-reac-comb]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.reacComb === cb.reaccion))); }
  });
  function actualizarVotos() {
    const c = cats[idx], b = S.evBanco(c.id);
    document.querySelectorAll('.op').forEach((op) => {
      const id = (op.querySelector('[data-op]') || {}).dataset; if (!id) return;
      const o = id.op;
      op.className = 'op ' + claseOp(c, o);
      op.querySelector('[data-voto="fav"]').setAttribute('aria-pressed', String(b.fav === o));
      op.querySelector('[data-voto="fav"]').innerHTML = `${S.ic('estrella', 15)} ${b.fav === o ? 'Mi favorita' : 'Es mi favorita'}`;
      op.querySelector('[data-voto="sirve"]').setAttribute('aria-pressed', String((b.sirve || []).includes(o)));
      op.querySelector('[data-voto="nova"]').setAttribute('aria-pressed', String((b.nova || []).includes(o)));
    });
    riel(); S.cabecera('banco');
  }
  $('main').addEventListener('input', (e) => {
    if (e.target.matches('[data-coment]')) S.setBanco(cats[idx].id, { comentario: e.target.value });
    if (e.target.matches('[data-coment-comb]')) { D.banco.combinacion = D.banco.combinacion || {}; D.banco.combinacion.comentario = e.target.value; S.guardar(); }
  });

  // tiempo en cada decisión del banco
  setInterval(() => { if (document.visibilityState !== 'visible') return; D.diag = D.diag || {}; D.diag.banco = D.diag.banco || {}; const id = cats[idx].id; D.diag.banco[id] = (D.diag.banco[id] || 0) + 10; S.guardar(); }, 10000);

  // medir también la combinación tras pintar
  const pintarOrig = pintar;
  pintar = function () { pintarOrig(); requestAnimationFrame(medirMezcla); };
  pintar();
});
