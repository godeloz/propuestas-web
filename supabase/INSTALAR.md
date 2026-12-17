# Conectar la sala de revisión con Supabase

Se hace una sola vez y toma unos diez minutos. Al terminar, cada cliente entra con su correo y su contraseña, sus respuestas se guardan solas mientras avanza y tú las ves en el panel.

La URL del proyecto y la clave publicable ya están en `datos/config.js`. Esa clave puede estar en un repositorio público: lo que cada persona puede ver o cambiar lo deciden las reglas de la base de datos (paso 1).

## 1. Crear las tablas y las reglas

1. Abre tu proyecto en [supabase.com/dashboard](https://supabase.com/dashboard) → **SQL Editor** → **New query**.
2. Copia todo el contenido de `supabase/revision.sql`, pégalo y dale **Run**.
3. Debe decir *Success. No rows returned*.

Se crean dos tablas con el prefijo `revision_`, para que no se mezclen con las del sitio de la comunidad:

- `revision_perfiles`: quién puede entrar y con qué permiso (administrador, equipo o cliente).
- `revision_respuestas`: una fila por persona y por ronda, con todas sus respuestas y su navegación.

## 2. Publicar la función que crea usuarios

Crear cuentas necesita la clave secreta del proyecto, y esa clave nunca puede estar en el sitio. Por eso vive en una función del servidor.

1. En el panel de Supabase: **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Nombre de la función: `revision-usuarios` (exactamente así).
3. Borra el código de ejemplo, pega el contenido de `supabase/functions/revision-usuarios/index.ts` y dale **Deploy**.
4. Entra a la función → **Details** (o *Settings*) y **desactiva «Verify JWT with legacy secret»** (o «Enforce JWT verification»). La función revisa por su cuenta que quien la llama sea un administrador conectado. Con la verificación encendida, las llamadas desde el navegador con las claves nuevas pueden fallar.

La función ya tiene acceso a la clave secreta del proyecto: Supabase se la entrega sola. No hay que configurar nada más.

## 3. Crear tu usuario de administrador

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Escribe tu correo y una contraseña, y deja marcado **Auto Confirm User**.
3. Vuelve al **SQL Editor** y corre esto, con tu correo:

```sql
insert into public.revision_perfiles (id, correo, nombre, rol)
select id, email, 'Diego Agudelo', 'admin' from auth.users where email = 'godeloz@gmail.com'
on conflict (id) do update set rol = 'admin', activo = true;
```

## 4. Probar

1. Abre el sitio (`entrar.html`) y entra con tu correo y contraseña.
2. En el menú de tu nombre (arriba a la derecha) → **Usuarios** → crea un cliente de prueba.
3. Cierra sesión, entra como ese cliente, evalúa un par de piezas y abre las propuestas un rato.
4. Vuelve a entrar como administrador → **Resultados**. Marca «Incluir las respuestas del equipo» si quieres ver también las tuyas.

## Permisos

| Permiso | Qué puede hacer |
|---|---|
| Cliente | Recorre, evalúa y vota. Solo ve sus propias respuestas. |
| Equipo | Lo mismo, y además ve los resultados y la navegación de todas las personas. |
| Administrador | Todo lo anterior, y además crea usuarios, cambia permisos, da nuevas contraseñas, desactiva y borra. |

## Bueno saberlo

- **No se envían correos.** Las cuentas se crean ya confirmadas y tú mandas la invitación (correo, WhatsApp) desde el panel de usuarios.
- **Desactivar o borrar.** Desactivar le cierra la entrada a una persona y conserva sus respuestas. Borrar quita sus respuestas de la sala. La cuenta solo se elimina si se creó desde la sala: si esa persona también tiene cuenta en el sitio de la comunidad, la conserva.
- **El plan gratuito pausa el proyecto** tras una semana sin actividad. Si eso pasa, entra a Supabase y dale *Restore*. Mientras tanto, las respuestas del cliente se guardan en su navegador y se suben cuando vuelve la conexión.
- **Otra ronda u otro proyecto.** Cambia `idProyecto` en `datos/config.js` (por ejemplo, `leemialma-ronda-2`). Los usuarios se conservan y las respuestas de cada ronda quedan separadas.
- **Sin Supabase.** Si dejas vacías `url` y `clave` en `config.js`, la sala funciona sin cuentas: el cliente descarga un archivo y tú lo cargas en el panel.
