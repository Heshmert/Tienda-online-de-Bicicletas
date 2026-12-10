import ContactRepository from '../repositories/ContactRepository';
import MailerService from './MailerService';
import RecaptchaService from './RecaptchaService';
import { isValidEmail, readString } from '../utils/validation';

export interface ContactSubmission {
    name: unknown;
    email: unknown;
    message: unknown;
    clientIp: string;
    recaptchaToken?: unknown;
    recaptchaIp?: string;
}

export type ContactSubmissionResult =
    | { status: 'invalid'; message: string }
    | { status: 'recaptcha_failed' }
    | { status: 'sent'; isNew: boolean };

export default class ContactService {
    constructor(
        private readonly contactRepository: ContactRepository,
        private readonly mailerService: MailerService,
        private readonly recaptchaService: RecaptchaService = new RecaptchaService()
    ) {}

    async submitContact(submission: ContactSubmission): Promise<ContactSubmissionResult> {
        const name = readString(submission.name, 100);
        const email = readString(submission.email, 254);
        const message = readString(submission.message, 5000);

        if (!name || !email || !message) {
            return { status: 'invalid', message: 'Nombre, email y mensaje son obligatorios y deben tener un formato válido.' };
        }
        if (!isValidEmail(email)) {
            return { status: 'invalid', message: 'El correo electrónico no tiene un formato válido.' };
        }

        const recaptchaToken = typeof submission.recaptchaToken === 'string' ? submission.recaptchaToken : '';
        const recaptchaOk = await this.recaptchaService.verifyRecaptcha(recaptchaToken, submission.recaptchaIp);

        if (!recaptchaOk) {
            return { status: 'recaptcha_failed' };
        }

        const country = 'Desconocido';
        const clientIp = submission.clientIp;

        let contact = await this.contactRepository.findContactByEmail(email);
        let contactId: number;
        let isNew = false;

        if (contact) {
            contactId = contact.id;
        } else {
            contactId = await this.contactRepository.addContact(name, email, country, clientIp);
            contact = await this.contactRepository.findContactByEmail(email);
            isNew = true;
        }

        await this.contactRepository.addMessage(contactId, message);

        try {
            await this.mailerService.sendContactConfirmation(
                name,
                email,
                message,
                country,
                clientIp,
                true,
                contact?.id,
                contact?.created_at
            );
        } catch (emailError) {
            // El contacto y el mensaje ya quedaron guardados; el correo es una notificación secundaria.
            console.error('No se pudo enviar el email de confirmación de contacto:', emailError);
        }

        return { status: 'sent', isNew };
    }
}
