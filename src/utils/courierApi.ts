export class ApiError extends Error {
  status: number;
  payload?: Record<string, unknown>;

  constructor(message: string, status: number, payload?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { bearerToken?: string } = {}
): Promise<T> {
  const { bearerToken, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has('Content-Type') && rest.body && typeof rest.body === 'string') {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  mergedHeaders.set('X-Requested-With', 'PickupMe');
  if (bearerToken) {
    mergedHeaders.set('Authorization', `Bearer ${bearerToken}`);
  }

  let response = await fetch(path, {
    ...rest,
    headers: mergedHeaders,
    credentials: 'include',
  });

  // Attempt single automatic token refresh for courier endpoints
  if (
    response.status === 401 &&
    !bearerToken &&
    path.startsWith('/api/courier/') &&
    !path.includes('/login') &&
    !path.includes('/register') &&
    !path.includes('/refresh') &&
    !path.includes('/logout')
  ) {
    const refreshRes = await fetch('/api/courier/refresh', {
      method: 'POST',
      headers: { 'X-Requested-With': 'PickupMe' },
      credentials: 'include',
    });
    if (refreshRes.ok) {
      response = await fetch(path, {
        ...rest,
        headers: mergedHeaders,
        credentials: 'include',
      });
    }
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const msg =
      (data && typeof data.error === 'string' && data.error) ||
      `Permintaan gagal (kode ${response.status}).`;
    throw new ApiError(msg, response.status, data || undefined);
  }

  return data as T;
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 720,
  quality = 0.72
): Promise<string> {
  const allowed = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format gambar harus PNG, JPG, atau WEBP.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length > 260_000) {
      return canvas.toDataURL('image/jpeg', 0.5);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatDateTimeId(iso: string | undefined): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function navigateApp(path: string): void {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
