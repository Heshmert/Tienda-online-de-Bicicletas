import { runAsync } from './connection';

const CONTACTS_TABLE = `
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        country TEXT,
        clientIp TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`;

const MESSAGES_TABLE = `
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contactId INTEGER NOT NULL,
        message TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'Pending',
        replyMessage TEXT,
        repliedAt DATETIME,
        repliedBy TEXT,
        FOREIGN KEY (contactId) REFERENCES contacts(id)
    )
`;

const PAYMENTS_TABLE = `
    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transactionId TEXT UNIQUE,
        userId INTEGER,
        amount REAL,
        currency TEXT,
        status TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        buyerEmail TEXT,
        description TEXT,
        apiResponse TEXT
    )
`;

const USERS_TABLE = `
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password_hash TEXT,
        google_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

const SCHEMA_STATEMENTS = [CONTACTS_TABLE, MESSAGES_TABLE, PAYMENTS_TABLE, USERS_TABLE];

export async function createTables(): Promise<void> {
    for (const statement of SCHEMA_STATEMENTS) {
        await runAsync(statement);
    }
}
