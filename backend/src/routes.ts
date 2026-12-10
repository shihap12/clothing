import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes.js';
import { cartRouter } from './modules/cart/cart.routes.js';
import { adminCategoriesRouter, publicCategoriesRouter } from './modules/categories/categories.routes.js';
import { adminCustomersRouter } from './modules/customers/customers.routes.js';
import { adminGarmentsRouter, productGarmentsRouter } from './modules/garments/garments.routes.js';
import { adminOrdersRouter, ordersRouter } from './modules/orders/orders.routes.js';
import { adminProductsRouter } from './modules/products/products.admin.routes.js';
import { publicProductsRouter } from './modules/products/products.public.routes.js';
import { adminSettingsRouter, publicSettingsRouter } from './modules/settings/settings.routes.js';
import { adminStaffRouter } from './modules/staff/staff.routes.js';
import { adminStatsRouter } from './modules/stats/stats.routes.js';
import { adminTryonRouter, tryonRouter } from './modules/tryon/tryon.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/settings', publicSettingsRouter);
apiRouter.use('/categories', publicCategoriesRouter);
apiRouter.use('/products', publicProductsRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/tryon', tryonRouter);

apiRouter.use('/admin/products/:id/garments', productGarmentsRouter);
apiRouter.use('/admin/products', adminProductsRouter);
apiRouter.use('/admin/categories', adminCategoriesRouter);
apiRouter.use('/admin/garments', adminGarmentsRouter);
apiRouter.use('/admin/orders', adminOrdersRouter);
apiRouter.use('/admin/customers', adminCustomersRouter);
apiRouter.use('/admin/staff', adminStaffRouter);
apiRouter.use('/admin/settings', adminSettingsRouter);
apiRouter.use('/admin/tryon', adminTryonRouter);
apiRouter.use('/admin/stats', adminStatsRouter);
