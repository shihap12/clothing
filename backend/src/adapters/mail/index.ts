import { env } from '../../config/env.js';
import { ConsoleMail } from './ConsoleMail.js';
import type { MailAdapter } from './MailAdapter.js';
import { SmtpMail } from './SmtpMail.js';

export const mailer: MailAdapter =
  env.MAIL_TRANSPORT === 'smtp' && env.SMTP_URL
    ? new SmtpMail(env.SMTP_URL, env.MAIL_FROM)
    : new ConsoleMail();
