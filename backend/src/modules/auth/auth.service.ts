import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { sha256, randomToken } from '../../core/crypto.js';
import { AppError, conflict, notFound, unauthorized } from '../../core/errors.js';
import { mailer } from '../../adapters/mail/index.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';
import { toPublicUser, type UserRow } from './auth.types.js';
import { loginGuard } from './loginGuard.js';
import { signAccessToken } from './tokens.js';
import { passwordResetsRepo, refreshTokensRepo } from './tokens.repository.js';
import { usersRepo } from './users.repository.js';

const BCRYPT_ROUNDS = 12;
export const hashPassword = (p: string) => bcrypt.hash(p, BCRYPT_ROUNDS);

interface ClientInfo {
  userAgent?: string;
  ip?: string;
}

async function issueSession(user: UserRow, client: ClientInfo) {
  const refreshToken = randomToken(48);
  await refreshTokensRepo.insert({
    user_id: user.id,
    token_hash: sha256(refreshToken),
    expires_at: new Date(Date.now() + env.REFRESH_TTL_DAYS * 86_400_000),
    user_agent: client.userAgent?.slice(0, 255) ?? null,
    ip_hash: client.ip ? sha256(client.ip) : null,
  });
  return {
    accessToken: signAccessToken({ id: user.id, role: user.role }),
    refreshToken,
    user: toPublicUser(user),
  };
}

export const authService = {
  async register(input: RegisterInput, client: ClientInfo) {
    if (await usersRepo.findByEmail(input.email)) throw conflict('البريد الإلكتروني مسجّل مسبقاً');
    const id = await usersRepo.create({
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      password_hash: await hashPassword(input.password),
      role: 'customer',
    });
    const user = (await usersRepo.findById(id))!;
    return issueSession(user, client);
  },

  async login(input: LoginInput, client: ClientInfo) {
    if (loginGuard.isLocked(input.email)) {
      throw new AppError(429, 'LOCKED', 'تم إيقاف تسجيل الدخول مؤقتاً بسبب محاولات كثيرة');
    }
    const user = await usersRepo.findByEmail(input.email);
    const ok = user ? await bcrypt.compare(input.password, user.password_hash) : false;
    if (!user || !ok || !user.is_active) {
      loginGuard.fail(input.email);
      throw unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }
    loginGuard.succeed(input.email);
    await usersRepo.touchLogin(user.id);
    return issueSession(user, client);
  },

  /** Rotates the refresh token: the old one is revoked, a new one issued. */
  async refresh(token: string | undefined, client: ClientInfo) {
    if (!token) throw unauthorized();
    const row = await refreshTokensRepo.findActive(sha256(token));
    if (!row) throw unauthorized('انتهت الجلسة');
    await refreshTokensRepo.revoke(row.token_hash);
    const user = await usersRepo.findById(row.user_id);
    if (!user || !user.is_active) throw unauthorized();
    return issueSession(user, client);
  },

  async logout(token: string | undefined) {
    if (token) await refreshTokensRepo.revoke(sha256(token));
  },

  async me(userId: number) {
    const user = await usersRepo.findById(userId);
    if (!user) throw notFound();
    return toPublicUser(user);
  },

  /** Always resolves (does not reveal whether the email exists). */
  async forgotPassword(email: string) {
    const user = await usersRepo.findByEmail(email);
    if (!user || !user.is_active) return;
    const token = randomToken(32);
    await passwordResetsRepo.insert({
      user_id: user.id,
      token_hash: sha256(token),
      expires_at: new Date(Date.now() + 60 * 60_000),
    });
    await mailer.send({
      to: user.email,
      subject: 'إعادة تعيين كلمة المرور',
      text: `لإعادة تعيين كلمة المرور افتح الرابط التالي خلال ساعة:\n${env.APP_PUBLIC_URL}/reset-password?token=${token}`,
    });
  },

  async resetPassword(token: string, password: string) {
    const row = await passwordResetsRepo.findValid(sha256(token));
    if (!row) throw new AppError(400, 'INVALID_TOKEN', 'رابط إعادة التعيين غير صالح أو منتهي');
    await usersRepo.update(row.user_id, { password_hash: await hashPassword(password), must_change_password: false });
    await passwordResetsRepo.markUsed(row.id);
    await refreshTokensRepo.revokeAllForUser(row.user_id);
  },

  async changePassword(userId: number, current: string, next: string) {
    const user = await usersRepo.findById(userId);
    if (!user || !(await bcrypt.compare(current, user.password_hash))) {
      throw new AppError(400, 'WRONG_PASSWORD', 'كلمة المرور الحالية غير صحيحة');
    }
    await usersRepo.update(userId, { password_hash: await hashPassword(next), must_change_password: false });
  },

  async updateProfile(userId: number, data: { name: string; phone?: string | null }) {
    await usersRepo.update(userId, { name: data.name, phone: data.phone ?? null });
    return this.me(userId);
  },
};
