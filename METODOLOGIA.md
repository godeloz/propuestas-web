# Método de revisión de propuestas

Una forma de que el cliente vea, recorra y elija entre varias propuestas de diseño sin que la conversación se quede en «me gusta más la segunda». Está pensado para repetirse en cualquier proyecto: cambian las propuestas y la configuración, el método queda igual.

## La idea

El cliente no elige una propuesta entera. Elige **piezas**. Primero vive cada propuesta como un sitio real, después la desarma y al final arma la suya. Cada paso deja datos que se pueden comparar entre personas.

## Los cuatro pasos

### 1. Recorrer (primera impresión)

El cliente navega cada propuesta completa, en computador y en celular, antes de calificar nada.

- **Tarjetas de reacción.** Elige hasta cinco palabras de una lista mixta de positivas y negativas (cálida, literaria, recargada, genérica…). Es una adaptación de las *Product Reaction Cards* de Microsoft: mezclar palabras buenas y malas evita que todas las respuestas sean amables, y deja ver el carácter que cada propuesta transmite.
- **Calificación general** de 1 a 5.
- **Escalas de diferencial semántico** entre pares de palabras (cercana ↔ institucional, sobria ↔ expresiva, nada ↔ muy de la marca). Sirven para ubicar las propuestas en un mismo mapa, aunque gusten por razones distintas.
- **Tiempo de lectura.** La sala anota cuánto tiempo pasa el cliente en cada propuesta y si la vio en los dos dispositivos.

### 2. Evaluar las piezas

Con el interruptor «Evaluar», cada parte de la página muestra una etiqueta. El cliente toca la pieza y responde en el panel:

- **Reacción** (me encanta, me gusta, tengo dudas, me da igual, no me convence). «Tengo dudas» se separa de «me da igual»: avisa que algo no se entiende, que es un problema distinto a que no guste.
- **Calificación** de 1 a 5 sobre qué tan bien resuelve la pieza lo que tiene que hacer.
- **Qué le gusta y qué cambiaría**, con las mismas etiquetas de aspecto (colores, letra, formas, imágenes, orden, textos, facilidad de uso, espacio). Usar las mismas en las dos listas permite contar después qué aspecto pesa más.
- **Comentario libre.**

### 3. Elegir en el banco de componentes

Las versiones de cada pieza aparecen una al lado de la otra, aisladas del resto de la página. Por cada una, el cliente marca:

- **Mi favorita** (una sola),
- **Me sirve** (varias),
- **No va** (varias).

Tres niveles, y no solo una favorita, porque la segunda opción también es información: dice qué se puede negociar.

- **Comparar sin nombres.** Esconde de qué propuesta viene cada opción y cambia el orden. Reduce el efecto halo: que una pieza guste solo porque la propuesta completa gustó.
- **Piezas propias.** Lo que solo tiene una propuesta se vota aparte (la quiero / tal vez / no), sin competir con nada.
- **Muestras.** Portadas, botones y tipografía se comparan como piezas sueltas.
- **Paleta.** Las piezas que el cliente eligió se muestran con cada paleta.
- **Tu combinación.** Al final, la sala arma una página con las piezas elegidas, la letra y la paleta, y le pregunta al cliente si las piezas conviven bien. Es el momento en que aparecen los choques que no se ven pieza por pieza.

### 4. Cerrar y enviar

- **Orden de preferencia** de las propuestas completas (1.º, 2.º, 3.º).
- **Tres preguntas abiertas:** qué no puede faltar, qué no quiere ver, algo más.
- **Lectura automática** de sus respuestas (lo que más le gustó, lo que no, lo que le dejó dudas) para que confirme que lo entendimos.
- **Envío:** descarga un archivo y lo manda por correo, o se envía solo si hay un servidor configurado.

## Lo que se observa sin preguntar

Lo que la persona dice y lo que hace no siempre coinciden. Por eso el visor también registra la navegación: cuánto tiempo mira cada pieza, hasta dónde baja, si revisó el celular, qué botones intentó tocar y qué paletas probó. Una pieza que recibe cinco estrellas pero que nadie miró más de dos segundos no está validada; un botón que todos intentan tocar dice qué esperan encontrar en el sitio.

## Cuentas

Cada persona entra con un correo y una contraseña que asigna quien diseña. Así cada respuesta tiene nombre, se puede seguir el avance de cada cliente y las respuestas llegan solas, sin archivos. Hay tres permisos: cliente (evalúa), equipo (evalúa y ve resultados) y administrador (además maneja usuarios).

## Lo que recibe quien diseña

En `resultados.html` se cargan los archivos de una o varias personas. El panel muestra:

1. **La lectura en un minuto:** qué propuesta va adelante, la combinación con más votos, las piezas propias que quieren, lo peor calificado y lo que genera dudas.
2. **Las propuestas como un todo:** puesto promedio, cuántos la ponen de primera, calificación, tiempo y palabras.
3. **Escalas:** las propuestas ubicadas en cada par de palabras.
4. **Matriz pieza por pieza:** calificación promedio, reacciones y comentarios, con color de calor.
5. **Votos del banco** con su ganadora y los comentarios.
6. **Todos los comentarios**, ordenados por propuesta y pieza, y las respuestas de cierre.
7. **Exportar** a CSV (para hoja de cálculo) o a un JSON unido.
8. **Diagnóstico de navegación:** alertas, tiempo por propuesta y dispositivo, profundidad, mapa de atención por pieza, lo que intentaron hacer, paletas probadas y comportamiento en el banco, persona por persona.
9. **Seguimiento:** avance de cada persona, última actividad y si ya terminó.

## Cómo leer los resultados

- **Una pieza con buena calificación y «no va» en el banco** quiere decir que gusta en contexto pero no compite. Conviene mirar cuál le ganó y por qué.
- **Muchas «dudas»** son un problema de claridad, no de gusto. Se arreglan con texto o jerarquía, no cambiando de propuesta.
- **Si las palabras negativas se repiten** (por ejemplo, «fría» en Fable), son el tono que hay que corregir, aunque la calificación sea buena.
- **Si la combinación recibe «tengo dudas» o «no me convence»**, las piezas elegidas no conviven: hay que unificar letra, bordes o color antes de seguir.
- **Mira el mapa de atención antes de creer una calificación.** Si casi nadie vio una pieza, su nota vale poco; si muchos la vieron y nadie la evaluó, quizá no la identificaron como pieza.
- **Las escalas** sirven para conversar con el cliente sobre el carácter: «todas las ubicaron entre cercana y expresiva, menos esta».

## Para repetirlo en otro proyecto

1. Copia la carpeta.
2. En `datos/config.js` cambia el proyecto, el correo, las propuestas y sus piezas, las paletas, las palabras y las preguntas.
3. En `datos/contenido.js` pon el contenido de ejemplo del nuevo proyecto.
4. Dibuja cada propuesta en `propuestas/<nombre>.js`: una función por pieza, con su CSS acotado a `.p-<nombre>`. El README explica el formato.
5. Publica en GitHub Pages y manda el enlace.

Reglas que conviene mantener:

- Todas las propuestas usan **los mismos nombres de pieza** (`nav`, `hero`, `clubes`…). Así el banco las puede poner una al lado de la otra.
- Los colores van en **variables de papel** (`--fondo`, `--tinta`, `--marca`…). Así cualquier paleta sirve para cualquier propuesta.
- La letra va en **tres variables** (`--f-tit`, `--f-txt`, `--f-mano`). Así la combinación puede probar una tipografía con piezas de otra propuesta.
- El contenido es **realista**: textos con la voz del cliente, sus libros, sus clubes. Con texto de relleno, el cliente evalúa el relleno.
