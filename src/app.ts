import path from 'path';
import express, { Application } from 'express';
import session from 'express-session';
import flash from 'connect-flash';

import AdminController from './controllers/AdminController';
import ContactController from './controllers/ContactController';
import PaymentController from './controllers/PaymentController';
import { AuthController } from './controllers/AuthController';
import configurePassport from './config/passport';
import { env } from './config/env';
import UserRepository from './repositories/UserRepository';

import errorHandler from './middleware/errorHandler';
import flashLocals from './middleware/flashLocals';
import notFound from './middleware/notFound';
import registerRoutes from './routes';

export interface AppControllers {
    authController: AuthController;
    contactController: ContactController;
    paymentController: PaymentController;
    adminController: AdminController;
}

export interface AppDependencies {
    controllers: AppControllers;
    userRepository: UserRepository;
}

export function createApp(dependencies: AppDependencies): Application {
    const app = express();

    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, '../views'));
    app.set('trust proxy', true);

    app.use(express.static(path.join(__dirname, '../public')));
    app.use('/bootstrap', express.static(path.join(__dirname, '../node_modules/bootstrap/dist')));
    app.use('/bootstrap-icons', express.static(path.join(__dirname, '../node_modules/bootstrap-icons/font')));

    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());

    app.use(session({
        secret: env.sessionSecret,
        resave: false,
        saveUninitialized: true,
        cookie: {
            httpOnly: true,
            secure: env.isProduction,
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000,
        },
    }));
    app.use(flash());

    configurePassport(app, dependencies.userRepository);
    app.use(flashLocals);

    registerRoutes(app, dependencies.controllers);

    app.use(notFound);
    app.use(errorHandler);

    return app;
}
