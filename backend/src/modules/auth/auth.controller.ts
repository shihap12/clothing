import type { Request, Response } from 'express';
import { bodyOf } from '../../middleware/validate.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';
import { authService } from './auth.service.js';
import { REFRESH_COOKIE, clearAuthCookies, setAuthCookies } from './cookies.js';

const client = (req: Request) => ({ userAgent: req.get('user-agent'), ip: req.ip });

function sendSession(res: Response, s: { accessToken: string; refreshToken: string; user: unknown }, status = 200) {
  setAuthCookies(res, s.refreshToken);
  res.status(status).json({ accessToken: s.accessToken, user: s.user });
}

export const authController = {
  async register(req: Request, res: Response) {
    sendSession(res, await authService.register(bodyOf<RegisterInput>(req), client(req)), 201);
  },
  async login(req: Request, res: Response) {
    sendSession(res, await authService.login(bodyOf<LoginInput>(req), client(req)));
  },
  async refresh(req: Request, res: Response) {
    try {
      sendSession(res, await authService.refresh(req.cookies?.[REFRESH_COOKIE], client(req)));
    } catch (err) {
      clearAuthCookies(res);
      throw err;
    }
  },
  async logout(req: Request, res: Response) {
    await authService.logout(req.cookies?.[REFRESH_COOKIE]);
    clearAuthCookies(res);
    res.status(204).end();
  },
  async me(req: Request, res: Response) {
    res.json({ user: await authService.me(req.user!.id) });
  },
  async forgot(req: Request, res: Response) {
    await authService.forgotPassword(bodyOf<{ email: string }>(req).email);
    res.json({ ok: true });
  },
  async reset(req: Request, res: Response) {
    const { token, password } = bodyOf<{ token: string; password: string }>(req);
    await authService.resetPassword(token, password);
    res.json({ ok: true });
  },
  async changePassword(req: Request, res: Response) {
    const { currentPassword, newPassword } = bodyOf<{ currentPassword: string; newPassword: string }>(req);
    await authService.changePassword(req.user!.id, currentPassword, newPassword);
    res.json({ ok: true });
  },
  async updateProfile(req: Request, res: Response) {
    res.json({ user: await authService.updateProfile(req.user!.id, bodyOf(req)) });
  },
};
