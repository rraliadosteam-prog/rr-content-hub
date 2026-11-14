import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const route = fs.readFileSync(fileURLToPath(new URL('./route.ts', import.meta.url)), 'utf8');
const client = fs.readFileSync(fileURLToPath(new URL('../../../../audit/admin/capture-reference-covers.tsx', import.meta.url)), 'utf8');
const server = fs.readFileSync(fileURLToPath(new URL('./capture-server.ts', import.meta.url)), 'utf8');
const page = fs.readFileSync(fileURLToPath(new URL('../../../../audit/admin/page.tsx', import.meta.url)), 'utf8');

describe('admin exact reference capture operation', () => {
  it('requires the existing admin session and accepts only the resumable offset', () => {
    expect(route).toContain('requireAdmin');
    expect(route).toContain("if (!admin.allowed) return error('No encontrado.', 404)");
    expect(route).toContain('runReferenceCaptureBatch');
    expect(route).not.toContain('projectId');
    expect(route).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
  });

  it('returns per-item results and a continuation cursor', () => {
    expect(route).toContain('return NextResponse.json(result');
    expect(server).toContain('nextOffset');
    expect(server).toContain('errors: string[]');
    expect(server).toContain('pendingAuthorized');
    expect(server).toContain('hasMore');
  });

  it('is exposed from the protected admin panel with a visible pending-capture state', () => {
    expect(page).toContain('CapturarReferenciasExactas');
    expect(client).toContain('/api/audit/admin/capture-reference-covers');
    expect(client).toContain('CAPTURA AUTORIZADA PENDIENTE');
    expect(client).toContain('CONTINUAR CAPTURAS');
  });
});
