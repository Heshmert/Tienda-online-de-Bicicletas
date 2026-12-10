import { Router } from 'express';
import AdminController from '../controllers/AdminController';
import ensureAuthenticated from '../middleware/ensureAuthenticated';

export default function adminRoutes(controller: AdminController): Router {
    const routes = Router();

    routes.get('/admin', ensureAuthenticated, controller.showAdminDashboard);
    routes.post('/admin/replies/send/:messageId', ensureAuthenticated, controller.sendReply);

    return routes;
}
