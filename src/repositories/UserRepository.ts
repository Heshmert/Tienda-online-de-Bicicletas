import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';

import { User } from '../models/User';

interface UserRow {
    id: number;
    username: string;
    password_hash?: string;
    google_id?: string;
    created_at?: string;
}

function toUser(row: UserRow): User {
    return new User(row.username, row.password_hash, row.google_id, row.id, row.created_at);
}

export default class UserRepository {
    constructor(private readonly db: sqlite3.Database) {}

    async findByUsername(username: string): Promise<User | undefined> {
        const row = await this.get<UserRow>('SELECT * FROM users WHERE username = ?', [username]);
        return row ? toUser(row) : undefined;
    }

    async findById(id: number): Promise<User | undefined> {
        const row = await this.get<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
        return row ? toUser(row) : undefined;
    }

    async findGoogleUser(googleId: string): Promise<User | undefined> {
        const row = await this.get<UserRow>('SELECT * FROM users WHERE google_id = ?', [googleId]);
        return row ? toUser(row) : undefined;
    }

    async createUser(username: string, passwordRaw: string): Promise<User> {
        const passwordHash = await bcrypt.hash(passwordRaw, 10);

        try {
            const result = await this.run(
                'INSERT INTO users (username, password_hash) VALUES (?, ?)',
                [username, passwordHash]
            );
            const row = await this.get<UserRow>('SELECT * FROM users WHERE id = ?', [result.lastID]);

            if (!row) {
                throw new Error('No se pudo recuperar el usuario recién creado.');
            }

            return toUser(row);
        } catch (error) {
            if (error instanceof Error && error.message.includes('UNIQUE constraint failed: users.username')) {
                throw new Error('El nombre de usuario ya existe.');
            }
            throw error;
        }
    }

    private get<T>(sql: string, params: unknown[]): Promise<T | undefined> {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err: Error | null, row: T | undefined) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    private run(sql: string, params: unknown[]): Promise<{ lastID: number }> {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function (err: Error | null) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ lastID: this.lastID });
                }
            });
        });
    }
}
