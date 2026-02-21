const mysql = require('mysql2/promise');

async function updateSchema() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });

    try {
        console.log('Adding media_url to message_tasks...');
        try {
            await conn.query("ALTER TABLE message_tasks ADD COLUMN media_url VARCHAR(2048) NULL AFTER content");
            console.log('Added media_url column.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('Column media_url already exists.');
            } else {
                throw e;
            }
        }

        console.log('Creating inbound_messages table...');
        await conn.query(`
              CREATE TABLE IF NOT EXISTS inbound_messages (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                account_id BIGINT UNSIGNED NOT NULL,
                sender_phone VARCHAR(32) NOT NULL,
                content TEXT,
                media_url VARCHAR(2048) NULL,
                is_read BOOLEAN NOT NULL DEFAULT 0,
                received_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
                FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
                KEY idx_account (account_id),
                KEY idx_received (received_at),
                KEY idx_sender (sender_phone)
              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);
            console.log('Table inbound_messages created/verified.');
            
            // Add is_read column if it doesn't exist (for existing tables)
            try {
                await conn.query("ALTER TABLE inbound_messages ADD COLUMN is_read BOOLEAN NOT NULL DEFAULT 0 AFTER media_url");
                console.log('Added is_read column.');
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME') {
                     // ignore
                } else {
                    console.log('Note: is_read column might already exist or table structure differs:', e.message);
                }
            }
            
            // Add index on sender_phone if needed
            try {
                 await conn.query("CREATE INDEX idx_sender ON inbound_messages(sender_phone)");
                 console.log('Added idx_sender index.');
            } catch (e) {
                 if (e.code === 'ER_DUP_KEYNAME') {
                     // ignore
                 } else {
                     console.log('Note: idx_sender might already exist:', e.message);
                 }
            }

    } catch (e) {
        console.error('Schema update failed:', e);
    } finally {
        await conn.end();
    }
}

updateSchema().catch(console.error);
