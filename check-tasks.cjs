const mysql = require('mysql2/promise');

async function check() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });
    
    console.log('Current Time:', new Date());
    const [rows] = await conn.query('SELECT id, status, account_id, created_at, processed_at, completed_at, error_message FROM message_tasks ORDER BY id DESC LIMIT 10');
    console.log(rows);
    
    await conn.end();
}

check().catch(console.error);
