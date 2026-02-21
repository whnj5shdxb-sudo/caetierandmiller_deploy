const mysql = require('mysql2/promise');

async function run() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: +(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'massmail'
    });

    console.log('Connected to DB. Updating schema for retry logic...');

    try {
        // Add columns if they don't exist
        // attempts: INT DEFAULT 0
        // last_error: TEXT
        // next_retry_at: DATETIME NULL
        
        // We use a safe way: try to add column, ignore if exists (or check first)
        // Here we just use ADD COLUMN IF NOT EXISTS syntax for MariaDB/MySQL 8+ or catch error
        
        const updates = [
            "ALTER TABLE message_tasks ADD COLUMN attempts INT NOT NULL DEFAULT 0",
            "ALTER TABLE message_tasks ADD COLUMN last_error TEXT",
            "ALTER TABLE message_tasks ADD COLUMN next_retry_at DATETIME(3) NULL",
            "ALTER TABLE message_tasks ADD INDEX idx_status_retry (status, next_retry_at)"
        ];

        for (const sql of updates) {
            try {
                await conn.query(sql);
                console.log(`Executed: ${sql}`);
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME') {
                    console.log(`Skipped (already exists): ${sql}`);
                } else {
                    console.error(`Error executing ${sql}: ${e.message}`);
                }
            }
        }
        
        console.log('Schema update complete.');
    } catch (e) {
        console.error('Fatal error:', e);
    } finally {
        await conn.end();
    }
}

run();