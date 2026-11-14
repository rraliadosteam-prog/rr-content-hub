import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SERVER = fileURLToPath(new URL('../app/api/audit/admin/capture-reference-covers/capture-server.ts', import.meta.url));
const source = fs.readFileSync(SERVER, 'utf8');

describe('exact capture persistence contract', () => {
  it('uses the protected server client and a bounded resumable page', () => {
    expect(source).toContain("import { createServiceClient } from '@/lib/supabase/service';");
    expect(source).toContain('REFERENCE_CAPTURE_BATCH_SIZE = 10');
    expect(source).toContain('.range(offset, offset + REFERENCE_CAPTURE_BATCH_SIZE - 1)');
    expect(source).toContain('nextOffset');
  });

  it('keys idempotency by idea and original URL and reuses persisted assets', () => {
    expect(source).toContain("onConflict: 'idea_id,source_url'");
    expect(source).toContain('existing?.asset_id');
    expect(source).toContain('external_url: resolution.imageUrl');
    expect(source).toContain("version_label: 'exact-reference'");
  });

  it('does not persist generated art or accept a browser credential', () => {
    expect(source).not.toContain('placeholder');
    expect(source).not.toContain('document.cookie');
    expect(source).not.toContain('.env');
    expect(source).toContain('No generated art');
    expect(source).toContain('rr_hub_reference_captures');
  });
});
