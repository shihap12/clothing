import { db } from '../../db/knex.js';

export interface AuditEntry {
  userId: number | null;
  action: string;
  entity: string;
  entityId?: number | null;
  meta?: Record<string, unknown>;
}

/** Writes admin actions to the audit log. Never include personal data or images in `meta`. */
export async function audit(entry: AuditEntry): Promise<void> {
  await db('audit_log').insert({
    user_id: entry.userId,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId ?? null,
    meta: entry.meta ? JSON.stringify(entry.meta) : null,
  });
}
