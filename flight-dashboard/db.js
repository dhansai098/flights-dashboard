const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data.sqlite');
const SCHEMA_FILE = path.join(__dirname, 'schema.sql');

const db = new sqlite3.Database(DB_FILE);

function runMigrations() {
  const schema = fs.readFileSync(SCHEMA_FILE, 'utf-8');
  db.exec(schema, (err) => {
    if (err) {
      console.error('Error applying schema:', err);
    } else {
      console.log('Database schema ensured.');
    }
  });
}

runMigrations();

module.exports = db;
