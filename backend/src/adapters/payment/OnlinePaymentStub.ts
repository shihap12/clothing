import { AppError } from '../../core/errors.js';
import type { PaymentProvider } from './PaymentProvider.js';

/**
 * STUB — OPEN DECISION: the owner has not chosen an online payment gateway.
 * Implement `initiate` against the chosen gateway and set `available = true`.
 */
export class OnlinePaymentStub implements PaymentProvider {
  readonly method = 'online' as const;
  readonly available = false;

  async initiate(): Promise<never> {
    throw new AppError(400, 'PAYMENT_UNAVAILABLE', 'الدفع الإلكتروني غير متاح حالياً');
  }
}
