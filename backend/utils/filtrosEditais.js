function escapeRegex(value) {
  return String(value)
    .trim()
    .slice(0, 200)
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function construirFiltroEditais(query) {
  const { nome, organizacao, validado, dataInicio, dataFim, area } = query;
  const filtro = {};

  if (nome) filtro.nome = new RegExp(escapeRegex(nome), 'i');
  if (organizacao) filtro.organizacao = new RegExp(escapeRegex(organizacao), 'i');
  if (validado !== undefined) filtro.validado = validado === 'true';

  if (area) filtro.categoria = area;

  if (dataInicio || dataFim) {
    const filtroData = {};
    if (dataInicio) {
      const inicioDate = new Date(dataInicio);
      if (!Number.isNaN(inicioDate.getTime())) filtroData.$gte = inicioDate;
    }
    if (dataFim) {
      const fimDate = new Date(dataFim);
      if (!Number.isNaN(fimDate.getTime())) filtroData.$lte = fimDate;
    }
    if (Object.keys(filtroData).length > 0) {
      filtro['periodoInscricao.inicio'] = filtroData;
    }
  }

  return filtro;
}

module.exports = { construirFiltroEditais };
