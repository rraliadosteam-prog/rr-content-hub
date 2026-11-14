import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  resolveReferenceCapture,
  type ReferenceCaptureResolution,
} from './reference-capture';

const MIGRATION = fileURLToPath(
  new URL('../../supabase/migrations/20261113_exact_reference_captures.sql', import.meta.url),
);

function resolve(url: string): ReferenceCaptureResolution {
  return resolveReferenceCapture(url);
}

describe('exact reference capture resolver', () => {
  it('uses the direct image URL as an exact public capture', () => {
    expect(resolve('https://cdn.example.com/references/o1.jpg')).toEqual({
      status: 'ready',
      method: 'direct_image',
      sourceKind: 'image',
      sourceUrl: 'https://cdn.example.com/references/o1.jpg',
      imageUrl: 'https://cdn.example.com/references/o1.jpg',
      mimeType: 'image/jpeg',
      reason: null,
    });
  });

  it('uses provider thumbnails only when they are the provider image for the exact URL', () => {
    const youtube = resolve('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s');
    expect(youtube.status).toBe('ready');
    expect(youtube.method).toBe('provider_thumbnail');
    expect(youtube.imageUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

    const drive = resolve('https://drive.google.com/file/d/1AbCdEfGhIj/view');
    expect(drive.status).toBe('ready');
    expect(drive.method).toBe('provider_thumbnail');
    expect(drive.imageUrl).toBe('https://drive.google.com/thumbnail?id=1AbCdEfGhIj&sz=w480');
  });

  it('does not treat Instagram, TikTok, or generic metadata as an exact capture', () => {
    for (const url of [
      'https://www.instagram.com/reel/DW0OUWrEXXG/',
      'https://www.tiktok.com/@marca/video/7412345678901234567',
      'https://example.com/video/123',
    ]) {
      expect(resolve(url)).toMatchObject({
        status: 'requires_authorized_capture',
        method: 'authorized_browser',
        imageUrl: null,
        reason: expect.stringContaining('captura autorizada'),
      });
    }
  });

  it('rejects invalid and non-http references without inventing an asset', () => {
    expect(resolve('javascript:alert(1)')).toMatchObject({
      status: 'unsupported',
      imageUrl: null,
    });
    expect(resolve('')).toMatchObject({
      status: 'unsupported',
      imageUrl: null,
    });
  });
});

describe('exact reference capture migration', () => {
  it('creates an idempotent per-idea source ledger with project-scoped RLS', () => {
    expect(fs.existsSync(MIGRATION)).toBe(true);
    const sql = fs.readFileSync(MIGRATION, 'utf8');
    expect(sql).toMatch(/create table if not exists public\.rr_hub_reference_captures/i);
    expect(sql).toMatch(/unique \(idea_id, source_url\)/i);
    expect(sql).toMatch(/requires_authorized_capture/i);
    expect(sql).toMatch(/alter table public\.rr_hub_reference_captures enable row level security/i);
    expect(sql).toMatch(/rr_hub_is_admin\(\)/i);
    expect(sql).toMatch(/rr_hub_access/i);
  });

  it('audits the capture ledger and never grants it to anon', () => {
    const sql = fs.readFileSync(MIGRATION, 'utf8');
    expect(sql).toMatch(/rr_hub_audit_reference_captures/i);
    expect(sql).toMatch(/revoke all on public\.rr_hub_reference_captures from anon/i);
  });
});
