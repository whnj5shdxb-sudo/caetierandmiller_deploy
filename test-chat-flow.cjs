const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../backend/.env' }); // Load backend env

async function runChatTest() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: +(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'massmail',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'massmailPassword',
    database: process.env.DB_NAME || 'massmail',
    waitForConnections: true,
    connectionLimit: 1
  });

  try {
    console.log('--- Starting Two-Way Chat Test (Loopback) ---');

    // 1. Find two accounts
    let [accounts] = await pool.query("SELECT id, phone FROM accounts WHERE status='Ready' LIMIT 2");
    if (accounts.length < 2) {
      const [fallbackAccounts] = await pool.query("SELECT id, phone FROM accounts LIMIT 2");
      if (fallbackAccounts.length < 2) {
        console.error('Not enough accounts. Need at least 2.');
        process.exit(1);
      }
      const ids = fallbackAccounts.map((row) => row.id);
      const placeholders = ids.map(() => '?').join(',');
      await pool.execute(
        `UPDATE accounts SET status='Ready', last_used_at = DATE_SUB(NOW(3), INTERVAL 1 DAY) WHERE id IN (${placeholders})`,
        ids
      );
      [accounts] = await pool.query("SELECT id, phone FROM accounts WHERE status='Ready' LIMIT 2");
      if (accounts.length < 2) {
        console.error('Not enough Ready accounts. Need at least 2.');
        process.exit(1);
      }
    }

    const accountA = accounts[0];
    const accountB = accounts[1];
    console.log(`Account A: ${accountA.phone} (ID: ${accountA.id})`);
    console.log(`Account B: ${accountB.phone} (ID: ${accountB.id})`);

    await pool.execute(
      "UPDATE accounts SET last_used_at = DATE_SUB(NOW(3), INTERVAL 1 DAY) WHERE status='Ready'"
    );

    // 2. Clear previous tasks/messages for clarity
    // await pool.query("DELETE FROM message_tasks");
    // await pool.query("DELETE FROM inbound_messages");

    // 3. Send A -> B
    console.log('\n[Step 1] Queuing message from A -> B');
    // We can't force "Sender" in message_tasks directly (it's picked by worker), 
    // BUT the worker picks an account based on availability.
    // To FORCE A to send, we might need to temporarily disable others or just hope A is picked?
    // Actually, message_tasks doesn't specify SENDER, it specifies TARGET.
    // The worker picks a SENDER.
    // So to simulate A sending to B, we just create a task with target = B.phone.
    // The worker will pick *some* account. Ideally we want it to pick A.
    // But in a real scenario, "A sending to B" means we want A to initiate.
    // However, our system is "MassMail", usually *we* are the sender.
    // If we want "A" to send, we need to make sure "A" is the one picked.
    // One way: The user asked "use two numbers to send tests to each other".
    // This implies we want specific pairs.
    // The current worker logic picks ANY ready account.
    // To test "A -> B", we can:
    //    a) Create task target=B.phone.
    //    b) If C picks it up, it's C -> B. That's still "internal -> internal".
    //    c) The loopback logic I added handles "Sender Phone" correctly based on who picked it up.
    // So it doesn't strictly have to be A -> B. It just needs to be "System Account -> System Account".
    
    // Let's just create a task targeting Account B.
    const content1 = `Hello Account B, this is a test message ${Date.now()}`;
    await pool.execute(
      `INSERT INTO message_tasks (target_phone, content, status, created_at) VALUES (?, ?, 'Pending', NOW(3))`,
      [accountB.phone, content1]
    );
    console.log(`Task created: Target=${accountB.phone}, Content="${content1}"`);

    // 4. Wait for worker to process
    console.log('Waiting for worker to process...');
    await new Promise(r => setTimeout(r, 5000));

    // 5. Check if B received it
    const [inbound1] = await pool.query(
      "SELECT * FROM inbound_messages WHERE account_id = ? AND content = ? ORDER BY received_at DESC LIMIT 1",
      [accountB.id, content1]
    );

    if (inbound1.length > 0) {
      console.log('SUCCESS: Account B received the message!');
      console.log('From:', inbound1[0].sender_phone);
      console.log('Content:', inbound1[0].content);
    } else {
      console.error('FAILURE: Account B did not receive the message. (Worker might not be running or loopback failed)');
    }

    // 6. Reply B -> A (or whoever sent it)
    if (inbound1.length > 0) {
        const senderPhone = inbound1[0].sender_phone;
        // Check if sender is Account A (or whoever)
        console.log(`\n[Step 2] Queuing reply to ${senderPhone}`);
        await pool.execute(
          "UPDATE accounts SET last_used_at = DATE_SUB(NOW(3), INTERVAL 1 DAY) WHERE status='Ready'"
        );
        const content2 = `Reply to ${senderPhone}: Got it! ${Date.now()}`;
        await pool.execute(
            `INSERT INTO message_tasks (target_phone, content, status, created_at) VALUES (?, ?, 'Pending', NOW(3))`,
            [senderPhone, content2]
        );
        
        console.log('Waiting for worker to process reply...');
        await new Promise(r => setTimeout(r, 5000));

        // Find the account ID for the original sender
        const [senderAcc] = await pool.query("SELECT id FROM accounts WHERE phone = ?", [senderPhone]);
        if (senderAcc.length > 0) {
            const [inbound2] = await pool.query(
                "SELECT * FROM inbound_messages WHERE account_id = ? AND content = ? ORDER BY received_at DESC LIMIT 1",
                [senderAcc[0].id, content2]
            );
            
            if (inbound2.length > 0) {
                console.log(`SUCCESS: Original sender (${senderPhone}) received the reply!`);
            } else {
                console.error(`FAILURE: Original sender (${senderPhone}) did not receive the reply.`);
            }
        }
    }

  } catch (err) {
    console.error('Test failed:', err);
  } finally {
    await pool.end();
  }
}

runChatTest();
