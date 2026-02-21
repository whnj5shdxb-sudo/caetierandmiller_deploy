const mysql = require('mysql2/promise');

async function testConnection(config, name) {
    console.log(`Testing ${name}...`);
    try {
        const conn = await mysql.createConnection(config);
        console.log(`  [SUCCESS] Connected!`);
        await conn.end();
    } catch (e) {
        console.log(`  [FAILED] ${e.message}`);
    }
}

async function run() {
    // 1. No password property
    await testConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    }, 'No password property');

    // 2. Empty string password
    await testConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail',
        password: ''
    }, 'Empty string password');

    // 3. Null password
    await testConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail',
        password: null
    }, 'Null password');
}

run();