const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || './finance.db';

const db = new Database(path.resolve(DB_PATH), {
  verbose: process.env.NODE_ENV === 'development' ? console.log : null,
});

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

module.exports = db;