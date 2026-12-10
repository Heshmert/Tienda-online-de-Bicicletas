import { Request, Response, Router } from 'express';

export default function pagesRoutes(): Router {
    const routes = Router();

    routes.get('/', (req: Request, res: Response) => {
        res.render('index', {
            pageTitle: 'Ciclexpress',
            isAuthenticated: req.isAuthenticated(),
            user: req.user,
            ogTitle: 'Ciclexpress - Taller de bicicletas y patinetas',
            ogDescription: 'Ciclexpress, taller de bicicletas y patinetas eléctricas.',
            ogUrl: 'https://p2-31499269.onrender.com',
            ogImage: '',
        });
    });

    routes.get('/servicios', (_req: Request, res: Response) => {
        res.render('servicios', {
            pageTitle: 'Servicios Ciclexpress',
            ogTitle: 'Servicios - Ciclexpress',
            ogDescription: 'Conoce todos los servicios de reparación y mantenimiento de Ciclexpress.',
            ogUrl: 'https://p2-31499269.onrender.com/servicios',
            ogImage: '',
        });
    });

    routes.get('/informacion', (_req: Request, res: Response) => {
        res.render('informacion', {
            pageTitle: 'Sobre Ciclexpress',
            ogTitle: 'Sobre Nosotros - Ciclexpress',
            ogDescription: 'Información sobre Ciclexpress, tu taller de confianza.',
            ogUrl: 'https://p2-31499269.onrender.com/informacion',
            ogImage: '',
        });
    });

    return routes;
}
