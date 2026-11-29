import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// La base de datos vive en la raíz del proyecto, sin depender del cwd
// desde el que se arranque el servidor.
const defaultDbPath = path.join(__dirname, '..', '..', 'minigram.db');
const dbPath = process.env.DB_PATH || defaultDbPath;

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

// Respeta las claves foráneas y permite lecturas concurrentes.
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Crea las tablas automáticamente al iniciar la aplicación.
const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
db.exec(schema);

export default db;
