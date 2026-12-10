import { Server } from 'http';

import { createApp } from './app';
import { env } from './config/env';
import AdminController from './controllers/AdminController';
import { AuthController } from './controllers/AuthController';
import ContactController from './controllers/ContactController';
import PaymentController from './controllers/PaymentController';
import ContactRepository from './repositories/ContactRepository';
import PaymentRepository from './repositories/PaymentRepository';
import UserRepository from './repositories/UserRepository';
import AdminService from './services/AdminService';
import ContactService from './services/ContactService';
import MailerService from './services/MailerService';
import PaymentService from './services/PaymentService';
import RecaptchaService from './services/RecaptchaService';
import { closeDb, db, initTables } from './database';

const PORT = env.port;

function shutdown(server: Server): void {
    console.log('Recibida señal de cierre. Cerrando...');

    server.close(() => {
        console.log('Servidor HTTP cerrado.');
        closeDb((err) => {
            if (err) {
                console.error('Error cerrando la base de datos:', err.message);
            }
            console.log('Conexión a la base de datos cerrada.');
            process.exit(0);
        });
    });
}

async function main(): Promise<void> {
    await initTables();
    console.log('Tablas de base de datos inicializadas.');

    const contactRepository = new ContactRepository(db);
    const paymentRepository = new PaymentRepository(db);
    const userRepository = new UserRepository(db);
    const mailerService = new MailerService();
    const recaptchaService = new RecaptchaService();

    const contactService = new ContactService(contactRepository, mailerService, recaptchaService);
    const paymentService = new PaymentService(mailerService, paymentRepository);
    const adminService = new AdminService(contactRepository, mailerService, paymentRepository);

    const app = createApp({
        userRepository,
        controllers: {
            authController: new AuthController(userRepository),
            contactController: new ContactController(contactService),
            paymentController: new PaymentController(paymentService),
            adminController: new AdminController(adminService),
        },
    });

    const server = app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });

    process.on('SIGINT', () => shutdown(server));
    process.on('SIGTERM', () => shutdown(server));
}

main().catch((err) => {
    console.error('Error crítico durante la inicialización de la aplicación:', err);
    process.exit(1);
});
