import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import { MAS_MARCAS_PDF_IDEAS } from '@/lib/mas-marcas-payload';
import { normalizeMasMarcasImport } from '@/lib/mas-marcas-import';
import { runMasMarcasImport } from '@/app/api/automation/mas-marcas/import-server';
import { createServiceClient } from '@/lib/supabase/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function error(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Mobile-friendly admin trigger. The caller proves an existing admin Hub
 * session; the server keeps the service key and automation token private.
 */
export async function POST() {
  const admin = await requireAdmin();
  if (!admin.allowed) return error('No encontrado.', 404);

  const parsed = normalizeMasMarcasImport({ ideas: MAS_MARCAS_PDF_IDEAS });
  if (!parsed.ok) return error(parsed.error, 500);

  const service = await createServiceClient();
  if (!service) return error('El servidor no tiene la configuración de Supabase.', 503);
  const result = await runMasMarcasImport(service, parsed.ideas);
  if (!result.ok) return error(result.error, result.status, result.details);

  return NextResponse.json({
    ok: true,
    project: result.project,
    destination: result.destination,
    status: result.status,
    origin: result.origin,
    created: result.created,
    skipped: result.skipped,
    count: { requested: parsed.ideas.length, created: result.created.length, skipped: result.skipped.length },
  }, { headers: { 'Cache-Control': 'no-store' } });
}
