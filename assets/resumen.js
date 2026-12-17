/* ============================================================
   Cierre: orden de preferencia, preguntas finales, lectura
   automática de las respuestas y envío.
   ============================================================ */
SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG, D = S.d;
  const $ = (id) => document.getElementById(id);
  const conServidor = !!S.perfil;

  function pendientes() {
    const pr = S.progreso(), out = [];
    pr.props.forEach((p) => {
      const n = S.prop(p.id).nombre;
      if (!p.impresion) out.push(`<a class="enl" href="visor.html?p=${p.id}">Primera impresión de ${n}</a>`);
      if (p.hechas < p.total) out.push(`<a class="enl" href="visor.html?p=${p.id}">${p.total - p.hechas} ${p.total - p.hechas === 1 ? 'pieza' : 'piezas'} de ${n}</a>`);
    });
    CF.banco.forEach((c) => { if (!S.bancoHecho(c)) out.push(`<a class="enl" href="banco.html?c=${c.id}">${c.nombre || S.nombrePieza(c.id)} en el banco</a>`); });
    return out;
  }

  function item(x) {
    const p = S.prop(x.p), r = CF.reacciones.find((y) => y.id === x.ev.reaccion);
    return `<li class="item"><span class="punto" style="background:${p.color};margin-top:6px"></span><span style="flex:1"><b>${S.nombrePieza(x.c)}</b> de ${p.nombre}<br><span class="q">${x.ev.estrellas ? '★'.repeat(x.ev.estrellas) + ' ' : ''}${r ? r.emoji + ' ' + r.nombre : ''}${x.ev.comentario ? ' · «' + S.esc(x.ev.comentario.slice(0, 140)) + (x.ev.comentario.length > 140 ? '…' : '') + '»' : ''}</span></span></li>`;
  }

  function pintar() {
    S.cabecera('resumen');
    const L = S.lectura(), comb = S.combinacion(), pend = pendientes();
    const rk = D.cierre.ranking || {};
    const asp = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="palabra">${k} <small>×${v}</small></span>`).join(' ') || '<span class="suave">Todavía nada</span>';
    $('main').innerHTML = `
<section><p class="ceja">Cierre y envío</p><h1 class="disp" style="margin-top:12px">Ya casi. <em style="color:var(--s-marca)">Cerremos.</em></h1>
<p style="font-size:17px;max-width:640px;margin-top:14px">Tres preguntas, un orden de preferencia y listo. Abajo verás lo que entendimos de tus respuestas; si algo no te representa, vuelve y cámbialo.</p></section>

${pend.length ? `<div class="nota-priv"><span style="font-size:20px" aria-hidden="true">⏳</span><div><b>Te quedó algo pendiente</b> (puedes enviar igual): ${pend.slice(0, 8).join(' · ')}${pend.length > 8 ? ` y ${pend.length - 8} más` : ''}.</div></div>` : ''}

<div class="res-g">
<section class="tarjeta" style="display:flex;flex-direction:column;gap:14px"><h2 class="disp" style="font-size:32px">Si tuvieras que escoger hoy</h2><p class="suave" style="font-size:14px">¿En qué orden pondrías las tres propuestas, como un todo?</p>
<div class="rank">${CF.propuestas.map((p) => `<div class="rank-f"><span class="punto" style="background:${p.color}"></span><b>${p.nombre}</b><span class="pos">${CF.propuestas.map((_, i) => `<button type="button" data-rank="${p.id}" data-pos="${i + 1}" aria-pressed="${rk[p.id] === i + 1}" aria-label="${p.nombre} en el puesto ${i + 1}">${i + 1}.º</button>`).join('')}</span></div>`).join('')}</div></section>
<section class="tarjeta" style="display:flex;flex-direction:column;gap:14px">${CF.preguntasFinales.map((q) => `<label class="campo">${q.texto}<span class="suave" style="font-weight:400;font-size:12.5px">${q.ayuda}</span><textarea data-preg="${q.id}" style="min-height:70px">${S.esc((D.cierre.respuestas || {})[q.id] || '')}</textarea></label>`).join('')}</section>
</div>

<section style="display:flex;flex-direction:column;gap:16px"><div class="sec-cab" style="margin:0"><div><p class="ceja">Lo que entendimos</p><h2 class="disp" style="margin-top:8px;font-size:44px">Tu revisión, en limpio</h2></div><button class="bt chico no-imprimir" type="button" data-imprimir>${S.ic('imprimir', 16)} Imprimir o guardar en PDF</button></div>
<div class="res-g">
<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">💚 Lo que más te gustó</h3><ul class="items">${L.gusta.slice(0, 8).map(item).join('') || '<li class="suave">Todavía no hay piezas con buena calificación.</li>'}</ul></div>
<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">✋ Lo que no te convenció</h3><ul class="items">${L.noGusta.slice(0, 8).map(item).join('') || '<li class="suave">Nada por ahora.</li>'}</ul>
${L.dudas.length ? `<h3 style="font:600 15px var(--f-ui);margin:14px 0 10px">🤔 Lo que te dejó dudas</h3><ul class="items">${L.dudas.map(item).join('')}</ul>` : ''}</div>
</div>
<div class="res-g">
<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">Lo que más te gusta, en general</h3><div class="chips">${asp(L.asp.gusta)}</div><h3 style="font:600 15px var(--f-ui);margin:14px 0 10px">Lo que más cambiarías</h3><div class="chips">${asp(L.asp.cambiar)}</div></div>
<div class="tarjeta"><h3 style="font:600 15px var(--f-ui);margin-bottom:10px">Cómo describiste cada propuesta</h3>${CF.propuestas.map((p) => { const ev = S.evProp(p.id); return `<p style="margin-bottom:8px"><span class="punto" style="background:${p.color}"></span> <b>${p.nombre}</b> ${ev.estrellas ? '<span style="color:var(--s-naranja)">' + '★'.repeat(ev.estrellas) + '</span>' : ''}<br><span class="suave">${(ev.palabras || []).join(', ') || 'sin palabras todavía'}</span></p>`; }).join('')}</div>
</div>
<div class="tarjeta"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><h3 style="font:600 15px var(--f-ui)">🧩 Tu combinación</h3><span><a class="enl" href="banco.html?c=combinacion">Verla</a> · <a class="enl" href="${S.urlMezcla(comb)}" target="_blank" rel="noopener">abrir en pestaña nueva</a></span></div>
<div class="mezcla-lista">${comb.piezas.map((x) => `<span class="etq" style="background:var(--s-blanco);border:1px solid var(--s-linea)"><span class="punto" style="background:${S.prop(x.p).color}"></span>${S.nombrePieza(x.c)}: ${S.prop(x.p).nombre}${x.origen !== 'elegida' ? ' <span class="suave">(sin elegir)</span>' : ''}</span>`).join('')}<span class="etq lima">Letra: ${comb.tipo ? S.prop(comb.tipo).nombre : '—'}</span><span class="etq lima">Paleta: ${(CF.paletas.find((p) => p.id === comb.pal) || {}).nombre}</span></div></div>
</section>

<section class="envio">
<div><p class="ceja" style="color:var(--s-rosa)">Último paso</p><h2 class="disp" style="margin-top:8px">${conServidor ? `Avísale a ${CF.contacto.nombre} que terminaste` : `Envíale tus respuestas a ${CF.contacto.nombre}`}</h2>
<p style="margin-top:12px;opacity:.92">${conServidor ? `Tus respuestas ya le llegan a ${CF.contacto.nombre} mientras avanzas. Cuando sientas que terminaste, márcalo aquí. Si después cambias algo, también le llega.` : `Descarga tu archivo de respuestas y adjúntalo en un correo a ${CF.contacto.correo}. El botón de correo te deja el mensaje escrito; solo falta adjuntar el archivo.`}</p>
${D.enviado ? `<p class="etq ok" style="margin-top:14px">✓ ${conServidor ? 'Marcaste que terminaste el' : 'Enviado el'} ${new Date(D.enviado).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' })}</p>` : ''}</div>
<div class="envio-acc">
${conServidor ? `<button class="bt lima" type="button" data-enviar>${S.ic('check', 16)} ${D.enviado ? 'Volver a avisar que terminé' : 'Terminé mi revisión'}</button>` : `<button class="bt lima" type="button" data-descargar>${S.ic('descarga', 16)} 1. Descargar mis respuestas</button><a class="bt" data-correo href="#">${S.ic('correo', 16)} 2. Escribir el correo</a>`}
<button class="bt" type="button" data-copiar>${S.ic('copiar', 16)} Copiar el resumen (para WhatsApp)</button>
${conServidor ? `<button class="bt fantasma" type="button" data-descargar style="color:var(--s-fondo)">${S.ic('descarga', 16)} Descargar una copia</button>` : ''}
</div>
</section>`;
    const correo = document.querySelector('[data-correo]');
    if (correo) {
      let cuerpo = S.textoResumen() + `\n\n(Adjunto el archivo ${S.archivoNombre()})`;
      if (cuerpo.length > 1700) cuerpo = cuerpo.slice(0, 1650) + '…\n\n(El detalle completo va en el archivo adjunto)';
      correo.href = `mailto:${CF.contacto.correo}?subject=${encodeURIComponent('Revisión de propuestas · ' + CF.proyecto + (D.revisor.nombre ? ' · ' + D.revisor.nombre : ''))}&body=${encodeURIComponent(cuerpo)}`;
    }
  }

  $('main').addEventListener('click', async (e) => {
    const t = e.target;
    const r = t.closest('[data-rank]');
    if (r) {
      const rk = D.cierre.ranking = D.cierre.ranking || {};
      const p = r.dataset.rank, pos = +r.dataset.pos;
      const otro = Object.keys(rk).find((k) => rk[k] === pos && k !== p);
      if (otro) { if (rk[p]) rk[otro] = rk[p]; else delete rk[otro]; }
      if (rk[p] === pos) delete rk[p]; else rk[p] = pos;
      S.guardar(); pintar(); return;
    }
    if (t.closest('[data-imprimir]')) { window.print(); return; }
    if (t.closest('[data-descargar]')) { S.descargar(S.archivoNombre(), JSON.stringify(S.exportar(), null, 2)); D.descargado = new Date().toISOString(); S.guardar(); S.aviso('Listo: el archivo quedó en tus descargas.'); return; }
    if (t.closest('[data-correo]')) { if (!D.descargado) S.aviso('Recuerda descargar primero el archivo para adjuntarlo.'); D.enviado = new Date().toISOString(); S.guardar(); setTimeout(pintar, 400); return; }
    if (t.closest('[data-copiar]')) {
      try { await navigator.clipboard.writeText(S.textoResumen()); S.aviso('Resumen copiado. Pégalo donde quieras.'); }
      catch (er) { S.aviso('No pude copiar automáticamente. Usa la opción de imprimir.'); }
      return;
    }
    const env = t.closest('[data-enviar]');
    if (env) {
      env.disabled = true; env.textContent = 'Enviando…';
      try { await S.enviarServidor(); S.aviso('¡Listo! Diego ya tiene tus respuestas. Gracias por tu tiempo.'); pintar(); }
      catch (er) { env.disabled = false; env.textContent = 'Intentar de nuevo'; S.aviso('No se pudo conectar con el servidor. Tus respuestas siguen guardadas aquí; intenta de nuevo en un momento o descarga el archivo.'); }
    }
  });
  $('main').addEventListener('input', (e) => {
    if (e.target.matches('[data-preg]')) { D.cierre.respuestas = D.cierre.respuestas || {}; D.cierre.respuestas[e.target.dataset.preg] = e.target.value; S.guardar(); }
  });
  pintar();
});
