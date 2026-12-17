/* ============================================================
   Propuesta Fable · «el libro es la obra»
   Traduce referentes/FABLE-DESIGN.md. Bandas de color a todo
   el ancho, portadas como ilustraciones, serif editorial.
   ============================================================ */
(function () {
  const L = window.LMA, C = window.CONTENIDO;
  const ic = L.ic;
  const estrella = (f) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.6l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z" style="fill:${f}"/></svg>`;
  const cruz = (f) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" style="fill:${f}"/></svg>`;

  const portada = (id, o = {}) => L.arte(C.libro(id), Object.assign({ clase: 'f-cub' }, o));

  const chips = (sel = 'eco') => `<div class="f-chips">${C.clubes.map((c) => `<button type="button" class="f-ch${c.id === sel ? ' on' : ''}" data-alterna aria-pressed="${c.id === sel}"><span class="ok">${ic('check', 18, 2.2)}</span>${c.nombre}</button>`).join('')}</div>`;

  const celular = () => `<div class="f-cel" role="img" aria-label="La app en el celular: el próximo encuentro, el libro del mes y el álbum de lecturas"><div class="f-cel-in" aria-hidden="true">
<div class="f-cel-cab"><div style="display:flex;align-items:center;justify-content:space-between">${L.logo(28)}${ic('perfil', 16)}</div><span class="fx" style="font-size:24px;line-height:.95">Tu sala</span></div>
<div style="padding:12px;display:flex;flex-direction:column;gap:12px;flex:1">
<div class="f-cel-card"><span class="k">Próximo encuentro</span><span class="fx" style="font-size:17px;line-height:1.1">Club ecológico</span><span style="font-size:11px">Sábado 11 a. m. · Ojo de Agua</span></div>
<div style="display:flex;gap:10px;align-items:center">${portada('pollan', { estilo: 'width:48px;padding:4px;font-size:6px' })}<span style="display:flex;flex-direction:column;gap:2px"><span class="k">Libro del mes</span><span class="fx" style="font-size:13px;line-height:1.15;font-style:italic">Tu mente bajo los efectos de las plantas</span></span></div>
<div style="display:flex;flex-direction:column;gap:6px"><span class="k">Tu álbum · 2026</span><div style="display:flex;gap:6px">${['thoreau', 'meruane', 'backman', 'couto'].map((x) => portada(x, { estilo: 'width:40px;padding:4px;font-size:5px' })).join('')}</div></div>
<div class="f-cel-card" style="flex-direction:row;align-items:center;gap:10px"><span style="width:30px;height:30px;border-radius:50%;background:var(--acento);display:flex;align-items:center;justify-content:center">${ic('libro', 15)}</span><span style="display:flex;flex-direction:column"><span class="k">Vas en la página</span><span style="font-size:13px;font-weight:700">142 de 288</span></span></div>
</div>
<div class="f-cel-tabs">${[['inicio', 'Inicio', 1], ['clubes', 'Clubes'], ['album', 'Álbum'], ['perfil', 'Perfil']].map(([i, t, a]) => `<span class="${a ? 'on' : ''}"><span class="ic">${ic(i, 15)}</span>${t}</span>`).join('')}</div>
</div></div>`;

  const css = `
.p-fable{--f-tit:'Fraunces',Georgia,serif;--f-txt:'Inter',system-ui,sans-serif;--f-mano:'Fraunces',Georgia,serif;background:var(--fondo);color:var(--tinta);font-family:var(--f-txt);font-feature-settings:"ss01" 1,"cv11" 1;letter-spacing:-.02em;font-size:16px;line-height:1.5}
.p-fable .fx{font-family:var(--f-tit);font-weight:400;font-optical-sizing:auto;letter-spacing:0;margin:0}
.p-fable .f-in{max-width:1200px;margin:0 auto}
.p-fable .f-po,.p-fable .f-pb{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 28px;border-radius:60px;border:0;font:500 16px/1 var(--f-txt);letter-spacing:-.02em;text-decoration:none;cursor:pointer;transition:transform 150ms cubic-bezier(.16,1,.3,1),box-shadow 150ms cubic-bezier(.16,1,.3,1)}
.p-fable .f-po{background:var(--tinta);color:var(--fondo);box-shadow:0 4px 20px rgba(29,21,18,.28)}
.p-fable .f-pb{background:#FFFFFF;color:var(--tinta);box-shadow:0 4px 20px rgba(0,0,0,.25)}
.p-fable .f-po:hover,.p-fable .f-pb:hover{transform:translateY(-1px);box-shadow:0 6px 24px rgba(29,21,18,.36)}
.p-fable .f-po.mal{background:var(--linea);color:var(--suave);box-shadow:none;cursor:not-allowed}
.p-fable .f-en{color:inherit;font:500 16px/1.4 var(--f-txt);letter-spacing:-.02em;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:5px}
.p-fable .f-en:hover{text-decoration-thickness:2px}
.p-fable a:focus-visible,.p-fable button:focus-visible,.p-fable input:focus-visible{outline:none;box-shadow:0 0 0 3px var(--fondo),0 0 0 6px var(--tinta)}
.p-fable .f-cub{border-radius:3px 6px 6px 3px;box-shadow:inset 7px 0 0 rgba(0,0,0,.14),0 2px 8px rgba(0,0,0,.2)}
.p-fable .f-cub .t{font-family:var(--f-tit);font-weight:400;line-height:1.02}
.p-fable .f-cub .a{font-family:var(--f-txt);font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:.5em}
.p-fable .f-conf{position:absolute;display:block}
.p-fable .f-conf svg{width:100%;height:100%}

/* Menú */
.p-fable.x-nav{background:var(--marca);color:var(--sobre-marca)}
.p-fable .f-nav .f-in{padding:18px 32px;display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px}
.p-fable .f-logo{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:inherit;min-height:44px}
.p-fable .f-logo .fx{font-size:22px;font-weight:500}
.p-fable .f-links{flex:1;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 28px}
.p-fable .f-links a{font-size:15px;text-decoration-color:transparent;min-height:44px;display:inline-flex;align-items:center}
.p-fable .f-links a:hover{text-decoration-color:currentColor}
.p-fable .f-acc{display:flex;align-items:center;gap:20px}

/* Módulo principal */
.p-fable.x-hero{background:var(--marca);color:var(--sobre-marca)}
.p-fable .f-hero .f-in{padding:48px 32px 72px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:48px;align-items:center}
.p-fable .f-hero h1{font-size:clamp(52px,6vw,84px);line-height:.88}
.p-fable .f-comp{position:relative;width:100%;max-width:540px;aspect-ratio:1;justify-self:center;container-type:inline-size}
.p-fable .f-comp .f-cub{width:100%;padding:3cqw;font-size:4.4cqw}
.p-fable .f-tarjeta{position:absolute;left:22%;bottom:3%;z-index:3;background:var(--fondo);color:var(--tinta);border-radius:12px;padding:2.4cqw 3.2cqw;box-shadow:0 4px 20px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:.6cqw}

/* Recomendados */
.p-fable.x-rec{background:var(--marca);color:var(--sobre-marca)}
.p-fable .f-rec{padding:0 0 72px}
.p-fable .f-rec-cab{max-width:1200px;margin:0 auto;padding:0 32px 20px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px}
.p-fable .f-fila{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:8px 32px 24px max(32px, calc((100% - 1200px) / 2 + 32px));scroll-padding-left:max(32px, calc((100% - 1200px) / 2 + 32px))}
.p-fable .f-fila::-webkit-scrollbar{display:none}
.p-fable .f-fila .f-cub{scroll-snap-align:start;width:176px;padding:14px;font-size:20px;transition:transform .2s}
.p-fable .f-fila .f-cub:hover{transform:translateY(-6px)}
.p-fable .f-fila .f-cub .a{font-size:10px}

/* Clubes */
.p-fable .f-clubes{padding:100px 32px}
.p-fable .f-clubes .f-in{display:flex;flex-direction:column;gap:48px}
.p-fable .f-cab{display:flex;flex-wrap:wrap;gap:24px 48px;justify-content:space-between;align-items:flex-end}
.p-fable .f-cab h2{font-size:clamp(40px,4.4vw,60px);line-height:.94;max-width:560px}
.p-fable .f-clubes-lista{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:24px}
.p-fable .f-club{background:var(--superficie);border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(29,21,18,.10);display:flex;flex-direction:column;min-width:0}
.p-fable .f-club-tapa{position:relative;overflow:hidden;height:260px;padding:24px;display:flex;align-items:flex-end}
.p-fable .f-club-tapa h3{position:relative;z-index:1;font-size:60px;line-height:.9}
.p-fable .f-club-cuerpo{padding:24px;display:flex;flex-direction:column;gap:16px;flex:1}

/* App */
.p-fable.x-app{background:var(--acento);color:var(--tinta)}
.p-fable .f-app .f-in{padding:100px 32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:48px;align-items:center}
.p-fable .f-marco{justify-self:center;background:#FFFFFF;border-radius:48px;padding:40px 64px;box-shadow:0 4px 20px rgba(0,0,0,.22);display:flex;justify-content:center}
.p-fable .f-cel{width:280px;flex:none;border-radius:36px;padding:10px;background:#FFFFFF;box-shadow:0 0 0 1px var(--linea),0 16px 40px rgba(29,21,18,.18)}
.p-fable .f-cel-in{height:480px;border-radius:28px;overflow:hidden;background:var(--fondo);color:var(--tinta);display:flex;flex-direction:column;font-size:12px}
.p-fable .f-cel-cab{background:var(--marca);color:var(--sobre-marca);padding:16px 16px 18px;display:flex;flex-direction:column;gap:10px}
.p-fable .f-cel-card{background:var(--superficie);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:3px;box-shadow:0 2px 10px rgba(29,21,18,.08)}
.p-fable .f-cel .k{font-size:10px;font-weight:600;color:var(--suave)}
.p-fable .f-cel-tabs{background:var(--superficie);padding:8px 6px 10px;display:flex;justify-content:space-around;box-shadow:0 -2px 10px rgba(29,21,18,.06)}
.p-fable .f-cel-tabs>span{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-weight:500}
.p-fable .f-cel-tabs .ic{display:flex;align-items:center;justify-content:center;width:36px;height:22px;border-radius:60px}
.p-fable .f-cel-tabs .on{font-weight:700}
.p-fable .f-cel-tabs .on .ic{background:var(--tinta);color:var(--fondo)}

/* Inscripción */
.p-fable .f-ins .f-in{padding:100px 32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:48px;align-items:start}
.p-fable .f-ins h2{font-size:clamp(40px,4.4vw,60px);line-height:.94;max-width:520px}
.p-fable .f-ins-foto{height:280px;border-radius:24px;overflow:hidden}
.p-fable .f-form{background:#FFFFFF;border-radius:48px;padding:40px;box-shadow:0 4px 20px rgba(29,21,18,.16);display:flex;flex-direction:column;gap:20px}
.p-fable .f-campo{display:flex;flex-direction:column;gap:6px;font:600 14px/1.3 var(--f-txt);letter-spacing:-.01em}
.p-fable .f-campo input{font:400 16px var(--f-txt);min-height:52px;padding:0 16px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--tinta) 48%,transparent);background:var(--fondo);color:var(--tinta);width:100%}
.p-fable .f-chips{display:flex;flex-wrap:wrap;gap:8px}
.p-fable .f-ch{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:8px;font:500 15px var(--f-txt);letter-spacing:-.02em;cursor:pointer;background:var(--fondo);color:var(--tinta);border:1.5px solid color-mix(in srgb,var(--tinta) 48%,transparent)}
.p-fable .f-ch .ok{display:none}
.p-fable .f-ch.on{background:var(--tinta);color:var(--fondo);border-color:var(--tinta)}
.p-fable .f-ch.on .ok{display:inline-flex}
.p-fable .f-aut{display:flex;gap:12px;align-items:flex-start;font-size:14px;line-height:1.45;color:var(--suave);cursor:pointer}
.p-fable .f-aut input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--tinta)}

/* Pie */
.p-fable.x-pie{background:var(--tinta);color:var(--fondo)}
.p-fable .f-pie .f-in{padding:64px 32px 40px;display:flex;flex-direction:column;gap:40px}
.p-fable .f-pie-arr{display:flex;flex-wrap:wrap;gap:32px 64px;justify-content:space-between;align-items:flex-start}
.p-fable .f-pie nav{display:flex;flex-wrap:wrap;gap:8px 32px}
.p-fable .f-pie nav a{font-size:15px;min-height:44px;display:inline-flex;align-items:center;gap:8px}

/* Pestañas */
.p-fable.x-tabs{display:none}
.p-fable .f-tabs{display:flex;justify-content:space-around;background:var(--superficie);padding:8px 6px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 20px rgba(29,21,18,.10)}
.p-fable .f-tab{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px;min-height:52px;justify-content:center;text-decoration:none;color:var(--tinta);font:500 12px var(--f-txt);letter-spacing:-.01em}
.p-fable .f-tab .ic{display:flex;align-items:center;justify-content:center;width:56px;height:32px;border-radius:60px}
.p-fable .f-tab[aria-current="page"]{font-weight:700}
.p-fable .f-tab[aria-current="page"] .ic{background:var(--tinta);color:var(--fondo)}

/* Muestras */
.p-fable.x-muestra{padding:40px 32px}
.p-fable .m-tit{font:600 12px var(--f-txt);letter-spacing:.08em;text-transform:uppercase;color:var(--suave);margin-bottom:14px}

@media (max-width:760px){
  .p-fable .f-nav .f-in{padding:12px 20px;gap:12px}
  .p-fable .f-links,.p-fable .f-acc .f-pb{display:none}
  .p-fable .f-acc{margin-left:auto}
  .p-fable .f-hero .f-in{padding:20px 20px 48px;gap:24px}
  .p-fable .f-hero h1{font-size:48px;line-height:.92}
  .p-fable .f-hero p{font-size:17px!important}
  .p-fable .f-comp{max-width:340px;order:-1}
  .p-fable .f-rec{padding-bottom:48px}
  .p-fable .f-rec-cab{padding:0 20px 14px}
  .p-fable .f-fila{padding:8px 20px 20px;scroll-padding-left:20px}
  .p-fable .f-fila .f-cub{width:148px;font-size:17px}
  .p-fable .f-clubes{padding:64px 20px}
  .p-fable .f-clubes .f-in{gap:32px}
  .p-fable .f-club-tapa{height:200px}
  .p-fable .f-club-tapa h3{font-size:48px}
  .p-fable .f-app .f-in{padding:64px 20px;gap:32px}
  .p-fable .f-marco{padding:24px;border-radius:32px}
  .p-fable .f-cel{width:240px}
  .p-fable .f-cel-in{height:420px}
  .p-fable .f-ins .f-in{padding:64px 20px;gap:32px}
  .p-fable .f-ins-foto{height:200px}
  .p-fable .f-form{border-radius:32px;padding:24px}
  .p-fable .f-pie .f-in{padding:48px 20px 32px}
  .p-fable.x-tabs{display:block;position:fixed;left:0;right:0;bottom:0;z-index:40}
  .p-fable.x-muestra{padding:28px 20px}
}`;

  L.registrar({
    id: 'fable',
    nombre: 'Fable',
    layout: 'arriba',
    tipos: { tit: "'Fraunces',Georgia,serif", txt: "'Inter',system-ui,sans-serif", mano: "'Fraunces',Georgia,serif" },
    orden: ['nav', 'hero', 'rec', 'clubes', 'app', 'ins', 'pie', 'tabs'],
    css,
    piezas: {
      nav: () => `<header class="f-nav"><div class="f-in">
<a href="#" class="f-logo" data-ir="el inicio" aria-label="Lee mi alma, inicio">${L.logo(44)}<span class="fx">Lee mi alma</span></a>
<nav class="f-links" aria-label="Principal"><a class="f-en" href="#clubes">Clubes</a><a class="f-en" href="#" data-ir="el álbum de lecturas">Álbum</a><a class="f-en" href="#" data-ir="la agenda de encuentros">Encuentros</a></nav>
<div class="f-acc"><a class="f-en" href="#" data-ir="la página para ingresar" style="font-size:15px">Ingresar</a><a class="f-pb" href="#unete" style="min-height:44px;padding:0 20px;font-size:15px">Crear mi perfil</a></div>
</div></header>`,

      hero: () => `<section class="f-hero" aria-labelledby="fh"><div class="f-in">
<div style="max-width:540px;display:flex;flex-direction:column;gap:28px">
<h1 id="fh" class="fx">Los libros se leen mejor en compañía.</h1>
<p style="font-size:19px;line-height:1.5;max-width:470px">Somos una comunidad de clubes de lectura en Medellín. Cada mes nos encontramos a conversar lo que leímos: literatura, libros en inglés y lecturas sobre el planeta.</p>
<div style="display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center"><a class="f-pb" href="#clubes">Conoce los clubes</a><a class="f-en" href="#unete">Crear mi perfil</a></div>
</div>
<div class="f-comp" role="img" aria-label="Portadas de los recomendados: Tu mente bajo los efectos de las plantas, El planeta inhóspito y Walden">
<span class="f-conf" style="left:4%;top:4%;width:10%;height:10%">${estrella('var(--sec)')}</span>
<span class="f-conf" style="right:26%;top:2%;width:5%;height:5%">${estrella('var(--sobre-marca)')}</span>
<span class="f-conf" style="right:10%;bottom:8%;width:9%;aspect-ratio:1;border-radius:50%;background:var(--acento)"></span>
<span class="f-conf" style="left:8%;bottom:14%;width:7%;height:7%">${cruz('var(--c3)')}</span>
<span class="f-conf" style="right:2%;top:50%;width:4%;aspect-ratio:1;border-radius:50%;background:var(--c1)"></span>
<span class="f-conf" style="left:2%;top:40%;width:7%;aspect-ratio:1;border-radius:50%;border:.9cqw solid var(--acento)"></span>
<div style="position:absolute;left:4%;top:24%;width:34%;transform:rotate(-7deg)">${portada('wallace')}</div>
<div style="position:absolute;right:5%;top:12%;width:34%;transform:rotate(6deg)">${portada('thoreau')}</div>
<div style="position:absolute;left:29%;top:14%;width:42%;z-index:2">${portada('pollan', { estilo: 'font-size:5cqw;padding:3.4cqw;box-shadow:inset 8px 0 0 rgba(0,0,0,.14),0 18px 40px rgba(0,0,0,.35)' })}</div>
<div class="f-tarjeta"><span style="font-size:2.6cqw;font-weight:600;color:var(--suave)">Recomendado de la semana</span><span class="fx" style="font-size:4.2cqw;line-height:1">Club ecológico</span></div>
</div>
</div></section>`,

      rec: () => `<section class="f-rec" aria-labelledby="frec">
<div class="f-rec-cab"><h2 id="frec" class="fx" style="font-size:30px;font-weight:500;line-height:1.08">Recomendados por el club</h2><a class="f-en" href="#" data-ir="todos los recomendados" style="font-size:15px">Ver todos los recomendados</a></div>
<div class="f-fila" role="list" aria-label="Libros recomendados">${C.libros.map((l) => portada(l.id, { href: '#' })).join('')}</div>
</section>`,

      clubes: () => {
        const deco = {
          lit: `<span class="f-conf" style="right:-8%;top:-18%;width:46%;aspect-ratio:1;border-radius:50%;background:var(--sec)"></span><span class="f-conf" style="right:22%;top:18%;width:30px;height:30px">${estrella('var(--fondo)')}</span>`,
          eng: `<span class="f-conf" style="right:6%;top:10%;width:30%;aspect-ratio:1;border-radius:50%;background:var(--acento)"></span><span class="f-conf" style="right:20%;top:20%;width:30%;aspect-ratio:1;border-radius:50%;border:4px solid var(--sobre-marca)"></span>`,
          eco: `<span class="f-conf" style="right:12%;top:14%;width:40px;height:40px">${cruz('var(--c3f)')}</span><span class="f-conf" style="right:-10%;bottom:-30%;width:40%;aspect-ratio:1;border-radius:50%;background:var(--marca)"></span>`
        };
        return `<section class="f-clubes" aria-labelledby="fcl" data-ancla="clubes"><div class="f-in">
<div class="f-cab"><h2 id="fcl" class="fx">Tres clubes, una misma mesa.</h2>
<div style="display:flex;flex-direction:column;gap:20px;max-width:440px;align-items:flex-start"><p style="font-size:18px;line-height:1.5;color:var(--suave)">Cada club tiene sus grupos, su día y su libro del mes. Puedes estar en uno o en los tres.</p><a class="f-po" href="#" data-ir="los horarios y la matrícula">Ver horarios y matrícula</a></div></div>
<div class="f-clubes-lista">${C.clubes.map((c) => `<article class="f-club">
<div class="f-club-tapa" style="background:var(--${c.color});color:${c.id === 'eco' ? 'var(--tinta)' : 'var(--sobre-marca)'}">${deco[c.id]}<h3 class="fx">${c.nombre}</h3></div>
<div class="f-club-cuerpo"><p style="color:var(--suave)">${c.texto}</p>
<div style="display:flex;flex-direction:column;gap:4px"><p style="font-size:13px;font-weight:600;color:var(--suave)">Hemos leído</p><p class="fx" style="font-size:19px;font-style:italic;line-height:1.3">${c.leidos.map((x) => C.libro(x).titulo).join(' · ')}</p></div>
<a class="f-en" href="#" data-ir="la página del club ${c.nombre.toLowerCase()}" style="margin-top:auto;display:inline-flex;align-items:center;gap:8px;min-height:44px">Conoce el club ${c.id === 'lit' ? 'de literatura' : c.id === 'eng' ? 'en inglés' : 'ecológico'}${ic('flecha', 18)}</a></div>
</article>`).join('')}</div>
</div></section>`;
      },

      app: () => `<section class="f-app" aria-labelledby="fapp"><div class="f-in">
<div style="max-width:520px;display:flex;flex-direction:column;gap:28px">
<h2 id="fapp" class="fx" style="font-size:clamp(40px,4.4vw,60px);line-height:.94">Tu club, en el bolsillo.</h2>
<p style="font-size:19px;line-height:1.5">Instala Lee mi alma en tu celular como una app. Ahí ves cuándo es el próximo encuentro, qué libro toca y lo que llevas leído en el año.</p>
<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start"><a class="f-po" href="#" data-ir="la instalación de la app">Instalar la app</a><p style="font-size:14px;line-height:1.45">Se instala desde el navegador, sin pasar por la tienda de apps.</p></div>
</div>
<div class="f-marco">${celular()}</div>
</div></section>`,

      ins: () => `<section class="f-ins" aria-labelledby="fins" data-ancla="unete"><div class="f-in">
<div style="display:flex;flex-direction:column;gap:28px">
<h2 id="fins" class="fx">Únete a la comunidad.</h2>
<p style="font-size:18px;line-height:1.5;color:var(--suave);max-width:480px">Crea tu perfil lector: te avisamos de los encuentros y vas guardando los libros que lees. El perfil no cuesta; cada club se paga mes a mes.</p>
<div class="f-ins-foto">${L.escena('encuentro')}</div>
</div>
<form class="f-form" novalidate><h3 class="fx" style="font-size:30px;font-weight:500;line-height:1.08">Crea tu perfil lector</h3>
<label class="f-campo">Tu nombre<input type="text" autocomplete="name"></label>
<label class="f-campo">Tu correo<input type="email" autocomplete="email"></label>
<fieldset style="border:0;margin:0;padding:0"><legend style="padding:0;margin-bottom:10px;font:600 14px var(--f-txt)">¿Qué te gustaría leer?</legend>${chips()}</fieldset>
<label class="f-aut"><input type="checkbox"><span>Autorizo el tratamiento de mis datos personales según la <a class="f-en" href="#" data-ir="la política de datos" style="font-size:14px;color:var(--tinta)">política de datos</a> de Lee mi alma (Ley 1581 de 2012).</span></label>
<button type="submit" class="f-po" style="width:100%">Crear mi perfil</button></form>
</div></section>`,

      pie: () => `<footer class="f-pie"><div class="f-in">
<div class="f-pie-arr"><div style="display:flex;flex-direction:column;gap:12px;max-width:340px"><a href="#" class="f-logo" data-ir="el inicio" aria-label="Lee mi alma, inicio">${L.logo(44)}<span class="fx">Lee mi alma</span></a><p style="font-size:15px">Comunidad de clubes de lectura en Medellín: literatura, inglés y ecológico.</p></div>
<nav aria-label="Pie de página">${['Clubes', 'Álbum', 'Encuentros', 'Política de datos'].map((x) => `<a class="f-en" href="#" data-ir="${x.toLowerCase()}">${x}</a>`).join('')}<a class="f-en" href="#" data-ir="el Instagram @leemialma">${ic('insta')}@leemialma</a></nav></div>
<p style="font-size:13px;opacity:.8">© 2026 Lee mi alma</p>
</div></footer>`,

      tabs: () => `<nav class="f-tabs x-fijo" aria-label="Secciones">${[['inicio', 'Inicio', 1], ['clubes', 'Clubes'], ['album', 'Álbum'], ['perfil', 'Perfil']].map(([i, t, a]) => `<a class="f-tab" href="#" data-ir="${t.toLowerCase()}" ${a ? 'aria-current="page"' : ''}><span class="ic">${ic(i, 20)}</span>${t}</a>`).join('')}</nav>`
    },

    muestras: {
      portadas: () => `<p class="m-tit">Portada como obra</p><div style="display:flex;gap:16px;flex-wrap:wrap">${['pollan', 'meruane', 'backman'].map((x) => portada(x, { estilo: 'width:150px;padding:14px;font-size:19px' })).join('')}</div>`,
      botones: () => `<p class="m-tit">Píldora oscura, píldora blanca, enlace y chips</p>
<div style="display:flex;flex-direction:column;gap:22px;max-width:540px">
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><a class="f-po" href="#">Crear mi perfil</a><a class="f-po mal" href="#">No disponible</a><a class="f-en" href="#">Enlace subrayado</a></div>
<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;background:var(--marca);color:var(--sobre-marca);padding:18px;border-radius:12px"><a class="f-pb" href="#">Conoce los clubes</a><a class="f-en" href="#">Crear mi perfil</a></div>
${chips()}
<label class="f-campo">Tu correo<input type="email" value="lectora@correo.com"></label>
</div>`,
      tipografia: () => `<p class="m-tit">Fraunces · Inter</p>
<div style="display:flex;flex-direction:column;gap:16px;max-width:620px">
<p class="fx" style="font-size:60px;line-height:.9">Los libros se leen mejor en compañía.</p>
<p style="font-size:19px">Cada mes nos encontramos a conversar lo que leímos. Inter con tracking negativo para el texto y la interfaz.</p>
<p class="fx" style="font-size:22px;font-style:italic">Sangre en el ojo · La confesión de la leona</p>
</div>`
    }
  });
})();
