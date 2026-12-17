/* ============================================================
   Administración de usuarios de la sala (solo administradores)
   Crear cuentas, cambiar permisos, desactivar, dar una nueva
   contraseña y borrar. Muestra el avance de cada persona.
   ============================================================ */
SALA.listo.then(function () {
  const S = window.SALA, CF = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  if (!S.sb || !S.perfil) {
    $('main').innerHTML = `<section><p class="ceja">Administración</p><h1 class="disp" style="margin-top:12px">Usuarios</h1><p style="margin-top:14px;max-width:620px">La sala está funcionando sin cuentas. Para crear usuarios, configura Supabase en <code>datos/config.js</code> siguiendo <code>supabase/INSTALAR.md</code>.</p></section>`;
    S.cabecera('');
    return;
  }
  let usuarios = [], avance = {}, invitacion = null, cargando = true, errorCarga = '';

  const PERMISOS = {
    cliente: { t: 'Cliente', d: 'Recorre las propuestas, las evalúa y vota. Solo ve sus propias respuestas.' },
    equipo: { t: 'Equipo', d: 'Hace lo mismo que un cliente y además ve los resultados de todas las personas.' },
    admin: { t: 'Administrador', d: 'Todo lo anterior, y además crea usuarios, cambia permisos y contraseñas.' }
  };
  const PALABRAS = ['lima', 'vino', 'rosa', 'libro', 'club', 'cuaderno', 'lectura', 'alma', 'pagina', 'tinto', 'hoja', 'verso', 'mesa', 'nota'];
  function claveNueva() {
    const r = new Uint32Array(3); crypto.getRandomValues(r);
    const a = PALABRAS[r[0] % PALABRAS.length], b = PALABRAS[r[1] % PALABRAS.length];
    return a.charAt(0).toUpperCase() + a.slice(1) + '-' + b + '-' + String(1000 + (r[2] % 9000));
  }
  const fecha = (t) => (t ? new Date(t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');
  const urlSala = () => location.href.replace(/[^/]*$/, '') + 'entrar.html';

  async function cargar() {
    cargando = true; pintar();
    const [p, r] = await Promise.all([
      S.sb.from('revision_perfiles').select('id, correo, nombre, organizacion, rol, activo, creado').order('creado', { ascending: true }),
      S.sb.from('revision_respuestas').select('usuario, progreso, enviado, actualizado').eq('proyecto', CF.idProyecto || CF.clave)
    ]);
    cargando = false;
    errorCarga = p.error ? p.error.message : r.error ? r.error.message : '';
    usuarios = p.data || [];
    avance = {}; (r.data || []).forEach((x) => (avance[x.usuario] = x));
    pintar();
  }

  function textoInvitacion(inv) {
    return `Hola${inv.nombre ? ', ' + inv.nombre.split(' ')[0] : ''}:\n\nTe comparto la sala de revisión del nuevo sitio de ${CF.proyecto}. Ahí puedes recorrer las tres propuestas de diseño y contarme qué te gusta y qué no.\n\nEntra aquí: ${urlSala()}\nCorreo: ${inv.correo}\nContraseña: ${inv.clave}\n\nToma entre 30 y 45 minutos y puedes hacerlo por partes: tus respuestas se guardan solas.\n\n${CF.contacto.nombre}`;
  }

  function pintar() {
    S.cabecera('');
    const yo = S.usuario.id;
    $('main').innerHTML = `
<section><p class="ceja">Panel de ${S.esc(CF.contacto.nombre)} · ${S.esc(CF.proyecto)} · ${S.esc(CF.ronda)}</p><h1 class="disp" style="margin-top:12px">Usuarios</h1></section>
${S.subnavAdmin('usuarios')}
<section><p style="font-size:17px;max-width:680px">Crea una cuenta por persona. Le asignas un correo y una contraseña, y le mandas la invitación por correo o WhatsApp. Así sabes quién calificó qué.</p></section>

<div class="permisos">${Object.entries(PERMISOS).map(([k, v]) => `<div class="tarjeta"><p class="etq ${k === 'admin' ? 'lima' : k === 'equipo' ? 'ok' : ''}" style="margin-bottom:8px">${v.t}</p><p style="font-size:14px">${v.d}</p></div>`).join('')}</div>

<section class="tarjeta" style="display:flex;flex-direction:column;gap:14px"><h2 class="disp" style="font-size:32px">Crear un usuario</h2>
<form class="us-form" id="crear" novalidate autocomplete="off">
<label class="campo">Nombre<input type="text" name="nombre" placeholder="Natalia Restrepo" required></label>
<label class="campo">Correo<input type="email" name="correo" placeholder="natalia@correo.com" required autocomplete="off"></label>
<label class="campo"><span>Papel u organización <span class="suave" style="font-weight:400">(opcional)</span></span><input type="text" name="organizacion" placeholder="Fundadora de Lee mi alma"></label>
<label class="campo">Permiso<select name="rol">${Object.entries(PERMISOS).map(([k, v]) => `<option value="${k}" ${k === 'cliente' ? 'selected' : ''}>${v.t}</option>`).join('')}</select></label>
<label class="campo">Contraseña<span class="clave-fila"><input type="text" name="clave" value="${claveNueva()}" required minlength="8" autocomplete="new-password"><button class="bt chico" type="button" data-otra title="Generar otra">↻</button></span></label>
<button class="bt lleno" type="submit" style="min-height:44px" data-btn-crear>Crear usuario</button>
</form>
<div class="error-caja" id="err-crear" role="alert"></div></section>

${invitacion ? `<section class="tarjeta" style="display:flex;flex-direction:column;gap:12px;border:1.5px solid var(--s-tinta);box-shadow:3px 3px 0 var(--s-lima)"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2 class="disp" style="font-size:30px">${invitacion.nueva ? 'Nueva contraseña lista' : 'Usuario creado'}: envíale esto</h2><button class="bt chico fantasma" type="button" data-cerrar-inv>${S.ic('cerrar', 15)} Cerrar</button></div>
<p class="suave" style="font-size:13.5px">Esta es la única vez que verás la contraseña. Cópiala ahora; si se pierde, genera otra desde la lista.</p>
<div class="invitacion" id="inv-txt">${S.esc(textoInvitacion(invitacion))}</div>
<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="bt lima" type="button" data-copiar-inv>${S.ic('copiar', 16)} Copiar</button>
<a class="bt" href="mailto:${encodeURIComponent(invitacion.correo)}?subject=${encodeURIComponent('Sala de revisión · ' + CF.proyecto)}&body=${encodeURIComponent(textoInvitacion(invitacion))}">${S.ic('correo', 16)} Abrir en el correo</a>
<a class="bt" href="https://wa.me/?text=${encodeURIComponent(textoInvitacion(invitacion))}" target="_blank" rel="noopener">WhatsApp</a></div></section>` : ''}

<section style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap"><h2 class="disp" style="font-size:40px">Personas con acceso <span class="suave" style="font-size:24px">${usuarios.length}</span></h2><button class="bt chico" type="button" data-recargar>${S.ic('subir', 15)} Actualizar</button></div>
${errorCarga ? `<div class="error-caja">${S.esc(errorCarga)}</div>` : ''}
${cargando ? '<p class="suave">Cargando…</p>' : `<div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Persona</th><th>Permiso</th><th>Avance en esta ronda</th><th>Última vez</th><th>Estado</th><th></th></tr></thead><tbody>
${usuarios.map((u) => { const a = avance[u.id] || {}; const esYo = u.id === yo; return `<tr data-id="${u.id}" style="${u.activo ? '' : 'opacity:.55'}">
<td><b>${S.esc(u.nombre || '—')}</b>${esYo ? ' <span class="etq">tú</span>' : ''}<br><span class="suave">${S.esc(u.correo)}</span>${u.organizacion ? `<br><span class="suave" style="font-size:12.5px">${S.esc(u.organizacion)}</span>` : ''}</td>
<td><select data-rol ${esYo ? 'disabled title="No puedes cambiar tu propio permiso"' : ''} aria-label="Permiso de ${S.esc(u.nombre || u.correo)}">${Object.entries(PERMISOS).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.t}</option>`).join('')}</select></td>
<td>${a.progreso != null ? `<span class="mini-barra"><i style="width:${a.progreso}%"></i></span>${a.progreso} %` : '<span class="suave">No ha entrado</span>'}${a.enviado ? '<br><span class="etq ok" style="margin-top:4px">✓ Terminó</span>' : ''}${a.progreso != null ? `<br><a class="enl" style="font-size:12.5px" href="resultados.html?persona=${u.id}">ver sus respuestas</a> · <a class="enl" style="font-size:12.5px" href="resultados.html?persona=${u.id}#navegacion">su navegación</a>` : ''}</td>
<td>${fecha(a.actualizado)}</td>
<td><button class="bt chico ${u.activo ? '' : 'lleno'}" type="button" data-activo ${esYo ? 'disabled' : ''}>${u.activo ? 'Activo' : 'Desactivado'}</button></td>
<td style="white-space:nowrap"><button class="bt chico fantasma" type="button" data-clave>Nueva contraseña</button>${esYo ? '' : `<button class="bt chico fantasma" type="button" data-borrar style="color:var(--s-naranjaf)">Borrar</button>`}</td></tr>`; }).join('') || '<tr><td colspan="6" class="suave">Todavía no hay usuarios.</td></tr>'}
</tbody></table></div>`}
<p class="suave" style="font-size:13px">«Desactivado» le cierra la entrada sin borrar sus respuestas. «Borrar» quita la cuenta y sus respuestas de la sala.</p></section>`;
  }

  function confirmar(titulo, texto, boton) {
    return new Promise((r) => {
      const m = $('confirmar');
      $('cf-t').textContent = titulo; $('cf-p').textContent = texto;
      m.querySelector('[data-si]').textContent = boton;
      m.classList.add('on');
      const fin = (v) => { m.classList.remove('on'); m.onclick = null; r(v); };
      m.onclick = (e) => { if (e.target.closest('[data-si]')) fin(true); else if (e.target.closest('[data-no]') || e.target === m) fin(false); };
    });
  }
  const filaDe = (el) => usuarios.find((u) => u.id === el.closest('tr').dataset.id);

  $('main').addEventListener('submit', async (e) => {
    if (e.target.id !== 'crear') return;
    e.preventDefault();
    const f = e.target, err = $('err-crear');
    const datos = { accion: 'crear', nombre: f.nombre.value.trim(), correo: f.correo.value.trim().toLowerCase(), organizacion: f.organizacion.value.trim(), rol: f.rol.value, clave: f.clave.value.trim() };
    if (!datos.nombre || !/^\S+@\S+\.\S+$/.test(datos.correo)) { err.textContent = 'Escribe el nombre y un correo válido.'; return; }
    if (datos.clave.length < 8) { err.textContent = 'La contraseña debe tener al menos 8 caracteres.'; return; }
    const b = f.querySelector('[data-btn-crear]'); b.disabled = true; b.textContent = 'Creando…'; err.textContent = '';
    try {
      await S.funcion(datos);
      invitacion = { nombre: datos.nombre, correo: datos.correo, clave: datos.clave };
      S.aviso('Usuario creado.');
      await cargar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (er) { err.textContent = er.message; b.disabled = false; b.textContent = 'Crear usuario'; }
  });

  $('main').addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-otra]')) { t.closest('form').clave.value = claveNueva(); return; }
    if (t.closest('[data-cerrar-inv]')) { invitacion = null; pintar(); return; }
    if (t.closest('[data-recargar]')) { cargar(); return; }
    if (t.closest('[data-copiar-inv]')) {
      try { await navigator.clipboard.writeText(textoInvitacion(invitacion)); S.aviso('Invitación copiada.'); } catch (er) { S.aviso('No pude copiar: selecciona el texto y cópialo a mano.'); }
      return;
    }
    if (t.closest('[data-activo]')) {
      const u = filaDe(t);
      const { error } = await S.sb.from('revision_perfiles').update({ activo: !u.activo }).eq('id', u.id);
      if (error) S.aviso('No se pudo cambiar: ' + error.message); else { S.aviso(u.activo ? 'Cuenta desactivada.' : 'Cuenta activada.'); cargar(); }
      return;
    }
    if (t.closest('[data-clave]')) {
      const u = filaDe(t);
      if (!(await confirmar('Nueva contraseña', `Se le asigna una contraseña nueva a ${u.nombre || u.correo}. La anterior deja de funcionar.`, 'Generar contraseña'))) return;
      const clave = claveNueva();
      try { await S.funcion({ accion: 'clave', id: u.id, clave }); invitacion = { nombre: u.nombre, correo: u.correo, clave, nueva: true }; pintar(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (er) { S.aviso(er.message); }
      return;
    }
    if (t.closest('[data-borrar]')) {
      const u = filaDe(t);
      if (!(await confirmar('¿Borrar este usuario?', `Se borran la cuenta de ${u.nombre || u.correo} y todas sus respuestas en la sala. No se puede deshacer. Si solo quieres quitarle la entrada, mejor desactívalo.`, 'Borrar para siempre'))) return;
      try { await S.funcion({ accion: 'borrar', id: u.id }); S.aviso('Usuario borrado.'); cargar(); }
      catch (er) { S.aviso(er.message); }
    }
  });
  $('main').addEventListener('change', async (e) => {
    if (!e.target.matches('[data-rol]')) return;
    const u = filaDe(e.target);
    const { error } = await S.sb.from('revision_perfiles').update({ rol: e.target.value }).eq('id', u.id);
    if (error) { S.aviso('No se pudo cambiar el permiso: ' + error.message); cargar(); }
    else S.aviso(`${u.nombre || u.correo} ahora es ${PERMISOS[e.target.value].t.toLowerCase()}.`);
  });

  cargar();
});
