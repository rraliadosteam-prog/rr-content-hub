import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const route = readFileSync(new URL('./route.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../../../../audit/admin/import/page.tsx', import.meta.url), 'utf8');
const client = readFileSync(new URL('../../../../audit/admin/import/importar-mas-marcas.tsx', import.meta.url), 'utf8');

describe('admin one-click MÁS MARCAS import', () => {
  it('requires the existing admin session and never accepts a browser token', () => {
    expect(route).toContain('requireAdmin');
    expect(route).toContain("if (!admin.allowed) return error('No encontrado.', 404)");
    expect(route).not.toContain('x-api-key');
    expect(route).not.toContain('RR_HUB_AUTOMATION_TOKEN');
  });

  it('uses the fixed PDF manifest and shared idempotent server importer', () => {
    expect(route).toContain('MAS_MARCAS_PDF_IDEAS');
    expect(route).toContain('runMasMarcasImport');
    expect(route).toContain('normalizeMasMarcasImport');
  });

  it('offers a mobile-sized button and reports the result', () => {
    expect(client).toContain("/api/audit/admin/import-mas-marcas");
    expect(client).toContain('CARGAR LAS 15 IDEAS');
    expect(client).toContain('min-h-12');
    expect(client).toContain('role={estado === \'error\' ? \'alert\' : \'status\'}');
  });
});
