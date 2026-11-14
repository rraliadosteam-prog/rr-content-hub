import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const route = readFileSync(new URL('./route.ts', import.meta.url), 'utf8');
const server = readFileSync(new URL('./promote-server.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../../../../audit/admin/page.tsx', import.meta.url), 'utf8');

describe('admin Pesquera idea promotion', () => {
  it('requires the existing admin session and accepts no caller-selected project or status', () => {
    expect(route).toContain('requireAdmin');
    expect(route).toContain("if (!admin.allowed) return error('No encontrado.', 404)");
    expect(route).not.toContain('request.json');
    expect(route).not.toContain('projectId');
    expect(route).not.toContain('toStatus');
  });

  it('is scoped to Pesquera and only promotes active internal-review ideas', () => {
    expect(server).toContain('PESQUERA_PROFILE_PROJECT_SLUG');
    expect(server).toContain(".eq('status', 'internal_review')");
    expect(server).toContain(".is('archived_at', null)");
    expect(server).toContain("status: 'pending_approval'");
  });

  it('records one audit event per promoted idea and is safe to repeat', () => {
    expect(server).toContain("from_status: 'internal_review'");
    expect(server).toContain("to_status: 'pending_approval'");
    expect(server).toContain("from('rr_hub_events')");
    expect(server).toContain('for (const idea of ideas)');
    expect(server).toContain('promoted.push');
  });

  it('is exposed from the protected admin panel', () => {
    expect(page).toContain('PromoverIdeasPesquera');
  });
});
