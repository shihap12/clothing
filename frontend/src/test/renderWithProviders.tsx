import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { FittingRoomProvider } from '@/features/tryon/context/FittingRoomContext';
import type { StoreSettings } from '@/types/settings';
import { SETTINGS_KEY } from '@/hooks/useSettings';

export const TEST_SETTINGS: StoreSettings = {
  store_name: 'متجر',
  logo_path: null,
  currency: 'ILS',
  whatsapp_number: '970599000000',
  shipping_fee: 20,
  free_shipping_threshold: 300,
  payment_methods: { cod: true, online: false, whatsapp_order: true },
  size_fit_scales: { M: 1 },
  contact_info: { phone: '', email: '', address: '', hours: '' },
  pages: { about: '', contact: '', policies: '' },
  accent_color: '#b4532a',
  western_digits: true,
};

export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(SETTINGS_KEY, TEST_SETTINGS);
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[route]}>
        <FittingRoomProvider>{ui}</FittingRoomProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
