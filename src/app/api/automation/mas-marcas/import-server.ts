import type { SupabaseClient } from '@supabase/supabase-js';
import {
  DESTINATION_CLIENT,
  IMPORT_ACTOR_LABEL,
  IMPORT_ORIGIN,
  IMPORT_PROJECT,
  IMPORT_STATUS,
  normalizedName,
  referencesOf,
  type MasMarcasIdea,
} from '@/lib/mas-marcas-import';

type ProjectRow = { id: string; name: string; slug: string; client_name: string; description?: string | null };
type IdeaRow = { id: string; code: string | null; title: string; reference_urls: unknown };

export type MasMarcasImportResult =
  | {
      ok: true;
      project: { id: string; name: string; slug: string };
      destination: { id: string; name: string; client_name: string };
      status: typeof IMPORT_STATUS;
      origin: typeof IMPORT_ORIGIN;
      created: Array<{ id: string; code: string; title: string }>;
      skipped: Array<{ title: string; reason: string; existingIdeaId?: string }>;
    }
  | { ok: false; status: number; error: string; details?: Record<string, unknown> };

/**
 * Executes the already-validated fixed import with a server-side Supabase
 * client. Both the automation-token route and the admin-session route use this
 * function so neither path can drift in project matching or idempotency.
 */
export async function runMasMarcasImport(
  service: SupabaseClient,
  ideas: MasMarcasIdea[],
): Promise<MasMarcasImportResult> {
  const projectLookup = await service
    .from('rr_hub_projects')
    .select('id, name, slug, client_name, description')
    .eq('slug', IMPORT_PROJECT.slug)
    .maybeSingle();
  if (projectLookup.error) return { ok: false, status: 503, error: 'No se pudo comprobar el proyecto MÁS MARCAS.' };

  let project = projectLookup.data as ProjectRow | null;
  if (project && (normalizedName(project.name) !== normalizedName(IMPORT_PROJECT.name) || project.slug !== IMPORT_PROJECT.slug)) {
    return { ok: false, status: 409, error: 'El slug mas-marcas ya existe con otra identidad.' };
  }
  if (!project) {
    const created = await service
      .from('rr_hub_projects')
      .insert({ name: IMPORT_PROJECT.name, slug: IMPORT_PROJECT.slug, client_name: IMPORT_PROJECT.name })
      .select('id, name, slug, client_name, description')
      .single();
    if (created.error || !created.data) return { ok: false, status: 409, error: 'No se pudo crear el proyecto MÁS MARCAS.' };
    project = created.data as ProjectRow;
  }

  const allProjects = await service.from('rr_hub_projects').select('id, name, client_name');
  if (allProjects.error) return { ok: false, status: 503, error: 'No se pudo localizar Pesquera Oro del Mar.' };
  const destinationMatches = (allProjects.data ?? []).filter((row: { id: string; name: string; client_name: string }) =>
    normalizedName(row.name) === normalizedName(DESTINATION_CLIENT)
    || normalizedName(row.client_name) === normalizedName(DESTINATION_CLIENT));
  if (destinationMatches.length === 0) return { ok: false, status: 404, error: `No existe el proyecto cliente ${DESTINATION_CLIENT}.` };
  if (destinationMatches.length > 1) return { ok: false, status: 409, error: `Hay más de un proyecto cliente llamado ${DESTINATION_CLIENT}.` };
  const destination = destinationMatches[0];

  const existing = await service
    .from('rr_hub_ideas')
    .select('id, code, title, reference_urls')
    .eq('project_id', destination.id);
  if (existing.error) return { ok: false, status: 503, error: 'No se pudieron comprobar las ideas existentes.' };
  const existingIdeas = (existing.data ?? []) as IdeaRow[];
  const existingReferences = new Map<string, Pick<IdeaRow, 'id'>>();
  for (const idea of existingIdeas) {
    for (const reference of referencesOf(idea.reference_urls)) existingReferences.set(reference, idea);
  }

  const codeRows = await service
    .from('rr_hub_ideas')
    .select('code')
    .eq('project_id', destination.id)
    .eq('content_type', 'organic');
  if (codeRows.error) return { ok: false, status: 503, error: 'No se pudieron calcular los códigos de las ideas.' };
  let nextCode = (codeRows.data ?? []).reduce((max: number, row: { code?: string | null }) => {
    const number = Number(String(row.code ?? '').replace(/^\D+/, '')) || 0;
    return Math.max(max, number);
  }, 0) + 1;

  const created: Array<{ id: string; code: string; title: string }> = [];
  const skipped: Array<{ title: string; reason: string; existingIdeaId?: string }> = [];

  for (const idea of ideas) {
    const duplicate = idea.reference_urls.map((reference: string) => existingReferences.get(reference)).find(Boolean);
    if (duplicate) {
      skipped.push({ title: idea.title, reason: 'La URL ya estaba cargada.', existingIdeaId: duplicate.id });
      continue;
    }

    const code = `O${nextCode}`;
    nextCode += 1;
    const inserted = await service
      .from('rr_hub_ideas')
      .insert({
        project_id: destination.id,
        code,
        title: idea.title,
        description: idea.description,
        objective: idea.objective,
        content_type: 'organic',
        category: idea.category,
        status: IMPORT_STATUS,
        priority: 'normal',
        created_by: null,
        reference_urls: idea.reference_urls,
        origen: IMPORT_ORIGIN,
      })
      .select('id, code, title')
      .single();
    if (inserted.error || !inserted.data) {
      return {
        ok: false,
        status: 409,
        error: 'No se pudo crear una de las ideas; revisá el resultado antes de reintentar.',
        details: { created, skipped, failedTitle: idea.title },
      };
    }

    const event = await service.from('rr_hub_events').insert({
      idea_id: inserted.data.id,
      from_status: null,
      to_status: IMPORT_STATUS,
      comment: 'Idea importada desde el PDF de Pescaderia Oro del Mar y dejada en revisión interna.',
      actor_label: IMPORT_ACTOR_LABEL,
    });
    if (event.error) {
      return {
        ok: false,
        status: 503,
        error: 'La idea se creó pero no se pudo registrar su evento de auditoría.',
        details: { created, createdWithoutEvent: inserted.data, skipped },
      };
    }

    const createdIdea = inserted.data as { id: string; code: string; title: string };
    created.push(createdIdea);
    for (const reference of idea.reference_urls) existingReferences.set(reference, createdIdea);
  }

  return {
    ok: true,
    project: { id: project.id, name: project.name, slug: project.slug },
    destination: { id: destination.id, name: destination.name, client_name: destination.client_name },
    status: IMPORT_STATUS,
    origin: IMPORT_ORIGIN,
    created,
    skipped,
  };
}
