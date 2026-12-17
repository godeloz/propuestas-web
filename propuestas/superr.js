/* ============================================================
   Propuesta Superr · «un cuaderno escolar con luz de tarde»
   Traduce referentes/BOOK-DESIGN.md con la Paleta lee mi alma.
   ============================================================ */
(function () {
  const L = window.LMA, C = window.CONTENIDO;
  const ic = L.ic;

  const stk = {
    globo: (s) => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:var(--comp2)" d="M8 12h48v30H30l-13 12V42H8z"/><text x="32" y="33" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="17" font-weight="700" style="fill:var(--tinta);stroke:none">mi</text></svg>`,
    destello: (s, f = 'var(--comp1)') => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:${f}" d="M32 4c3 15 9 21 24 24-15 3-21 9-24 24-3-15-9-21-24-24 15-3 21-9 24-24z"/></svg>`,
    libro: (s) => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:var(--sec)" d="M6 16c9-4 18-4 26 2v34c-8-6-17-6-26-2z"/><path style="fill:var(--sec)" d="M58 16c-9-4-18-4-26 2v34c8-6 17-6 26-2z"/><path style="fill:none" d="M12 25c5-2 10-2 15 1M12 32c5-2 10-2 15 1M37 26c5-3 10-3 15-1M37 33c5-3 10-3 15-1"/></svg>`,
    corazon: (s, f = 'var(--sec)') => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:${f}" d="M32 55C14 43 6 33 6 22 6 14 12 9 19 9c6 0 10 3 13 8 3-5 7-8 13-8 7 0 13 5 13 13 0 11-8 21-26 33z"/><circle style="fill:var(--tinta);stroke:none" cx="24" cy="25" r="2.6"/><circle style="fill:var(--tinta);stroke:none" cx="40" cy="25" r="2.6"/><path style="fill:none" d="M26 33c3 3 9 3 12 0"/></svg>`,
    tinto: (s) => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:var(--comp2)" d="M12 26h34v12c0 9-7 16-17 16s-17-7-17-16z"/><path style="fill:none" d="M46 30h4c5 0 7 3 7 6s-2 6-7 6h-5M22 8c-3 4 3 7 0 11M32 6c-3 4 3 7 0 11"/></svg>`,
    hoja: (s) => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:var(--comp3)" d="M10 54C10 26 28 10 56 8c0 28-16 46-46 46z"/><path style="fill:none" d="M12 52 44 20M26 38h10M32 32v-9"/></svg>`,
    rayo: (s) => `<svg class="s-stk" viewBox="0 0 64 64" aria-hidden="true" style="${s}"><path style="fill:var(--comp1)" d="M36 4 12 36h16l-4 24 26-34H34z"/></svg>`
  };
  const flecha = `<svg class="s-flecha" aria-hidden="true" viewBox="0 0 120 80"><path d="M6 12c18-7 40-3 56 12 14 13 22 30 38 40" fill="none" stroke-width="1.75" stroke-linecap="round"/><path d="M86 66c6 0 11 0 15-1-1-4-3-8-6-12" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const etiqueta = (filas, estilo = '') => `<div class="s-etq" style="${estilo}">${filas.map(([k, v, t]) => `<span class="s-etq-f"><span class="k">${k}:</span><span class="v" style="font-size:${t || 24}px">${v}</span></span>`).join('')}</div>`;

  const libroS = (l, giro, ancho = 210) => {
    const claro = l.notaTono === 'claro';
    return `<a href="#" class="s-libro" data-ir="la ficha de «${l.titulo}»" style="width:${ancho}px;background:${l.tono};color:${claro ? 'var(--sobre-marca)' : 'var(--tinta)'};transform:rotate(${giro}deg)"><span class="t">${l.titulo}</span><span class="a">${l.autor}</span></a>`;
  };

  const chips = (grupo, sel = 'lit') => `<div class="s-tags">${C.clubes.map((c) => `<button type="button" class="s-tg${c.id === sel ? ' on' : ''}" data-alterna aria-pressed="${c.id === sel}"><span class="ok">${ic('check', 18)}</span>${c.nombre.toLowerCase()}</button>`).join('')}</div>`;

  const css = `
.p-superr{--f-tit:'Fraunces',Georgia,serif;--f-txt:'Geist',system-ui,sans-serif;--f-mano:'Caveat',cursive;background:var(--fondo);color:var(--tinta);font-family:var(--f-tit);font-variation-settings:"SOFT" 100;font-optical-sizing:auto;font-size:20px;line-height:1.5}
.p-superr .gs{font-family:var(--f-txt);font-variation-settings:normal}
.p-superr .sx{font-family:var(--f-tit);font-weight:600;font-variation-settings:"SOFT" 100;color:var(--marca);margin:0;letter-spacing:0}
.p-superr .mano{font-family:var(--f-mano);font-weight:600;color:var(--c1f);line-height:1.1;font-variation-settings:normal}
.p-superr .s-in{max-width:1200px;margin:0 auto}
.p-superr .s-pl{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 28px;border-radius:20px;border:1.5px solid var(--tinta);background:var(--fondo);color:var(--tinta);font:600 16px/1 var(--f-tit);font-variation-settings:"SOFT" 100;text-decoration:none;cursor:pointer;box-shadow:0 1px 2px rgba(79,6,7,.25);transition:transform 150ms cubic-bezier(.16,1,.3,1),box-shadow 150ms cubic-bezier(.16,1,.3,1)}
.p-superr .s-pl:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(79,6,7,.22)}
.p-superr .s-pl:active{transform:none}
.p-superr .s-pl.mal{border-color:var(--linea);color:var(--suave);box-shadow:none;cursor:not-allowed}
.p-superr a:focus-visible,.p-superr button:focus-visible,.p-superr input:focus-visible{outline:2.5px solid var(--c2f);outline-offset:3px}
.p-superr .res{background:linear-gradient(transparent 52%,var(--acento) 52%,var(--acento) 92%,transparent 92%);padding:0 2px}
.p-superr .enl{color:var(--tinta);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}
.p-superr .s-stk{position:absolute;display:block;z-index:3}
.p-superr .s-stk path,.p-superr .s-stk circle{stroke:var(--tinta);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.p-superr .s-flecha{position:absolute;width:90px;height:59px}
.p-superr .s-flecha path{stroke:var(--tinta)}
.p-superr .s-etq{background:#FFFFFF;border:1px solid var(--tinta);border-radius:8px;padding:10px 14px 12px;box-shadow:0 1px 2px rgba(79,6,7,.25);display:flex;flex-direction:column}
.p-superr .s-etq-f{display:flex;align-items:baseline;gap:8px;border-bottom:1px dashed var(--linea);padding:4px 0}
.p-superr .s-etq .k{flex:none;font:500 12px var(--f-txt);color:var(--suave)}
.p-superr .s-etq .v{font-family:var(--f-mano);font-weight:600;color:var(--tinta);line-height:1.1}
.p-superr .s-foto{border-radius:16px;border:1.5px solid var(--tinta);overflow:hidden;background:var(--trama)}

/* Menú */
.p-superr.x-nav{background:var(--fondo)}
.p-superr .s-nav{padding:20px 32px}
.p-superr .s-nav .s-in{display:flex;align-items:center;justify-content:space-between;gap:16px}
.p-superr .s-logo{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}
.p-superr .s-nav-der{display:flex;align-items:center;gap:22px}
.p-superr .s-nav-der .enl{font:500 16px var(--f-txt)}

/* Módulo principal */
.p-superr .s-hero{padding:32px 32px 72px}
.p-superr .s-hero .s-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:56px;align-items:center}
.p-superr .s-hero h1{font-size:clamp(56px,7.2vw,104px);line-height:1.08}
.p-superr .s-hero-txt{display:flex;flex-direction:column;gap:22px;position:relative}
.p-superr .s-hero-fig{position:relative;width:100%;max-width:520px;aspect-ratio:1/1.02;justify-self:end}
.p-superr .s-hero-fig .s-foto{position:absolute;left:8%;top:6%;right:4%;height:84%;transform:rotate(6deg)}

/* Recomendados */
.p-superr .s-rec{padding:72px 32px 96px;position:relative}
.p-superr .s-rec .s-in{display:flex;flex-direction:column;gap:48px}
.p-superr .s-cab{display:flex;flex-direction:column;gap:6px;max-width:680px}
.p-superr .s-cab h2{font-size:46px;line-height:1.2}
.p-superr .s-rec-lista{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;align-items:end}
.p-superr .s-rec-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:70px}
.p-superr .s-rec-it .mano{position:absolute;top:0;left:4%;font-size:28px}
.p-superr .s-rec-it .s-flecha{left:44%;top:24px}
.p-superr .s-libro{display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:2/3;padding:19px;border-radius:4px 10px 10px 4px;border:1.5px solid var(--tinta);text-decoration:none;box-shadow:inset 8px 0 0 rgba(79,6,7,.16),0 2px 20px rgba(0,0,0,.06);flex:none;transition:transform .2s}
.p-superr .s-libro:hover{transform:rotate(0deg) translateY(-4px)!important}
.p-superr .s-libro .t{font-family:var(--f-tit);font-weight:600;font-size:26px;line-height:1.05}
.p-superr .s-libro .a{font:500 13px var(--f-txt);letter-spacing:.02em}
.p-superr .s-pie-acc{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px}
.p-superr .s-pie-acc p{font:400 15px var(--f-txt)}

/* Clubes */
.p-superr.x-clubes{background:var(--superficie)}
.p-superr .s-clubes{padding:96px 32px;position:relative}
.p-superr .s-clubes .s-in{display:flex;flex-direction:column;gap:56px}
.p-superr .s-clubes-lista{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:48px 40px}
.p-superr .s-cuaderno{position:relative;min-height:340px;border-radius:12px 16px 16px 12px;border:1.5px solid var(--tinta);padding:22px 40px 22px 22px;display:flex;flex-direction:column;justify-content:space-between;gap:20px;box-shadow:inset 10px 0 0 rgba(79,6,7,.14),0 2px 20px rgba(0,0,0,.06)}
.p-superr .s-cuaderno .resorte{position:absolute;right:16px;top:-1.5px;bottom:-1.5px;width:12px;background:repeating-linear-gradient(180deg,var(--tinta) 0 10px,transparent 10px 16px);opacity:.9}
.p-superr .s-cuaderno h3{font-size:48px;line-height:1;color:inherit}
.p-superr .s-club{display:flex;flex-direction:column;gap:18px;min-width:0}

/* Momento */
.p-superr .s-momento{padding:120px 32px;position:relative;overflow:hidden}
.p-superr .s-momento .s-in{max-width:880px;display:flex;flex-direction:column;gap:14px}
.p-superr .s-momento h2{font-size:46px;line-height:1.2}

/* Inscripción */
.p-superr .s-ins{padding:24px 32px 120px}
.p-superr .s-ins .s-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:56px;align-items:start}
.p-superr .s-ins h2{font-size:clamp(44px,5vw,72px);line-height:1.08}
.p-superr .s-ins-foto{position:relative;margin-top:24px;max-width:440px}
.p-superr .s-ins-foto .s-foto{height:260px;transform:rotate(-3deg)}
.p-superr .s-form{background:var(--superficie);border:1.5px solid var(--tinta);border-radius:12px;padding:32px;box-shadow:0 2px 20px rgba(0,0,0,.06);display:flex;flex-direction:column;gap:18px}
.p-superr .s-form h3{font-size:32px;line-height:1.1}
.p-superr .s-campo{display:flex;flex-direction:column;gap:6px;font:500 14px/1.3 var(--f-txt);color:var(--tinta)}
.p-superr .s-campo input{font:400 16px var(--f-txt);min-height:48px;padding:0 14px;border-radius:8px;border:1.5px solid var(--tinta);background:var(--fondo);color:var(--tinta);width:100%}
.p-superr .s-campo.error input{border-width:2.5px;border-color:var(--c1f)}
.p-superr .s-campo .err{font:500 13px var(--f-txt);color:var(--c1f)}
.p-superr .s-tags{display:flex;flex-wrap:wrap;gap:8px}
.p-superr .s-tg{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:20px;border:1.5px solid var(--tinta);font:500 15px var(--f-txt);cursor:pointer;color:var(--tinta);background:var(--fondo)}
.p-superr .s-tg .ok{display:none}
.p-superr .s-tg.on{background:var(--sec)}
.p-superr .s-tg.on .ok{display:inline-flex}
.p-superr .s-aut{display:flex;gap:12px;align-items:flex-start;font:400 14px/1.45 var(--f-txt);color:var(--suave);cursor:pointer}
.p-superr .s-aut input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--tinta)}

/* Pie */
.p-superr.x-pie{background:var(--fondo)}
.p-superr .s-pie{background:var(--acento);color:var(--tinta);border-radius:56px 56px 0 0;padding:64px 32px 40px}
.p-superr .s-pie .s-in{display:flex;flex-direction:column;gap:36px}
.p-superr .s-pie-arr{display:flex;flex-wrap:wrap;gap:28px 64px;justify-content:space-between;align-items:flex-end}
.p-superr .s-pie nav{display:flex;flex-wrap:wrap;gap:4px 28px}
.p-superr .s-pie nav a{font:400 16px var(--f-txt);min-height:44px;display:inline-flex;align-items:center;gap:8px}

/* Pestañas */
.p-superr.x-tabs{display:none}
.p-superr .s-tabs{display:flex;justify-content:space-around;padding:6px 6px calc(8px + env(safe-area-inset-bottom));background:var(--fondo);border-top:1.5px solid var(--tinta)}
.p-superr .s-tab{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px;min-height:52px;justify-content:center;text-decoration:none;color:var(--tinta);font:500 12px var(--f-txt)}
.p-superr .s-tab .ic{display:flex;align-items:center;justify-content:center;width:54px;height:30px;border-radius:20px;border:1.5px solid transparent}
.p-superr .s-tab[aria-current="page"]{font-weight:600}
.p-superr .s-tab[aria-current="page"] .ic{border-color:var(--tinta);background:var(--sec)}

/* Muestras */
.p-superr.x-muestra{padding:40px 32px}
.p-superr .m-fila{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
.p-superr .m-tit{font:500 12px var(--f-txt);letter-spacing:.08em;text-transform:uppercase;color:var(--suave);margin-bottom:12px}

@media (max-width:760px){
  .p-superr{font-size:18px}
  .p-superr .s-nav{padding:14px 20px}
  .p-superr .s-nav-der .enl{display:none}
  .p-superr .s-nav .s-pl{min-height:44px;padding:0 18px;font-size:15px}
  .p-superr .s-hero{padding:16px 20px 48px}
  .p-superr .s-hero .s-in{gap:28px}
  .p-superr .s-hero h1{font-size:50px;line-height:1.06}
  .p-superr .s-hero-fig{justify-self:center;max-width:340px}
  .p-superr .s-hero-fig .s-etq{width:240px!important}
  .p-superr .s-rec{padding:40px 0 64px}
  .p-superr .s-rec .s-cab,.p-superr .s-rec .s-pie-acc{padding:0 20px}
  .p-superr .s-cab h2{font-size:34px}
  .p-superr .s-rec-lista{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;padding:0 20px 20px;scrollbar-width:none}
  .p-superr .s-rec-lista::-webkit-scrollbar{display:none}
  .p-superr .s-rec-it{scroll-snap-align:center;flex:0 0 78%}
  .p-superr .s-libro{width:180px!important}
  .p-superr .s-libro .t{font-size:22px}
  .p-superr .s-clubes{padding:56px 20px}
  .p-superr .s-clubes .s-in{gap:36px}
  .p-superr .s-cuaderno{min-height:300px}
  .p-superr .s-cuaderno h3{font-size:40px}
  .p-superr .s-momento{padding:72px 20px}
  .p-superr .s-momento h2{font-size:32px}
  .p-superr .s-ins{padding:8px 20px 64px}
  .p-superr .s-ins .s-in{gap:32px}
  .p-superr .s-ins h2{font-size:44px}
  .p-superr .s-form{padding:22px}
  .p-superr .s-pie{border-radius:40px 40px 0 0;padding:44px 20px 32px}
  .p-superr .s-pie .sx{font-size:34px!important}
  .p-superr.x-tabs{display:block;position:fixed;left:0;right:0;bottom:0;z-index:40}
  .p-superr.x-muestra{padding:28px 20px}
  .p-superr .s-rec>.s-stk{display:none}
  .p-superr .s-momento{padding:96px 20px 104px}
  .p-superr .s-momento .s-stk:nth-of-type(1){left:20px!important;top:20px!important;width:52px!important;height:52px!important}
  .p-superr .s-momento .s-stk:nth-of-type(2){right:24px!important;bottom:24px!important;width:50px!important;height:50px!important}
  .p-superr .s-momento .s-stk:nth-of-type(3){right:30%!important;top:28px!important}
  .p-superr .s-hero-fig .s-stk:first-of-type{right:-4px!important}
}`;

  L.registrar({
    id: 'superr',
    nombre: 'Superr',
    layout: 'arriba',
    tipos: { tit: "'Fraunces',Georgia,serif", txt: "'Geist',system-ui,sans-serif", mano: "'Caveat',cursive" },
    orden: ['nav', 'hero', 'rec', 'clubes', 'momento', 'ins', 'pie', 'tabs'],
    css,
    piezas: {
      nav: () => `<header class="s-nav"><div class="s-in">
<a href="#" class="s-logo" data-ir="el inicio" aria-label="Lee mi alma, inicio">${L.logo(48)}</a>
<div class="s-nav-der"><a class="enl" href="#" data-ir="la página para ingresar">ingresar</a><a class="s-pl" href="#unete">crear mi perfil</a></div>
</div></header>`,

      hero: () => `<section class="s-hero" aria-labelledby="sh"><div class="s-in">
<div class="s-hero-txt">
<p class="mano" style="font-size:32px;transform:rotate(-2deg);transform-origin:left">querida comunidad,</p>
<h1 id="sh" class="sx">aquí los libros se leen en compañía</h1>
<p style="max-width:470px">Somos una comunidad de clubes de lectura en Medellín. Cada mes leemos un libro y nos encontramos a conversarlo, <span class="res">de verdad</span>.</p>
<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start"><a class="s-pl" href="#unete">me apunto</a><p class="gs" style="font-size:16px">Crear tu perfil lector toma un minuto.</p></div>
</div>
<div class="s-hero-fig">
<div class="s-foto">${L.escena('mesa')}</div>
${etiqueta([['lectora', 'tú', 28], ['club', 'ecológico', 24], ['libro del mes', 'Tu mente bajo los efectos de las plantas', 20]], 'position:absolute;left:0;bottom:4%;width:300px;transform:rotate(-4deg);z-index:2')}
${stk.globo('width:92px;height:92px;right:-10px;top:-20px;transform:rotate(10deg)')}
${stk.destello('width:64px;height:64px;left:-18px;top:30%;transform:rotate(-12deg)')}
${stk.libro('width:84px;height:84px;right:6%;bottom:-6%;transform:rotate(-8deg)')}
</div>
</div></section>`,

      rec: () => {
        const sel = [['pollan', -5, 'para el club ecológico', -4], ['backman', 3, 'in english, please', 3], ['sosa', -2, 'para leer despacio', -2]];
        return `<section class="s-rec" aria-labelledby="srec"><div class="s-in">
<div class="s-cab"><p class="mano" style="font-size:30px">lo que estamos leyendo</p><h2 id="srec" class="sx">los recomendados del mes</h2></div>
<div class="s-rec-lista" role="list">${sel.map(([id, g, nota, gn]) => {
          const l = C.libro(id);
          return `<div class="s-rec-it" role="listitem"><p class="mano" style="transform:rotate(${gn}deg)">${nota}</p>${flecha}${libroS(l, g)}<p class="gs" style="font-size:14px;color:var(--suave);text-align:center;max-width:220px">${C.club(l.club).largo}</p></div>`;
        }).join('')}</div>
<div class="s-pie-acc"><a class="s-pl" href="#" data-ir="el álbum de recomendados">ver todos los recomendados</a><p>Cambian cada mes, con cada club.</p></div>
</div>${stk.rayo('width:58px;height:58px;right:8%;top:70px;transform:rotate(14deg)')}</section>`;
      },

      clubes: () => {
        const deco = { lit: stk.corazon('width:54px;height:54px;right:30px;top:-18px;transform:rotate(12deg)'), eng: stk.tinto('width:56px;height:56px;right:28px;top:-20px;transform:rotate(-10deg)'), eco: stk.hoja('width:54px;height:54px;right:30px;top:-18px;transform:rotate(8deg)') };
        const giro = { lit: -2, eng: 1.5, eco: -1 };
        return `<section class="s-clubes" aria-labelledby="scl" data-ancla="clubes"><div class="s-in">
<div class="s-cab" style="gap:12px;max-width:720px"><p class="mano" style="font-size:30px">tres cuadernos, una misma mesa</p><h2 id="scl" class="sx">escoge tu club (o los tres)</h2><p>Cada club tiene sus grupos, su día y su libro del mes. Nos encontramos a conversar, no a presentar examen.</p></div>
<div class="s-clubes-lista">${C.clubes.map((c) => `<article class="s-club">
<div class="s-cuaderno" style="background:var(--${c.color});color:${c.id === 'eco' ? 'var(--tinta)' : 'var(--sobre-marca)'};transform:rotate(${giro[c.id]}deg)"><span class="resorte" aria-hidden="true"></span>${deco[c.id]}
<h3 class="sx">${c.nombre.toLowerCase()}</h3>
${etiqueta([['club', c.nombre.toLowerCase(), 26], ['leemos', c.leemos, 21], ['nos vemos', c.lugar, 21]], 'width:82%;transform:rotate(-1.5deg)')}
</div>
<a class="s-pl" href="#" data-ir="la página del club ${c.nombre.toLowerCase()}" style="align-self:flex-start">conocer el club</a>
</article>`).join('')}</div>
</div></section>`;
      },

      momento: () => `<section class="s-momento" aria-labelledby="smo"><div class="s-in">
<p class="mano" style="font-size:30px">así funciona</p>
<h2 id="smo" class="sx">un libro al mes, una conversación sin examen y gente que también te pregunta <span class="res">qué subrayaste</span>.</h2>
</div>
${stk.corazon('width:74px;height:74px;left:6%;top:70px;transform:rotate(-10deg)', 'var(--c1)')}
${stk.hoja('width:66px;height:66px;right:7%;bottom:60px;transform:rotate(12deg)')}
${stk.destello('width:46px;height:46px;right:16%;top:70px;transform:rotate(6deg)', 'var(--comp2)')}
</section>`,

      ins: () => `<section class="s-ins" aria-labelledby="sin" data-ancla="unete"><div class="s-in">
<div style="display:flex;flex-direction:column;gap:20px;position:relative">
<p class="mano" style="font-size:30px">querida lectora, querido lector:</p>
<h2 id="sin" class="sx">únete a la comunidad</h2>
<p style="max-width:460px">Con tu perfil te avisamos de los encuentros y vas guardando, <span class="res">de verdad</span>, los libros que lees en el año.</p>
<div class="s-ins-foto"><div class="s-foto">${L.escena('encuentro')}</div>${stk.tinto('width:70px;height:70px;right:-22px;top:-30px;transform:rotate(-12deg)')}</div>
</div>
<form class="s-form" novalidate>
<h3 class="sx">tu perfil lector</h3>
<label class="s-campo">Tu nombre<input type="text" name="nombre" autocomplete="name"></label>
<label class="s-campo">Tu correo<input type="email" name="correo" autocomplete="email"></label>
<fieldset style="border:0;margin:0;padding:0"><legend class="gs" style="padding:0;margin-bottom:10px;font-size:14px;font-weight:500">¿Qué te gustaría leer?</legend>${chips('s-int')}</fieldset>
<label class="s-aut"><input type="checkbox"><span>Autorizo el tratamiento de mis datos personales según la <a class="enl" href="#" data-ir="la política de datos">política de datos</a> de Lee mi alma (Ley 1581 de 2012).</span></label>
<button type="submit" class="s-pl" style="width:100%">crear mi perfil</button>
<p class="gs" style="font-size:14px;line-height:1.45">El perfil no cuesta; cada club se paga mes a mes.</p>
</form>
</div></section>`,

      pie: () => `<footer class="s-pie"><div class="s-in">
<div class="s-pie-arr"><p class="sx" style="color:var(--tinta);font-size:46px;line-height:1.08;max-width:560px">nos vemos en el próximo encuentro.</p>
<nav aria-label="Pie de página">${['Clubes', 'Álbum', 'Encuentros', 'Política de datos'].map((x) => `<a class="enl" href="#" data-ir="${x.toLowerCase()}">${x}</a>`).join('')}<a class="enl" href="#" data-ir="el Instagram @leemialma">${ic('insta')}@leemialma</a></nav></div>
<p class="gs" style="font-size:14px">© 2026 Lee mi alma · Comunidad de clubes de lectura en Medellín</p>
</div></footer>`,

      tabs: () => `<nav class="s-tabs x-fijo" aria-label="Secciones">${[['inicio', 'Inicio', 1], ['clubes', 'Clubes'], ['album', 'Álbum'], ['perfil', 'Perfil']].map(([i, t, a]) => `<a class="s-tab" href="#" data-ir="${t.toLowerCase()}" ${a ? 'aria-current="page"' : ''}><span class="ic">${ic(i, 20)}</span>${t}</a>`).join('')}</nav>`
    },

    muestras: {
      portadas: () => `<p class="m-tit">Libro ladeado con contorno</p><div class="m-fila" style="gap:36px;padding:12px 0 20px">${libroS(C.libro('pollan'), -5, 170)}${libroS(C.libro('backman'), 3, 170)}${libroS(C.libro('sosa'), -2, 170)}</div>`,
      botones: () => `<p class="m-tit">Botón de borde, etiquetas y campos</p>
<div style="display:flex;flex-direction:column;gap:22px;max-width:520px">
<div class="m-fila" style="gap:14px;align-items:center"><a class="s-pl" href="#">crear mi perfil</a><a class="s-pl mal" href="#" aria-disabled="true">no disponible</a><a class="enl gs" style="font-size:16px" href="#">enlace subrayado</a></div>
${chips('m')}
<label class="s-campo">Tu correo<input type="email" value="lectora@correo.com"></label>
<label class="s-campo error">Tu nombre<input type="text"><span class="err">Escribe tu nombre para que sepamos cómo saludarte.</span></label>
</div>`,
      tipografia: () => `<p class="m-tit">Fraunces suave · Geist · Caveat</p>
<div style="display:flex;flex-direction:column;gap:14px;max-width:620px">
<p class="mano" style="font-size:32px">querida comunidad,</p>
<p class="sx" style="font-size:56px;line-height:1.05">aquí los libros se leen en compañía</p>
<p>Cada mes leemos un libro y nos encontramos a conversarlo, <span class="res">de verdad</span>. Titulares en minúscula y todo a la izquierda.</p>
<p class="gs" style="font-size:15px;color:var(--suave)">Geist para la interfaz: botones, campos, etiquetas y textos pequeños.</p>
</div>`
    },

    iniciar(raiz) {
      raiz.querySelectorAll('.p-superr .s-tg').forEach((b) => b.addEventListener('click', () => {}));
    }
  });
})();
