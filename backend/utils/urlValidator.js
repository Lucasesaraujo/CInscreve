const { URL } = require('url');

/**
 * Verifica se uma URL utiliza protocolo HTTP ou HTTPS seguro.
 */
function isSafeHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Verifica se a URL da imagem é HTTP(S) segura ou caminho relativo de assets.
 */
function isSafeImageUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/assets/')) return true;
  return isSafeHttpUrl(trimmed);
}

module.exports = {
  isSafeHttpUrl,
  isSafeImageUrl,
};
