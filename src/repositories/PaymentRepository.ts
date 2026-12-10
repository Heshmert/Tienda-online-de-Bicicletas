import sqlite3 from 'sqlite3';

export interface PaymentRecord {
    id: number;
    transactionId: string | null;
    userId: number | null;
    amount: number | null;
    currency: string | null;
    status: string | null;
    timestamp: string;
    buyerEmail: string | null;
    description: string | null;
    apiResponse: string | null;
}

class PaymentRepository {
    private db: sqlite3.Database;

    constructor(db: sqlite3.Database) {
        this.db = db;
    }

    // Añade un registro de pago
    async addPaymentRecord(transactionId: string, amount: number, currency: string, status: string, buyerEmail: string | null, description: string | null): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.run(
                'INSERT INTO payments (transactionId, amount, currency, status, buyerEmail, description) VALUES (?, ?, ?, ?, ?, ?)',
                [transactionId, amount, currency, status, buyerEmail, description],
                function(err) {
                    if (err) {
                        console.error('Error al insertar registro de pago:', err.message);
                        reject(err);
                    } else {
                        console.log(`Registro de pago insertado con ID: ${this.lastID}, Transacción ID: ${transactionId}`);
                        resolve();
                    }
                }
            );
        });
    }

    // Obtiene todos los registros de pago
    async getAllPayments(): Promise<PaymentRecord[]> {
        return new Promise((resolve, reject) => {
            this.db.all(
                'SELECT id, transactionId, userId, amount, currency, status, timestamp, buyerEmail, description, apiResponse FROM payments ORDER BY timestamp DESC',
                [],
                (err, rows) => {
                    if (err) {
                        console.error('Error al obtener todos los pagos:', err.message);
                        reject(err);
                    } else {
                        resolve(rows as PaymentRecord[]);
                    }
                }
            );
        });
    }
}

export default PaymentRepository;
