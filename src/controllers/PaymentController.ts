import { Request, Response } from 'express';

import PaymentService from '../services/PaymentService';

class PaymentController {
    constructor(private readonly paymentService: PaymentService) {
        this.showPaymentForm = this.showPaymentForm.bind(this);
        this.add = this.add.bind(this);
    }

    showPaymentForm(req: Request, res: Response): void {
        res.render('payment', { pageTitle: 'Procesar Pago' });
    }

    async add(req: Request, res: Response): Promise<void> {
        try {
            const result = await this.paymentService.processPayment(req.body);
            req.flash(result.ok ? 'paymentSuccess' : 'paymentError', result.message);
        } catch (error) {
            console.error('Error inesperado en el controller de pago:', error);
            req.flash('paymentError', 'Error al procesar el pago. Intenta de nuevo más tarde.');
        }

        res.redirect('/payment');
    }
}

export default PaymentController;
