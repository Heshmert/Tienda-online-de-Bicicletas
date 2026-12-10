import { Request, Response, NextFunction } from 'express';

export default function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    console.error(`Error en ${req.method} ${req.originalUrl}:`, err);

    if (res.headersSent) {
        next(err);
        return;
    }

    const message = 'Ocurrió un error interno. Por favor, intenta de nuevo más tarde.';
    res.status(500).render('error', { pageTitle: 'Error', message });
}
