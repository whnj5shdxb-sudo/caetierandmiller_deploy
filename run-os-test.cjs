const mysql = require('mysql2/promise');

async function runTest() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });

    const runVariant = async (osType) => {
        console.log(`\n--- Starting ${osType} Test ---`);
        // 1. Update Account 2
        await conn.query("UPDATE accounts SET system_type=? WHERE id=2", [osType]);
        console.log(`Account 2 set to ${osType}`);

        // 2. Insert Task
        const content = `Test Message for ${osType} at ${new Date().toISOString()}`;
        const [res] = await conn.query(
            "INSERT INTO message_tasks (target_phone, content, status, created_at) VALUES (?, ?, 'Pending', NOW(3))",
            ['1234567890', content]
        );
        const taskId = res.insertId;
        console.log(`Task ${taskId} created. Waiting for processing...`);

        // 3. Poll for completion
        let retries = 0;
        while (retries < 30) {
            const [rows] = await conn.query("SELECT status, error_message, account_id FROM message_tasks WHERE id=?", [taskId]);
            const task = rows[0];
            if (task.status === 'Sent') {
                console.log(`Task ${taskId} SENT successfully using Account ${task.account_id}`);
                return true;
            }
            if (task.status === 'Failed') {
                console.error(`Task ${taskId} FAILED: ${task.error_message}`);
                return false;
            }
            await new Promise(r => setTimeout(r, 1000));
            process.stdout.write('.');
            retries++;
        }
        console.error(`Task ${taskId} timed out`);
        return false;
    };

    try {
        await runVariant('Android');
        // Wait a bit to ensure worker cycle clears (though polling handles wait)
        await new Promise(r => setTimeout(r, 2000));
        await runVariant('iOS');
    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        await conn.end();
    }
}

runTest().catch(console.error);
