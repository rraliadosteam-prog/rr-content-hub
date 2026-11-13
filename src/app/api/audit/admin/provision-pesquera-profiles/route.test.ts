import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const route = readFileSync(new URL('./route.ts', import.meta.url), 'utf8');
const server = readFileSync(new URL('./provision-server.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../../../../audit/admin/page.tsx', import.meta.url), 'utf8');
const client = readFileSync(new URL('../../../../audit/admin/provision-pesquera-profiles.tsx', import.meta.url), 'utf8');

 describe('admin Pesquera client-profile provisioning', () => {
  it('requires the existing admin session and does not accept caller identity or secrets', () => {
    expect(route).toContain('requireAdmin');
    expect(route).toContain("if (!admin.allowed) return error('No encontrado.', 404)");
    expect(route).not.toContain('request.json');
    expect(route).not.toContain('x-api-key');
    expect(route).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
  });

  it('targets only Pesquera Oro del Mar and provisions through the server client', () => {
    expect(server).toContain('PESQUERA_PROFILE_PROJECT_SLUG');
    expect(server).toContain('PESQUERA_PROFILE_PROJECT_NAME');
    expect(server).toContain('createServiceClient');
    expect(server).toContain('auth.admin.createUser');
    expect(server).toContain("role_in_project: PESQUERA_CLIENT_PROFILE_ROLE");
  });

  it('is safe to repeat and keeps client profiles out of the global team voter list', () => {
    expect(server).toContain('.upsert');
    expect(server).toContain('is_team_member: false');
    expect(server).toContain('is_active: true');
    expect(server).toContain('email_confirm: true');
  });

  it('exposes a mobile admin action with an auditable result', () => {
    expect(page).toContain('ProvisionarPerfilesPesquera');
    expect(client).toContain('/api/audit/admin/provision-pesquera-profiles');
    expect(client).toContain('Cliente Oro del Mar 1');
    expect(client).toContain('Cliente Oro del Mar 2');
  });
});
