import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import { promotePesqueraIdeas } from './promote-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function error(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Protected admin action for the fixed Pesquería workflow hand-off.
 * It accepts no project, status, identity or credentials from the browser.
 */
export async function POST() {
  const admin = await requireAdmin();
  if (!admin.allowed) return error('No encontrado.', 404);

  const result = await promotePesqueraIdeas();
  if (!result.ok) return error(result.error, result.status, result.details);

  return NextResponse.json({
    ok: true,
    project: result.project,
    promoted: result.promoted,
    count: result.promoted.length,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
