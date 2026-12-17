// =============================================================
// Función revision-usuarios
// Crea usuarios, cambia contraseñas y borra usuarios de la sala
// de revisión. Solo responde a un administrador conectado.
// La clave secreta vive aquí, en el servidor, nunca en el sitio.
// =============================================================
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } });

function claveSecreta(): string {
  try {
    const llaves = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    if (llaves.default) return llaves.default;
  } catch (_) { /* proyecto con claves antiguas */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const ROLES = ['admin', 'equipo', 'cliente'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responder({ error: 'Método no permitido' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', claveSecreta(), {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  // ¿Quién llama?
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return responder({ error: 'Falta la sesión' }, 401);
  const { data: quien, error: errQuien } = await admin.auth.getUser(token);
  if (errQuien || !quien?.user) return responder({ error: 'La sesión no es válida. Vuelve a entrar.' }, 401);
  const { data: yo } = await admin.from('revision_perfiles').select('rol, activo').eq('id', quien.user.id).maybeSingle();
  if (!yo || !yo.activo || yo.rol !== 'admin') return responder({ error: 'Solo un administrador puede hacer esto.' }, 403);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch (_) { return responder({ error: 'Datos inválidos' }, 400); }

  if (b.accion === 'crear') {
    const correo = String(b.correo ?? '').trim().toLowerCase();
    const clave = String(b.clave ?? '');
    const nombre = String(b.nombre ?? '').trim();
    const organizacion = String(b.organizacion ?? '').trim();
    const rol = ROLES.includes(String(b.rol)) ? String(b.rol) : 'cliente';
    if (!/^\S+@\S+\.\S+$/.test(correo)) return responder({ error: 'El correo no es válido.' }, 400);
    if (clave.length < 8) return responder({ error: 'La contraseña debe tener al menos 8 caracteres.' }, 400);
    const { data, error } = await admin.auth.admin.createUser({ email: correo, password: clave, email_confirm: true, user_metadata: { nombre, origen: 'sala-revision' } });
    if (error || !data?.user) {
      const ya = /already|registered|exists/i.test(error?.message ?? '');
      return responder({ error: ya ? 'Ya existe una cuenta con ese correo.' : (error?.message ?? 'No se pudo crear el usuario.') }, 400);
    }
    const { error: errPerfil } = await admin.from('revision_perfiles').upsert({ id: data.user.id, correo, nombre, organizacion, rol, activo: true });
    if (errPerfil) return responder({ error: errPerfil.message }, 400);
    return responder({ ok: true, id: data.user.id });
  }

  if (b.accion === 'clave') {
    const id = String(b.id ?? ''), clave = String(b.clave ?? '');
    if (clave.length < 8) return responder({ error: 'La contraseña debe tener al menos 8 caracteres.' }, 400);
    const { error } = await admin.auth.admin.updateUserById(id, { password: clave });
    if (error) return responder({ error: error.message }, 400);
    return responder({ ok: true });
  }

  if (b.accion === 'borrar') {
    const id = String(b.id ?? '');
    if (id === quien.user.id) return responder({ error: 'No puedes borrar tu propia cuenta.' }, 400);
    // Solo se borran cuentas que existen en la sala de revisión
    const { data: perfil } = await admin.from('revision_perfiles').select('id').eq('id', id).maybeSingle();
    if (!perfil) return responder({ error: 'Esa cuenta no es de la sala de revisión.' }, 400);
    await admin.from('revision_respuestas').delete().eq('usuario', id);
    await admin.from('revision_perfiles').delete().eq('id', id);
    // La cuenta solo se borra si nació en la sala; si la persona también
    // usa el sitio de la comunidad, conserva su cuenta.
    const { data: cuenta } = await admin.auth.admin.getUserById(id);
    if (cuenta?.user?.user_metadata?.origen === 'sala-revision') {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) return responder({ error: error.message }, 400);
    }
    return responder({ ok: true });
  }

  return responder({ error: 'Acción desconocida' }, 400);
});
