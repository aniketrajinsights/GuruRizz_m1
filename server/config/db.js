// Database Connection
const mysql = require('mysql2');

// 1. Create the Connection Pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',      // Default XAMPP/MySQL user
    password: 'aniketraj123', // ⚠️ IMPORTANT: Put your Workbench password here!
    database: 'gururiz_db_m1',
    waitForConnections: true,
    connectionLimit: 10, // Max 10 simultaneous connections
    queueLimit: 0
});

// 2. Export the "Promise" version
// This lets us use the modern "await" keyword in our code (much cleaner!)
module.exports = pool.promise();