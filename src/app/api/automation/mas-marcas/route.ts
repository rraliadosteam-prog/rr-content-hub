import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { hubConfig } from '@/lib/config';
import { normalizeMasMarcasImport } from '@/lib/mas-marcas-import';
import { runMasMarcasImport } from './import-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function error(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function authorized(request: NextRequest): boolean {
  const token = hubConfig.RR_HUB_AUTOMATION_TOKEN;
  const provided = request.headers.get('x-api-key') ?? '';
  if (!token || !provided || token.length !== provided.length) return false;
  return timingSafeEqual(Buffer.from(provided), Buffer.from(token));
}

/**
 * Fixed, server-only import for the approved MÁS MARCAS batch.
 *
 * This is intentionally not a login path and does not create a `bot` project
 * role. The secret authorizes one bounded import; the shared server function
 * records `origen`, audit events, and idempotency by source URL.
 */
export async function POST(request: NextRequest) {
  if (!hubConfig.RR_HUB_AUTOMATION_TOKEN) return error('La automatización no está configurada todavía.', 503);
  if (!authorized(request)) return error('API key inválida.', 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error('El cuerpo debe ser JSON válido.', 400);
  }

  const parsed = normalizeMasMarcasImport(body);
  if (!parsed.ok) return error(parsed.error, 400);

  const url = hubConfig.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = hubConfig.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return error('El servidor no tiene la configuración de Supabase.', 503);
  const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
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
