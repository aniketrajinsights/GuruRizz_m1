// Import the database connection we just created
const db = require('./config/db');

async function testConnection() {
    try {
        // Run a simple query: "What is 1 + 1?"
        // If the database answers "2", we know we are connected!
        const [rows] = await db.query('SELECT 1 + 1 AS result');
        
        console.log('------------------------------------------------');
        console.log('✅ SUCCESS: Database Connected!');
        console.log('   The database says 1 + 1 =', rows[0].result);
        console.log('------------------------------------------------');

        // We can also check if our tables exist
        const [tables] = await db.query('SHOW TABLES');
        console.log('📂 Tables found in database:', tables.length);
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });
        
        process.exit(0); // Stop the script

    } catch (error) {
        console.log('------------------------------------------------');
        console.log('❌ ERROR: Could not connect to database.');
        console.log('   Message:', error.message);
        console.log('------------------------------------------------');
        process.exit(1);
    }
}

testConnection();