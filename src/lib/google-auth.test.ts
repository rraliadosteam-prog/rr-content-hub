import { describe, expect, it } from 'vitest';
import { esPublica } from './public-rutas';

/** Production routes require a Supabase Google session; only auth bootstrap and API guards stay public. */
describe('Google auth route policy', () => {
  it('protects hub pages and exact editor subapps', () => {
    expect(esPublica('/')).toBe(false);
    expect(esPublica('/wundeer')).toBe(false);
    expect(esPublica('/wundeer/material')).toBe(false);
    expect(esPublica('/editors/rr-imagen/index.html')).toBe(false);
    expect(esPublica('/editors/rr-motion/index.html')).toBe(false);
  });

  it('keeps OAuth bootstrap and guarded API routes reachable without a session', () => {
    expect(esPublica('/login')).toBe(true);
    expect(esPublica('/auth/callback')).toBe(true);
    expect(esPublica('/manifest.webmanifest')).toBe(true);
    expect(esPublica('/sw.js')).toBe(true);
    expect(esPublica('/api/entrar')).toBe(true);
    expect(esPublica('/api/quien-soy')).toBe(true);
  });
});
