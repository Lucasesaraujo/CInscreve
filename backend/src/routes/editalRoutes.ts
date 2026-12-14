import { Router } from 'express';
import {
  listarEditais,
  criarEdital,
  removerEdital,
  atualizarEdital,
  buscarEdital,
  validarEdital,
  listarNaoValidados,
  listarDestaques,
  denunciarEdital,
  listarEditaisModeracao,
  moderarEdital,
} from '../controllers/editalController';
import {
  autenticarToken,
  autenticarTokenOpcional,
  autorizarAdmin,
} from '../middlewares/authMiddleware';
import { conditionalRateLimit } from '../middlewares/reqMiddleware';
import validarObjectId from '../middlewares/validarObjectID';
import { validateBody } from '../middlewares/validate';
import {
  atualizarEditalSchema,
  criarEditalSchema,
  moderarEditalSchema,
} from '../schemas/editalSchemas';

const router = Router();

// Rotas públicas (com auth opcional)
router.get('/', autenticarTokenOpcional, conditionalRateLimit, listarEditais);
router.get('/nao-validados', autenticarTokenOpcional, conditionalRateLimit, listarNaoValidados);
router.get('/destaque', autenticarTokenOpcional, conditionalRateLimit, listarDestaques);

// Rota administrativa de moderação (deve vir antes de /:id)
router.get('/moderacao', autenticarToken, autorizarAdmin, listarEditaisModeracao);

router.get('/:id', autenticarTokenOpcional, conditionalRateLimit, validarObjectId(), buscarEdital);

// Rotas protegidas
router.post('/', autenticarToken, validateBody(criarEditalSchema), criarEdital);
router.put('/:id', autenticarToken, validarObjectId(), validateBody(atualizarEditalSchema), atualizarEdital);
router.delete('/:id', autenticarToken, validarObjectId(), removerEdital);
router.post('/:id/validar', autenticarToken, validarObjectId(), validarEdital);
router.post('/:id/denunciar', autenticarToken, validarObjectId(), denunciarEdital);
router.patch(
  '/:id/moderar',
  autenticarToken,
  autorizarAdmin,
  validarObjectId(),
  validateBody(moderarEditalSchema),
  moderarEdital
);

export default router;
