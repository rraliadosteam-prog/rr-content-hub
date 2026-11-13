import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import { provisionPesqueraProfiles } from './provision-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function error(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Mobile-friendly admin trigger for the two technical client seats.
 * It accepts no identity, role or credential from the browser.
 */
export async function POST() {
  const admin = await requireAdmin();
  if (!admin.allowed) return error('No encontrado.', 404);

  const result = await provisionPesqueraProfiles();
  if (!result.ok) return error(result.error, result.status, result.details);

  return NextResponse.json({
    ok: true,
    project: result.project,
    role: result.role,
    profiles: result.profiles.map(({ fullName, account, access }) => ({ fullName, account, access })),
  }, { headers: { 'Cache-Control': 'no-store' } });
}
