/* ============================================================
   Contenido de ejemplo de Lee mi alma
   Libros tomados del Instagram del club. Las portadas son
   dibujos provisionales hasta tener las reales.
   ============================================================ */
window.CONTENIDO = {
  libros: [
    { id: 'pollan', titulo: 'Tu mente bajo los efectos de las plantas', autor: 'Michael Pollan', club: 'eco', tono: '#81C992', nota: 'para el club ecológico', estrellas: 5, votos: 18,
      arte: { fondo: '#2F5D3A', tinta: '#F4E9C8', formas: ['left:-16%;top:38%;width:64%;aspect-ratio:1;border-radius:50%;background:#E8A33D', 'right:14%;top:50%;width:14%;aspect-ratio:1;border-radius:50%;background:#C8D94A'] } },
    { id: 'meruane', titulo: 'Sangre en el ojo', autor: 'Lina Meruane', club: 'lit', tono: 'var(--marca)', notaTono: 'claro', nota: 'para leer con el estómago', estrellas: 4, votos: 12,
      arte: { fondo: '#B3261E', tinta: '#F7F0E6', formas: ['left:20%;top:36%;width:60%;aspect-ratio:1;border-radius:50%;border:6px solid #F7F0E6;box-sizing:border-box', 'left:41%;top:50%;width:18%;aspect-ratio:1;border-radius:50%;background:#1D1512'] } },
    { id: 'backman', titulo: 'My Friends', autor: 'Fredrik Backman', club: 'eng', tono: 'var(--c2)', notaTono: 'claro', nota: 'in english, please', estrellas: 4, votos: 9,
      arte: { fondo: '#1F4E79', tinta: '#F7F4EE', formas: ['left:12%;top:40%;width:44%;aspect-ratio:1;border-radius:50%;background:#F2C14E', 'left:40%;top:46%;width:44%;aspect-ratio:1;border-radius:50%;background:#F2B8C6;opacity:.9'] } },
    { id: 'couto', titulo: 'La confesión de la leona', autor: 'Mia Couto', club: 'lit', tono: 'var(--sec)', nota: 'una fábula que muerde', estrellas: 5, votos: 14,
      arte: { fondo: '#E8B23A', tinta: '#2A1A10', formas: ['left:0;right:0;top:42%;height:32%;background:repeating-linear-gradient(90deg,#2A1A10 0 6px,transparent 6px 16px);opacity:.85'] } },
    { id: 'wallace', titulo: 'El planeta inhóspito', autor: 'David Wallace-Wells', club: 'eco', tono: '#62B8BB', nota: 'para mirar el cielo distinto', estrellas: 4, votos: 11,
      arte: { fondo: '#E26B2C', tinta: '#1D1512', formas: ['left:8%;right:8%;top:52%;height:28%;border-radius:999px 999px 0 0;background:#1D1512', 'left:42%;top:38%;width:16%;aspect-ratio:1;border-radius:50%;background:#F7F4EE'] } },
    { id: 'sosa', titulo: 'La traición de mi lengua', autor: 'Camila Sosa Villada', club: 'lit', tono: '#FFB1C7', nota: 'para leer despacio', estrellas: 5, votos: 16,
      arte: { fondo: '#F2B8C6', tinta: '#4A1430', formas: ['left:28%;top:42%;width:44%;aspect-ratio:1;background:#B3261E;transform:rotate(45deg);border-radius:6px'] } },
    { id: 'ackerman', titulo: 'La conducta de los pájaros', autor: 'Jennifer Ackerman', club: 'eco', tono: '#DAE33C', nota: 'ojos al árbol', estrellas: 4, votos: 8,
      arte: { fondo: '#9FD0E8', tinta: '#14324A', formas: ['right:16%;top:42%;width:22%;aspect-ratio:1;border-radius:50% 50% 50% 0;background:#14324A', 'right:46%;top:56%;width:14%;aspect-ratio:1;border-radius:50% 50% 50% 0;background:#F7F4EE', 'right:28%;top:68%;width:10%;aspect-ratio:1;border-radius:50% 50% 50% 0;background:#E26B2C'] } },
    { id: 'thoreau', titulo: 'Walden', autor: 'Henry David Thoreau', club: 'eco', tono: 'var(--c3)', nota: 'un clásico sin afán', estrellas: 4, votos: 10,
      arte: { fondo: '#DCE5C3', tinta: '#2F4A2A', formas: ['left:12%;right:12%;top:46%;height:28%;background:repeating-linear-gradient(0deg,#2F4A2A 0 2px,transparent 2px 12px)', 'right:16%;top:30%;width:20%;aspect-ratio:1;border-radius:50%;background:#E26B2C'] } },
    { id: 'painter', titulo: 'Better than the movies', autor: 'Lynn Painter', club: 'eng', tono: '#F6D04D', nota: 'a rom-com to practice', estrellas: 4, votos: 7,
      arte: { fondo: '#F6D04D', tinta: '#3A1E4A', formas: ['left:-12%;top:40%;width:62%;aspect-ratio:1;border-radius:50%;background:#F2B8C6', 'right:12%;top:52%;width:26%;aspect-ratio:1;border-radius:50%;background:#3A1E4A'] } }
  ],
  clubes: [
    { id: 'lit', nombre: 'Literatura', largo: 'Club de literatura', color: 'c1', texto: 'Novela, cuento y crónica para conversar sin prisa y sin examen.', leemos: 'novela, cuento y crónica', lugar: 'presencial y virtual', modalidad: 'Grupos presenciales y virtuales', mes: 'meruane', leidos: ['meruane', 'couto', 'sosa'] },
    { id: 'eng', nombre: 'En inglés', largo: 'Club en inglés', color: 'c2', texto: 'Leemos y conversamos en inglés, cada quien a su ritmo.', leemos: 'novelas en inglés, a tu ritmo', lugar: 'virtual y en café', modalidad: 'Grupos presenciales y virtuales', mes: 'backman', leidos: ['backman', 'painter'] },
    { id: 'eco', nombre: 'Ecológico', largo: 'Club ecológico', color: 'c3', texto: 'Plantas, animales y el planeta. Nos encontramos en Ojo de Agua.', leemos: 'plantas, animales y el planeta', lugar: 'en Ojo de Agua', modalidad: 'Presencial · Ojo de Agua', mes: 'pollan', leidos: ['pollan', 'wallace', 'thoreau'] }
  ],
  encuentro: { club: 'Club ecológico', lugar: 'Ojo de Agua', hora: '11:00 a. m.', libro: 'pollan', dias: 2 },
  cifras: [
    { n: '400', t: 'personas en la comunidad', ic: 'gente', tono: 'rosa' },
    { n: '3 clubes', t: 'literatura, inglés y ecológico', ic: 'clubes', tono: 'eng' },
    { n: 'Cada semana', t: 'nos vemos por grupo', ic: 'cal', tono: 'eco' },
    { n: '1 al mes', t: 'libro por grupo', ic: 'libro', tono: 'lima' }
  ]
};
window.CONTENIDO.libro = (id) => window.CONTENIDO.libros.find((l) => l.id === id);
window.CONTENIDO.club = (id) => window.CONTENIDO.clubes.find((c) => c.id === id);
