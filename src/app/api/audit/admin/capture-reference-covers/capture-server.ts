import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServiceClient } from '@/lib/supabase/service';
import {
  resolveReferenceCapture,
  type ReferenceCaptureResolution,
} from '@/lib/reference-capture';

export const REFERENCE_CAPTURE_BATCH_SIZE = 10;

type IdeaRow = {
  id: string;
  project_id: string;
  code: string | null;
  title: string;
  reference_urls: unknown;
  cover_asset_id: string | null;
};

type ExistingCapture = {
  idea_id: string;
  source_url: string;
  status: string;
  asset_id: string | null;
};

export type ReferenceCaptureItemResult = {
  ideaId: string;
  code: string | null;
  title: string;
  references: number;
  persisted: number;
  pendingAuthorized: number;
  unsupported: number;
  errors: string[];
};

export type ReferenceCaptureBatchResult =
  | {
      ok: true;
      offset: number;
      nextOffset: number | null;
      hasMore: boolean;
      items: ReferenceCaptureItemResult[];
    }
  | { ok: false; status: number; error: string };

function referencesOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
    .filter(Boolean);
}

function fileNameFor(idea: IdeaRow, resolution: ReferenceCaptureResolution): string {
  const extension = resolution.mimeType?.split('/')[1] ?? 'jpg';
  const code = (idea.code ?? idea.id.slice(0, 8)).replace(/[^a-zA-Z0-9_-]/g, '-');
  return `reference-${code}.${extension}`;
}

function captureKey(ideaId: string, sourceUrl: string): string {
  return `${ideaId}\u0000${sourceUrl}`;
}

async function rememberCapture(
  service: SupabaseClient,
  idea: IdeaRow,
  sourceUrl: string,
  resolution: ReferenceCaptureResolution,
  existing: ExistingCapture | undefined,
  assetId: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await service.from('rr_hub_reference_captures').upsert({
    idea_id: idea.id,
    source_url: sourceUrl,
    source_kind: resolution.sourceKind,
    status: assetId ? 'persisted' : resolution.status,
    capture_method: resolution.method,
    image_url: resolution.imageUrl,
    mime_type: resolution.mimeType,
    asset_id: assetId ?? existing?.asset_id ?? null,
    reason: resolution.reason,
    metadata: { resolver: 'exact-reference-v1' },
    updated_at: new Date().toISOString(),
  }, { onConflict: 'idea_id,source_url' });
  if (result.error) return { ok: false, error: result.error.message };
  return { ok: true };
}

async function persistExactCapture(
  service: SupabaseClient,
  idea: IdeaRow,
  sourceUrl: string,
  resolution: ReferenceCaptureResolution,
  existing: ExistingCapture | undefined,
): Promise<{ ok: true; assetId: string; reused: boolean } | { ok: false; error: string }> {
  if (existing?.asset_id) {
    return { ok: true, assetId: existing.asset_id, reused: true };
  }
  if (resolution.status !== 'ready' || !resolution.imageUrl) {
    return { ok: false, error: 'La referencia no tiene una imagen exacta y pública para persistir.' };
  }

  // The exact provider URL is persisted as the asset URL. No generated art,
  // browser profile, cookie, or private credential crosses this boundary.
  const inserted = await service.from('rr_hub_assets').insert({
    idea_id: idea.id,
    asset_stage: 'reference_brief',
    storage_path: null,
    external_url: resolution.imageUrl,
    file_name: fileNameFor(idea, resolution),
    mime_type: resolution.mimeType,
    version_label: 'exact-reference',
  }).select('id').single();
  if (inserted.error || !inserted.data?.id) {
    return { ok: false, error: inserted.error?.message ?? 'No se pudo persistir el asset exacto.' };
  }

  const remembered = await rememberCapture(service, idea, sourceUrl, resolution, existing, inserted.data.id as string);
  if (!remembered.ok) return remembered;
  return { ok: true, assetId: inserted.data.id as string, reused: false };
}

async function setCoverIfMissing(service: SupabaseClient, idea: IdeaRow, assetId: string): Promise<string | null> {
  if (idea.cover_asset_id) return null;
  const updated = await service
    .from('rr_hub_ideas')
    .update({ cover_asset_id: assetId })
    .eq('id', idea.id)
    .is('cover_asset_id', null)
    .select('id')
    .maybeSingle();
  return updated.error ? updated.error.message : null;
}

export async function runReferenceCaptureBatch(offset = 0): Promise<ReferenceCaptureBatchResult> {
  const service = await createServiceClient();
  if (!service) return { ok: false, status: 503, error: 'El servidor no tiene la configuración de Supabase.' };
  return runReferenceCaptureBatchWith(service, offset);
}

/**
 * Process a stable, bounded page. Re-running the same offset is safe because
 * each source is keyed by (idea_id, source_url) and an existing asset is reused.
 * The caller can persist nextOffset and resume after a timeout or partial run.
 */
export async function runReferenceCaptureBatchWith(
  service: SupabaseClient,
  offset = 0,
): Promise<ReferenceCaptureBatchResult> {
  if (!Number.isInteger(offset) || offset < 0 || offset > 100_000) {
    return { ok: false, status: 400, error: 'El cursor de capturas no es válido.' };
  }

  const ideasQuery = await service
    .from('rr_hub_ideas')
    .select('id, project_id, code, title, reference_urls, cover_asset_id')
    .is('archived_at', null)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .range(offset, offset + REFERENCE_CAPTURE_BATCH_SIZE - 1);
  if (ideasQuery.error) return { ok: false, status: 503, error: 'No se pudieron leer las ideas para capturar.' };

  const ideas = (ideasQuery.data ?? []) as IdeaRow[];
  if (ideas.length === 0) return { ok: true, offset, nextOffset: null, hasMore: false, items: [] };

  const capturesQuery = await service
    .from('rr_hub_reference_captures')
    .select('idea_id, source_url, status, asset_id')
    .in('idea_id', ideas.map((idea) => idea.id));
  if (capturesQuery.error) return { ok: false, status: 503, error: 'No se pudo leer el estado previo de las capturas.' };
  const existing = new Map<string, ExistingCapture>();
  for (const row of (capturesQuery.data ?? []) as ExistingCapture[]) {
    existing.set(captureKey(row.idea_id, row.source_url), row);
  }

  const items: ReferenceCaptureItemResult[] = [];
  for (const idea of ideas) {
    const references = referencesOf(idea.reference_urls);
    const item: ReferenceCaptureItemResult = {
      ideaId: idea.id,
      code: idea.code,
      title: idea.title,
      references: references.length,
      persisted: 0,
      pendingAuthorized: 0,
      unsupported: 0,
      errors: [],
    };
    if (references.length === 0) {
      item.unsupported = 1;
      item.errors.push('La idea no tiene una referencia original; no se inventó una captura.');
      items.push(item);
      continue;
    }

    for (const sourceUrl of references) {
      const resolution = resolveReferenceCapture(sourceUrl);
      const prior = existing.get(captureKey(idea.id, sourceUrl));
      if (resolution.status === 'ready') {
        const persisted = await persistExactCapture(service, idea, sourceUrl, resolution, prior);
        if (!persisted.ok) {
          item.errors.push(`${sourceUrl}: ${persisted.error}`);
          continue;
        }
        const coverError = await setCoverIfMissing(service, idea, persisted.assetId);
        if (coverError) item.errors.push(`${sourceUrl}: no se pudo elegir la portada: ${coverError}`);
        item.persisted += 1;
        continue;
      }

      const remembered = await rememberCapture(service, idea, sourceUrl, resolution, prior, null);
      if (!remembered.ok) {
        item.errors.push(`${sourceUrl}: ${remembered.error}`);
      } else if (resolution.status === 'requires_authorized_capture') {
        item.pendingAuthorized += 1;
      } else {
        item.unsupported += 1;
      }
    }
    items.push(item);
  }

  const hasMore = ideas.length === REFERENCE_CAPTURE_BATCH_SIZE;
  return {
    ok: true,
    offset,
    nextOffset: hasMore ? offset + ideas.length : null,
    hasMore,
    items,
  };
}
