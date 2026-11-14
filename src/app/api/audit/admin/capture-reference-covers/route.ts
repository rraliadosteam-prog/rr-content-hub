import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import { runReferenceCaptureBatch } from './capture-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function offsetFrom(body: unknown): number {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 0;
  const value = (body as { offset?: unknown }).offset;
  if (value === undefined) return 0;
  return typeof value === 'number' ? value : Number(value);
}

/**
 * Protected, bounded capture operation. It accepts only a numeric continuation
 * offset; project identity, URLs, and capture images always come from the
 * server-side source of truth.
 */
export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.allowed) return error('No encontrado.', 404);

  let body: unknown = {};
  const raw = await request.text();
  if (raw.trim()) {
    try {
      body = JSON.parse(raw) as unknown;
    } catch {
      return error('El cursor de capturas no es válido.', 400);
    }
  }

  const offset = offsetFrom(body);
  if (!Number.isInteger(offset) || offset < 0 || offset > 100_000) {
    return error('El cursor de capturas no es válido.', 400);
  }

  const result = await runReferenceCaptureBatch(offset);
  if (!result.ok) return error(result.error, result.status);

  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
