import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { Spinner } from '@/components/ui/Spinner';
import { RequireAuth } from '@/features/auth/components/RequireAuth';
import HomePage from '@/features/home/HomePage';
import NotFoundPage from '@/features/static/NotFoundPage';

// Route-level code splitting keeps the live try-on SDK and admin panel on demand.
const CatalogPage = lazy(() => import('@/features/catalog/pages/CatalogPage'));
const ProductPage = lazy(() => import('@/features/product/pages/ProductPage'));
const TryOnPage = lazy(() => import('@/features/tryon/components/TryOnPage'));
const TryOnLandingPage = lazy(() => import('@/features/tryon/components/TryOnLandingPage'));
const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/features/checkout/pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('@/features/checkout/pages/OrderConfirmationPage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
const ProfilePage = lazy(() => import('@/features/account/pages/ProfilePage'));
const OrdersHistoryPage = lazy(() => import('@/features/account/pages/OrdersHistoryPage'));
const OrderDetailPage = lazy(() => import('@/features/account/pages/OrderDetailPage'));
const StaticPage = lazy(() => import('@/features/static/StaticPage'));
const AdminLayout = lazy(() => import('@/features/admin/layout/AdminLayout'));
const DashboardPage = lazy(() => import('@/features/admin/dashboard/DashboardPage'));
const ProductsListPage = lazy(() => import('@/features/admin/products/pages/ProductsListPage'));
const ProductEditPage = lazy(() => import('@/features/admin/products/pages/ProductEditPage'));
const CategoriesPage = lazy(() => import('@/features/admin/categories/CategoriesPage'));
const OrdersPage = lazy(() => import('@/features/admin/orders/OrdersPage'));
const OrderDetailAdminPage = lazy(() => import('@/features/admin/orders/OrderDetailAdminPage'));
const CustomersPage = lazy(() => import('@/features/admin/customers/CustomersPage'));
const StaffPage = lazy(() => import('@/features/admin/staff/StaffPage'));
const SettingsPage = lazy(() => import('@/features/admin/settings/SettingsPage'));
const UsagePage = lazy(() => import('@/features/admin/usage/UsagePage'));

const Fallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <Spinner label="جاري التحميل" />
  </div>
);
const s = (node: ReactNode) => <Suspense fallback={<Fallback />}>{node}</Suspense>;
const auth = (node: ReactNode) => <RequireAuth>{s(node)}</RequireAuth>;

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: s(<CatalogPage />) },
      { path: 'product/:slug', element: s(<ProductPage />) },
      { path: 'cart', element: s(<CartPage />) },
      { path: 'checkout', element: auth(<CheckoutPage />) },
      { path: 'order/:id/confirmation', element: auth(<OrderConfirmationPage />) },
      { path: 'login', element: s(<LoginPage />) },
      { path: 'register', element: s(<RegisterPage />) },
      { path: 'forgot-password', element: s(<ForgotPasswordPage />) },
      { path: 'reset-password', element: s(<ResetPasswordPage />) },
      { path: 'account', element: auth(<ProfilePage />) },
      { path: 'account/orders', element: auth(<OrdersHistoryPage />) },
      { path: 'account/orders/:id', element: auth(<OrderDetailPage />) },
      { path: 'pages/:page', element: s(<StaticPage />) },
      { path: 'try-on', element: s(<TryOnLandingPage />) },
      { path: 'try-on/:slug', element: s(<TryOnPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: 'admin/login', element: <StoreLayout />, children: [{ index: true, element: s(<LoginPage admin />) }] },
  {
    path: 'admin',
    element: (
      <RequireAuth roles={['owner', 'staff']} loginPath="/admin/login">
        {s(<AdminLayout />)}
      </RequireAuth>
    ),
    children: [
      { index: true, element: s(<DashboardPage />) },
      { path: 'products', element: s(<ProductsListPage />) },
      { path: 'products/:id', element: s(<ProductEditPage />) },
      { path: 'categories', element: s(<CategoriesPage />) },
      { path: 'orders', element: s(<OrdersPage />) },
      { path: 'orders/:id', element: s(<OrderDetailAdminPage />) },
      { path: 'customers', element: s(<CustomersPage />) },
      { path: 'usage', element: s(<UsagePage />) },
      { path: 'staff', element: <RequireAuth roles={['owner']}>{s(<StaffPage />)}</RequireAuth> },
      { path: 'settings', element: s(<SettingsPage />) },
    ],
  },
]);
