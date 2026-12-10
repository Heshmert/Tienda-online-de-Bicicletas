import { createTables } from './schema';
import { seedAdmin } from './seed';

export { closeDb, db } from './connection';

export async function initTables(): Promise<void> {
    console.log('Iniciando creación/verificación de tablas...');

    try {
        await createTables();
        await seedAdmin();
        console.log('Creación/verificación de tablas completada.');
    } catch (error) {
        console.error('Error durante la creación/verificación de tablas:', error);
        throw error;
    }
}
