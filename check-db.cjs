const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../backend/.env') });

async function checkTables() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: +(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'massmail',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'massmailPassword',
    database: process.env.DB_NAME || 'massmail',
    waitForConnections: true,
    connectionLimit: 1,
  });

  try {
    const [rows] = await pool.query("SHOW TABLES");
    console.log('Tables:', rows.map(r => Object.values(r)[0]));
    
    // Check users table specifically
    const [users] = await pool.query("SELECT * FROM users LIMIT 1").catch(() => [[], []]);
    if (users && users.length > 0) {
      console.log('Users table exists and has data:', users[0]);
    } else {
      console.log('Users table exists but is empty or query failed.');
    }
  } catch (err) {
    console.error('Error checking DB:', err.message);
  } finally {
    await pool.end();
  }
}

checkTables();
