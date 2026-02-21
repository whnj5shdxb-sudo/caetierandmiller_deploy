const mysql = require('mysql2/promise');

async function setup() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'massmail'
  });

  try {
    console.log('Checking accounts...');
    const [rows] = await conn.query('SELECT * FROM accounts');
    console.log(`Found ${rows.length} accounts.`);

    if (rows.length < 2) {
      console.log('Creating dummy accounts...');
      // Insert needed accounts
      const needed = 2 - rows.length;
      for (let i = 0; i < needed; i++) {
        const phone = `+1555000000${rows.length + i + 1}`;
        await conn.execute(
          `INSERT INTO accounts (phone, status, created_at) VALUES (?, 'Ready', NOW())`,
          [phone]
        );
        console.log(`Created account ${phone}`);
      }
    }

    console.log('Updating all accounts to Ready...');
    await conn.query("UPDATE accounts SET status='Ready'");

    const [finalRows] = await conn.query('SELECT id, phone, status FROM accounts');
    console.log('Current Accounts:', finalRows);

  } catch (err) {
    console.error(err);
  } finally {
    await conn.end();
  }
}

setup();
