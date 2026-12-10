import { Outlet } from 'react-router';
import { FittingRoomProvider } from '@/features/tryon/context/FittingRoomContext';
import { Footer } from './Footer';
import { Header } from './Header';

export function StoreLayout() {
  return (
    <FittingRoomProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </FittingRoomProvider>
  );
}
