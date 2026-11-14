import { realThumb, referenceSource, type ReferenceSource } from './reference';

export type ReferenceCaptureStatus =
  | 'ready'
  | 'requires_authorized_capture'
  | 'unsupported';

export type ReferenceCaptureMethod =
  | 'direct_image'
  | 'provider_thumbnail'
  | 'authorized_browser'
  | 'none';

export type ReferenceCaptureResolution = {
  status: ReferenceCaptureStatus;
  method: ReferenceCaptureMethod;
  sourceKind: ReferenceSource['kind'] | 'invalid';
  sourceUrl: string;
  imageUrl: string | null;
  mimeType: string | null;
  reason: string | null;
};

const DIRECT_IMAGE_MIME: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const PRIVATE_HOSTNAMES = new Set(['localhost', 'localhost.localdomain', 'metadata.google.internal']);

function mimeFor(url: string): string | null {
  const extension = url.match(/\.([a-z0-9]+)(?:[?#]|$)/i)?.[1]?.toLowerCase();
  return extension ? DIRECT_IMAGE_MIME[extension] ?? null : null;
}

/**
 * The admin worker may fetch only public HTTP(S) URLs. This is a cheap first
 * SSRF boundary; the worker still treats provider URLs as data and never reads
 * browser credentials, cookies, or local files.
 */
export function isSafePublicHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    if (parsed.username || parsed.password) return false;
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname || PRIVATE_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.local') || hostname.endsWith('.internal')) return false;

    // Reject literal loopback, link-local, private, and IPv6 local ranges.
    if (/^127\./.test(hostname) || hostname === '0.0.0.0' || hostname === '::1' || hostname === '[::1]') return false;
    const octets = hostname.split('.').map(Number);
    if (octets.length === 4 && octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255)) {
      const [a, b] = octets;
      if (a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function exact(source: ReferenceSource, imageUrl: string, method: ReferenceCaptureMethod): ReferenceCaptureResolution {
  return {
    status: 'ready',
    method,
    sourceKind: source.kind,
    sourceUrl: source.url,
    imageUrl,
    mimeType: source.kind === 'image' ? mimeFor(imageUrl) : 'image/jpeg',
    reason: null,
  };
}

function needsBrowser(source: ReferenceSource): ReferenceCaptureResolution {
  return {
    status: 'requires_authorized_capture',
    method: 'authorized_browser',
    sourceKind: source.kind,
    sourceUrl: source.url,
    imageUrl: null,
    mimeType: null,
    reason: 'El proveedor no expone una imagen exacta y pública; requiere captura autorizada en navegador.',
  };
}

/**
 * Resolves only images that are exact for the original reference URL.
 *
 * Provider thumbnails are accepted for Drive and YouTube because they are the
 * provider image for that exact media URL. Instagram, TikTok and generic pages
 * are deliberately not converted from metadata: an og:image may be a profile,
 * avatar, or unrelated poster. They remain visibly pending for an authorized
 * browser capture instead of receiving invented art or a placeholder asset.
 */
export function resolveReferenceCapture(raw: string | null | undefined): ReferenceCaptureResolution {
  const source = referenceSource(raw);
  const sourceUrl = raw?.trim() ?? '';
  if (!source) {
    return {
      status: 'unsupported',
      method: 'none',
      sourceKind: 'invalid',
      sourceUrl,
      imageUrl: null,
      mimeType: null,
      reason: 'La referencia no es una URL HTTP(S) válida.',
    };
  }

  if (!isSafePublicHttpUrl(source.url)) {
    return {
      status: 'unsupported',
      method: 'none',
      sourceKind: source.kind,
      sourceUrl: source.url,
      imageUrl: null,
      mimeType: null,
      reason: 'La referencia apunta a un host no permitido para captura pública.',
    };
  }

  if (source.kind === 'image') return exact(source, source.url, 'direct_image');
  const thumbnail = realThumb(source);
  if (thumbnail && (source.kind === 'drive' || source.kind === 'youtube')) {
    return exact(source, thumbnail, 'provider_thumbnail');
  }
  if (source.kind === 'instagram' || source.kind === 'tiktok' || source.kind === 'link') return needsBrowser(source);

  return {
    status: 'unsupported',
    method: 'none',
    sourceKind: source.kind,
    sourceUrl: source.url,
    imageUrl: null,
    mimeType: null,
    reason: 'No se encontró una imagen exacta y pública para esta referencia.',
  };
}
