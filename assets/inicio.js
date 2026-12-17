SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG, D = S.d;
  document.querySelector('[data-ronda]').textContent = CF.ronda;

  function siguiente() {
    const pr = S.progreso();
    const pend = pr.props.find((p) => !p.impresion || p.hechas < p.total);
    if (pr.recorrido < CF.propuestas.length || pend) return { url: 'visor.html?p=' + (pend ? pend.id : CF.propuestas[0].id), t: pr.recorrido || pr.piezasHechas ? 'Seguir con las propuestas' : 'Empezar el recorrido' };
    if (pr.banco < pr.bancoTotal) return { url: 'banco.html', t: 'Seguir en el banco de componentes' };
    return { url: 'resumen.html', t: pr.enviado ? 'Ver mi resumen' : 'Cerrar y enviar' };
  }

  function pintar() {
    S.cabecera('inicio');
    const pr = S.progreso(), sg = siguiente();
    const total = pr.piezasTotal + pr.bancoTotal + CF.propuestas.length + 1;
    const hecho = pr.piezasHechas + pr.banco + pr.recorrido + (pr.cierre ? 1 : 0);
    const pct = S.porcentaje();
    document.getElementById('quien').innerHTML = D.revisor.nombre
      ? `<p class="ceja">Tu revisión</p><p class="disp" style="font-size:38px">Hola, ${S.esc(D.revisor.nombre.split(' ')[0])}.</p>
<p class="suave">${pct === 0 ? 'Todavía no empiezas. El recorrido arranca por Superr.' : pct >= 100 ? 'Terminaste. Gracias por tu tiempo.' : `Llevas el ${pct} % de la revisión.`}</p>
<div class="barra-prog"><i style="width:${pct}%"></i></div>
<a class="bt lima" href="${sg.url}">${sg.t} ${S.ic('flecha')}</a>
<button class="enl" type="button" style="border:0;background:none;padding:0;cursor:pointer;align-self:flex-start;font-size:13px" data-cambiar>No soy ${S.esc(D.revisor.nombre.split(' ')[0])}${S.perfil ? ': cerrar sesión' : ''}</button>${S.perfil ? `<p class="suave" style="font-size:13px">Tus respuestas se guardan solas en tu cuenta: puedes seguir desde otro computador o desde el celular.</p>` : ''}`
      : `<p class="ceja">Para empezar</p><p class="disp" style="font-size:34px">¿Quién revisa?</p>
<label class="campo">Tu nombre<input type="text" id="q-n" autocomplete="name" placeholder="Escribe tu nombre"></label>
<label class="campo"><span>Tu papel <span class="suave" style="font-weight:400">(opcional)</span></span><input type="text" id="q-r" placeholder="Fundadora, coordinador…"></label>
<button class="bt lima" type="button" data-empezar>Empezar el recorrido ${S.ic('flecha')}</button>`;
    const q = document.getElementById('quien');
    const emp = q.querySelector('[data-empezar]');
    if (emp) emp.addEventListener('click', () => {
      D.revisor.nombre = q.querySelector('#q-n').value.trim();
      D.revisor.rol = q.querySelector('#q-r').value.trim();
      S.guardar();
      location.href = 'visor.html?p=' + CF.propuestas[0].id;
    });
    const cam = q.querySelector('[data-cambiar]');
    if (cam) cam.addEventListener('click', () => (S.perfil ? S.salir() : S.pedirNombre(pintar)));

    const pasos = [
      { n: 1, t: 'Recorre las propuestas', d: 'Mira cada una completa, en computador y en celular. Anota tu primera impresión con tres palabras.', url: 'visor.html', est: `${pr.recorrido} de ${CF.propuestas.length} propuestas`, ok: pr.recorrido === CF.propuestas.length },
      { n: 2, t: 'Evalúa las piezas', d: 'Activa «Evaluar» y califica el menú, el módulo principal, los clubes, el formulario…', url: 'visor.html', est: `${pr.piezasHechas} de ${pr.piezasTotal} piezas`, ok: pr.piezasHechas === pr.piezasTotal },
      { n: 3, t: 'Elige en el banco', d: 'Compara las versiones de cada pieza una al lado de la otra y escoge tu favorita. Al final ves tu combinación.', url: 'banco.html', est: `${pr.banco} de ${pr.bancoTotal} decisiones`, ok: pr.banco === pr.bancoTotal },
      { n: 4, t: 'Cierra y envía', d: 'Ordena las propuestas, responde tres preguntas y envíanos tus respuestas.', url: 'resumen.html', est: pr.enviado ? 'Enviado' : pr.cierre ? 'Listo para enviar' : 'Pendiente', ok: pr.enviado }
    ];
    const actual = pasos.find((p) => !p.ok);
    document.getElementById('metodo').innerHTML = pasos.map((p) => `<a class="paso${p === actual ? ' actual' : ''}" href="${p.url}"><span class="num">${p.n}</span><h3>${p.t}</h3><p>${p.d}</p><span class="est"><span class="etq ${p.ok ? 'ok' : ''}">${p.ok ? '✓ ' : ''}${p.est}</span></span></a>`).join('');

    document.getElementById('props').innerHTML = CF.propuestas.map((p) => {
      const x = pr.props.find((y) => y.id === p.id);
      const ev = S.evProp(p.id);
      return `<a class="prop-card" href="visor.html?p=${p.id}">
<div class="prop-mini" data-mini="${p.id}"><iframe src="lienzo.html?p=${p.id}&c=nav,hero&pal=leemialma" title="Vista previa de ${p.nombre}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>
<div class="prop-cuerpo"><div style="display:flex;align-items:center;gap:10px"><span class="punto" style="background:${p.color}"></span><h3>${p.nombre}</h3></div>
<p class="lema">«${p.lema}»</p><p style="font-size:14px">${p.resumen}</p>
<dl class="prop-datos"><dt>Letra</dt><dd>${p.letra}</dd><dt>Menú</dt><dd>${p.menu}</dd></dl>
<div class="prop-pie"><span class="etq ${x.hechas === x.total ? 'ok' : ''}">${x.hechas} de ${x.total} piezas${(ev.palabras || []).length ? ' · ' + ev.palabras.slice(0, 2).join(', ').toLowerCase() : ''}</span><span class="bt chico">Abrir ${S.ic('flecha', 16)}</span></div></div></a>`;
    }).join('');
    ajustarMinis();
  }
  function ajustarMinis() {
    document.querySelectorAll('[data-mini]').forEach((c) => {
      const f = c.querySelector('iframe');
      const s = c.clientWidth / 1440;
      f.style.transform = `scale(${s})`;
      f.style.height = Math.ceil(c.clientHeight / s) + 'px';
    });
  }
  window.addEventListener('resize', ajustarMinis);
  pintar();
});
