import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';

import { env } from '../config/env';

const databaseDirectory = path.dirname(env.dbPath);
fs.mkdirSync(databaseDirectory, { recursive: true });

export const db = new sqlite3.Database(env.dbPath, (err) => {
    if (err) {
        console.error('Error conectando a la base de datos SQLite:', err.message);
    } else {
        console.log('Conectado a la base de datos SQLite en', env.dbPath);
    }
});

export function runAsync(sql: string, params: unknown[] = []): Promise<{ lastID: number; changes: number }> {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                reject(err);
            } else {
                resolve({ lastID: this.lastID, changes: this.changes });
            }
        });
    });
}

export function getAsync<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row as T | undefined);
            }
        });
    });
}

export function closeDb(callback: (err: Error | null) => void): void {
    db.close(callback);
}
