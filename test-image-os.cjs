const mysql = require('mysql2/promise');

async function runTest() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });

    const getAccountId = async () => {
        const [rows] = await conn.query("SELECT id FROM accounts LIMIT 1");
        if (rows.length === 0) throw new Error("No accounts found");
        return rows[0].id;
    };

    const cleanUp = async () => {
        await conn.query("DELETE FROM message_tasks WHERE target_phone='1234567890'");
        console.log("Cleaned up old test tasks.");
    };

    const resetAccount = async (id) => {
        await conn.query("UPDATE accounts SET last_used_at = DATE_SUB(NOW(), INTERVAL 1 HOUR) WHERE id=?", [id]);
    };

    const waitForTask = async (taskId) => {
        let retries = 0;
        while (retries < 60) {
            const [rows] = await conn.query("SELECT status, error_message, account_id FROM message_tasks WHERE id=?", [taskId]);
            const task = rows[0];
            if (task.status === 'Sent') {
                console.log(`Task ${taskId} SENT successfully.`);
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

    const runVariant = async (osType, accountId) => {
        console.log(`\n--- Starting ${osType} Image Test (2 tasks) ---`);
        // 1. Update Account
        await conn.query("UPDATE accounts SET system_type=?, status='Ready' WHERE id=?", [osType, accountId]);
        await resetAccount(accountId);
        console.log(`Account ${accountId} set to ${osType} and reset.`);

        const mediaUrl = "https://via.placeholder.com/150.png";
        
        // Task 1
        const content1 = `Image Test 1 for ${osType} at ${new Date().toISOString()}`;
        const [res1] = await conn.query(
            "INSERT INTO message_tasks (target_phone, content, media_url, status, created_at) VALUES (?, ?, ?, 'Pending', NOW(3))",
            ['1234567890', content1, mediaUrl]
        );
        console.log(`Task ${res1.insertId} created.`);
        await waitForTask(res1.insertId);

        // Reset account for Task 2
        await resetAccount(accountId);

        // Task 2
        const content2 = `Image Test 2 for ${osType} at ${new Date().toISOString()}`;
        const [res2] = await conn.query(
            "INSERT INTO message_tasks (target_phone, content, media_url, status, created_at) VALUES (?, ?, ?, 'Pending', NOW(3))",
            ['1234567890', content2, mediaUrl]
        );
        console.log(`Task ${res2.insertId} created.`);
        await waitForTask(res2.insertId);

        return true;
    };

    try {
        await cleanUp();
        const accountId = await getAccountId();
        await runVariant('Android', accountId);
        await new Promise(r => setTimeout(r, 1000));
        await runVariant('iOS', accountId);
    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        await conn.end();
    }
}

runTest().catch(console.error);
