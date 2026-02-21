const mysql = require('mysql2/promise');

async function check() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });
    
    console.log('Current Time:', new Date());
    
    // Count total accounts
    const [total] = await conn.query('SELECT COUNT(*) as count FROM accounts');
    console.log('Total accounts:', total[0].count);

    // Count TN accounts (with session_id)
    const [tn] = await conn.query('SELECT COUNT(*) as count FROM accounts WHERE tn_session_id IS NOT NULL');
    console.log('TN accounts (with session):', tn[0].count);

    // Count Ready TN accounts
    const [readyTn] = await conn.query("SELECT COUNT(*) as count FROM accounts WHERE (tn_session_id IS NOT NULL OR tn_session_token_cipher IS NOT NULL) AND status='Ready'");
    console.log('Ready TN accounts:', readyTn[0].count);

    // List all accounts for inspection
    const [rows] = await conn.query('SELECT id, status, last_used_at, tn_session_id, tn_session_token_cipher FROM accounts');
    console.log('All Accounts Details:', rows);
    
    await conn.end();
}

check().catch(console.error);
