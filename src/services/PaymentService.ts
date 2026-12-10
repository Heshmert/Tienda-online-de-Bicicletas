import fetch from 'node-fetch';

import { env } from '../config/env';
import PaymentRepository from '../repositories/PaymentRepository';
import MailerService from './MailerService';
import { isValidEmail, parsePositiveInteger, readString } from '../utils/validation';

export interface PaymentInput {
    service: unknown;
    email: unknown;
    cardName: unknown;
    cardNumber: unknown;
    expiryMonth: unknown;
    expiryYear: unknown;
    cvc: unknown;
    amount: unknown;
    currency: unknown;
}

const ALLOWED_SERVICES = new Set([
    'pinchazo',
    'mantenimiento',
    'frenos-cambios',
    'diagnostico',
    'bateria-scooter',
    'motor-scooter',
]);

const ALLOWED_CURRENCIES = new Set(['VES', 'USD', 'EUR']);

export type PaymentOutcome =
    | { ok: true; message: string }
    | { ok: false; message: string };

interface FakePaymentResponse {
    success?: boolean;
    message?: string;
    data?: {
        transaction_id?: string;
        reference?: string;
    };
}

export default class PaymentService {
    private readonly apiBaseUrl = 'https://fakepayment.onrender.com';
    private readonly apiKey = env.fakePaymentApiKey;

    constructor(
        private readonly mailerService: MailerService,
        private readonly paymentRepository: PaymentRepository
    ) {
        if (!this.apiKey) {
            console.warn('ADVERTENCIA: FAKE_PAYMENT_API_KEY no está configurada. Las solicitudes de pago fallarán.');
        }
    }

    async processPayment(input: PaymentInput): Promise<PaymentOutcome> {
        const service = readString(input.service, 50);
        const email = readString(input.email, 254);
        const cardName = readString(input.cardName, 100);
        const rawCardNumber = readString(input.cardNumber, 30);
        const cvc = readString(input.cvc, 4);
        const currency = readString(input.currency, 3);

        if (!service || !email || !cardName || !rawCardNumber || !cvc || !currency) {
            return failure('Error: Todos los campos del formulario de pago son obligatorios.');
        }
        if (!ALLOWED_SERVICES.has(service) || !ALLOWED_CURRENCIES.has(currency)) {
            return failure('Error: El servicio o la moneda seleccionados no son válidos.');
        }
        if (!isValidEmail(email)) {
            return failure('Error: El correo electrónico no tiene un formato válido.');
        }

        const expiryMonth = parsePositiveInteger(input.expiryMonth);
        const expiryYear = parsePositiveInteger(input.expiryYear);
        const currentYear = new Date().getFullYear();

        if (expiryMonth === null || expiryMonth > 12 || expiryYear === null || expiryYear < currentYear) {
            return failure('Error: La fecha de expiración de la tarjeta no es válida.');
        }

        const cardNumber = rawCardNumber.replace(/[\s-]/g, '');
        if (!/^\d{13,19}$/.test(cardNumber) || !/^\d{3,4}$/.test(cvc)) {
            return failure('Error: El número de tarjeta o el código de seguridad no son válidos.');
        }

        const parsedAmount = Number(input.amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            return failure('Error: El monto a pagar debe ser un número positivo.');
        }

        const reference = `payment_id_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const description = service;
        const buyerEmail = email;

        try {
            const paymentPayload = {
                amount: parsedAmount.toFixed(2),
                'card-number': cardNumber,
                cvv: cvc,
                'expiration-month': String(expiryMonth).padStart(2, '0'),
                'expiration-year': String(expiryYear),
                'full-name': cardName,
                currency,
                description,
                reference,
            };

            const fakePaymentApiResponse = await fetch(`${this.apiBaseUrl}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(paymentPayload),
            });

            const rawResponseText = await fakePaymentApiResponse.text();
            let paymentResult: FakePaymentResponse;

            try {
                paymentResult = JSON.parse(rawResponseText) as FakePaymentResponse;
            } catch (parseError) {
                console.error('Respuesta no JSON de la API de pago:', parseError);
                await this.recordPayment(reference, parsedAmount, currency, 'failed', buyerEmail, description);
                return failure('Error en el pago: La API devolvió un formato inesperado o un error interno.');
            }

            let paymentStatus = 'failed';
            let transactionId = reference;

            if (fakePaymentApiResponse.ok && paymentResult.success) {
                paymentStatus = 'completed';
                transactionId = paymentResult.data?.transaction_id || paymentResult.data?.reference || transactionId;

                try {
                    await this.mailerService.sendPaymentConfirmation(
                        buyerEmail,
                        cardName,
                        transactionId,
                        parsedAmount.toFixed(2),
                        currency,
                        new Date()
                    );
                } catch (emailError) {
                    console.error('No se pudo enviar el email de confirmación de pago:', emailError);
                }

                await this.recordPayment(transactionId, parsedAmount, currency, paymentStatus, buyerEmail, description);
                return success(`¡Pago exitoso! Transacción ID: ${transactionId}`);
            }

            if (paymentResult.data?.transaction_id) {
                transactionId = paymentResult.data.transaction_id;
            }

            await this.recordPayment(transactionId, parsedAmount, currency, paymentStatus, buyerEmail, description);
            return failure(`Error en el pago: ${paymentResult.message || 'Transacción rechazada.'}`);
        } catch (apiError) {
            console.error('Error al procesar el pago:', apiError);
            await this.recordPayment(reference, parsedAmount, currency, 'failed', buyerEmail, description);
            return failure('Error al procesar el pago. Intenta de nuevo más tarde.');
        }
    }

    private async recordPayment(
        transactionId: string,
        amount: number,
        currency: string,
        status: string,
        buyerEmail: string | null,
        description: string | null
    ): Promise<void> {
        try {
            await this.paymentRepository.addPaymentRecord(transactionId, amount, currency, status, buyerEmail, description);
        } catch (dbError) {
            console.error('No se pudo registrar el intento de pago:', dbError);
        }
    }
}

function success(message: string): PaymentOutcome {
    return { ok: true, message };
}

function failure(message: string): PaymentOutcome {
    return { ok: false, message };
}
