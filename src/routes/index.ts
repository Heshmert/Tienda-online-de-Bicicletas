import { Application } from 'express';
import type { AppControllers } from '../app';

import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import contactRoutes from './contact.routes';
import pagesRoutes from './pages.routes';
import paymentRoutes from './payment.routes';

export default function registerRoutes(app: Application, controllers: AppControllers): void {
    app.use(pagesRoutes());
    app.use(authRoutes(controllers.authController));
    app.use(contactRoutes(controllers.contactController));
    app.use(paymentRoutes(controllers.paymentController));
    app.use(adminRoutes(controllers.adminController));
}
