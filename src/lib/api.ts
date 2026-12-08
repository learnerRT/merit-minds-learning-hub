let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export const DEFAULT_WHATSAPP = '918433585827';

export function waLink(text: string, phone = DEFAULT_WHATSAPP): string {
  const digits = phone.replace(/\D/g, '') || DEFAULT_WHATSAPP;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 72;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const detail =
      (data && typeof data.detail === 'string' && data.detail) ||
      'Something went wrong. Please try again.';
    const err = new Error(detail) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return data as T;
}
