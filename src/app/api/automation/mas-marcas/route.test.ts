import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const route = readFileSync(new URL('./route.ts', import.meta.url), 'utf8');
const serverImport = readFileSync(new URL('./import-server.ts', import.meta.url), 'utf8');

describe('POST /api/automation/mas-marcas security contract', () => {
  it('requires the server-only automation token and constant-time comparison', () => {
    expect(route).toContain('RR_HUB_AUTOMATION_TOKEN');
    expect(route).toContain('timingSafeEqual');
    expect(route).toContain("request.headers.get('x-api-key')");
    expect(route).not.toContain('quienEs');
  });

  it('keeps the import scope fixed and never creates a human bot role', () => {
    expect(serverImport).toContain("eq('slug', IMPORT_PROJECT.slug)");
    expect(serverImport).toContain('DESTINATION_CLIENT');
    expect(serverImport).toContain("status: IMPORT_STATUS");
    expect(serverImport).toContain("origen: IMPORT_ORIGIN");
    expect(serverImport).toContain('IMPORT_ACTOR_LABEL');
    expect(serverImport).not.toContain("role_in_project: 'bot'");
  });

  it('is idempotent by preserving existing ideas identified by their source URL', () => {
    expect(serverImport).toContain('existingReferences');
    expect(serverImport).toContain('La URL ya estaba cargada.');
    expect(serverImport).toContain('skipped');
  });
});
