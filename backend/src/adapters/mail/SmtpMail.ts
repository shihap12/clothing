import nodemailer from 'nodemailer';
import type { MailAdapter, MailMessage } from './MailAdapter.js';

export class SmtpMail implements MailAdapter {
  private readonly transport;

  constructor(
    url: string,
    private readonly from: string,
  ) {
    this.transport = nodemailer.createTransport(url);
  }

  async send(message: MailMessage): Promise<void> {
    await this.transport.sendMail({ from: this.from, ...message });
  }
}
