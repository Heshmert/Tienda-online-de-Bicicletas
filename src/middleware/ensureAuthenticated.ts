import { RequestHandler } from 'express';

const ensureAuthenticated: RequestHandler = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return next();
    }

    res.redirect('/login');
};

export default ensureAuthenticated;
