/* ============================================================
   Propuesta Bookory · «una librería que se volvió comunidad»
   Adapta referentes/DESIGN-bookory.md: lienzo claro con
   superficies pastel, Sora, panel lateral que se oculta.
   ============================================================ */
(function () {
  const L = window.LMA, C = window.CONTENIDO;
  const ic = L.ic;
  const tonoLibro = { pollan: ['var(--comp3)', 'var(--tinta)'], meruane: ['var(--marca)', 'var(--sobre-marca)'], backman: ['var(--c2)', 'var(--sobre-marca)'], couto: ['var(--sec)', 'var(--tinta)'], wallace: ['var(--comp2)', 'var(--tinta)'], sosa: ['var(--c1)', 'var(--sobre-marca)'], thoreau: ['var(--c3)', 'var(--tinta)'], ackerman: ['var(--comp1)', 'var(--tinta)'], painter: ['var(--acento)', 'var(--tinta)'] };
  const cv = (id, o = {}) => {
    const l = C.libro(id), [bg, fg] = tonoLibro[id];
    const tag = o.href ? 'a' : 'span';
    return `<${tag} class="k-cv" ${o.href ? `href="#" data-ir="la ficha de «${l.titulo}»"` : 'aria-hidden="true"'} style="background:${bg};color:${fg};${o.estilo || ''}"><span class="d"></span><span class="tt">${l.titulo}</span><span class="au">${l.autor}</span></${tag}>`;
  };
  const pincel = (color, alto = 16, abajo = -7) => `<svg aria-hidden="true" viewBox="0 0 300 24" preserveAspectRatio="none" style="position:absolute;left:-2%;bottom:${abajo}px;width:104%;height:${alto}px;z-index:-1"><path d="M3 15C52 6 128 3 297 8l-2 8C190 12 104 14 6 21z" style="fill:${color}"/><path d="M40 19c60-4 120-5 220-3" fill="none" style="stroke:${color}" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>`;
  const punto = (c, t = 10) => `<span aria-hidden="true" style="width:${t}px;height:${t}px;flex:none;border-radius:50%;background:var(--${c});box-shadow:0 0 0 1px rgba(79,6,7,.25)"></span>`;
  const enlaces = [['inicio', 'Inicio', 1], ['cal', 'Encuentros'], ['album', 'Álbum de lecturas'], ['libro', 'Recomendados'], ['voto', 'Votaciones'], ['perfil', 'Mi perfil']];
  const cabSeccion = (id, t, boton, ir) => `<div class="k-cab"><h2 id="${id}" class="t36">${t}</h2><span aria-hidden="true" class="k-raya"></span><a class="k-pa" href="#" data-ir="${ir}">${boton}${ic('chev', 16, 2)}</a></div>`;

  const css = `
.p-bookory{--f-tit:'Sora',system-ui,sans-serif;--f-txt:'Sora',system-ui,sans-serif;--f-mano:'Sora',system-ui,sans-serif;--p-rosa:color-mix(in srgb,var(--sec) 24%,var(--superficie));--p-lit:color-mix(in srgb,var(--c1) 13%,var(--superficie));--p-eng:color-mix(in srgb,var(--c2) 11%,var(--superficie));--p-eco:color-mix(in srgb,var(--c3) 17%,var(--superficie));--p-lima:color-mix(in srgb,var(--acento) 32%,var(--superficie));--borde-campo:color-mix(in srgb,var(--tinta) 45%,transparent);font-family:var(--f-txt);color:var(--tinta);background:var(--superficie);font-size:16px;line-height:1.5}
body.fondo-bookory{background:var(--superficie)}
.p-bookory h1,.p-bookory h2,.p-bookory h3{font-family:var(--f-tit)}
.p-bookory .t36{font-weight:600;font-size:36px;line-height:44px;letter-spacing:-2px}
.p-bookory .cuerpo{font-weight:300;font-size:16px;line-height:26px;color:var(--suave)}
.p-bookory .ceja{font-weight:500;font-size:12px;line-height:20px;letter-spacing:.08em;text-transform:uppercase;color:var(--suave)}
.p-bookory .k-pa{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 28px;border-radius:50px;border:0;background:var(--marca);color:var(--sobre-marca);font:600 14px/18px var(--f-txt);text-decoration:none;cursor:pointer;transition:background 150ms cubic-bezier(.16,1,.3,1);flex:none}
.p-bookory .k-pa:hover{background:color-mix(in srgb,var(--marca) 82%,#000)}
.p-bookory .k-pa.mal{background:var(--linea);color:var(--suave);cursor:not-allowed}
.p-bookory .k-pb{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 28px;border-radius:50px;border:0;background:#FFFFFF;color:var(--tinta);font:700 14px/18px var(--f-txt);text-decoration:none;cursor:pointer}
.p-bookory .k-pb svg{color:var(--marca)}
.p-bookory .k-lk{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--marca);font:600 14px var(--f-txt);text-decoration:none}
.p-bookory .k-lk:hover{text-decoration:underline;text-underline-offset:4px}
.p-bookory .k-ib{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border-radius:50%;border:1px solid var(--linea);background:var(--superficie);color:var(--tinta);cursor:pointer;padding:0;text-decoration:none}
.p-bookory .k-ib:hover{background:var(--fondo)}
.p-bookory .k-ib[aria-current="page"]{background:var(--p-rosa);color:var(--marca);border-color:transparent}
.p-bookory a:focus-visible,.p-bookory button:focus-visible,.p-bookory input:focus-visible{outline:none;box-shadow:0 0 0 2px var(--superficie),0 0 0 4px var(--marca)}
.p-bookory .k-cv{position:relative;overflow:hidden;aspect-ratio:5/7;border-radius:15px;display:flex;flex-direction:column;justify-content:space-between;text-decoration:none;flex:none;padding:16px}
.p-bookory .k-cv .d{position:absolute;right:-22%;bottom:-16%;width:70%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.2)}
.p-bookory .k-cv .tt{position:relative;font-weight:600;line-height:1.15;letter-spacing:-.02em;font-size:17px}
.p-bookory .k-cv .au{position:relative;font-weight:400;letter-spacing:.02em;font-size:11px}
.p-bookory .k-in{max-width:1180px;margin:0 auto}
.p-bookory .k-cab{display:flex;align-items:center;gap:24px}
.p-bookory .k-cab h2{flex:none}
.p-bookory .k-raya{flex:1;height:1px;background:var(--linea)}
.p-bookory .k-pincel{position:relative;display:inline-block;z-index:0;white-space:nowrap}

/* Panel lateral */
.p-bookory.x-nav{flex:none;background:var(--superficie);z-index:30}
.x-pagina.lateral>.p-bookory.x-nav{position:sticky;top:0;align-self:flex-start;height:100vh}
.p-bookory .k-lat{height:100%;width:292px;padding:22px 18px 24px;border-right:1px solid var(--linea);display:flex;flex-direction:column;gap:18px;overflow-y:auto;transition:width .25s cubic-bezier(.16,1,.3,1)}
.p-bookory .k-lat-cab{display:flex;align-items:center;justify-content:space-between;gap:8px}
.p-bookory .k-marca{display:inline-flex;align-items:center;gap:10px;min-height:44px;text-decoration:none;color:var(--tinta);font-weight:600;font-size:18px;letter-spacing:-.5px;white-space:nowrap}
.p-bookory .k-bus{display:flex;align-items:center;gap:4px;min-height:48px;padding:0 4px 0 18px;border-radius:50px;background:var(--fondo)}
.p-bookory .k-bus input{flex:1;min-width:0;border:0;background:transparent;font:400 14px var(--f-txt);color:var(--tinta);min-height:40px}
.p-bookory .k-bus input:focus{outline:none}
.p-bookory .k-nv{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 14px;border-radius:10px;color:var(--tinta);font:600 15px var(--f-txt);text-decoration:none;white-space:nowrap}
.p-bookory .k-nv:hover{background:var(--fondo)}
.p-bookory .k-nv[aria-current="page"]{background:var(--p-rosa);color:var(--marca)}
.p-bookory .k-clubes-btn{width:100%;justify-content:space-between;padding:0 20px}
.p-bookory .k-clubes-btn .giro{transition:transform .2s;display:inline-flex}
.p-bookory .k-clubes-btn[aria-expanded="true"] .giro{transform:rotate(180deg)}
.p-bookory .k-sub{display:flex;flex-direction:column;gap:2px;margin-top:-8px}
.p-bookory .k-sub[hidden]{display:none}
.p-bookory .k-sub .k-nv{font-weight:500;font-size:14px;min-height:40px;padding-left:18px}
.p-bookory .k-lat-pie{margin-top:auto;display:flex;flex-direction:column;gap:12px;padding-top:12px}
.p-bookory .k-mini{background:var(--p-lima);border-radius:15px;padding:16px;display:flex;flex-direction:column;gap:6px}
.p-bookory .k-cuenta{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:50px;background:var(--acento);font-weight:600;font-size:13px}
.p-bookory .k-solo-ic{display:none}
.p-bookory .k-lat.cerrado{width:84px;padding:22px 0 24px;align-items:center;gap:14px}
.p-bookory .k-lat.cerrado .k-abierto{display:none!important}
.p-bookory .k-lat.cerrado .k-solo-ic{display:flex}
.p-bookory .k-lat.cerrado .k-lat-cab{flex-direction:column}
.p-bookory .k-lat.cerrado .k-marca span:last-child{display:none}
.p-bookory .k-iconos{flex-direction:column;align-items:center;gap:8px}
.p-bookory .k-iconos .k-ib{border-color:transparent}
.p-bookory .k-movil,.p-bookory .k-cajon,.p-bookory .k-velo{display:none}

/* Módulo principal */
.p-bookory .k-hero{background:var(--p-rosa);padding:56px 48px}
.p-bookory .k-hero .k-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:48px;align-items:center}
.p-bookory .k-comp{position:relative;height:440px;width:100%;max-width:460px;justify-self:center;container-type:inline-size}
.p-bookory .k-comp .k-cv{width:100%;padding:3.6cqw}
.p-bookory .k-comp .k-cv .tt{font-size:4.2cqw}
.p-bookory .k-comp .k-cv .au{font-size:2.3cqw}
.p-bookory .k-hero h1{font-weight:600;font-size:clamp(44px,4.6vw,64px);line-height:1.125;letter-spacing:-2px}

/* Bloques con aire */
.p-bookory.x-cifras,.p-bookory.x-clubes,.p-bookory.x-rec,.p-bookory.x-fila,.p-bookory.x-ins{padding:72px 48px 0}
.p-bookory.x-ins{padding-bottom:88px}
.p-bookory.x-fila{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:24px;align-items:start;max-width:1276px;width:100%;margin:0 auto}
.p-bookory.x-fila>.x-pieza{padding:0}
.solo .p-bookory.x-pieza:not(.x-nav):not(.x-tabs):not(.x-pie):not(.x-hero){padding:40px 32px}

/* Cifras */
.p-bookory .k-cifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:24px}
.p-bookory .k-cifra{border:1px solid var(--linea);border-radius:15px;padding:36px 28px;display:flex;align-items:center;gap:20px;background:var(--superficie)}
.p-bookory .k-cifra .bola{width:72px;height:72px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center}
.p-bookory .k-cifra .n{font-weight:600;font-size:26px;line-height:32px;letter-spacing:-1px}

/* Clubes */
.p-bookory .k-clubes{display:flex;flex-direction:column;gap:32px}
.p-bookory .k-clubes-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:24px;align-items:stretch}
.p-bookory .k-foto{position:relative;min-height:300px;border-radius:15px;overflow:hidden}
.p-bookory .k-foto .rot{position:absolute;left:20px;top:20px;padding:10px 16px;border-radius:10px;background:var(--superficie);font-weight:600;font-size:18px;line-height:24px;letter-spacing:-.5px;z-index:2}
.p-bookory .k-club{border-radius:15px;padding:26px 28px;display:grid;grid-template-columns:108px minmax(0,1fr);gap:24px;align-items:start}
.p-bookory .k-club .k-cv{padding:10px}
.p-bookory .k-club .k-cv .tt{font-size:13px}
.p-bookory .k-club .k-cv .au{font-size:9px}
.p-bookory .k-club h3{font-weight:600;font-size:20px;line-height:28px;letter-spacing:-.5px}
.p-bookory .k-mod{display:inline-flex;align-items:center;gap:8px;font:600 12px var(--f-txt);letter-spacing:.06em;text-transform:uppercase}

/* Lo que estamos leyendo */
.p-bookory .k-est{overflow:hidden}
.p-bookory .k-est-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));margin:0 -16px 0 -15px}
.p-bookory .k-libro{padding:0 15px 24px;border-right:1px solid var(--linea);display:flex;flex-direction:column;gap:10px;min-width:0}
.p-bookory .k-libro .k-cv{width:100%;transition:transform .2s}
.p-bookory .k-libro .k-cv:hover{transform:translateY(-4px)}
.p-bookory .k-libro h3{font-weight:600;font-size:16px;line-height:24px;margin-top:6px}

/* Encuentro y autores */
.p-bookory .k-enc{background:var(--p-lima);border-radius:15px;padding:36px 40px;display:flex;flex-direction:column;gap:20px}
.p-bookory .k-enc .grande{display:inline-flex;align-items:center;gap:8px;padding:10px 22px;border-radius:50px;background:var(--acento);font-weight:600;font-size:20px;line-height:24px;font-variant-numeric:tabular-nums}
.p-bookory .k-dato{display:flex;align-items:center;gap:12px;font-size:15px;line-height:22px}
.p-bookory .k-dato .bola{width:36px;height:36px;flex:none;border-radius:50%;background:var(--superficie);display:flex;align-items:center;justify-content:center;color:var(--marca)}
.p-bookory .k-sg{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:50px;font:600 14px var(--f-txt);cursor:pointer;border:1px solid var(--borde-campo);background:var(--superficie);color:var(--tinta)}
.p-bookory .k-sg[aria-pressed="true"]{background:var(--marca);color:var(--sobre-marca);border-color:var(--marca)}
.p-bookory .k-aut{background:var(--fondo);border-radius:20px;padding:34px 40px 20px;display:flex;flex-direction:column;gap:8px}
.p-bookory .k-aut li{display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--linea)}
.p-bookory .k-ini{width:48px;height:48px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:15px;color:var(--tinta)}

/* Inscripción */
.p-bookory .k-ins{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:24px;align-items:stretch}
.p-bookory .k-ins-a{background:var(--marca);color:var(--sobre-marca);border-radius:15px;padding:48px 44px;display:flex;flex-direction:column;gap:22px;position:relative;overflow:hidden}
.p-bookory .k-ins-b{border:1px solid var(--linea);border-radius:15px;padding:30px 40px 36px;background:var(--superficie)}
.p-bookory .k-campo{display:flex;flex-direction:column;gap:8px;font:600 14px/20px var(--f-txt)}
.p-bookory .k-campo input{font:400 16px var(--f-txt);min-height:48px;padding:0 20px;border-radius:50px;border:1.5px solid var(--borde-campo);background:var(--fondo);color:var(--tinta);width:100%}
.p-bookory .k-ck{display:flex;align-items:center;gap:12px;min-height:44px;font:400 15px var(--f-txt);cursor:pointer}
.p-bookory .k-ck input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--marca)}

/* Pie */
.p-bookory.x-pie{background:var(--tinta);color:var(--fondo)}
.p-bookory .k-pie{padding:64px 48px 28px;display:flex;flex-direction:column;gap:44px}
.p-bookory .k-pie-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:32px}
.p-bookory .k-pie h2{font-weight:600;font-size:16px;line-height:24px;margin-bottom:6px}
.p-bookory .k-pie a.l{color:color-mix(in srgb,var(--fondo) 82%,transparent);font-weight:300;font-size:14px;min-height:36px;display:inline-flex;align-items:center;gap:8px;text-decoration:none}
.p-bookory .k-pie a.l:hover{color:var(--fondo);text-decoration:underline}
.p-bookory .k-pie-b{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding-top:24px;border-top:1px solid color-mix(in srgb,var(--fondo) 20%,transparent);font-weight:300;font-size:13px;color:color-mix(in srgb,var(--fondo) 75%,transparent)}

/* Pestañas */
.p-bookory.x-tabs{display:none}
.p-bookory .k-tabs{display:flex;justify-content:space-around;background:var(--superficie);border-top:1px solid var(--linea);padding:6px 6px calc(8px + env(safe-area-inset-bottom))}
.p-bookory .k-tab{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px;min-height:52px;justify-content:center;text-decoration:none;color:var(--suave);font:500 12px var(--f-txt)}
.p-bookory .k-tab .ic{display:flex;align-items:center;justify-content:center;width:56px;height:30px;border-radius:50px}
.p-bookory .k-tab[aria-current="page"]{color:var(--marca);font-weight:600}
.p-bookory .k-tab[aria-current="page"] .ic{background:var(--p-rosa)}

/* Muestras */
.p-bookory.x-muestra{padding:40px 32px}
.p-bookory .m-tit{font-weight:500;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--suave);margin-bottom:14px}

.solo .p-bookory .k-lat{height:auto;min-height:700px}

@media (max-width:760px){
  .p-bookory .k-lat{display:none}
  .x-pagina.lateral>.p-bookory.x-nav{position:sticky;top:0;height:auto;z-index:45}
  .p-bookory .k-movil{display:flex;align-items:center;gap:8px;padding:10px 16px;border-bottom:1px solid var(--linea);background:var(--superficie)}
  .p-bookory .k-velo{position:fixed;inset:0;background:rgba(40,10,20,.4);z-index:80}
  .p-bookory .k-cajon{position:fixed;left:0;top:0;bottom:0;width:min(86vw,320px);z-index:81;background:var(--superficie);padding:18px 16px 24px;flex-direction:column;gap:16px;overflow-y:auto;box-shadow:8px 0 30px rgba(40,10,20,.2)}
  .p-bookory.abierto .k-cajon{display:flex}
  .p-bookory.abierto .k-velo{display:block}
  .p-bookory .k-hero{padding:28px 20px 36px}
  .p-bookory .k-hero .k-in{gap:20px}
  .p-bookory .k-comp{height:300px}
  .p-bookory .k-hero h1{font-size:40px;line-height:46px}
  .p-bookory.x-cifras,.p-bookory.x-clubes,.p-bookory.x-rec,.p-bookory.x-fila,.p-bookory.x-ins{padding:48px 20px 0}
  .p-bookory.x-ins{padding-bottom:56px}
  .p-bookory .t36{font-size:28px;line-height:34px;letter-spacing:-1px}
  .p-bookory .k-cab{gap:12px;flex-wrap:wrap}
  .p-bookory .k-cab .k-raya{display:none}
  .p-bookory .k-cab .k-pa{min-height:40px;padding:0 16px;font-size:13px;margin-left:auto}
  .p-bookory .k-cifras{grid-template-columns:1fr 1fr;gap:12px}
  .p-bookory .k-cifra{flex-direction:column;align-items:flex-start;padding:18px;gap:12px}
  .p-bookory .k-cifra .bola{width:48px;height:48px}
  .p-bookory .k-cifra .n{font-size:20px;line-height:26px}
  .p-bookory .k-foto{min-height:200px}
  .p-bookory .k-club{grid-template-columns:76px minmax(0,1fr);padding:20px;gap:16px}
  .p-bookory .k-est-g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0;gap:0;scrollbar-width:none}
  .p-bookory .k-libro{flex:0 0 160px;scroll-snap-align:start;padding:0 14px 16px 0;margin-right:14px}
  .p-bookory .k-enc,.p-bookory .k-aut{padding:24px 22px}
  .p-bookory .k-enc h2{font-size:28px!important;line-height:34px!important}
  .p-bookory .k-ins-a{padding:32px 24px}
  .p-bookory .k-ins-a h2{font-size:36px!important;line-height:44px!important}
  .p-bookory .k-ins-b{padding:24px 22px}
  .p-bookory .k-pie{padding:44px 20px 24px}
  .p-bookory.x-tabs{display:block;position:fixed;left:0;right:0;bottom:0;z-index:40}
  .p-bookory.x-muestra{padding:28px 20px}
}`;

  const menuLista = (movil) => `
<form role="search" class="k-bus k-abierto"><label class="sr" for="bus${movil ? 'm' : ''}">Buscar</label><input id="bus${movil ? 'm' : ''}" type="search" placeholder="Libros, autores o clubes"><button type="submit" class="k-ib" aria-label="Buscar" style="width:40px;height:40px;border:0;background:transparent">${ic('buscar', 18)}</button></form>
<button type="button" class="k-pa k-clubes-btn k-abierto" aria-expanded="true">${ic('clubes', 18)}<span style="flex:1;text-align:left">Los clubes</span><span class="giro">${ic('abajo', 16, 2)}</span></button>
<div class="k-sub k-abierto">${C.clubes.map((c) => `<a class="k-nv" href="#" data-ir="el club ${c.nombre.toLowerCase()}">${punto(c.color)}${c.nombre}</a>`).join('')}</div>
<div class="k-abierto" style="display:flex;flex-direction:column;gap:2px">${enlaces.map(([i, t, a]) => `<a class="k-nv" href="#" data-ir="${t.toLowerCase()}" ${a ? 'aria-current="page"' : ''}>${ic(i, 20)}${t}</a>`).join('')}</div>
<div class="k-lat-pie k-abierto"><div class="k-mini"><p class="ceja" style="color:var(--tinta)">Próximo encuentro</p><p style="font-weight:600;font-size:15px;line-height:22px">Club ecológico · Ojo de Agua</p><span class="k-cuenta">${ic('reloj', 15)}<span data-cuenta-corta>Faltan 2 días</span></span></div><a class="k-pa" href="#unete" style="width:100%">Crear mi perfil</a><a class="k-lk" href="#" data-ir="la página para ingresar" style="justify-content:center;color:var(--tinta)">Ya tengo cuenta: ingresar</a></div>`;

  // Fecha del próximo sábado a las 11 a. m.
  function proximo() {
    const d = new Date();
    const r = new Date(d);
    r.setHours(11, 0, 0, 0);
    let dif = (6 - d.getDay() + 7) % 7;
    if (dif === 0 && d > r) dif = 7;
    r.setDate(d.getDate() + dif);
    return r;
  }

  L.registrar({
    id: 'bookory',
    nombre: 'Bookory',
    layout: 'lateral',
    tipos: { tit: "'Sora',system-ui,sans-serif", txt: "'Sora',system-ui,sans-serif", mano: "'Sora',system-ui,sans-serif" },
    orden: ['nav', 'hero', 'cifras', 'clubes', 'rec', ['encuentro', 'autores'], 'ins', 'pie', 'tabs'],
    css,
    piezas: {
      nav: () => `<nav class="k-lat" aria-label="Principal">
<div class="k-lat-cab"><a href="#" class="k-marca" data-ir="el inicio" aria-label="Lee mi alma, inicio">${L.logo(46)}<span>Lee mi alma</span></a><button type="button" class="k-ib k-plegar" aria-label="Ocultar menú" aria-expanded="true">${ic('panelCerrar', 20)}</button></div>
${menuLista(false)}
<div class="k-solo-ic k-iconos"><span aria-hidden="true" style="width:36px;height:1px;background:var(--linea)"></span><button type="button" class="k-ib k-plegar-ic" aria-label="Buscar" title="Buscar">${ic('buscar', 20)}</button><a class="k-ib" href="#" data-ir="los clubes" title="Los clubes" aria-label="Los clubes" style="background:var(--marca);color:var(--sobre-marca)">${ic('clubes', 18)}</a>${enlaces.map(([i, t, a]) => `<a class="k-ib" href="#" data-ir="${t.toLowerCase()}" title="${t}" aria-label="${t}" ${a ? 'aria-current="page"' : ''}>${ic(i, 20)}</a>`).join('')}</div>
<a class="k-ib k-solo-ic" href="#unete" aria-label="Crear mi perfil" title="Crear mi perfil" style="margin-top:auto;background:var(--marca);color:var(--sobre-marca);border-color:var(--marca)">${ic('mas', 20)}</a>
</nav>
<header class="k-movil"><button type="button" class="k-ib k-abrir" aria-label="Abrir menú" aria-expanded="false">${ic('menu', 20)}</button><a href="#" class="k-marca" data-ir="el inicio" aria-label="Lee mi alma, inicio">${L.logo(40)}<span>Lee mi alma</span></a><span style="flex:1"></span><button type="button" class="k-ib k-abrir" aria-label="Buscar">${ic('buscar', 20)}</button></header>
<div class="k-velo"></div>
<div class="k-cajon" role="dialog" aria-label="Menú"><div class="k-lat-cab"><span class="k-marca">${L.logo(40)}<span>Lee mi alma</span></span><button type="button" class="k-ib k-cerrar" aria-label="Cerrar menú">${ic('cerrar', 20)}</button></div>${menuLista(true)}</div>`,

      hero: () => `<section class="k-hero" aria-labelledby="bh"><div class="k-in">
<div class="k-comp" aria-hidden="true"><span style="position:absolute;left:6%;top:6%;width:74%;aspect-ratio:1;border-radius:50%;background:color-mix(in srgb,var(--sec) 45%,var(--superficie))"></span><span style="position:absolute;right:2%;bottom:6%;width:22%;aspect-ratio:1;border-radius:50%;background:color-mix(in srgb,var(--c3) 45%,var(--superficie))"></span>
<div style="position:absolute;left:2%;top:22%;width:34%;transform:rotate(-8deg)">${cv('backman', { estilo: 'box-shadow:0 16px 34px rgba(79,6,7,.18)' })}</div>
<div style="position:absolute;right:4%;top:12%;width:34%;transform:rotate(7deg)">${cv('couto', { estilo: 'box-shadow:0 16px 34px rgba(79,6,7,.18)' })}</div>
<div style="position:absolute;left:30%;top:4%;width:40%;z-index:2">${cv('pollan', { estilo: 'box-shadow:0 22px 44px rgba(79,6,7,.24)' })}</div></div>
<div style="display:flex;flex-direction:column;gap:20px;max-width:560px">
<p class="ceja">Comunidad de lectura · Medellín</p>
<h1 id="bh">Leer es mejor <span class="k-pincel">en compañía${pincel('var(--c1)')}</span></h1>
<p style="font-weight:600;font-size:16px;line-height:24px;color:var(--marca)">Tres clubes, un libro al mes y encuentros cada semana.</p>
<p class="cuerpo" style="max-width:480px">Literatura, libros en inglés y lecturas sobre el planeta. Llega con tu libro, tus subrayados y tus preguntas: el resto lo ponemos entre todos.</p>
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px"><a class="k-pb" href="#clubes">Conoce los clubes${ic('chev', 16, 2.2)}</a><a class="k-lk" href="#unete">Crear mi perfil</a></div>
</div>
</div></section>`,

      cifras: () => {
        const ics = { gente: 'gente', clubes: 'gente', cal: 'cal', libro: 'libro' };
        const col = { rosa: ['var(--p-rosa)', 'var(--marca)'], eng: ['var(--p-eng)', 'var(--c2f)'], eco: ['var(--p-eco)', 'var(--c3f)'], lima: ['var(--p-lima)', 'var(--tinta)'] };
        return `<section aria-label="La comunidad en cifras" class="k-in"><div class="k-cifras">${C.cifras.map((x) => `<div class="k-cifra"><span class="bola" style="background:${col[x.tono][0]};color:${col[x.tono][1]}">${ic(ics[x.ic], 30, 1.6)}</span><span style="display:flex;flex-direction:column;gap:2px"><span class="n">${x.n}</span><span class="ceja">${x.t}</span></span></div>`).join('')}</div></section>`;
      },

      clubes: () => `<section class="k-in k-clubes" aria-labelledby="bcl" data-ancla="clubes">
${cabSeccion('bcl', 'Los tres clubes', 'Ver todos los grupos', 'todos los grupos y horarios')}
<div class="k-clubes-g"><div class="k-foto">${L.escena('encuentro')}<span class="rot">Así nos vemos cada semana</span></div>
<div style="display:flex;flex-direction:column;gap:16px">${C.clubes.map((c) => `<article class="k-club" style="background:var(--p-${c.id})">${cv(c.mes)}
<div style="display:flex;flex-direction:column;gap:8px;min-width:0"><span class="k-mod" style="color:var(--${c.color}f)">${punto(c.color)}${c.modalidad}</span><h3>${c.largo}</h3><p class="cuerpo" style="font-size:14px;line-height:24px">${c.texto}</p><p style="font-size:14px;line-height:22px"><span style="color:var(--suave);font-weight:300">Libro del mes: </span><span style="font-weight:600">${C.libro(c.mes).titulo}</span></p><a class="k-lk" href="#" data-ir="los grupos y horarios del club ${c.nombre.toLowerCase()}">Ver grupos y horarios${ic('chev', 16, 2)}</a></div></article>`).join('')}</div></div>
</section>`,

      rec: () => `<section class="k-in" aria-labelledby="blib" style="display:flex;flex-direction:column;gap:32px">
${cabSeccion('blib', 'Lo que estamos leyendo', 'Ver el álbum', 'el álbum de lecturas')}
<div class="k-est"><div class="k-est-g">${['pollan', 'meruane', 'backman', 'couto', 'wallace'].map((id) => {
        const l = C.libro(id), c = C.club(l.club);
        return `<article class="k-libro">${cv(id, { href: 1 })}<h3>${l.titulo}</h3><span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${L.estrellas(l.estrellas)}<span style="font:600 12px var(--f-txt);color:var(--suave)">${l.votos} calificaron</span></span><p style="font-size:13px;color:var(--suave)">${l.autor}</p><span style="display:inline-flex;align-items:center;gap:6px;font:500 13px var(--f-txt);color:var(--suave)">${punto(c.color, 9)}${c.nombre}</span></article>`;
      }).join('')}</div></div>
</section>`,

      encuentro: () => {
        const e = C.encuentro, l = C.libro(e.libro);
        return `<section class="k-enc" aria-labelledby="enc"><div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px"><p class="ceja" style="color:var(--tinta)">Tu próximo encuentro</p><span class="grande">${ic('reloj', 20)}<span data-cuenta>Faltan 2 días</span></span></div>
<h2 id="enc" style="font-weight:600;font-size:36px;line-height:44px;letter-spacing:-2px">${e.club}</h2>
<ul style="display:flex;flex-direction:column;gap:10px"><li class="k-dato"><span class="bola">${ic('cal', 18)}</span><span data-fecha>Sábado · ${e.hora}</span></li><li class="k-dato"><span class="bola">${ic('lugar', 18)}</span>${e.lugar}</li><li class="k-dato"><span class="bola">${ic('libro', 18)}</span><span><b style="font-weight:600">${l.titulo}</b> · ${l.autor}</span></li></ul>
<fieldset style="border:0;margin:0;padding:0"><legend style="padding:0;margin-bottom:10px;font:600 14px var(--f-txt)">¿Cómo vas a ir?</legend><div style="display:flex;flex-wrap:wrap;gap:8px">
<button type="button" class="k-sg" data-alterna data-grupo="asis" aria-pressed="true" data-aviso="Anotado: vas presencial. En el sitio real se guarda en tu agenda.">Presencial</button><button type="button" class="k-sg" data-alterna data-grupo="asis" aria-pressed="false" data-aviso="Anotado: vas virtual. Te llegará el enlace.">Virtual</button><button type="button" class="k-sg" data-alterna data-grupo="asis" aria-pressed="false" data-aviso="Anotado: esta vez no vas. ¡Te esperamos en el siguiente!">Esta vez no voy</button></div></fieldset>
<p style="font-size:13px;line-height:20px;color:var(--suave)">Lo que elijas les ayuda a quienes organizan a preparar el espacio.</p></section>`;
      },

      autores: () => {
        const tonos = { meruane: 'lit', couto: 'rosa', pollan: 'eco', backman: 'eng', sosa: 'lima' };
        return `<section class="k-aut" aria-labelledby="aut"><h2 id="aut" style="font-weight:700;font-size:26px;line-height:34px;letter-spacing:-1px">Autores que hemos leído</h2>
<ul>${Object.keys(tonos).map((id) => { const l = C.libro(id); const ini = l.autor.split(' ').filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join(''); return `<li><span class="k-ini" aria-hidden="true" style="background:var(--p-${tonos[id]})">${ini}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-weight:600;font-size:16px;line-height:22px">${l.autor}</span><span style="font-size:12px;line-height:18px;color:var(--suave)">${l.titulo}</span></span><a class="k-ib" href="#" data-ir="lo que el club ha leído de ${l.autor}" aria-label="Ver lo que el club ha leído de ${l.autor}" style="background:#FFFFFF;border-color:transparent">${ic('chev', 18, 2)}</a></li>`; }).join('')}</ul>
<a class="k-lk" href="#" data-ir="el álbum de lecturas" style="align-self:flex-start">Ver el álbum de lecturas${ic('chev', 16, 2)}</a></section>`;
      },

      ins: () => `<section class="k-in k-ins" aria-labelledby="ins" data-ancla="unete">
<div class="k-ins-a"><span aria-hidden="true" style="position:absolute;right:-60px;bottom:-60px;width:220px;height:220px;border-radius:50%;background:color-mix(in srgb,var(--sec) 30%,transparent)"></span>
<p class="ceja" style="color:var(--acento)">Únete a la comunidad</p>
<h2 id="ins" style="font-weight:600;font-size:48px;line-height:58px;letter-spacing:-1px;position:relative">Crea tu <span class="k-pincel">perfil lector${pincel('var(--acento)', 12, -5)}</span></h2>
<p style="font-weight:300;font-size:16px;line-height:26px;max-width:440px;position:relative">Con tu perfil entras a la sala del club. El perfil no cuesta; cada club se paga mes a mes.</p>
<ul style="display:flex;flex-direction:column;gap:12px;position:relative">${['Te avisamos de cada encuentro', 'Guardas los libros que vas leyendo', 'Votas el próximo libro de tu club'].map((t) => `<li style="display:flex;align-items:center;gap:12px;font-size:15px;line-height:22px"><span aria-hidden="true" style="width:28px;height:28px;flex:none;border-radius:50%;background:var(--acento);color:var(--tinta);display:flex;align-items:center;justify-content:center">${ic('check', 16, 2.2)}</span>${t}</li>`).join('')}</ul></div>
<div class="k-ins-b"><form novalidate style="display:flex;flex-direction:column;gap:18px"><h3 style="font-weight:600;font-size:18px;line-height:24px;padding-bottom:14px;border-bottom:1px solid var(--linea)">Tus datos</h3>
<label class="k-campo">Tu nombre<input type="text" autocomplete="name"></label><label class="k-campo">Tu correo<input type="email" autocomplete="email"></label>
<fieldset style="border:0;margin:0;padding:0"><legend style="padding:0;margin-bottom:6px;font:600 14px var(--f-txt)">¿Qué te gustaría leer?</legend>${[['lit', 'c1', 'Literatura', 1], ['eng', 'c2', 'Libros en inglés'], ['eco', 'c3', 'Lecturas ecológicas']].map(([v, c, t, on]) => `<label class="k-ck"><input type="checkbox" value="${v}" ${on ? 'checked' : ''}>${punto(c)}${t}</label>`).join('')}</fieldset>
<label style="display:flex;gap:12px;align-items:flex-start;font-size:13px;line-height:20px;color:var(--suave);cursor:pointer;font-weight:300"><input type="checkbox" style="width:20px;height:20px;margin:0;flex:none;accent-color:var(--marca)"><span>Autorizo el tratamiento de mis datos personales según la <a href="#" data-ir="la política de datos" style="color:var(--marca);font-weight:600">política de datos</a> de Lee mi alma (Ley 1581 de 2012).</span></label>
<button type="submit" class="k-pa" style="width:100%">Crear mi perfil${ic('chev', 16, 2)}</button></form></div>
</section>`,

      pie: () => `<footer class="k-pie"><div class="k-pie-g">
<div style="display:flex;flex-direction:column;gap:12px"><a href="#" class="k-marca" data-ir="el inicio" style="color:var(--fondo)">${L.logo(44)}<span>Lee mi alma</span></a><p style="font-weight:300;font-size:14px;line-height:24px;color:color-mix(in srgb,var(--fondo) 82%,transparent)">Comunidad de clubes de lectura en Medellín: literatura, inglés y ecológico.</p></div>
<div style="display:flex;flex-direction:column;gap:2px"><h2>La comunidad</h2>${['Los clubes', 'Encuentros', 'Álbum de lecturas', 'Recomendados'].map((x) => `<a class="l" href="#" data-ir="${x.toLowerCase()}">${x}</a>`).join('')}</div>
<div style="display:flex;flex-direction:column;gap:2px"><h2>Ayuda</h2>${['Preguntas frecuentes', 'Cómo funciona la matrícula', 'Política de datos'].map((x) => `<a class="l" href="#" data-ir="${x.toLowerCase()}">${x}</a>`).join('')}</div>
<div style="display:flex;flex-direction:column;gap:2px"><h2>Síguenos</h2><a class="l" href="#" data-ir="el Instagram @leemialma">${ic('insta', 18)}@leemialma</a><a class="l" href="#" data-ir="el correo de la comunidad">hola@leemialma.com</a></div>
</div><div class="k-pie-b"><span>© 2026 Lee mi alma</span><span>Hecho en Medellín, con libros prestados</span></div></footer>`,

      tabs: () => `<nav class="k-tabs x-fijo" aria-label="Secciones">${[['inicio', 'Inicio', 1], ['cal', 'Encuentros'], ['album', 'Álbum'], ['perfil', 'Perfil']].map(([i, t, a]) => `<a class="k-tab" href="#" data-ir="${t.toLowerCase()}" ${a ? 'aria-current="page"' : ''}><span class="ic">${ic(i, 20)}</span>${t}</a>`).join('')}</nav>`
    },

    muestras: {
      portadas: () => `<p class="m-tit">Portada pastel con círculo</p><div style="display:flex;gap:20px;flex-wrap:wrap">${['pollan', 'meruane', 'backman'].map((x) => cv(x, { estilo: 'width:150px' })).join('')}</div>`,
      botones: () => `<p class="m-tit">Píldora berenjena, píldora blanca y campos redondos</p>
<div style="display:flex;flex-direction:column;gap:22px;max-width:540px">
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><a class="k-pa" href="#">Crear mi perfil${ic('chev', 16, 2)}</a><a class="k-pa mal" href="#">No disponible</a><a class="k-lk" href="#">Ver el álbum</a></div>
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;background:var(--p-rosa);padding:18px;border-radius:15px"><a class="k-pb" href="#">Conoce los clubes${ic('chev', 16, 2.2)}</a></div>
<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="k-sg" data-alterna data-grupo="m" aria-pressed="true">Presencial</button><button type="button" class="k-sg" data-alterna data-grupo="m" aria-pressed="false">Virtual</button></div>
<label class="k-campo">Tu correo<input type="email" value="lectora@correo.com"></label>
</div>`,
      tipografia: () => `<p class="m-tit">Sora, en dos pesos</p>
<div style="display:flex;flex-direction:column;gap:16px;max-width:620px">
<p style="font-weight:600;font-size:56px;line-height:1.12;letter-spacing:-2px">Leer es mejor <span class="k-pincel">en compañía${pincel('var(--c1)')}</span></p>
<p class="cuerpo">Una sola familia: titulares en 600 con tracking de −2 px y el cuerpo en 300. Clara, redonda y muy de app.</p>
<p class="ceja">Sobretítulo en mayúsculas espaciadas</p>
</div>`
    },

    iniciar(raiz) {
      raiz.querySelectorAll('.p-bookory.x-nav').forEach((nav) => {
        const lat = nav.querySelector('.k-lat');
        const plegar = () => {
          const cerrado = lat.classList.toggle('cerrado');
          const b = nav.querySelector('.k-plegar');
          b.setAttribute('aria-expanded', String(!cerrado));
          b.setAttribute('aria-label', cerrado ? 'Mostrar menú' : 'Ocultar menú');
          b.innerHTML = ic(cerrado ? 'panelAbrir' : 'panelCerrar', 20);
        };
        nav.querySelector('.k-plegar').addEventListener('click', plegar);
        nav.querySelector('.k-plegar-ic').addEventListener('click', plegar);
        nav.querySelectorAll('.k-clubes-btn').forEach((b) => b.addEventListener('click', () => {
          const sub = b.nextElementSibling;
          const on = b.getAttribute('aria-expanded') !== 'true';
          b.setAttribute('aria-expanded', String(on));
          sub.hidden = !on;
        }));
        const abrir = (on) => nav.classList.toggle('abierto', on);
        nav.querySelectorAll('.k-abrir').forEach((b) => b.addEventListener('click', () => abrir(true)));
        nav.querySelector('.k-cerrar').addEventListener('click', () => abrir(false));
        nav.querySelector('.k-velo').addEventListener('click', () => abrir(false));
      });
      // Cuenta regresiva al próximo sábado
      const meta = proximo();
      const pintar = () => {
        const ms = meta - new Date();
        const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
        const largo = d > 0 ? `Faltan ${d} ${d === 1 ? 'día' : 'días'} y ${h} h` : `Faltan ${h} h ${m} min`;
        raiz.querySelectorAll('[data-cuenta]').forEach((x) => (x.textContent = largo));
        raiz.querySelectorAll('[data-cuenta-corta]').forEach((x) => (x.textContent = d > 0 ? `Faltan ${d} ${d === 1 ? 'día' : 'días'}` : `Faltan ${h} h`));
      };
      const f = meta.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
      raiz.querySelectorAll('[data-fecha]').forEach((x) => (x.textContent = f.charAt(0).toUpperCase() + f.slice(1) + ' · 11:00 a. m.'));
      pintar();
      setInterval(pintar, 30000);
    }
  });
})();
