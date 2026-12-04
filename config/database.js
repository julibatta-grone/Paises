const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  // Usar IPv4 explícitamente evita que localhost sea resuelto como ::1.
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Paises_7A',
  // Necesario para autenticación caching_sha2_password en instalaciones MySQL
  // locales sin TLS. Mantenerlo limitado al entorno local.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  charset: 'utf8mb4'
});

module.exports = pool;
