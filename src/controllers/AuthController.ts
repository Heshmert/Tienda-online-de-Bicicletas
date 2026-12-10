import { Request, Response, NextFunction } from 'express';
import passport from 'passport';

import { User } from '../models/User';
import UserRepository from '../repositories/UserRepository';

export class AuthController {
    constructor(private readonly userRepository: UserRepository) {
        this.handleLogin = this.handleLogin.bind(this);
        this.handleLogout = this.handleLogout.bind(this);
        this.handleRegister = this.handleRegister.bind(this);
        this.isAuthenticated = this.isAuthenticated.bind(this);
        this.isAdmin = this.isAdmin.bind(this);
    }

    showLoginPage(_req: Request, res: Response): void {
        res.render('login', { pageTitle: 'Login' });
    }

    handleLogin(req: Request, res: Response, next: NextFunction): void {
        passport.authenticate('local', (err: unknown, user: User | false, info?: { message?: string }) => {
            if (err) {
                return next(err);
            }
            if (!user) {
                req.flash('error', info?.message || 'Credenciales incorrectas.');
                return res.redirect('/login');
            }

            req.logIn(user, (loginError) => {
                if (loginError) {
                    return next(loginError);
                }
                return res.redirect('/admin');
            });
        })(req, res, next);
    }

    handleLogout(req: Request, res: Response, next: NextFunction): void {
        req.logout((err) => {
            if (err) {
                return next(err);
            }

            req.session.destroy((destroyError) => {
                if (destroyError) {
                    console.error('Error al destruir la sesión:', destroyError);
                    return next(destroyError);
                }

                res.clearCookie('connect.sid');
                res.redirect('/login');
            });
        });
    }

    showRegisterPage(_req: Request, res: Response): void {
        res.render('register', { pageTitle: 'Registro de Usuario' });
    }

    async handleRegister(req: Request, res: Response): Promise<void> {
        const { username, password } = req.body;

        if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
            req.flash('error', 'Nombre de usuario y contraseña son requeridos.');
            return res.redirect('/register');
        }

        try {
            await this.userRepository.createUser(username, password);
            req.flash('success', 'Usuario registrado exitosamente. Por favor, inicia sesión.');
            res.redirect('/login');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'No se pudo registrar el usuario.';
            req.flash('error', message);
            res.redirect('/register');
        }
    }

    isAuthenticated(req: Request, res: Response, next: NextFunction): void {
        if (req.isAuthenticated()) {
            return next();
        }
        req.flash('error', 'Por favor, inicia sesión para acceder.');
        res.redirect('/login');
    }

    isAdmin(req: Request, res: Response, next: NextFunction): void {
        if (req.isAuthenticated() && (req.user as User | undefined)?.username === 'admin') {
            return next();
        }
        req.flash('error', 'Acceso no autorizado para registrar usuarios.');
        res.redirect('/login');
    }
}
