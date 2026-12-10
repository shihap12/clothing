import type { PaymentProvider } from './PaymentProvider.js';

export class CashOnDelivery implements PaymentProvider {
  readonly method = 'cod' as const;
  readonly available = true;

  async initiate() {
    return { paymentStatus: 'unpaid' as const };
  }
}
