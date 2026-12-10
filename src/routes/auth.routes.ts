import { Request, Response, NextFunction, Router } from 'express';
import passport from 'passport';

import { env } from '../config/env';
import { AuthController } from '../controllers/AuthController';

export default function authRoutes(controller: AuthController): Router {
    const routes = Router();

    routes.get('/login', controller.showLoginPage);
    routes.post('/login', controller.handleLogin);
    routes.get('/logout', controller.handleLogout);

    routes.get('/register', controller.isAdmin, controller.showRegisterPage);
    routes.post('/register', controller.isAdmin, controller.handleRegister);

    if (env.google.enabled) {
        routes.get('/auth/google', (req: Request, res: Response, next: NextFunction) => {
            passport.authenticate('google', {
                scope: ['profile', 'email'],
                prompt: 'select_account',
            })(req, res, next);
        });

        routes.get(
            '/auth/google/callback',
            passport.authenticate('google', { failureRedirect: '/login', failureFlash: true }),
            (_req: Request, res: Response) => {
                res.redirect('/admin');
            }
        );
    } else {
        routes.get('/auth/google', (req: Request, res: Response) => {
            req.flash('error', 'El inicio de sesión con Google no está configurado.');
            res.redirect('/login');
        });
    }

    return routes;
}
