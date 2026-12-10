import bcrypt from 'bcrypt';

export class User {
    id?: number;
    username: string;
    password_hash?: string;
    google_id?: string;
    created_at?: string;

    constructor(
        username: string,
        password_hash?: string,
        google_id?: string,
        id?: number,
        created_at?: string
    ) {
        this.id = id;
        this.username = username;
        this.password_hash = password_hash;
        this.google_id = google_id;
        this.created_at = created_at;
    }

    async comparePassword(passwordRaw: string): Promise<boolean> {
        if (!this.password_hash) {
            return false;
        }

        return bcrypt.compare(passwordRaw, this.password_hash);
    }
}
