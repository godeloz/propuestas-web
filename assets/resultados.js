/* ============================================================
   Panel de resultados (para quien diseña)
   Junta los archivos de respuestas de una o varias personas y
   los lee: ranking, matriz de piezas, votos del banco,
   palabras, escalas y comentarios.
   ============================================================ */
SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  let TODOS = [];  // respuestas cargadas (archivos o Supabase)
  let R = [];      // las que se están mirando (filtro de persona y de equipo)
  const q = new URLSearchParams(location.search);
  let vista = location.hash === '#navegacion' ? 'navegacion' : 'evaluacion';
  let persona = q.get('persona') || '';
  let conEquipo = false, origen = 'archivos', cargando = false, errorNube = '';
  function filtrar() {
    R = TODOS.filter((r) => (persona ? (r.revisor && r.revisor.id) === persona : true))
      .filter((r) => persona || conEquipo || !r._fila || r._fila.permiso === 'cliente');
  }
  const prom = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const f1 = (n) => (n == null ? '—' : n.toFixed(1).replace('.', ','));
  const valorR = (id) => (CF.reacciones.find((r) => r.id === id) || {}).valor;

  /* ---------- Cargar ---------- */
  function normalizar(obj) {
    if (Array.isArray(obj)) return obj.flatMap(normalizar);
    if (obj && obj.datos && obj.datos.piezas) return [obj.datos];
    if (obj && obj.piezas) return [obj];
    return [];
  }
  function agregar(lista) {
    lista.forEach((r) => {
      r.revisor = r.revisor || { nombre: '' };
      const clave = (r.revisor.id || r.revisor.nombre || '') + '|' + (r.inicio || '');
      TODOS = TODOS.filter((x) => ((x.revisor.id || x.revisor.nombre || '') + '|' + (x.inicio || '')) !== clave);
      TODOS.push(r);
    });
    pintar();
  }
  /* Respuestas desde Supabase (equipo y administradores) */
  async function cargarNube() {
    if (!S.sb || !S.esEquipo()) return;
    cargando = true; origen = 'nube'; pintar();
    const [p, r] = await Promise.all([
      S.sb.from('revision_perfiles').select('id, correo, nombre, organizacion, rol, activo'),
      S.sb.from('revision_respuestas').select('usuario, datos, progreso, enviado, actualizado').eq('proyecto', CF.idProyecto || CF.clave)
    ]);
    cargando = false;
    errorNube = p.error ? p.error.message : r.error ? r.error.message : '';
    const perfiles = Object.fromEntries((p.data || []).map((x) => [x.id, x]));
    TODOS = (r.data || []).map((f) => {
      const pf = perfiles[f.usuario] || {};
      const d = Object.assign({ piezas: {}, propuestas: {}, banco: {}, cierre: { ranking: {}, respuestas: {} }, visitas: {} }, f.datos || {});
      d.revisor = { nombre: pf.nombre || pf.correo || 'Sin nombre', rol: pf.organizacion || '', correo: pf.correo || '', id: f.usuario };
      d._fila = { progreso: f.progreso, enviado: f.enviado, actualizado: f.actualizado, permiso: pf.rol || 'cliente', activo: pf.activo };
      return d;
    }).sort((a, b) => (b._fila.actualizado || '').localeCompare(a._fila.actualizado || ''));
    pintar();
  }
  async function leerArchivos(files) {
    for (const f of files) {
      try { agregar(normalizar(JSON.parse(await f.text()))); }
      catch (e) { S.aviso(`No pude leer ${f.name}.`); }
    }
  }

  /* ---------- Datos de ejemplo ---------- */
  function ejemplo() {
    const nombres = [['Natalia', 'Fundadora'], ['Juan Pablo', 'Coordinador club en inglés'], ['Laura', 'Lectora del club ecológico']];
    const sesgo = [{ superr: 1.2, fable: 0.2, bookory: 0.6 }, { superr: 0.3, fable: 1, bookory: 0.8 }, { superr: 0.9, fable: 0.1, bookory: 1.1 }];
    let semilla = 7; const rnd = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    const comentarios = ['Me encanta que se sienta como un cuaderno.', 'El texto se lee muy pequeño en el celular.', 'Esto es muy Lee mi alma.', 'Lo cambiaría por una foto real del grupo.', 'No entendí para qué sirve.', 'Muy elegante, pero un poco fría.', 'Las cifras ayudan a que se vea vivo.', ''];
    return nombres.map(([n, rol], i) => {
      const d = { version: 1, proyecto: CF.proyecto, revisor: { nombre: n, rol }, inicio: '2026-12-1' + i + 'T15:00:00Z', visitas: {}, piezas: {}, propuestas: {}, banco: {}, cierre: { ranking: {}, respuestas: {} }, ejemplo: true };
      const punt = {};
      CF.propuestas.forEach((p) => {
        const b = sesgo[i][p.id];
        d.visitas[p.id] = { segundos: Math.round(200 + rnd() * 500), escritorio: true, movil: rnd() > 0.3 };
        p.piezas.forEach((c) => {
          const e = Math.max(1, Math.min(5, Math.round(2.4 + b * 1.6 + (rnd() - 0.5) * 2)));
          const reac = e >= 5 ? 'encanta' : e === 4 ? 'gusta' : e === 3 ? (rnd() > 0.5 ? 'igual' : 'duda') : 'no';
          d.piezas[p.id + ':' + c] = { estrellas: e, reaccion: reac, gusta: e >= 4 ? [CF.aspectos[Math.floor(rnd() * 8)]] : [], cambiar: e <= 3 ? [CF.aspectos[Math.floor(rnd() * 8)]] : [], comentario: rnd() > 0.6 ? comentarios[Math.floor(rnd() * comentarios.length)] : '' };
        });
        const g = Math.max(1, Math.min(5, Math.round(2.5 + b * 1.8)));
        punt[p.id] = g + rnd() * 0.3;
        const buenas = CF.palabras.buenas.slice().sort(() => rnd() - 0.5).slice(0, b > 0.7 ? 3 : 1);
        const malas = b < 0.7 ? CF.palabras.malas.slice().sort(() => rnd() - 0.5).slice(0, 2) : [];
        d.propuestas[p.id] = { estrellas: g, palabras: buenas.concat(malas), escalas: Object.fromEntries(CF.escalas.map((x) => [x.id, Math.max(1, Math.min(5, Math.round(1 + rnd() * 4)))])), comentario: '' };
      });
      Object.entries(punt).sort((a, b) => b[1] - a[1]).forEach(([p], k) => (d.cierre.ranking[p] = k + 1));
      d.navegacion = {};
      CF.propuestas.forEach((p) => {
        const movil = rnd() > 0.35;
        d.navegacion[p.id] = { visitas: 1 + Math.floor(rnd() * 3), seg: { escritorio: Math.round(120 + rnd() * 420), movil: movil ? Math.round(40 + rnd() * 200) : 0 }, profundidad: { escritorio: Math.round(55 + rnd() * 45), movil: movil ? Math.round(30 + rnd() * 70) : 0 }, paletas: { leemialma: Math.round(100 + rnd() * 300), [CF.paletas[1 + Math.floor(rnd() * 4)].id]: Math.round(rnd() * 90) }, piezas: Object.fromEntries(p.piezas.map((c, k) => [c, Math.max(0, Math.round((28 - k * 2.6) * (0.5 + rnd())))])), clics: ['Conoce los clubes', 'Crear mi perfil', 'Ver todos los recomendados', 'Ingresar', 'Presencial'].filter(() => rnd() > 0.45).map((t) => ({ t, c: t === 'Crear mi perfil' ? 'ins' : t === 'Ingresar' ? 'nav' : t === 'Presencial' ? 'encuentro' : 'hero' })) };
      });
      d.diag = { lupas: Math.floor(rnd() * 9), ciego: rnd() > 0.5 ? 1 : 0, banco: { nav: Math.round(30 + rnd() * 90), hero: Math.round(40 + rnd() * 120), clubes: Math.round(30 + rnd() * 100), paleta: Math.round(20 + rnd() * 80) } };
      CF.banco.forEach((c) => {
        if (c.tipo === 'propias') { d.banco.propias = { propias: Object.fromEntries(S.piezasPropias().map((x) => [x.p + ':' + x.c, ['si', 'talvez', 'no'][Math.floor(rnd() * 3)]])) }; return; }
        const ops = c.tipo === 'paleta' ? CF.paletas.map((x) => x.id) : c.tipo === 'pieza' ? S.quienTiene(c.id) : CF.propuestas.map((p) => p.id);
        const orden = ops.slice().sort((a, b) => ((sesgo[i][b] || (b === 'leemialma' ? 1.5 : 0.2)) + rnd()) - ((sesgo[i][a] || (a === 'leemialma' ? 1.5 : 0.2)) + rnd()));
        d.banco[c.id] = { fav: orden[0], sirve: orden.slice(1, 2), nova: orden.slice(-1).filter((x) => x !== orden[0] && x !== orden[1]), comentario: rnd() > 0.7 ? 'Me quedo con esta porque se entiende rápido.' : '' };
      });
      d.cierre.respuestas = { nofalta: ['El álbum de lecturas y la agenda.', 'Que se vean las fotos de los encuentros.', 'El próximo encuentro bien visible.'][i], noquiero: ['Nada que parezca de banco.', 'Demasiados colores juntos.', ''][i], extra: '' };
      return d;
    });
  }

  /* ---------- Análisis ---------- */
  function analizar() {
    const props = CF.propuestas.map((p) => {
      const ests = R.map((r) => (r.propuestas[p.id] || {}).estrellas).filter(Boolean);
      const pos = R.map((r) => (r.cierre && r.cierre.ranking || {})[p.id]).filter(Boolean);
      const pal = {};
      R.forEach((r) => ((r.propuestas[p.id] || {}).palabras || []).forEach((w) => (pal[w] = (pal[w] || 0) + 1)));
      const esc = {};
      CF.escalas.forEach((x) => (esc[x.id] = prom(R.map((r) => ((r.propuestas[p.id] || {}).escalas || {})[x.id]).filter(Boolean))));
      const piezasEst = R.flatMap((r) => p.piezas.map((c) => (r.piezas[p.id + ':' + c] || {}).estrellas).filter(Boolean));
      const tiempo = prom(R.map((r) => (r.visitas && r.visitas[p.id] || {}).segundos).filter(Boolean));
      return { p, estrellas: prom(ests), pos: prom(pos), primeros: pos.filter((x) => x === 1).length, palabras: Object.entries(pal).sort((a, b) => b[1] - a[1]), esc, piezas: prom(piezasEst), tiempo };
    });
    const todasPiezas = [...new Set(CF.propuestas.flatMap((p) => p.piezas))];
    const matriz = todasPiezas.map((c) => ({
      c,
      celdas: CF.propuestas.map((p) => {
        if (!p.piezas.includes(c)) return null;
        const evs = R.map((r) => ({ r, ev: r.piezas[p.id + ':' + c] })).filter((x) => x.ev && S.hecha(x.ev));
        const reac = {}; evs.forEach((x) => x.ev.reaccion && (reac[x.ev.reaccion] = (reac[x.ev.reaccion] || 0) + 1));
        return { p, n: evs.length, estrellas: prom(evs.map((x) => x.ev.estrellas).filter(Boolean)), valor: prom(evs.map((x) => valorR(x.ev.reaccion)).filter((v) => v != null)), reac, comentarios: evs.filter((x) => x.ev.comentario && x.ev.comentario.trim()).map((x) => ({ quien: x.r.revisor.nombre || 'Sin nombre', t: x.ev.comentario, g: x.ev.gusta || [], k: x.ev.cambiar || [] })) };
      })
    }));
    const banco = CF.banco.map((cat) => {
      if (cat.tipo === 'propias') {
        return { cat, propias: S.piezasPropias().map((x) => { const k = x.p + ':' + x.c; const v = R.map((r) => ((r.banco.propias || {}).propias || {})[k]).filter(Boolean); return { x, si: v.filter((y) => y === 'si').length, talvez: v.filter((y) => y === 'talvez').length, no: v.filter((y) => y === 'no').length }; }), comentarios: R.filter((r) => (r.banco.propias || {}).comentario).map((r) => ({ quien: r.revisor.nombre, t: r.banco.propias.comentario })) };
      }
      const ops = cat.tipo === 'paleta' ? CF.paletas.map((x) => x.id) : cat.tipo === 'pieza' ? S.quienTiene(cat.id) : CF.propuestas.map((p) => p.id);
      const filas = ops.map((id) => {
        const fav = R.filter((r) => (r.banco[cat.id] || {}).fav === id).length;
        const sirve = R.filter((r) => ((r.banco[cat.id] || {}).sirve || []).includes(id)).length;
        const nova = R.filter((r) => ((r.banco[cat.id] || {}).nova || []).includes(id)).length;
        const est = cat.tipo === 'pieza' ? prom(R.map((r) => (r.piezas[id + ':' + cat.id] || {}).estrellas).filter(Boolean)) : null;
        return { id, fav, sirve, nova, est, puntos: fav * 3 + sirve - nova * 2 + (est || 0) * 0.1 };
      }).sort((a, b) => b.puntos - a.puntos);
      return { cat, filas, comentarios: R.filter((r) => (r.banco[cat.id] || {}).comentario).map((r) => ({ quien: r.revisor.nombre, t: r.banco[cat.id].comentario })) };
    });
    return { props, matriz, banco };
  }

  /* ---------- Pintar ---------- */
  const nomOp = (cat, id) => (cat.tipo === 'paleta' ? (CF.paletas.find((p) => p.id === id) || {}).nombre : S.prop(id).nombre);
  const colOp = (cat, id) => (cat.tipo === 'paleta' ? (CF.paletas.find((p) => p.id === id) || { sw: ['#ccc', '#ccc', '#ccc'] }).sw[2] : S.prop(id).color);
  function tinte(v) {
    if (v == null) return 'transparent';
    const t = Math.max(0, Math.min(1, (v - 1) / 4));
    return `color-mix(in srgb, ${t >= 0.5 ? '#62A994' : '#D6671F'} ${Math.round(Math.abs(t - 0.5) * 2 * 32)}%, #FFFFFF)`;
  }

  const fecha = (t) => (t ? new Date(t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');
  const min = (s) => (s == null ? '—' : s < 60 ? Math.round(s) + ' s' : Math.round(s / 60) + ' min');

  function cabeceraPanel() {
    const nube = origen === 'nube';
    const gente = TODOS.filter((r) => conEquipo || !r._fila || r._fila.permiso === 'cliente');
    return `<section><p class="ceja">Panel de ${S.esc(CF.contacto.nombre)} · ${S.esc(CF.proyecto)} · ${S.esc(CF.ronda)}</p><h1 class="disp" style="margin-top:12px">Qué les gusta <em style="color:var(--s-marca)">y cómo navegaron.</em></h1></section>
${S.subnavAdmin(vista)}
${nube ? `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center" class="no-imprimir">
<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Ver<select data-persona style="font:500 14px var(--f-ui);border:1.5px solid var(--s-linea);border-radius:12px;padding:8px 10px;background:#fff"><option value="">Todas las personas (${gente.length})</option>${TODOS.map((r) => `<option value="${r.revisor.id}" ${persona === r.revisor.id ? 'selected' : ''}>${S.esc(r.revisor.nombre)}${r._fila.permiso !== 'cliente' ? ' · ' + S.ROLES[r._fila.permiso].toLowerCase() : ''}</option>`).join('')}</select></label>
<label style="display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer"><input type="checkbox" data-equipo ${conEquipo ? 'checked' : ''}> Incluir las respuestas del equipo y administradores</label>
<span style="flex:1"></span><button class="bt chico" type="button" data-recargar>${S.ic('subir', 15)} Actualizar</button>${R.length ? `<button class="bt chico" type="button" data-csv>${S.ic('descarga', 15)} CSV</button><button class="bt chico" type="button" data-json>${S.ic('descarga', 15)} JSON</button><button class="bt chico" type="button" data-imprimir>${S.ic('imprimir', 15)} Imprimir</button>` : ''}</div>
${errorNube ? `<div class="error-caja">${S.esc(errorNube)}</div>` : ''}` : ''}
${!nube ? `<div class="soltar no-imprimir" id="soltar"><p class="disp" style="font-size:30px">Suelta aquí los archivos .json</p><p class="suave">o</p>
<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><label class="bt lleno" style="cursor:pointer">${S.ic('subir', 16)} Elegir archivos<input type="file" accept=".json,application/json" multiple hidden id="archivos"></label><button class="bt" type="button" data-local>Usar las respuestas de este navegador</button><button class="bt" type="button" data-ejemplo>Ver con datos de ejemplo</button></div></div>
${R.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="ceja">${R.length} ${R.length === 1 ? 'persona' : 'personas'}:</span>${R.map((r, i) => `<span class="etq" style="background:var(--s-blanco);border:1px solid var(--s-linea)">${S.esc(r.revisor.nombre || 'Sin nombre')}${r.revisor.rol ? ' · ' + S.esc(r.revisor.rol) : ''}${r.ejemplo ? ' (ejemplo)' : ''}<button type="button" data-quitar="${i}" aria-label="Quitar" style="border:0;background:none;cursor:pointer;padding:0 0 0 4px">×</button></span>`).join('')}<span style="flex:1"></span><button class="bt chico no-imprimir" type="button" data-csv>${S.ic('descarga', 15)} CSV de evaluaciones</button><button class="bt chico no-imprimir" type="button" data-json>${S.ic('descarga', 15)} JSON unido</button><button class="bt chico no-imprimir" type="button" data-imprimir>${S.ic('imprimir', 15)} Imprimir</button></div>` : ''}` : ''}`;
  }

  function seguimiento() {
    if (origen !== 'nube' || persona) return '';
    const filas = TODOS.filter((r) => conEquipo || r._fila.permiso === 'cliente');
    return `<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Seguimiento</h2><div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Persona</th><th>Avance</th><th>Propuestas abiertas</th><th>Tiempo en la sala</th><th>Última actividad</th><th>Estado</th></tr></thead><tbody>
${filas.map((r) => { const nav = r.navegacion || {}; const abiertas = CF.propuestas.filter((p) => (r.visitas || {})[p.id]).length; const seg = Object.values(r.visitas || {}).reduce((a, v) => a + (v.segundos || 0), 0) + Object.values((r.diag || {}).banco || {}).reduce((a, v) => a + v, 0); return `<tr><td><b>${S.esc(r.revisor.nombre)}</b><br><span class="suave">${S.esc(r.revisor.correo || '')}</span></td><td><span class="mini-barra"><i style="width:${r._fila.progreso || 0}%"></i></span>${r._fila.progreso || 0} %</td><td>${abiertas} de ${CF.propuestas.length}</td><td>${min(seg)}</td><td>${fecha(r._fila.actualizado)}</td><td>${r._fila.enviado ? '<span class="etq ok">✓ Terminó</span>' : '<span class="etq">En curso</span>'} <a class="enl" style="font-size:13px" href="?persona=${r.revisor.id}" data-ver-persona="${r.revisor.id}">ver</a></td></tr>`; }).join('') || '<tr><td colspan="6" class="suave">Todavía nadie ha entrado. Crea usuarios en la pestaña Usuarios.</td></tr>'}
</tbody></table></div></section>`;
  }

  function pintar() {
    S.cabecera('');
    filtrar();
    let html = cabeceraPanel();
    if (cargando) html += '<p class="suave">Cargando respuestas…</p>';
    else if (!R.length) html += seguimiento() + (origen === 'nube' ? '<p class="suave">Todavía no hay respuestas de clientes. Activa «Incluir las respuestas del equipo» para ver las tuyas.</p>' : '');
    else html += (persona ? `<div class="nota-priv"><span aria-hidden="true">👤</span><div>Estás viendo solo a <b>${S.esc(R[0].revisor.nombre)}</b>. <a class="enl" href="resultados.html${vista === 'navegacion' ? '#navegacion' : ''}" data-todas>Ver a todas las personas</a></div></div>` : '') + (vista === 'navegacion' ? navegacion() : seguimiento() + evaluacion());
    $('main').innerHTML = html;
    eventosCarga();
  }

  function evaluacion() {
    const A = analizar();
    const ganadora = A.props.slice().sort((a, b) => (a.pos || 9) - (b.pos || 9) || (b.estrellas || 0) - (a.estrellas || 0))[0];
    const recom = A.banco.filter((b) => b.filas);
    const propiasSi = (A.banco.find((b) => b.propias) || { propias: [] }).propias.filter((x) => x.si > x.no);
    const dudas = A.matriz.flatMap((m) => m.celdas.filter((c) => c && (c.reac.duda || 0) >= Math.max(1, Math.ceil(R.length / 3))).map((c) => `${S.nombrePieza(m.c)} de ${c.p.nombre}`));
    const flojas = A.matriz.flatMap((m) => m.celdas.filter((c) => c && c.estrellas != null && c.estrellas < 2.6).map((c) => `${S.nombrePieza(m.c)} de ${c.p.nombre} (${f1(c.estrellas)})`));
    const mezcla = recom.filter((b) => b.cat.tipo === 'pieza' && b.filas[0] && b.filas[0].fav).map((b) => b.filas[0].id + ':' + b.cat.id).concat(propiasSi.map((x) => x.x.p + ':' + x.x.c));
    const pal = (recom.find((b) => b.cat.id === 'paleta') || { filas: [{}] }).filas[0].id || 'leemialma';
    const tipo = (recom.find((b) => b.cat.id === 'tipografia') || { filas: [{}] }).filas[0].id;
    const urlMezcla = `lienzo.html?mix=${mezcla.join(',')}&pal=${pal}${tipo ? '&tipo=' + tipo : ''}`;

    return `
<section class="envio" style="grid-template-columns:1fr"><div><p class="ceja" style="color:var(--s-rosa)">La lectura en un minuto</p>
<h2 class="disp" style="margin:8px 0 14px">${ganadora.p.nombre} va adelante${ganadora.primeros ? `: ${ganadora.primeros} de ${R.length} la ponen de primera` : ''}.</h2>
<ul style="display:flex;flex-direction:column;gap:8px;font-size:15.5px;list-style:disc;padding-left:20px">
<li><b>Combinación con más votos:</b> ${recom.filter((b) => b.filas[0] && b.filas[0].fav).map((b) => `${b.cat.nombre || S.nombrePieza(b.cat.id)} → ${nomOp(b.cat, b.filas[0].id)}${b.filas[1] && b.filas[1].fav === b.filas[0].fav ? ' (empate)' : ''}`).join('; ') || 'todavía sin votos en el banco'}.</li>
${propiasSi.length ? `<li><b>Piezas propias que quieren:</b> ${propiasSi.map((x) => `${S.nombrePieza(x.x.c)} (${S.prop(x.x.p).nombre})`).join(', ')}.</li>` : ''}
${flojas.length ? `<li><b>Lo peor calificado:</b> ${flojas.slice(0, 6).join('; ')}.</li>` : ''}
${dudas.length ? `<li><b>Genera dudas (revisar si se entiende):</b> ${dudas.join('; ')}.</li>` : ''}
</ul>
<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="bt lima" href="${urlMezcla}" target="_blank" rel="noopener">${S.ic('abrir', 16)} Ver la combinación ganadora</a></div></div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Las propuestas como un todo</h2>
<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Propuesta</th><th>Puesto promedio</th><th>De primera</th><th>Le gusta (general)</th><th>Piezas (promedio)</th><th>Tiempo mirándola</th><th>Palabras</th></tr></thead><tbody>
${A.props.map((x) => `<tr><td><span class="punto" style="background:${x.p.color}"></span> <b>${x.p.nombre}</b></td><td>${f1(x.pos)}</td><td>${x.primeros}</td><td>${x.estrellas ? '★ ' + f1(x.estrellas) : '—'}</td><td>${x.piezas ? '★ ' + f1(x.piezas) : '—'}</td><td>${min(x.tiempo)}</td><td>${x.palabras.slice(0, 6).map(([w, n]) => `<span class="palabra" style="margin:2px;${CF.palabras.malas.includes(w) ? 'background:#F7E1D3' : ''}">${w}${n > 1 ? ` <small>×${n}</small>` : ''}</span>`).join('')}</td></tr>`).join('')}
</tbody></table></div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:6px">Cómo se sienten</h2><p class="suave" style="margin-bottom:14px">Promedio de las escalas. Cada punto es una propuesta.</p>
<div class="res-g">${CF.escalas.map((e) => `<div class="tarjeta"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>${e.izq}</span><span>${e.der}</span></div><div class="barra-escala">${A.props.map((x) => (x.esc[e.id] ? `<i title="${x.p.nombre}: ${f1(x.esc[e.id])}" style="left:${((x.esc[e.id] - 1) / 4) * 100}%;background:${x.p.color}"></i>` : '')).join('')}</div><div style="display:flex;gap:10px;font-size:12px;color:var(--s-suave);flex-wrap:wrap">${A.props.map((x) => `<span><span class="punto" style="background:${x.p.color};width:8px;height:8px"></span> ${x.p.nombre} ${f1(x.esc[e.id])}</span>`).join('')}</div></div>`).join('')}</div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:6px">Pieza por pieza</h2><p class="suave" style="margin-bottom:14px">Calificación promedio, reacciones y número de comentarios. Verde: gusta; naranja: no convence.</p>
<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Pieza</th>${CF.propuestas.map((p) => `<th><span class="punto" style="background:${p.color}"></span> ${p.nombre}</th>`).join('')}</tr></thead><tbody>
${A.matriz.map((m) => `<tr><td><b>${S.nombrePieza(m.c)}</b></td>${m.celdas.map((c) => (c ? `<td><div class="celda" style="background:${tinte(c.estrellas)}"><b>${c.estrellas ? '★ ' + f1(c.estrellas) : '—'}</b><span>${CF.reacciones.filter((r) => c.reac[r.id]).map((r) => `${r.emoji}${c.reac[r.id]}`).join(' ') || '<span class="suave">sin reacciones</span>'}</span>${c.comentarios.length ? `<span class="suave">💬 ${c.comentarios.length}</span>` : ''}</div></td>` : '<td><span class="suave">no la tiene</span></td>')).join('')}</tr>`).join('')}
</tbody></table></div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Votos del banco de componentes</h2>
<div class="res-g">${A.banco.map((b) => b.propias ? `<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">${b.cat.nombre}</h3><table class="tabla"><thead><tr><th>Pieza</th><th>La quiero</th><th>Tal vez</th><th>No</th></tr></thead><tbody>${b.propias.map((x) => `<tr><td>${S.nombrePieza(x.x.c)} <span class="suave">· ${S.prop(x.x.p).nombre}</span></td><td>${x.si}</td><td>${x.talvez}</td><td>${x.no}</td></tr>`).join('')}</tbody></table></div>` : `<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">${b.cat.nombre || S.nombrePieza(b.cat.id)}</h3>
${b.filas.map((f, i) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--s-trama);font-size:14px"><span class="punto" style="background:${colOp(b.cat, f.id)}"></span><b style="flex:1">${nomOp(b.cat, f.id)}${i === 0 && f.fav ? ' 🏆' : ''}</b><span title="Favorita">★ ${f.fav}</span><span title="Me sirve" style="color:var(--s-verdef)">✓ ${f.sirve}</span><span title="No va" style="color:var(--s-naranjaf)">✕ ${f.nova}</span></div>`).join('')}
${b.comentarios.length ? `<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">${b.comentarios.map((c) => `<p style="font-size:13px"><b>${S.esc(c.quien || '')}:</b> ${S.esc(c.t)}</p>`).join('')}</div>` : ''}</div>`).join('')}</div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Todos los comentarios</h2>
<div class="res-g">${CF.propuestas.map((p) => { const cs = A.matriz.flatMap((m) => { const c = m.celdas[CF.propuestas.indexOf(p)]; return c ? c.comentarios.map((x) => Object.assign({ c: m.c }, x)) : []; }); const gen = R.filter((r) => (r.propuestas[p.id] || {}).comentario).map((r) => ({ c: 'general', quien: r.revisor.nombre, t: r.propuestas[p.id].comentario, g: [], k: [] })); const todos = gen.concat(cs); return `<div class="tarjeta"><h3 style="font:600 16px var(--f-ui);margin-bottom:10px"><span class="punto" style="background:${p.color}"></span> ${p.nombre} <span class="suave" style="font-weight:500">· ${todos.length}</span></h3><div style="display:flex;flex-direction:column;gap:10px">${todos.map((x) => `<div style="font-size:13.5px;border-left:3px solid ${p.color};padding-left:10px"><span class="ceja" style="font-size:10.5px">${x.c === 'general' ? 'Comentario general' : S.nombrePieza(x.c)} · ${S.esc(x.quien)}</span><p>${S.esc(x.t)}</p>${x.g.length || x.k.length ? `<p class="suave" style="font-size:12px">${x.g.length ? '👍 ' + x.g.join(', ') : ''} ${x.k.length ? '✏️ ' + x.k.join(', ') : ''}</p>` : ''}</div>`).join('') || '<p class="suave">Sin comentarios.</p>'}</div></div>`; }).join('')}</div>
${R.some((r) => r.cierre && Object.values(r.cierre.respuestas || {}).some(Boolean)) ? `<div class="tarjeta" style="margin-top:16px"><h3 style="font:600 16px var(--f-ui);margin-bottom:10px">Preguntas de cierre</h3>${CF.preguntasFinales.map((q) => `<p style="font-weight:600;margin-top:8px">${q.texto}</p>${R.filter((r) => (r.cierre.respuestas || {})[q.id]).map((r) => `<p style="font-size:14px"><b>${S.esc(r.revisor.nombre)}:</b> ${S.esc(r.cierre.respuestas[q.id])}</p>`).join('') || '<p class="suave">—</p>'}`).join('')}</div>` : ''}
</section>`;
  }

  /* ---------- Diagnóstico de navegación ---------- */
  function navegacion() {
    const N = R.length;
    const P = CF.propuestas.map((p) => {
      const navs = R.map((r) => (r.navegacion || {})[p.id]).filter(Boolean);
      return {
        p, navs, abrieron: navs.length,
        tEsc: prom(navs.map((n) => (n.seg || {}).escritorio || 0)), tMov: prom(navs.map((n) => (n.seg || {}).movil || 0)),
        enMovil: navs.filter((n) => ((n.seg || {}).movil || 0) >= 20).length,
        profE: prom(navs.map((n) => (n.profundidad || {}).escritorio).filter((x) => x)), profM: prom(navs.map((n) => (n.profundidad || {}).movil).filter((x) => x)),
        visitas: prom(navs.map((n) => n.visitas || 0))
      };
    });
    if (!P.some((x) => x.abrieron)) return `<div class="nota-priv"><span aria-hidden="true">🧭</span><div>Todavía no hay datos de navegación. Se empiezan a registrar en cuanto una persona abre las propuestas en el visor.</div></div>`;
    const piezas = [...new Set(CF.propuestas.flatMap((p) => p.piezas))];
    const maxSeg = Math.max(1, ...P.flatMap((x) => piezas.map((c) => prom(x.navs.map((n) => (n.piezas || {})[c] || 0)) || 0)));
    const pct = (v) => (v == null ? '—' : Math.round(v) + ' %');

    // Alertas
    const alertas = [];
    P.forEach((x) => {
      if (!x.abrieron) { alertas.push(`Nadie ha abierto <b>${x.p.nombre}</b>.`); return; }
      if (x.abrieron < N) alertas.push(`${N - x.abrieron} de ${N} no han abierto <b>${x.p.nombre}</b>.`);
      if (x.enMovil < x.abrieron) alertas.push(`${x.abrieron - x.enMovil} de ${x.abrieron} no vieron <b>${x.p.nombre}</b> en el celular (menos de 20 s).`);
      if (x.profE != null && x.profE < 75) alertas.push(`En <b>${x.p.nombre}</b> (escritorio) bajaron en promedio hasta el ${Math.round(x.profE)} % de la página.`);
      x.p.piezas.forEach((c) => {
        if (c === 'tabs') return;
        const vieron = x.navs.filter((n) => ((n.piezas || {})[c] || 0) >= 3).length;
        const evaluaron = R.filter((r) => S.hecha((r.piezas || {})[x.p.id + ':' + c])).length;
        if (vieron < x.abrieron / 2) alertas.push(`Solo ${vieron} de ${x.abrieron} llegaron a ver <b>${S.nombrePieza(c)}</b> de ${x.p.nombre}.`);
        else if (evaluaron === 0 && vieron >= 1) alertas.push(`<b>${S.nombrePieza(c)}</b> de ${x.p.nombre} se vio, pero nadie la evaluó.`);
      });
      R.forEach((r) => { const n = (r.navegacion || {})[x.p.id]; if (n && ((n.seg || {}).escritorio || 0) + ((n.seg || {}).movil || 0) < 60) alertas.push(`${S.esc(r.revisor.nombre)} pasó menos de un minuto en <b>${x.p.nombre}</b>.`); });
    });

    // Clics de intención
    const clics = CF.propuestas.map((p) => {
      const cuenta = {};
      R.forEach((r) => ((((r.navegacion || {})[p.id] || {}).clics) || []).forEach((k) => { const key = (k.t || '') + '|' + (k.c || ''); cuenta[key] = (cuenta[key] || 0) + 1; }));
      return { p, top: Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 8) };
    });
    // Paletas
    const pal = {};
    R.forEach((r) => Object.values(r.navegacion || {}).forEach((n) => Object.entries(n.paletas || {}).forEach(([k, v]) => (pal[k] = (pal[k] || 0) + v))));
    const palTot = Object.values(pal).reduce((a, b) => a + b, 0) || 1;
    // Banco
    const ciego = R.filter((r) => (r.diag || {}).ciego).length;
    const lupas = prom(R.map((r) => (r.diag || {}).lupas || 0));
    const tBanco = {};
    R.forEach((r) => Object.entries((r.diag || {}).banco || {}).forEach(([k, v]) => (tBanco[k] = (tBanco[k] || []).concat(v))));
    const lentas = Object.entries(tBanco).map(([k, v]) => [k, prom(v)]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const nomCat = (id) => (CF.banco.find((c) => c.id === id) || {}).nombre || S.nombrePieza(id) || (id === 'combinacion' ? 'Tu combinación' : id);

    return `
<section class="envio" style="grid-template-columns:1fr"><div><p class="ceja" style="color:var(--s-rosa)">Diagnóstico en un minuto</p>
<h2 class="disp" style="margin:8px 0 14px">Cómo recorrieron las propuestas</h2>
${alertas.length ? `<ul style="display:flex;flex-direction:column;gap:6px;font-size:15px;list-style:disc;padding-left:20px">${alertas.slice(0, 12).map((a) => `<li>${a}</li>`).join('')}${alertas.length > 12 ? `<li>y ${alertas.length - 12} observaciones más.</li>` : ''}</ul>` : '<p>Todas las propuestas se recorrieron completas, en los dos dispositivos.</p>'}</div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Cada propuesta</h2>
<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Propuesta</th><th>La abrieron</th><th>Tiempo en escritorio</th><th>Tiempo en celular</th><th>La vieron en celular</th><th>Bajaron hasta (escritorio · celular)</th><th>Veces que volvieron</th></tr></thead><tbody>
${P.map((x) => `<tr><td><span class="punto" style="background:${x.p.color}"></span> <b>${x.p.nombre}</b></td><td>${x.abrieron} de ${N}</td><td>${min(x.tEsc)}</td><td>${min(x.tMov)}</td><td>${x.enMovil} de ${x.abrieron}</td><td>${pct(x.profE)} · ${pct(x.profM)}</td><td>${x.visitas == null ? '—' : f1(x.visitas)}</td></tr>`).join('')}
</tbody></table></div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:6px">Mapa de atención</h2><p class="suave" style="margin-bottom:14px">Segundos promedio que cada pieza estuvo a la vista, cuántas personas la vieron (al menos 3 s) y cuántas la evaluaron. Más oscuro, más atención.</p>
<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Pieza</th>${CF.propuestas.map((p) => `<th><span class="punto" style="background:${p.color}"></span> ${p.nombre}</th>`).join('')}</tr></thead><tbody>
${piezas.map((c) => `<tr><td><b>${S.nombrePieza(c)}</b></td>${P.map((x) => {
      if (!x.p.piezas.includes(c)) return '<td><span class="suave">no la tiene</span></td>';
      const seg = prom(x.navs.map((n) => (n.piezas || {})[c] || 0));
      const vieron = x.navs.filter((n) => ((n.piezas || {})[c] || 0) >= 3).length;
      const ev = R.filter((r) => S.hecha((r.piezas || {})[x.p.id + ':' + c])).length;
      const t = Math.min(1, (seg || 0) / maxSeg);
      return `<td><div class="celda" style="background:color-mix(in srgb, var(--s-marca) ${Math.round(t * 38)}%, #FFFFFF);${t > 0.6 ? 'color:#fff' : ''}"><b>${seg == null ? '—' : Math.round(seg) + ' s'}</b><span>👀 ${vieron}/${x.abrieron} · ✍️ ${ev}</span></div></td>`;
    }).join('')}</tr>`).join('')}
</tbody></table></div></section>

<section><h2 class="disp" style="font-size:40px;margin-bottom:6px">Lo que intentaron hacer</h2><p class="suave" style="margin-bottom:14px">Botones y enlaces que tocaron dentro de las propuestas. Dicen qué querían hacer y qué llamó su atención.</p>
<div class="res-g">${clics.map((x) => `<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px"><span class="punto" style="background:${x.p.color}"></span> ${x.p.nombre}</h3>${x.top.length ? `<ul class="items">${x.top.map(([k, n]) => { const [t, c] = k.split('|'); return `<li class="item"><b style="flex:1">«${S.esc(t)}»<br><span class="q" style="font-weight:400">${c ? S.nombrePieza(c) : ''}</span></b><span class="etq">×${n}</span></li>`; }).join('')}</ul>` : '<p class="suave">Nadie tocó nada todavía.</p>'}</div>`).join('')}</div></section>

<div class="res-g">
<section class="tarjeta"><h3 style="font:600 16px var(--f-ui);margin-bottom:12px">Paletas que probaron</h3>${Object.keys(pal).length ? Object.entries(pal).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const pl = CF.paletas.find((x) => x.id === k) || { nombre: k, sw: ['#ccc'] }; return `<div style="display:flex;align-items:center;gap:10px;margin:6px 0">${S.sw(pl)}<span style="flex:1;font-size:14px">${pl.nombre}</span><span class="mini-barra" style="width:120px"><i style="width:${Math.round((v / palTot) * 100)}%;background:var(--s-marca)"></i></span><span style="font-size:13px;width:60px;text-align:right">${min(v)}</span></div>`; }).join('') : '<p class="suave">Sin datos.</p>'}</section>
<section class="tarjeta"><h3 style="font:600 16px var(--f-ui);margin-bottom:12px">En el banco de componentes</h3>
<p style="font-size:14px;margin-bottom:6px">Compararon sin nombres: <b>${ciego} de ${N}</b></p><p style="font-size:14px;margin-bottom:10px">Ampliaron opciones («ver en grande»): <b>${lupas == null ? '—' : f1(lupas)}</b> veces por persona</p>
${lentas.length ? `<p class="ceja" style="margin:10px 0 6px">Las decisiones que más tiempo tomaron</p>${lentas.map(([k, v]) => `<p style="font-size:14px;display:flex;justify-content:space-between"><span>${nomCat(k)}</span><b>${min(v)}</b></p>`).join('')}` : ''}</section>
</div>

<section><h2 class="disp" style="font-size:40px;margin-bottom:14px">Persona por persona</h2>
<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Persona</th>${CF.propuestas.map((p) => `<th>${p.nombre}</th>`).join('')}<th>Toques</th><th>Banco</th></tr></thead><tbody>
${R.map((r) => `<tr><td><b>${S.esc(r.revisor.nombre)}</b>${r.revisor.rol ? `<br><span class="suave">${S.esc(r.revisor.rol)}</span>` : ''}</td>${CF.propuestas.map((p) => { const n = (r.navegacion || {})[p.id]; if (!n) return '<td><span class="suave">no la abrió</span></td>'; return `<td>🖥 ${min((n.seg || {}).escritorio)} · 📱 ${min((n.seg || {}).movil)}<br><span class="suave">bajó ${pct((n.profundidad || {}).escritorio)} · ${pct((n.profundidad || {}).movil)}</span></td>`; }).join('')}<td>${Object.values(r.navegacion || {}).reduce((a, n) => a + (n.clics || []).length, 0)}</td><td>${(r.diag || {}).ciego ? 'sin nombres · ' : ''}${(r.diag || {}).lupas || 0} ampliaciones</td></tr>`).join('')}
</tbody></table></div></section>`;
  }

  function eventosCarga() {
    const z = $('soltar'), inp = $('archivos');
    if (inp) inp.addEventListener('change', () => leerArchivos(inp.files));
    if (z) {
      z.addEventListener('dragover', (e) => { e.preventDefault(); z.classList.add('sobre'); });
      z.addEventListener('dragleave', () => z.classList.remove('sobre'));
      z.addEventListener('drop', (e) => { e.preventDefault(); z.classList.remove('sobre'); leerArchivos(e.dataTransfer.files); });
    }
  }
  function csv() {
    const filas = [['revisor', 'rol', 'propuesta', 'pieza', 'estrellas', 'reaccion', 'le_gusta', 'cambiaria', 'comentario']];
    R.forEach((r) => Object.entries(r.piezas).forEach(([k, ev]) => { const [p, c] = k.split(':'); filas.push([r.revisor.nombre, r.revisor.rol, S.prop(p) ? S.prop(p).nombre : p, S.nombrePieza(c), ev.estrellas || '', (CF.reacciones.find((x) => x.id === ev.reaccion) || {}).nombre || '', (ev.gusta || []).join(' / '), (ev.cambiar || []).join(' / '), ev.comentario || '']); }));
    return '\ufeff' + filas.map((f) => f.map((x) => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(';')).join('\n');
  }
  $('main').addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-ejemplo]')) { agregar(ejemplo()); S.aviso('Cargué tres personas de ejemplo. Quítalas cuando cargues las reales.'); }
    if (t.closest('[data-local]')) { const d = S.exportar(); if (!Object.keys(d.piezas).length) S.aviso('En este navegador todavía no hay respuestas.'); else agregar([d]); }
    const qx = t.closest('[data-quitar]'); if (qx) { const r = R[+qx.dataset.quitar]; TODOS = TODOS.filter((x) => x !== r); pintar(); }
    if (t.closest('[data-csv]')) S.descargar('leemialma-evaluaciones.csv', csv(), 'text/csv');
    if (t.closest('[data-json]')) S.descargar('leemialma-respuestas-unidas.json', JSON.stringify(R.map((r) => Object.assign({}, r, { _fila: undefined })), null, 2));
    if (t.closest('[data-imprimir]')) window.print();
    if (t.closest('[data-recargar]')) cargarNube();
    const vp = t.closest('[data-ver-persona]'); if (vp) { e.preventDefault(); persona = vp.dataset.verPersona; history.replaceState(null, '', '?persona=' + persona + location.hash); pintar(); window.scrollTo(0, 0); }
    if (t.closest('[data-todas]')) { e.preventDefault(); persona = ''; history.replaceState(null, '', location.pathname + location.hash); pintar(); }
  });
  $('main').addEventListener('change', (e) => {
    if (e.target.matches('[data-persona]')) { persona = e.target.value; history.replaceState(null, '', (persona ? '?persona=' + persona : location.pathname) + location.hash); pintar(); }
    if (e.target.matches('[data-equipo]')) { conEquipo = e.target.checked; pintar(); }
  });
  window.addEventListener('hashchange', () => { vista = location.hash === '#navegacion' ? 'navegacion' : 'evaluacion'; pintar(); });
  if (S.esEquipo()) cargarNube(); else pintar();
});
