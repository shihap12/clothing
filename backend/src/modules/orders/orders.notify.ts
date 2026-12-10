import { mailer } from '../../adapters/mail/index.js';
import { env } from '../../config/env.js';
import { logger } from '../../core/logger.js';
import { settingsService } from '../settings/settings.service.js';
import { usersRepo } from '../auth/users.repository.js';
import { STATUS_LABEL_AR } from './orderWorkflow.js';
import type { OrderRow } from './orders.repository.js';

/** Best-effort notifications; failures never break the order flow. */
export const ordersNotify = {
  async newOrder(order: OrderRow) {
    try {
      const s = await settingsService.get();
      const to = s.contact_info.email || env.OWNER_NOTIFY_EMAIL;
      if (!s.notify_owner_new_order || !to) return;
      await mailer.send({ to, subject: `طلب جديد ${order.order_number}`, text: `طلب جديد بقيمة ${order.total} ${order.currency}` });
    } catch (err) {
      logger.warn({ err }, 'new order notification failed');
    }
  },
  async statusChanged(order: OrderRow) {
    try {
      const s = await settingsService.get();
      if (!s.notify_customer_status) return;
      const user = await usersRepo.findById(order.user_id);
      if (!user) return;
      await mailer.send({
        to: user.email,
        subject: `تحديث حالة الطلب ${order.order_number}`,
        text: `حالة طلبك الآن: ${STATUS_LABEL_AR[order.status]}`,
      });
    } catch (err) {
      logger.warn({ err }, 'status notification failed');
    }
  },
};
