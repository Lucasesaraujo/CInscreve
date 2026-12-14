export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3002').replace(/\/$/, '');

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
];

export function isSafeHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveAssetUrl(url, fallback = 'https://via.placeholder.com/300x200') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/assets/')) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}
