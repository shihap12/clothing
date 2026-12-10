import { db } from '../../db/knex.js';

export const refreshTokensRepo = {
  insert: (row: { user_id: number; token_hash: string; expires_at: Date; user_agent: string | null; ip_hash: string | null }) =>
    db('refresh_tokens').insert(row),
  findActive: (token_hash: string) =>
    db('refresh_tokens').where({ token_hash }).whereNull('revoked_at').where('expires_at', '>', new Date()).first(),
  revoke: (token_hash: string) =>
    db('refresh_tokens').where({ token_hash }).whereNull('revoked_at').update({ revoked_at: new Date() }),
  revokeAllForUser: (user_id: number) =>
    db('refresh_tokens').where({ user_id }).whereNull('revoked_at').update({ revoked_at: new Date() }),
};

export const passwordResetsRepo = {
  insert: (row: { user_id: number; token_hash: string; expires_at: Date }) => db('password_resets').insert(row),
  findValid: (token_hash: string) =>
    db('password_resets').where({ token_hash }).whereNull('used_at').where('expires_at', '>', new Date()).first(),
  markUsed: (id: number) => db('password_resets').where({ id }).update({ used_at: new Date() }),
};
