import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DEMO_MODE } from '@/lib/demo-mode';
import { leerSesion, NOMBRE_COOKIE } from '@/lib/hub-session';

/**
 * Returns the authenticated Google identity plus the optional project context.
 *
 * Production identity comes from Supabase Auth and cannot be fabricated by
 * editing the project-context cookie. Demo mode keeps the signed local cookie
 * for isolated UI/E2E work without real Google credentials.
 */
export async function quienEs(): Promise<{ email: string; nombre: string; proyecto: string } | null> {
  const cookieStore = await cookies();
  const contexto = leerSesion(cookieStore.get(NOMBRE_COOKIE)?.value);

  if (DEMO_MODE) {
    if (!contexto) return null;
    return { email: contexto.email, nombre: contexto.nombre, proyecto: contexto.proyecto };
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email?.trim().toLowerCase();
  if (!user || !email) return null;

  const nombre =
    user.user_metadata?.full_name
    ?? user.user_metadata?.name
    ?? contexto?.nombre
    ?? email.split('@')[0];

  return { email, nombre, proyecto: contexto?.proyecto ?? '' };
}

/** Solo el correo, que es lo que casi todo lo que decide permisos necesita. */
export async function correoDeQuienEntra(): Promise<string | null> {
  return (await quienEs())?.email ?? null;
}
