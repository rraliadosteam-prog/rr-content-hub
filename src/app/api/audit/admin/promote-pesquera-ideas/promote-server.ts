import type { SupabaseClient } from '@supabase/supabase-js';
import { createServiceClient } from '@/lib/supabase/service';
import {
  PESQUERA_PROFILE_PROJECT_NAME,
  PESQUERA_PROFILE_PROJECT_SLUG,
} from '@/lib/pesquera-client-profiles';

type ProjectRow = { id: string; slug: string; name: string; client_name: string };
type IdeaRow = { id: string; code: string | null; title: string | null; status: string };

type PromotionResult = {
  ok: true;
  project: { id: string; slug: string; name: string };
  promoted: Array<{ id: string; code: string | null; title: string | null }>;
  alreadyReady: number;
};

export type PesqueraPromotionResult = PromotionResult | {
  ok: false;
  status: number;
  error: string;
  details?: Record<string, unknown>;
};

function normalized(value: string): string {
  return value.trim().toLocaleLowerCase('es-CO');
}

/**
 * Move only active Pesquería ideas from internal review to client approval.
 *
 * The project is fixed in code and the source/target statuses are fixed in the
 * server. Repeating the operation is safe: promoted ideas leave the source
 * status and are therefore not touched again.
 */
export async function promotePesqueraIdeas(): Promise<PesqueraPromotionResult> {
  const service = await createServiceClient();
  if (!service) return { ok: false, status: 503, error: 'El servidor no tiene la configuración de Supabase.' };
  return promotePesqueraIdeasWith(service);
}

export async function promotePesqueraIdeasWith(service: SupabaseClient): Promise<PesqueraPromotionResult> {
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

  const pending = await service
    .from('rr_hub_ideas')
    .select('id, code, title, status')
    .eq('project_id', project.id)
    .eq('status', 'internal_review')
    .is('archived_at', null)
    .order('created_at', { ascending: true });
  if (pending.error) return { ok: false, status: 503, error: 'No se pudieron comprobar las ideas en revisión interna.' };

  const ideas = (pending.data ?? []) as IdeaRow[];
  const promoted: PromotionResult['promoted'] = [];
  for (const idea of ideas) {
    const updated = await service
      .from('rr_hub_ideas')
      .update({ status: 'pending_approval', updated_at: new Date().toISOString() })
      .eq('id', idea.id)
      .eq('status', 'internal_review')
      .is('archived_at', null);
    if (updated.error) {
      return {
        ok: false,
        status: 503,
        error: 'La promoción se detuvo antes de completar todas las ideas.',
        details: { promoted },
      };
    }

    const audit = await service.from('rr_hub_events').insert({
      idea_id: idea.id,
      from_status: 'internal_review',
      to_status: 'pending_approval',
      comment: 'Ideas enviadas al cliente para confirmación desde el panel administrativo.',
      actor_label: 'ADMIN · PROMOCIÓN PESQUERÍA',
    });
    if (audit.error) {
      return {
        ok: false,
        status: 503,
        error: 'La promoción cambió una idea pero no pudo registrar toda la auditoría.',
        details: { promoted, failedIdea: idea.code ?? idea.id },
      };
    }
    promoted.push({ id: idea.id, code: idea.code, title: idea.title });
  }

  return {
    ok: true,
    project: { id: project.id, slug: project.slug, name: project.name },
    promoted,
    alreadyReady: 0,
  };
}
