const mysql = require('mysql2/promise');

async function reset() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'massmail'
  });

  try {
    console.log('Resetting account last_used_at...');
    // Set last_used_at to a time in the past, handling potential NULLs by setting them
    await conn.query("UPDATE accounts SET last_used_at = DATE_SUB(NOW(), INTERVAL 1 DAY) WHERE last_used_at IS NULL OR last_used_at > NOW()");
    // Also reset message_tasks to Pending if any are stuck
    await conn.query("UPDATE message_tasks SET status='Pending' WHERE status IN ('Processing', 'Failed')");
    console.log('Reset complete.');
  } catch (err) {
    console.error(err);
  } finally {
    await conn.end();
  }
}

reset();
