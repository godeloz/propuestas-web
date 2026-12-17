/* ============================================================
   Sala de revisión · núcleo compartido
   Guarda las respuestas en el navegador (localStorage), arma la
   cabecera común, calcula el progreso y prepara el informe.
   ============================================================ */
(function () {
  const CF = window.CONFIG;
  const S = (window.SALA = {});
  const VACIO = () => ({ version: 1, proyecto: CF.proyecto, ronda: CF.ronda, revisor: { nombre: '', rol: '' }, inicio: new Date().toISOString(), actualizado: null, prefs: { pal: 'leemialma', disp: 'escritorio', prop: CF.propuestas[0].id }, visitas: {}, piezas: {}, propuestas: {}, banco: {}, cierre: { ranking: {}, respuestas: {} }, enviado: null });
  const leerLocal = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

  /* ---------- Cuentas (Supabase) ---------- */
  const SB = CF.supabase || {};
  S.conCuentas = !!(SB.url && SB.clave);
  S.sb = S.conCuentas && window.supabase && window.supabase.createClient ? window.supabase.createClient(SB.url, SB.clave, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
  S.usuario = null;   // usuario de Supabase
  S.perfil = null;    // { nombre, correo, organizacion, rol, activo }
  S.esAdmin = () => !!(S.perfil && S.perfil.rol === 'admin');
  S.esEquipo = () => !!(S.perfil && (S.perfil.rol === 'admin' || S.perfil.rol === 'equipo'));
  S.ROLES = { admin: 'Administrador', equipo: 'Equipo', cliente: 'Cliente' };

  let claveLocal = CF.clave;
  let D = Object.assign(VACIO(), (!S.conCuentas && leerLocal(claveLocal)) || {});
  S.d = D;

  let guardarT, nubeT;
  S.nube = { estado: 'ok', pendiente: false };
  S.guardar = function () {
    D.actualizado = new Date().toISOString();
    clearTimeout(guardarT);
    guardarT = setTimeout(() => { try { localStorage.setItem(claveLocal, JSON.stringify(D)); } catch (e) {} }, 120);
    if (S.sb && S.usuario) { S.nube.pendiente = true; clearTimeout(nubeT); nubeT = setTimeout(() => S.subir(), 1800); estadoNube('pendiente'); }
    document.dispatchEvent(new CustomEvent('sala:cambio'));
  };
  window.addEventListener('beforeunload', (e) => {
    try { localStorage.setItem(claveLocal, JSON.stringify(D)); } catch (er) {}
    if (S.nube.pendiente) { S.subir(); e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.nube.pendiente) S.subir(); });

  function estadoNube(e) {
    S.nube.estado = e;
    document.querySelectorAll('[data-nube]').forEach((el) => {
      el.dataset.nube = e;
      el.title = { pendiente: 'Guardando…', subiendo: 'Guardando…', ok: 'Tus respuestas están guardadas', error: 'No se pudo guardar en línea; se guardan en este navegador y se reintenta' }[e] || '';
    });
  }
  let subiendo = null;
  S.subir = async function (extra = {}) {
    if (!S.sb || !S.usuario) return;
    clearTimeout(nubeT);
    if (subiendo) { await subiendo.catch(() => {}); }
    S.nube.pendiente = false;
    estadoNube('subiendo');
    const fila = Object.assign({ usuario: S.usuario.id, proyecto: CF.idProyecto || CF.clave, datos: D, progreso: S.porcentaje(), enviado: D.enviado || null }, extra);
    subiendo = S.sb.from('revision_respuestas').upsert(fila, { onConflict: 'usuario,proyecto' }).then(({ error }) => {
      if (error) throw error;
      estadoNube('ok');
    });
    try { await subiendo; return true; }
    catch (er) {
      console.warn('No se pudo guardar en Supabase', er);
      S.nube.pendiente = true;
      estadoNube('error');
      nubeT = setTimeout(() => S.subir(), 15000);
      return false;
    } finally { subiendo = null; }
  };

  const domListo = () => new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r()));
  const irAEntrar = (motivo) => {
    const aqui = location.pathname.split('/').pop() + location.search;
    location.replace('entrar.html?volver=' + encodeURIComponent(aqui || 'index.html') + (motivo ? '&motivo=' + motivo : ''));
    return new Promise(() => {}); // no sigue
  };
  function pantallaError(t) {
    document.body.innerHTML = `<main style="max-width:560px;margin:12vh auto;padding:24px;font:16px/1.5 system-ui,sans-serif;color:#4F0607"><h1 style="font:400 40px/1.05 Georgia,serif;margin:0 0 12px">No pudimos abrir la sala</h1><p>${t}</p><p style="margin-top:16px"><button onclick="location.reload()" style="font:600 15px system-ui;padding:10px 18px;border-radius:99px;border:1.5px solid #4F0607;background:#D3E25C;cursor:pointer">Intentar de nuevo</button></p></main>`;
    return new Promise(() => {});
  }

  // Espera la sesión y las respuestas guardadas antes de pintar cualquier página
  S.listo = (async () => {
    await domListo();
    if (!S.conCuentas) return;
    if (!S.sb) return pantallaError('No se pudo cargar el servicio de cuentas. Revisa tu conexión a internet y vuelve a intentarlo.');
    const { data: ses } = await S.sb.auth.getSession();
    if (!ses || !ses.session) return irAEntrar();
    S.usuario = ses.session.user;
    const { data: perfil, error: ep } = await S.sb.from('revision_perfiles').select('nombre, correo, organizacion, rol, activo').eq('id', S.usuario.id).maybeSingle();
    if (ep) return pantallaError('El servidor no respondió como esperábamos (' + S.esc(ep.message || ep.code || '') + '). Si acabas de configurar Supabase, revisa que hayas corrido el archivo revision.sql.');
    if (!perfil || !perfil.activo) { await S.sb.auth.signOut(); return irAEntrar('sin-acceso'); }
    S.perfil = perfil;
    const pide = (document.body.dataset.permiso || '').split(',').filter(Boolean);
    if (pide.length && !pide.includes(perfil.rol)) { location.replace('index.html'); return new Promise(() => {}); }
    // Respuestas: la copia más reciente entre este navegador y el servidor
    claveLocal = CF.clave + ':' + S.usuario.id;
    const local = leerLocal(claveLocal);
    const { data: fila } = await S.sb.from('revision_respuestas').select('datos, enviado, actualizado').eq('usuario', S.usuario.id).eq('proyecto', CF.idProyecto || CF.clave).maybeSingle();
    const remota = fila && fila.datos;
    const tLocal = local && local.actualizado ? Date.parse(local.actualizado) : 0;
    const tRemota = remota && remota.actualizado ? Date.parse(remota.actualizado) : 0;
    D = Object.assign(VACIO(), (tLocal > tRemota ? local : remota) || local || {});
    D.revisor = { nombre: perfil.nombre || perfil.correo, rol: perfil.organizacion || '', correo: perfil.correo, id: S.usuario.id, permiso: perfil.rol };
    S.d = D;
    if (tLocal > tRemota) S.guardar();
  })();

  S.salir = async function () {
    if (S.nube.pendiente) await S.subir();
    if (S.sb) await S.sb.auth.signOut();
    location.replace('entrar.html');
  };

  /* Llama a la función del servidor que administra usuarios */
  S.funcion = async function (cuerpo) {
    const { data, error } = await S.sb.functions.invoke(SB.funcion || 'revision-usuarios', { body: cuerpo });
    if (error) {
      let msg = error.message || 'No se pudo completar.';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch (e) {}
      if (/Failed to send|fetch/i.test(msg)) msg = 'No encontramos la función revision-usuarios en Supabase. Revisa que esté desplegada con ese nombre.';
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  };

  /* ---------- Acceso a datos ---------- */
  S.prop = (id) => CF.propuestas.find((p) => p.id === id);
  S.nombrePieza = (c) => (CF.piezas[c] || {}).nombre || c;
  S.evPieza = (p, c, crear) => { const k = p + ':' + c; if (!D.piezas[k] && crear) D.piezas[k] = {}; return D.piezas[k] || {}; };
  S.setPieza = (p, c, cambio) => { Object.assign(S.evPieza(p, c, true), cambio, { fecha: new Date().toISOString() }); S.guardar(); };
  S.evProp = (p, crear) => { if (!D.propuestas[p] && crear) D.propuestas[p] = { palabras: [], escalas: {} }; return D.propuestas[p] || { palabras: [], escalas: {} }; };
  S.setProp = (p, cambio) => { Object.assign(S.evProp(p, true), cambio); S.guardar(); };
  S.evBanco = (c, crear) => { if (!D.banco[c] && crear) D.banco[c] = { fav: null, sirve: [], nova: [], comentario: '' }; return D.banco[c] || { fav: null, sirve: [], nova: [], comentario: '' }; };
  S.setBanco = (c, cambio) => { Object.assign(S.evBanco(c, true), cambio); S.guardar(); };
  S.hecha = (ev) => !!(ev && (ev.estrellas || ev.reaccion || (ev.comentario && ev.comentario.trim())));

  /* ---------- Tiempo y visitas ---------- */
  S.visita = function (p, disp) {
    const v = D.visitas[p] || (D.visitas[p] = { segundos: 0, escritorio: false, movil: false, primera: new Date().toISOString() });
    v[disp] = true;
    S.guardar();
  };
  S.sumarTiempo = function (p, s) { const v = D.visitas[p]; if (v) { v.segundos += s; S.guardar(); } };
  // Diagnóstico de navegación por propuesta
  S.nav = function (p) {
    D.navegacion = D.navegacion || {};
    return D.navegacion[p] || (D.navegacion[p] = { visitas: 0, seg: { escritorio: 0, movil: 0 }, piezas: {}, profundidad: { escritorio: 0, movil: 0 }, paletas: {}, clics: [], primera: new Date().toISOString(), ultima: null });
  };

  /* ---------- Progreso ---------- */
  S.progreso = function () {
    const props = CF.propuestas.map((p) => {
      const ev = S.evProp(p.id);
      const hechas = p.piezas.filter((c) => S.hecha(S.evPieza(p.id, c))).length;
      return { id: p.id, impresion: (ev.palabras || []).length > 0 || !!ev.estrellas, hechas, total: p.piezas.length, visitada: !!D.visitas[p.id] };
    });
    const cats = CF.banco;
    const decididas = cats.filter((c) => S.bancoHecho(c)).length;
    const piezasHechas = props.reduce((a, b) => a + b.hechas, 0), piezasTotal = props.reduce((a, b) => a + b.total, 0);
    const rk = Object.keys(D.cierre.ranking || {}).length;
    return {
      props,
      recorrido: props.filter((p) => p.impresion).length, // de 3
      piezasHechas, piezasTotal,
      banco: decididas, bancoTotal: cats.length,
      cierre: rk >= CF.propuestas.length,
      enviado: !!D.enviado
    };
  };
  S.bancoHecho = function (cat) {
    const b = D.banco[cat.id];
    if (!b) return false;
    if (cat.tipo === 'propias') return Object.keys(b.propias || {}).length >= S.piezasPropias().length;
    return !!b.fav;
  };
  S.piezasPropias = function () {
    const out = [];
    CF.propuestas.forEach((p) => p.piezas.forEach((c) => { if ((CF.piezas[c] || {}).propia) out.push({ p: p.id, c }); }));
    return out;
  };
  // Qué propuestas tienen una pieza
  S.quienTiene = (c) => CF.propuestas.filter((p) => p.piezas.includes(c)).map((p) => p.id);

  S.porcentaje = function () {
    const pr = S.progreso();
    const total = pr.piezasTotal + pr.bancoTotal + CF.propuestas.length + 1;
    const hecho = pr.piezasHechas + pr.banco + pr.recorrido + (pr.cierre ? 1 : 0);
    return Math.round((hecho / total) * 100);
  };

  /* ---------- Combinación elegida ---------- */
  S.combinacion = function () {
    const piezas = [];
    const usados = [];
    CF.banco.filter((c) => c.tipo === 'pieza').forEach((cat) => {
      const b = D.banco[cat.id];
      let p = b && b.fav, origen = 'elegida';
      if (!p) { p = S.mejorEnRecorrido(cat.id); origen = p ? 'recorrido' : null; }
      if (!p) { p = S.quienTiene(cat.id)[0]; origen = 'provisional'; }
      piezas.push({ c: cat.id, p, origen });
    });
    const pr = (D.banco.propias || {}).propias || {};
    S.piezasPropias().forEach((x) => { if (pr[x.p + ':' + x.c] === 'si') piezas.push({ c: x.c, p: x.p, origen: 'elegida' }); });
    const tipo = (D.banco.tipografia || {}).fav || (piezas.find((x) => x.c === 'hero') || {}).p;
    const pal = (D.banco.paleta || {}).fav || D.prefs.pal || 'leemialma';
    return { piezas, tipo, pal };
  };
  S.mejorEnRecorrido = function (c) {
    let mejor = null, max = -9;
    CF.propuestas.forEach((p) => {
      const ev = S.evPieza(p.id, c);
      if (!S.hecha(ev)) return;
      const r = CF.reacciones.find((x) => x.id === ev.reaccion);
      const v = (ev.estrellas || 3) + (r ? r.valor : 0);
      if (v > max) { max = v; mejor = p.id; }
    });
    return mejor;
  };
  S.urlMezcla = function (comb, extra = '') {
    comb = comb || S.combinacion();
    return `lienzo.html?mix=${comb.piezas.map((x) => x.p + ':' + x.c).join(',')}&pal=${comb.pal}${comb.tipo ? '&tipo=' + comb.tipo : ''}${extra}`;
  };

  /* ---------- Lectura: lo que le gusta y lo que no ---------- */
  S.lectura = function (datos) {
    const d = datos || D;
    const gusta = [], noGusta = [], dudas = [];
    Object.entries(d.piezas || {}).forEach(([k, ev]) => {
      const [p, c] = k.split(':');
      const r = CF.reacciones.find((x) => x.id === ev.reaccion);
      const it = { p, c, ev };
      if ((ev.estrellas >= 4) || (r && r.valor >= 1 && !(ev.estrellas && ev.estrellas <= 2))) gusta.push(it);
      else if ((ev.estrellas && ev.estrellas <= 2) || ev.reaccion === 'no') noGusta.push(it);
      if (ev.reaccion === 'duda') dudas.push(it);
    });
    const puntaje = (x) => (x.ev.estrellas || 3) + ((CF.reacciones.find((r) => r.id === x.ev.reaccion) || {}).valor || 0);
    gusta.sort((a, b) => puntaje(b) - puntaje(a));
    noGusta.sort((a, b) => puntaje(a) - puntaje(b));
    // aspectos más mencionados
    const asp = { gusta: {}, cambiar: {} };
    Object.values(d.piezas || {}).forEach((ev) => {
      (ev.gusta || []).forEach((a) => (asp.gusta[a] = (asp.gusta[a] || 0) + 1));
      (ev.cambiar || []).forEach((a) => (asp.cambiar[a] = (asp.cambiar[a] || 0) + 1));
    });
    return { gusta, noGusta, dudas, asp };
  };

  /* ---------- Exportar ---------- */
  S.exportar = function () {
    const comb = S.combinacion();
    return Object.assign(JSON.parse(JSON.stringify(D)), { combinacion: comb, exportado: new Date().toISOString(), herramienta: 'Sala de revisión · ' + CF.proyecto });
  };
  S.descargar = function (nombre, contenido, tipo = 'application/json') {
    const blob = new Blob([contenido], { type: tipo + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  S.archivoNombre = function () {
    const n = (D.revisor.nombre || 'revision').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    return `leemialma-revision-${n}-${new Date().toISOString().slice(0, 10)}.json`;
  };
  S.textoResumen = function () {
    const L = S.lectura(), comb = S.combinacion();
    const r = [];
    r.push(`Revisión de propuestas · ${CF.proyecto}`);
    r.push(`Revisa: ${D.revisor.nombre || 'sin nombre'}${D.revisor.rol ? ' (' + D.revisor.rol + ')' : ''}`);
    const rk = Object.entries(D.cierre.ranking || {}).sort((a, b) => a[1] - b[1]).map(([p]) => S.prop(p).nombre);
    if (rk.length) r.push(`Orden de preferencia: ${rk.join(' > ')}`);
    CF.propuestas.forEach((p) => { const ev = S.evProp(p.id); if ((ev.palabras || []).length || ev.estrellas) r.push(`${p.nombre}: ${ev.estrellas ? ev.estrellas + '/5' : ''} ${(ev.palabras || []).join(', ')}`.trim()); });
    if (L.gusta.length) r.push('Le gusta: ' + L.gusta.slice(0, 6).map((x) => `${S.nombrePieza(x.c)} de ${S.prop(x.p).nombre}`).join('; '));
    if (L.noGusta.length) r.push('No le convence: ' + L.noGusta.slice(0, 6).map((x) => `${S.nombrePieza(x.c)} de ${S.prop(x.p).nombre}`).join('; '));
    r.push('Su combinación: ' + comb.piezas.map((x) => `${S.nombrePieza(x.c)} → ${S.prop(x.p).nombre}`).join('; '));
    r.push(`Paleta: ${(CF.paletas.find((x) => x.id === comb.pal) || {}).nombre}. Letra: ${comb.tipo ? S.prop(comb.tipo).nombre : '—'}`);
    CF.preguntasFinales.forEach((q) => { const t = (D.cierre.respuestas || {})[q.id]; if (t) r.push(`${q.texto} ${t}`); });
    return r.join('\n');
  };
  // Marca que la persona terminó y sube todo de una vez
  S.enviarServidor = async function () {
    if (!S.sb || !S.usuario) throw new Error('sin servidor');
    D.enviado = new Date().toISOString();
    try { localStorage.setItem(claveLocal, JSON.stringify(D)); } catch (e) {}
    const ok = await S.subir({ enviado: D.enviado });
    if (!ok) { D.enviado = null; throw new Error('No se pudo guardar en el servidor'); }
  };

  /* ---------- Interfaz común ---------- */
  S.esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ICS = {
    atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>', flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    escritorio: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>', movil: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    panel: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M15 4.5v15"/>', cerrar: '<path d="M6 6l12 12M18 6 6 18"/>', lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8v6M8 11h6"/>',
    abrir: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', correo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', imprimir: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>',
    ojo: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', ojoNo: '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.6 7.6C4 9.3 2.5 12 2.5 12S6 18 12 18c1.6 0 3-.4 4.2-1"/>',
    estrella: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor" stroke="none"/>', subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'
  };
  S.ic = (n, t = 18, g = 1.8) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICS[n] || ''}</svg>`;
  S.logo = () => '<span class="logo" aria-hidden="true"><b>Lee</b><i>ALMA</i></span>';
  S.sw = (pal) => `<span class="sw">${pal.sw.slice(0, 5).map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;

  let avisoT;
  S.aviso = function (t) {
    let el = document.querySelector('.aviso');
    if (!el) { el = document.createElement('div'); el.className = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), 2600);
  };

  S.cabecera = function (activa) {
    const pr = S.progreso();
    const pasos = [
      ['inicio', 'index.html', 'Inicio', null],
      ['propuestas', 'visor.html', 'Propuestas', pr.recorrido === CF.propuestas.length],
      ['banco', 'banco.html', 'Banco de componentes', pr.banco === pr.bancoTotal],
      ['resumen', 'resumen.html', 'Cierre y envío', pr.enviado]
    ];
    const ini = (D.revisor.nombre || '?').trim().charAt(0).toUpperCase() || '?';
    const el = document.getElementById('cabecera');
    if (!el) return;
    el.className = 'cab';
    el.innerHTML = `<div class="cab-in">
<a class="cab-marca" href="index.html">${S.logo()}<span class="t"><b>Sala de revisión</b><span>${S.esc(CF.proyecto)} · ${S.esc(CF.ronda)}</span></span></a>
<nav class="pasos" aria-label="Pasos de la revisión">${pasos.map(([id, url, t, ok], i) => `<a href="${url}" class="${ok ? 'hecho' : ''}" ${id === activa ? 'aria-current="page"' : ''}><span class="n">${ok ? '✓' : i === 0 ? '⌂' : i}</span><span class="l">${t}</span></a>`).join('')}</nav>
<div class="quien-caja"><button class="quien" type="button" data-quien ${S.perfil ? 'aria-haspopup="true" aria-expanded="false"' : ''}><span class="av">${S.esc(ini)}${S.perfil ? `<i class="nube" data-nube="${S.nube.estado}"></i>` : ''}</span><span class="nom">${S.esc(D.revisor.nombre || 'Escribe tu nombre')}</span></button>
${S.perfil ? `<div class="quien-menu" role="menu"><p><b>${S.esc(S.perfil.nombre || S.perfil.correo)}</b><span>${S.esc(S.perfil.correo)}</span><span class="etq" style="margin-top:6px;align-self:flex-start">${S.ROLES[S.perfil.rol]}</span></p>
<p class="nube-txt"><i class="nube" data-nube="${S.nube.estado}"></i> Tus respuestas se guardan solas</p>
${S.esEquipo() ? `<a role="menuitem" href="resultados.html">${S.ic('ojo', 16)} Resultados</a>` : ''}${S.esAdmin() ? `<a role="menuitem" href="usuarios.html">${S.ic('panel', 16)} Usuarios</a>` : ''}
<button role="menuitem" type="button" data-salir>${S.ic('atras', 16)} Cerrar sesión</button></div>` : ''}</div>
</div>`;
    const chip = el.querySelector('[data-quien]');
    if (S.perfil) {
      const menu = el.querySelector('.quien-menu');
      chip.addEventListener('click', (e) => { e.stopPropagation(); const on = !menu.classList.contains('on'); menu.classList.toggle('on', on); chip.setAttribute('aria-expanded', String(on)); });
      document.addEventListener('click', (e) => { if (!e.target.closest('.quien-caja')) { menu.classList.remove('on'); chip.setAttribute('aria-expanded', 'false'); } });
      el.querySelector('[data-salir]').addEventListener('click', () => S.salir());
    } else chip.addEventListener('click', () => S.pedirNombre());
  };

  // Pestañas del panel de administración
  S.subnavAdmin = function (activa) {
    const t = [['evaluacion', 'resultados.html', 'Resultados de la evaluación'], ['navegacion', 'resultados.html#navegacion', 'Diagnóstico de navegación']];
    if (!S.conCuentas || S.esAdmin()) t.push(['usuarios', 'usuarios.html', 'Usuarios']);
    return `<nav class="seg no-imprimir" aria-label="Panel" style="align-self:flex-start;flex-wrap:wrap">${t.map(([id, url, txt]) => `<a href="${url}" style="display:inline-flex;align-items:center;min-height:38px;padding:0 16px;border-radius:999px;text-decoration:none;font:600 13.5px var(--f-ui);${id === activa ? 'background:#fff;color:var(--s-tinta);box-shadow:0 1px 3px rgba(79,6,7,.15)' : 'color:var(--s-suave)'}" ${id === activa ? 'aria-current="page"' : ''}>${txt}</a>`).join('')}</nav>`;
  };

  S.pedirNombre = function (alGuardar) {
    let m = document.getElementById('modal-quien');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal'; m.id = 'modal-quien';
      m.innerHTML = `<div class="modal-caja" role="dialog" aria-modal="true" aria-labelledby="mq-t">
<p class="ceja">Antes de empezar</p><h2 id="mq-t" class="disp" style="font-size:40px">¿Quién revisa?</h2>
<p class="suave">Tu nombre acompaña tus respuestas para que sepamos de quién es cada comentario. Si revisan varias personas, cada una usa su propio navegador.</p>
<label class="campo">Tu nombre<input type="text" id="mq-n" autocomplete="name" placeholder="Por ejemplo, Natalia"></label>
<label class="campo"><span>Tu papel en Lee mi alma <span class="suave" style="font-weight:400">(opcional)</span></span><input type="text" id="mq-r" placeholder="Fundadora, coordinadora del club en inglés…"></label>
<div style="display:flex;gap:10px;justify-content:flex-end"><button class="bt fantasma" type="button" data-c>Ahora no</button><button class="bt lleno" type="button" data-g>Guardar</button></div></div>`;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-c]')) m.classList.remove('on'); });
      m.querySelector('[data-g]').addEventListener('click', () => {
        D.revisor.nombre = m.querySelector('#mq-n').value.trim();
        D.revisor.rol = m.querySelector('#mq-r').value.trim();
        S.guardar(); m.classList.remove('on');
        S.cabecera(document.body.dataset.pagina);
        if (m._cb) m._cb();
      });
      m.addEventListener('keydown', (e) => { if (e.key === 'Escape') m.classList.remove('on'); if (e.key === 'Enter' && e.target.tagName === 'INPUT') m.querySelector('[data-g]').click(); });
    }
    m._cb = alGuardar;
    m.querySelector('#mq-n').value = D.revisor.nombre || '';
    m.querySelector('#mq-r').value = D.revisor.rol || '';
    m.classList.add('on');
    setTimeout(() => m.querySelector('#mq-n').focus(), 50);
  };

  /* Ajusta un iframe a un ancho de diseño y lo escala a su caja */
  S.encajar = function (caja, iframe, ancho, alto) {
    const w = caja.clientWidth;
    const s = Math.min(1, w / ancho);
    iframe.style.width = ancho + 'px';
    if (alto) iframe.style.height = alto + 'px';
    iframe.style.transform = `scale(${s})`;
    return s;
  };
})();
