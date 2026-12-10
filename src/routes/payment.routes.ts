import { Router } from 'express';
import PaymentController from '../controllers/PaymentController';

export default function paymentRoutes(controller: PaymentController): Router {
    const routes = Router();

    routes.get('/payment', controller.showPaymentForm);
    routes.post('/payment', controller.add);

    return routes;
}
