import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { Toaster } from '@/components/ui/Toaster';
import { queryClient } from './queryClient';
import { router } from './router';
import { useStoreTheme } from './useStoreTheme';

function ThemeBridge() {
  useStoreTheme();
  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeBridge />
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
}
