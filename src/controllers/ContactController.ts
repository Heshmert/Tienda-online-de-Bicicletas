import { Request, Response } from 'express';

import ContactService from '../services/ContactService';

class ContactController {
    constructor(private readonly contactService: ContactService) {
        this.add = this.add.bind(this);
        this.showContactForm = this.showContactForm.bind(this);
    }

    showContactForm(req: Request, res: Response): void {
        res.render('contacto', { pageTitle: 'Contacto' });
    }

    async add(req: Request, res: Response): Promise<void> {
        const { name, email, message } = req.body;
        const clientIp = req.ip || 'Desconocida';

        try {
            const result = await this.contactService.submitContact({
                name,
                email,
                message,
                clientIp,
                recaptchaToken: req.body['g-recaptcha-response'],
                recaptchaIp: req.ip,
            });

            if (result.status === 'invalid') {
                req.flash('error', result.message);
                return res.redirect('/contacto');
            }

            if (result.status === 'recaptcha_failed') {
                req.flash('error', 'Debes completar el reCAPTCHA para enviar el formulario.');
                return res.redirect('/contacto');
            }

            req.flash(
                'success',
                result.isNew
                    ? '¡Gracias por tu mensaje! Te hemos registrado como nuevo contacto.'
                    : '¡Mensaje recibido! Ya tenías un contacto registrado, tu mensaje fue guardado.'
            );

            res.redirect('/contacto');
        } catch (error) {
            console.error('Error al procesar el formulario de contacto:', error);
            req.flash('error', 'Hubo un error interno al enviar tu mensaje. Por favor, intenta de nuevo más tarde.');
            res.redirect('/contacto');
        }
    }
}

export default ContactController;
