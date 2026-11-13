import { describe, expect, it } from 'vitest';
import { PESQUERA_CLIENT_PROFILE_ROLE, PESQUERA_PROFILE_SPECS } from './pesquera-client-profiles';

describe('Pesquera Oro del Mar client profiles', () => {
  it('defines exactly two named client identities with stable technical emails', () => {
    expect(PESQUERA_PROFILE_SPECS).toEqual([
      {
        email: 'cliente.oro.del.mar.1@rraliados.internal',
        fullName: 'Cliente Oro del Mar 1',
      },
      {
        email: 'cliente.oro.del.mar.2@rraliados.internal',
        fullName: 'Cliente Oro del Mar 2',
      },
    ]);
  });

  it('uses the existing owner role for the explicitly selected full-access scope', () => {
    expect(PESQUERA_CLIENT_PROFILE_ROLE).toBe('owner');
  });
});
