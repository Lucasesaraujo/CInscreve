function configurarPaginacaoOrdenacao(query) {
  const { page = 1, limit = 6, sortBy, order } = query;

  const rawPage = Number.parseInt(page, 10);
  const rawLimit = Number.parseInt(limit, 10);

  const parsedPage = Number.isNaN(rawPage) ? 1 : Math.max(1, rawPage);
  const parsedLimit = Number.isNaN(rawLimit) ? 6 : Math.min(Math.max(1, rawLimit), 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const camposPermitidos = ['nome', 'organizacao', 'categoria', 'validado', 'periodoInscricao.inicio', 'createdAt'];
  const ordenacao = {};

  if (sortBy && camposPermitidos.includes(sortBy)) {
    ordenacao[sortBy] = order === 'desc' ? -1 : 1;
  }

  return { parsedPage, parsedLimit, skip, ordenacao };
}

module.exports = { configurarPaginacaoOrdenacao };
