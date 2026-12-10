import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireCsrf } from '../../middleware/csrf.js';
import { noStore } from '../../middleware/noStore.js';
import { authLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { authController as c } from './auth.controller.js';
import {
  changePasswordSchema,
  forgotSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetSchema,
} from './auth.schemas.js';

export const authRouter = Router();
authRouter.use(noStore);

authRouter.post('/register', authLimiter, validate({ body: registerSchema }), c.register);
authRouter.post('/login', authLimiter, validate({ body: loginSchema }), c.login);
authRouter.post('/refresh', requireCsrf, c.refresh);
authRouter.post('/logout', requireCsrf, c.logout);
authRouter.post('/forgot-password', authLimiter, validate({ body: forgotSchema }), c.forgot);
authRouter.post('/reset-password', authLimiter, validate({ body: resetSchema }), c.reset);
authRouter.get('/me', requireAuth, c.me);
authRouter.put('/me', requireAuth, validate({ body: profileSchema }), c.updateProfile);
authRouter.post('/change-password', requireAuth, validate({ body: changePasswordSchema }), c.changePassword);
