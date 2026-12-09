const initSqlJs = require('sql.js');
const fs = require('fs');

let db;

async function connectDatabase() {
    const SQL = await initSqlJs();

    if (fs.existsSync('internship.db')) {
        const fileBuffer = fs.readFileSync('internship.db');
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }

    db.run(`
        CREATE TABLE IF NOT EXISTS records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            course TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    saveDatabase();

    console.log('Database connected successfully!');
    return db;
}

function saveDatabase() {
    const data = db.export();
    fs.writeFileSync('internship.db', Buffer.from(data));
}

module.exports = { connectDatabase, saveDatabase };