import { environment } from '../../../environments/environment';

/**
 * Resolves uploaded file URLs (logos, PDFs, vouchers, receipts) to absolute backend URLs.
 * Handles relative paths like `/uploads/...` or `/api/uploads/...` and ensures they point
 * to the backend server (e.g. http://localhost:3000/api/uploads/...).
 */
export function resolveFileUrl(url?: string | null): string {
  if (!url) return '';
  
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }

  // Normalize path with leading slash
  let cleanPath = url.startsWith('/') ? url : `/${url}`;

  // If path starts with /uploads/, adjust to /api/uploads/ because NestJS uses global prefix /api
  if (cleanPath.startsWith('/uploads/')) {
    cleanPath = `/api${cleanPath}`;
  }

  // Base API url without trailing /api
  const serverOrigin = environment.apiUrl.replace(/\/api\/?$/, '');
  return `${serverOrigin}${cleanPath}`;
}
