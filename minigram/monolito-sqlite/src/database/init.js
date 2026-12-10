import db from './database.js';

console.log(`Base de datos SQLite inicializada correctamente en ${db.name}`);

db.close();
