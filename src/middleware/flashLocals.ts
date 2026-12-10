import { Request, Response, NextFunction } from 'express';

import { env } from '../config/env';

const SHARED_FLASH_KEYS = [
    'paymentSuccess',
    'paymentError',
    'replySuccess',
    'replyError',
    'replyWarning',
    'unsentReplyMessage',
] as const;

export default function flashLocals(req: Request, res: Response, next: NextFunction): void {
    const success = req.flash('success');
    const error = req.flash('error');

    res.locals.isAuthenticated = req.isAuthenticated();
    res.locals.user = req.user;

    // Keep both names while views are migrated to one convention.
    res.locals.success = success;
    res.locals.successMessage = success;
    res.locals.error = error;
    res.locals.errorMessage = error;

    for (const key of SHARED_FLASH_KEYS) {
        res.locals[key] = req.flash(key);
    }

    res.locals.ogTitle = null;
    res.locals.ogDescription = null;
    res.locals.ogUrl = null;
    res.locals.ogImage = null;
    res.locals.recaptchaSiteKey = env.recaptcha.siteKey;
    res.locals.googleEnabled = env.google.enabled;

    next();
}
