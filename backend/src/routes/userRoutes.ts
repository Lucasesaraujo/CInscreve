import { Router } from 'express';
import {
  listarFavoritos,
  toggleFavorito,
  listarSugeridos,
  listarNotificacoes,
  listarAlertas,
  toggleNotificacao,
} from '../controllers/userController';
import { autenticarToken } from '../middlewares/authMiddleware';
import validarObjectId from '../middlewares/validarObjectID';

const router = Router();

router.get('/favoritos', autenticarToken, listarFavoritos);
router.patch('/favoritar/:id', autenticarToken, validarObjectId(), toggleFavorito);
router.get('/notificacoes', autenticarToken, listarNotificacoes);
router.patch('/notificar/:id', autenticarToken, validarObjectId(), toggleNotificacao);
router.get('/alertas', autenticarToken, listarAlertas);
router.get('/sugeridos', autenticarToken, listarSugeridos);

export default router;
