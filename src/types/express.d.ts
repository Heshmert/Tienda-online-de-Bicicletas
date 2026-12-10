import { User } from '../models/User';

declare global {
    namespace Express {
        interface Request {
            user?: User;
            isAuthenticated(): boolean;
            isUnauthenticated(): boolean;
            logIn(user: User, callback: (err?: Error) => void): void;
            logOut(callback: (err?: Error) => void): void;
        }
    }
}

export {};
