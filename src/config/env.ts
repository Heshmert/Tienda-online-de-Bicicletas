import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

function numberFromEnv(value: string | undefined, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL || '';

const mailHost = process.env.EMAIL_HOST || '';
const mailPort = numberFromEnv(process.env.EMAIL_PORT, 587);
const mailUser = process.env.EMAIL_USER || '';
const mailPass = process.env.EMAIL_PASS || '';
const mailName = process.env.EMAIL_NAME || 'Ciclexpress';

const adminUsername = process.env.ADMIN_USERNAME || '';
const adminPassword = process.env.ADMIN_PASSWORD || '';

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    port: numberFromEnv(process.env.PORT, 3000),
    dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'app.db'),
    sessionSecret: process.env.SESSION_SECRET || 'supersecreta_default_key',
    google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
        callbackUrl: googleCallbackUrl,
        enabled: Boolean(googleClientId && googleClientSecret && googleCallbackUrl),
    },
    recaptcha: {
        siteKey: process.env.RECAPTCHA_SITE_KEY || '',
        secretKey: process.env.RECAPTCHA_SECRET_KEY || '',
    },
    mail: {
        host: mailHost,
        port: mailPort,
        secure: process.env.EMAIL_SECURE === 'true',
        user: mailUser,
        pass: mailPass,
        name: mailName,
        teacherEmail: process.env.TEACHER_EMAIL || '',
        enabled: Boolean(mailHost && mailUser && mailPass && mailName),
    },
    admin: {
        enabled:
            process.env.SEED_ADMIN === 'true' &&
            Boolean(adminUsername && adminPassword),
        username: adminUsername,
        password: adminPassword,
    },
    fakePaymentApiKey: process.env.FAKE_PAYMENT_API_KEY || '',
} as const;
