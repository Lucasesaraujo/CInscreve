export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') || 'http://localhost:3002';

export const CATEGORIAS = [
  'Audiovisual',
  'Causa Social',
  'Ciência',
  'Cultura',
  'Educação',
  'Emprego',
  'Esporte',
  'Inovação',
  'Meio Ambiente',
  'Saúde',
  'Tecnologia',
  'Outros',
] as const;

export function isSafeHttpUrl(value?: string): boolean {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveAssetUrl(
  url?: string | string[],
  fallback = 'https://via.placeholder.com/300x200'
): string {
  const candidate = Array.isArray(url) ? url[0] : url;
  if (!candidate || typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/assets/')) {
    const base = import.meta.env.VITE_API_URL !== undefined
      ? import.meta.env.VITE_API_URL.replace(/\/$/, '')
      : 'http://localhost:3002';
    return `${base}${trimmed}`;
  }
  return trimmed;
}

export function getApiBase(): string {
  if (import.meta.env.VITE_API_URL !== undefined) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  return 'http://localhost:3002';
}
