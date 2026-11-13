export const PESQUERA_PROFILE_PROJECT_SLUG = 'pesquera-oro-del-mar' as const;
export const PESQUERA_PROFILE_PROJECT_NAME = 'Pesquera Oro del Mar' as const;
export const PESQUERA_CLIENT_PROFILE_ROLE = 'owner' as const;

/**
 * Stable non-human identifiers for the two client seats.
 *
 * The Hub uses the email column as its signed-session identity key, but these
 * are technical aliases, not mailboxes or impersonated people. They are never
 * sent an email and carry no password.
 */
export const PESQUERA_PROFILE_SPECS = [
  {
    email: 'cliente.oro.del.mar.1@rraliados.internal',
    fullName: 'Cliente Oro del Mar 1',
  },
  {
    email: 'cliente.oro.del.mar.2@rraliados.internal',
    fullName: 'Cliente Oro del Mar 2',
  },
] as const;
