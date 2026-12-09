/**
 * Resolves audio and cover media URLs through NEXT_PUBLIC_MEDIA_CDN_URL (Cloudflare R2 / S3)
 * when configured, falling back to local /audio/ or original URLs.
 */
export function resolveMediaUrl(pathOrUrl: string | undefined): string | undefined {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;

  const cdnBase = (process.env.NEXT_PUBLIC_MEDIA_CDN_URL || '').replace(/\/+$/, '');
  if (!cdnBase) return pathOrUrl;

  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cdnBase}${cleanPath}`;
}
