import bcrypt from 'bcrypt';

import { env } from '../config/env';
import { getAsync, runAsync } from './connection';

export async function seedAdmin(): Promise<void> {
    if (!env.admin.enabled) {
        return;
    }

    const adminExists = await getAsync<{ id: number }>('SELECT id FROM users WHERE username = ?', [env.admin.username]);

    if (adminExists) {
        return;
    }

    const adminHash = await bcrypt.hash(env.admin.password, 10);
    await runAsync(
        'INSERT INTO users (username, password_hash, google_id) VALUES (?, ?, NULL)',
        [env.admin.username, adminHash]
    );
    console.log(`Usuario admin '${env.admin.username}' creado.`);
}
