import type { SupabaseClient } from '@supabase/supabase-js';
import { createServiceClient } from '@/lib/supabase/service';
import {
  PESQUERA_CLIENT_PROFILE_ROLE,
  PESQUERA_PROFILE_PROJECT_NAME,
  PESQUERA_PROFILE_PROJECT_SLUG,
  PESQUERA_PROFILE_SPECS,
} from '@/lib/pesquera-client-profiles';

type ProjectRow = { id: string; slug: string; name: string; client_name: string };
type ProfileRow = { id: string; email: string; full_name: string | null; is_active: boolean | null };

type ProfileResult = {
  email: string;
  fullName: string;
  profileId: string;
  account: 'created' | 'reused';
  access: 'upserted';
};

export type PesqueraProvisionResult =
  | {
      ok: true;
      project: { id: string; slug: string; name: string };
      role: typeof PESQUERA_CLIENT_PROFILE_ROLE;
      profiles: ProfileResult[];
    }
  | { ok: false; status: number; error: string; details?: Record<string, unknown> };

function normalized(value: string): string {
  return value.trim().toLocaleLowerCase('es-CO');
}

async function findOrCreateAuthUser(
  service: SupabaseClient,
  email: string,
  fullName: string,
): Promise<{ id: string; account: 'created' | 'reused' } | { error: string }> {
  const existingProfile = await service
    .from('rr_hub_profiles')
    .select('id, email, full_name, is_active')
    .eq('email', email)
    .maybeSingle();
  if (existingProfile.error) return { error: 'No se pudo comprobar el perfil existente.' };
  if (existingProfile.data) {
    const profile = existingProfile.data as ProfileRow;
    return { id: profile.id, account: 'reused' };
  }

  const created = await service.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (created.data.user) return { id: created.data.user.id, account: 'created' };

  // A previous partial run may have created auth.users but not the profile row.
  // Reconcile by email instead of creating a second identity.
  const users = await service.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const recovered = users.data.users.find((user) => normalized(user.email ?? '') === normalized(email));
  if (recovered) return { id: recovered.id, account: 'reused' };

  return { error: 'No se pudo crear la identidad técnica del perfil.' };
}

/**
 * Provision exactly the two named Oro del Mar seats.
 *
 * This function is server-only by placement and receives the service client
 * from the protected admin route. Re-running it updates the same profiles and
 * access rows; it never creates duplicate seats or broadens another project.
 */
export async function provisionPesqueraProfiles(): Promise<PesqueraProvisionResult> {
  const service = await createServiceClient();
  if (!service) return { ok: false, status: 503, error: 'El servidor no tiene la configuración de Supabase.' };
  return provisionPesqueraProfilesWith(service);
}

export async function provisionPesqueraProfilesWith(
  service: SupabaseClient,
): Promise<PesqueraProvisionResult> {
  const lookup = await service
    .from('rr_hub_projects')
    .select('id, slug, name, client_name')
    .eq('slug', PESQUERA_PROFILE_PROJECT_SLUG)
    .maybeSingle();
  if (lookup.error) return { ok: false, status: 503, error: 'No se pudo comprobar el proyecto Pesquera Oro del Mar.' };
  if (!lookup.data) return { ok: false, status: 404, error: 'No existe el proyecto Pesquera Oro del Mar.' };

  const project = lookup.data as ProjectRow;
  const identityMatches = normalized(project.name) === normalized(PESQUERA_PROFILE_PROJECT_NAME)
    || normalized(project.client_name) === normalized(PESQUERA_PROFILE_PROJECT_NAME);
  if (!identityMatches) return { ok: false, status: 409, error: 'El slug de Pesquera Oro del Mar tiene otra identidad.' };

  const profiles: ProfileResult[] = [];
  for (const spec of PESQUERA_PROFILE_SPECS) {
    const identity = await findOrCreateAuthUser(service, spec.email, spec.fullName);
    if ('error' in identity) return { ok: false, status: 409, error: identity.error, details: { profiles } };

    const profile = await service.from('rr_hub_profiles').upsert({
      id: identity.id,
      email: spec.email,
      full_name: spec.fullName,
      global_role: 'member',
      is_active: true,
      is_team_member: false,
    }, { onConflict: 'id' }).select('id').single();
    if (profile.error || !profile.data) {
      return { ok: false, status: 503, error: 'La identidad existe pero no se pudo guardar su perfil.', details: { profiles } };
    }

    const access = await service.from('rr_hub_access').upsert({
      user_id: identity.id,
      project_id: project.id,
      role_in_project: PESQUERA_CLIENT_PROFILE_ROLE,
    }, { onConflict: 'user_id,project_id' });
    if (access.error) {
      return { ok: false, status: 503, error: 'El perfil existe pero no se pudo asignar al proyecto Pesquera.', details: { profiles } };
    }

    profiles.push({
      email: spec.email,
      fullName: spec.fullName,
      profileId: identity.id,
      account: identity.account,
      access: 'upserted',
    });
  }

  return {
    ok: true,
    project: { id: project.id, slug: project.slug, name: project.name },
    role: PESQUERA_CLIENT_PROFILE_ROLE,
    profiles,
  };
}
