import { Application } from 'express';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';

import { env } from './env';
import { User } from '../models/User';
import UserRepository from '../repositories/UserRepository';

export default function configurePassport(app: Application, userRepository: UserRepository): void {
    passport.use(new LocalStrategy(
        async (username, password, done) => {
            try {
                const user = await userRepository.findByUsername(username);
                if (!user) {
                    return done(null, false, { message: 'Usuario incorrecto.' });
                }

                const isMatch = await user.comparePassword(password);
                if (!isMatch) {
                    return done(null, false, { message: 'Contraseña incorrecta.' });
                }

                return done(null, user);
            } catch (err) {
                return done(err);
            }
        }
    ));

    if (env.google.enabled) {
        passport.use(new GoogleStrategy(
            {
                clientID: env.google.clientId,
                clientSecret: env.google.clientSecret,
                callbackURL: env.google.callbackUrl,
                scope: ['profile', 'email'],
            },
            async (_accessToken, _refreshToken, profile: Profile, done) => {
                try {
                    const user = await userRepository.findGoogleUser(profile.id);
                    if (!user) {
                        return done(null, false, { message: 'Usuario no autorizado para acceder con Google.' });
                    }
                    return done(null, user);
                } catch (err) {
                    return done(err);
                }
            }
        ));
    }

    passport.serializeUser((user, done) => {
        done(null, (user as User).id);
    });

    passport.deserializeUser(async (id: number, done) => {
        try {
            const user = await userRepository.findById(id);
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    });

    app.use(passport.initialize());
    app.use(passport.session());
}
