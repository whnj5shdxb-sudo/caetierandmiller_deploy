const mysql = require('mysql2/promise');

async function resetTask() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });
    
    // Reset Task 4
    await conn.query("UPDATE message_tasks SET status='Pending', error_message=NULL, error_code=NULL, processed_at=NULL WHERE id=4");
    console.log('Reset Task 4 to Pending');
    
    await conn.end();
}

resetTask().catch(console.error);
