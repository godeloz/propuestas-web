# propuestas-web · Sala de revisión de Lee mi alma

Sitio para que el cliente recorra, evalúe y elija entre las propuestas de diseño **Superr**, **Fable** y **Bookory** del sitio de Lee mi alma. Es HTML, CSS y JavaScript sin paso de compilación, listo para GitHub Pages.

El método de evaluación está explicado en [`METODOLOGIA.md`](METODOLOGIA.md).

## Páginas

| Página | Para quién | Qué hace |
|---|---|---|
| `entrar.html` | Todos | Entrada con correo y contraseña (si Supabase está configurado) |
| `index.html` | Cliente | Bienvenida, nombre de quien revisa, los cuatro pasos y las tres propuestas con su avance |
| `visor.html` | Cliente | Recorre cada propuesta en escritorio o celular, cambia de paleta y evalúa pieza por pieza |
| `banco.html` | Cliente | Compara las versiones de cada pieza y vota; al final muestra la combinación elegida |
| `resumen.html` | Cliente | Orden de preferencia, preguntas de cierre, lectura de sus respuestas y envío |
| `resultados.html` | Equipo y administradores | Pestañas «Resultados de la evaluación» y «Diagnóstico de navegación», con seguimiento por persona |
| `usuarios.html` | Administradores | Crear usuarios, cambiar permisos, nuevas contraseñas, desactivar y borrar; invitación lista para copiar |
| `lienzo.html` | Interno | Dibuja una propuesta, una pieza o una mezcla. Lo usan los demás dentro de marcos |

Direcciones útiles de `lienzo.html` (sirven para mandar una pieza suelta por WhatsApp):

- `lienzo.html?p=fable` la propuesta completa
- `lienzo.html?p=bookory&c=hero,clubes` solo esas piezas
- `lienzo.html?mix=superr:nav,fable:hero,bookory:clubes&pal=leemialma&tipo=fable` una mezcla
- `&pal=bosque` para otra paleta (`leemialma`, `fable`, `bosque`, `amapola`, `lila`)

## Carpetas

```
propuestas-web/
├── index.html, visor.html, banco.html, resumen.html, resultados.html, lienzo.html
├── datos/
│   ├── config.js      ← proyecto, propuestas, piezas, paletas, palabras, escalas, preguntas
│   └── contenido.js   ← libros, clubes, encuentro y cifras de ejemplo
├── supabase/
│   ├── INSTALAR.md    ← pasos para conectar Supabase
│   ├── revision.sql   ← tablas, permisos y reglas
│   └── functions/revision-usuarios/index.ts ← función que crea usuarios
├── propuestas/
│   ├── superr.js      ← cada propuesta: CSS acotado + una función por pieza
│   ├── fable.js
│   └── bookory.js
└── assets/
    ├── lienzo.css/js  ← paletas, motor de dibujo, capa de evaluación, ilustraciones
    ├── revision.css/js← estilos y núcleo de la sala (guardar, progreso, exportar)
    └── inicio.js, visor.js, banco.js, resumen.js, resultados.js, usuarios.js
```

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a la rama `main` del repositorio `godeloz/propuestas-web`.
2. En GitHub: *Settings → Pages → Build and deployment → Deploy from a branch*, rama `main`, carpeta `/ (root)`.
3. El sitio queda en `https://godeloz.github.io/propuestas-web/`.

Para probar en el computador: `python3 -m http.server 8080` dentro de la carpeta y abrir `http://localhost:8080`. Abrir los archivos con doble clic no funciona bien, porque los marcos necesitan un servidor.

## Cuentas y respuestas

Con Supabase configurado (ver [`supabase/INSTALAR.md`](supabase/INSTALAR.md)):

- Cada persona entra con el correo y la contraseña que le asigna un administrador desde `usuarios.html`.
- Sus respuestas se guardan solas en la tabla `revision_respuestas` mientras avanza (una fila por persona y por ronda, `idProyecto` en `config.js`). También quedan copiadas en su navegador por si se cae la conexión.
- El panel (`resultados.html`) las carga directamente, con un filtro por persona.
- Permisos: **cliente** (evalúa), **equipo** (evalúa y ve resultados) y **administrador** (además maneja usuarios).

Sin Supabase (`url` y `clave` vacías en `config.js`), la sala funciona sin cuentas: el cliente descarga un `.json` al final y tú lo cargas en el panel.

## Diagnóstico de navegación

Mientras la persona recorre las propuestas, el visor registra:

- tiempo en cada propuesta, separado entre escritorio y celular, y cuántas veces volvió;
- segundos que cada pieza estuvo a la vista (al menos un tercio en pantalla);
- hasta dónde bajó en la página;
- los botones y enlaces que tocó dentro de las propuestas («lo que intentó hacer»);
- las paletas que probó y por cuánto tiempo;
- en el banco: si comparó sin nombres, cuántas veces amplió una opción y cuánto tardó en cada decisión.

El panel lo resume en alertas (qué no vieron, qué vieron y no evaluaron, quién pasó menos de un minuto), un mapa de atención por pieza y una tabla por persona.

## Cómo agregar o cambiar una propuesta

Cada archivo de `propuestas/` llama a `LMA.registrar({...})` con:

- `id`, `nombre`, `layout` (`'arriba'` o `'lateral'` si el menú es un panel al costado);
- `tipos`: las letras de titulares, texto y acento (`tit`, `txt`, `mano`);
- `orden`: las piezas en el orden de la página (un arreglo dentro del orden pone dos piezas lado a lado);
- `css`: todo acotado a `.p-<id>`, con los colores en variables de papel (`var(--fondo)`, `var(--tinta)`, `var(--marca)`, `var(--c1)`…) y un `@media (max-width:760px)` para el celular;
- `piezas`: una función por pieza que devuelve su HTML;
- `muestras`: `portadas`, `botones` y `tipografia` para el banco;
- `iniciar(raiz)`: comportamientos propios (menús, cuentas regresivas…).

Después se agrega la propuesta y su lista de piezas en `datos/config.js` y el `<script>` en `lienzo.html`.

Los nombres de pieza compartidos son `nav`, `hero`, `rec`, `clubes`, `ins`, `pie` y `tabs`. Las piezas que solo tiene una propuesta se marcan con `propia: true` en `config.js`.

## Datos de ejemplo

Los libros son los del Instagram del club. Las calificaciones, la cuenta regresiva, «Sábado 11 a. m.» y «142 de 288» son de muestra. La cifra de 400 personas es real. Las ilustraciones ocupan el lugar de las fotos de los encuentros y las portadas son dibujos provisionales.
