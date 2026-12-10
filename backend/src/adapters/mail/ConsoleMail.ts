import { logger } from '../../core/logger.js';
import type { MailAdapter, MailMessage } from './MailAdapter.js';

/** Development transport: writes the mail to the log instead of sending it. */
export class ConsoleMail implements MailAdapter {
  public readonly sent: MailMessage[] = [];

  async send(message: MailMessage): Promise<void> {
    this.sent.push(message);
    logger.info({ mail: { subject: message.subject, text: message.text } }, 'mail (console transport)');
  }
}
