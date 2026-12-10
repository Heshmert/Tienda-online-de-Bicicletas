import { Router } from 'express';
import ContactController from '../controllers/ContactController';

export default function contactRoutes(controller: ContactController): Router {
    const routes = Router();

    routes.get('/contacto', controller.showContactForm);
    routes.post('/contacto', controller.add);

    return routes;
}
