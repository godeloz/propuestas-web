/* ============================================================
   Configuración de la sala de revisión
   ------------------------------------------------------------
   Para usar esta sala en otro proyecto, este es el archivo que
   se cambia primero: nombre del proyecto, propuestas, piezas,
   paletas y preguntas. Las propuestas se dibujan en /propuestas.
   ============================================================ */
window.CONFIG = {
  proyecto: 'Lee mi alma',
  sitio: 'leemialma.com',
  clave: 'sala-revision:leemialma:v1',        // dónde se guardan las respuestas en el navegador
  idProyecto: 'leemialma-ronda-1',            // con este nombre se guardan las respuestas en Supabase
  contacto: { nombre: 'Diego', correo: 'godeloz@gmail.com' },
  ronda: 'Ronda 1 · diciembre de 2026',

  // Cuentas y guardado en línea (ver supabase/INSTALAR.md). La clave publicable puede ir en público:
  // las reglas de la base de datos deciden qué puede ver y cambiar cada persona.
  // Si url o clave quedan vacías, la sala funciona sin cuentas y el cliente envía un archivo.
  supabase: {
    url: 'https://ifcflwwyvmnsvlklojel.supabase.co',
    clave: 'sb_publishable_S3r40Ye-2XoFc4dhCjDJ3w_3uIMVXoy',
    funcion: 'revision-usuarios'
  },

  propuestas: [
    {
      id: 'superr', nombre: 'Superr', lema: 'Un cuaderno escolar con luz de tarde',
      resumen: 'Papel crema, bordes en vino, notas a mano y stickers. Todo en minúscula y alineado a la izquierda, como una libreta que se comparte.',
      letra: 'Fraunces suave + Geist + Caveat', menu: 'Barra mínima arriba y pestañas en el celular', color: '#C2561A',
      piezas: ['nav', 'hero', 'rec', 'clubes', 'momento', 'ins', 'pie', 'tabs']
    },
    {
      id: 'fable', nombre: 'Fable', lema: 'El libro es la obra',
      resumen: 'Bandas de color a todo el ancho, portadas como ilustraciones y una serif editorial grande. Sobria y de revista.',
      letra: 'Fraunces + Inter', menu: 'Barra sobre la banda de color y pestañas con píldora', color: '#3868B9',
      piezas: ['nav', 'hero', 'rec', 'clubes', 'app', 'ins', 'pie', 'tabs']
    },
    {
      id: 'bookory', nombre: 'Bookory', lema: 'Una librería que se volvió comunidad',
      resumen: 'Lienzo claro con superficies pastel, una sola letra redonda y un panel lateral que se oculta. Muestra el próximo encuentro y las cifras.',
      letra: 'Sora', menu: 'Panel lateral que se oculta; cajón en el celular', color: '#2E6B57',
      piezas: ['nav', 'hero', 'cifras', 'clubes', 'rec', 'encuentro', 'autores', 'ins', 'pie', 'tabs']
    }
  ],

  // Piezas que se evalúan. Cada propuesta dibuja su versión de cada una.
  piezas: {
    nav:      { nombre: 'Menú', que: 'Cómo se mueve la persona por el sitio en el computador.', solo: 'escritorio-y-movil' },
    hero:     { nombre: 'Módulo principal', que: 'Lo primero que se ve: presenta la comunidad e invita a entrar.' },
    rec:      { nombre: 'Libros recomendados', que: 'El carrusel o la fila con los libros del mes.' },
    clubes:   { nombre: 'Tarjetas de clubes', que: 'Cómo se presentan los tres clubes: literatura, inglés y ecológico.' },
    ins:      { nombre: 'Inscripción', que: 'El formulario para crear el perfil lector.' },
    pie:      { nombre: 'Pie de página', que: 'El cierre de la página, con enlaces e Instagram.' },
    tabs:     { nombre: 'Pestañas del celular', que: 'La barra de abajo en el celular, al alcance del pulgar.', solo: 'movil' },
    momento:  { nombre: 'Frase destacada', que: 'Una frase grande que cuenta cómo funciona el club.', propia: true },
    app:      { nombre: 'La app en el bolsillo', que: 'Bloque que invita a instalar el sitio en el celular.', propia: true },
    cifras:   { nombre: 'La comunidad en cifras', que: 'Cuatro tarjetas con números de la comunidad.', propia: true },
    encuentro:{ nombre: 'Tu próximo encuentro', que: 'Cuenta regresiva y la pregunta de cómo vas a ir.', propia: true },
    autores:  { nombre: 'Autores que hemos leído', que: 'Lista de autores con lo que el club ha leído de cada uno.', propia: true }
  },

  // Recorrido del banco de componentes, en orden.
  banco: [
    { id: 'nav', tipo: 'pieza' },
    { id: 'hero', tipo: 'pieza' },
    { id: 'rec', tipo: 'pieza' },
    { id: 'clubes', tipo: 'pieza' },
    { id: 'ins', tipo: 'pieza' },
    { id: 'pie', tipo: 'pieza' },
    { id: 'tabs', tipo: 'pieza', dispositivo: 'movil' },
    { id: 'propias', tipo: 'propias', nombre: 'Piezas propias', que: 'Bloques que solo tiene una de las propuestas. Dinos si los quieres en el sitio, sin importar de qué propuesta vengan.' },
    { id: 'portadas', tipo: 'muestra', nombre: 'Portadas de libros', que: 'Cómo se dibujan los libros mientras llegan las portadas reales.' },
    { id: 'botones', tipo: 'muestra', nombre: 'Botones y campos', que: 'La forma de los botones, las etiquetas de interés y los campos del formulario.' },
    { id: 'tipografia', tipo: 'muestra', nombre: 'Tipografía', que: 'La familia de letras: titulares, texto y acentos.' },
    { id: 'paleta', tipo: 'paleta', nombre: 'Paleta de color', que: 'La misma pieza con cada paleta. La de Lee mi alma es la de la marca; las otras sirven para comparar.' }
  ],

  paletas: [
    { id: 'leemialma', nombre: 'Lee mi alma', nota: 'Los colores de la marca', sw: ['#F5ECE4', '#4F0607', '#520F52', '#D3E25C', '#FFB1C7', '#D6671F', '#3868B9', '#62A994'] },
    { id: 'fable', nombre: 'Fable traducida', nota: 'Bosque, cielo y mostaza', sw: ['#F7F4EE', '#1D1512', '#064C37', '#43A1D7', '#F2C14E', '#B8461B', '#1B5E8C', '#C8D94A'] },
    { id: 'bosque', nombre: 'Bosque profundo', nota: 'Verdes oscuros con lima', sw: ['#EFEBE1', '#123B36', '#1F5C55', '#C8D94A', '#E8762B', '#B4501A', '#123B36', '#C8D94A'] },
    { id: 'amapola', nombre: 'Amapola y rosa', nota: 'Rojos cálidos y rosa', sw: ['#FBF3EC', '#3B1F16', '#3B1F16', '#F6C1CC', '#F2A08F', '#D8452E', '#7A2414', '#8FA67E'] },
    { id: 'lila', nombre: 'Morado y lila', nota: 'Morados con lima', sw: ['#F7F3EC', '#2B1848', '#4B2E7A', '#C8D94A', '#E8762B', '#6A3B9C', '#2B1848', '#E4DBF5'] }
  ],

  // Herramientas de evaluación
  reacciones: [
    { id: 'encanta', emoji: '❤️', nombre: 'Me encanta', valor: 2 },
    { id: 'gusta', emoji: '👍', nombre: 'Me gusta', valor: 1 },
    { id: 'duda', emoji: '🤔', nombre: 'Tengo dudas', valor: 0 },
    { id: 'igual', emoji: '😐', nombre: 'Me da igual', valor: 0 },
    { id: 'no', emoji: '👎', nombre: 'No me convence', valor: -1 }
  ],
  aspectos: ['Los colores', 'La letra', 'Las formas', 'Las imágenes', 'El orden', 'Los textos', 'Lo fácil de usar', 'El espacio'],
  palabras: {
    // Tarjetas de reacción (adaptadas de las Product Reaction Cards de Microsoft)
    buenas: ['Cálida', 'Acogedora', 'Cercana', 'Literaria', 'Elegante', 'Clara', 'Ordenada', 'Fresca', 'Original', 'Divertida', 'Juvenil', 'Sobria', 'Moderna', 'Artesanal', 'Inspiradora', 'Confiable'],
    malas: ['Fría', 'Seria', 'Recargada', 'Confusa', 'Infantil', 'Genérica', 'Anticuada', 'Aburrida', 'Corporativa', 'Ruidosa']
  },
  escalas: [
    { id: 'tono', izq: 'Cercana', der: 'Institucional' },
    { id: 'energia', izq: 'Tranquila', der: 'Con mucha energía' },
    { id: 'estilo', izq: 'Clásica', der: 'Moderna' },
    { id: 'carga', izq: 'Sobria', der: 'Expresiva' },
    { id: 'marca', izq: 'Nada Lee mi alma', der: 'Muy Lee mi alma' }
  ],
  preguntasFinales: [
    { id: 'nofalta', texto: '¿Qué no puede faltar en el sitio?', ayuda: 'Algo que viste y quieres sí o sí.' },
    { id: 'noquiero', texto: '¿Qué no quieres ver?', ayuda: 'Lo que te sacaría de Lee mi alma.' },
    { id: 'extra', texto: '¿Algo más que quieras contarnos?', ayuda: 'Ideas, dudas, referentes que te gustan.' }
  ]
};
