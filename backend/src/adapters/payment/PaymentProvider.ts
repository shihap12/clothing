export type PaymentMethod = 'cod' | 'online';

export interface PaymentInitResult {
  /** Status the order starts with. */
  paymentStatus: 'unpaid' | 'paid';
  /** Optional redirect URL for hosted payment pages (online gateways). */
  redirectUrl?: string;
}

export interface PaymentProvider {
  readonly method: PaymentMethod;
  readonly available: boolean;
  initiate(order: { id: number; orderNumber: string; total: number; currency: string }): Promise<PaymentInitResult>;
}
