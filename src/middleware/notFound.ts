import { Request, Response } from 'express';

export default function notFound(req: Request, res: Response): void {
    res.status(404).render('404', { pageTitle: 'Página no encontrada' });
}
