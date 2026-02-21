const mysql = require('mysql2/promise');

async function testFeatures() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        database: 'massmail'
    });

    try {
        console.log('\n--- Testing Image Sending ---');
        // 1. Insert Task with Image
        const content = `Check out this image!`;
        const mediaUrl = 'https://example.com/image.jpg';
        const [res] = await conn.query(
            "INSERT INTO message_tasks (target_phone, content, media_url, status, created_at) VALUES (?, ?, ?, 'Pending', NOW(3))",
            ['1234567890', content, mediaUrl]
        );
        const taskId = res.insertId;
        console.log(`Task ${taskId} created with image. Waiting for processing...`);

        // Poll for completion
        let retries = 0;
        let sent = false;
        while (retries < 20) {
            const [rows] = await conn.query("SELECT status, error_message FROM message_tasks WHERE id=?", [taskId]);
            const task = rows[0];
            if (task.status === 'Sent') {
                console.log(`Task ${taskId} SENT successfully (Image should be in logs).`);
                sent = true;
                break;
            }
            if (task.status === 'Failed') {
                console.error(`Task ${taskId} FAILED: ${task.error_message}`);
                break;
            }
            await new Promise(r => setTimeout(r, 1000));
            retries++;
        }
        if (!sent) console.error('Image task timed out.');

        console.log('\n--- Testing Inbound Messages (Two-way) ---');
        // 2. Simulate Receiving a Message
        const accountId = 2; // Assuming account 2 exists
        const sender = '1987654321';
        const replyContent = 'Thanks for the image!';
        
        await conn.query(
            "INSERT INTO inbound_messages (account_id, sender_phone, content, received_at) VALUES (?, ?, ?, NOW(3))",
            [accountId, sender, replyContent]
        );
        console.log(`Simulated inbound message from ${sender} to Account ${accountId}`);

        // 3. Verify Inbound Message
        const [inboundRows] = await conn.query("SELECT * FROM inbound_messages ORDER BY id DESC LIMIT 1");
        if (inboundRows.length > 0) {
            console.log('Successfully retrieved inbound message:', inboundRows[0]);
        } else {
            console.error('Failed to retrieve inbound message.');
        }

    } catch (e) {
        console.error('Test failed:', e);
    } finally {
        await conn.end();
    }
}

testFeatures().catch(console.error);
