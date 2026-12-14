import { Router } from 'express';
import {
  loginUsuario,
  getUsuarioLogado,
  logoutUsuario,
  renovarAccessToken,
} from '../controllers/authController';
import { autenticarToken } from '../middlewares/authMiddleware';
import { authLimiter } from '../middlewares/reqMiddleware';
import { validateBody } from '../middlewares/validate';
import { loginSchema } from '../schemas/authSchemas';

const router = Router();

router.post('/login', authLimiter, validateBody(loginSchema), loginUsuario);
router.post('/logout', autenticarToken, logoutUsuario);
router.get('/me', autenticarToken, getUsuarioLogado);
router.post('/refresh', authLimiter, renovarAccessToken);

export default router;
