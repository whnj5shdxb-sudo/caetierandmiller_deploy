import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'massmail',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'massmailPassword',
  database: process.env.DB_NAME || 'massmail',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

