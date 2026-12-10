import { CashOnDelivery } from './CashOnDelivery.js';
import { OnlinePaymentStub } from './OnlinePaymentStub.js';
import type { PaymentMethod, PaymentProvider } from './PaymentProvider.js';

const providers: Record<PaymentMethod, PaymentProvider> = {
  cod: new CashOnDelivery(),
  online: new OnlinePaymentStub(),
};

export const getPaymentProvider = (method: PaymentMethod) => providers[method];
export type { PaymentMethod, PaymentProvider };
