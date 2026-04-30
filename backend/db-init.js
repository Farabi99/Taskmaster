const { Client } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT || 5432,
};

async function initializeDb() {
  const client = new Client({
    ...dbConfig,
    database: 'postgres', // Connect to default database first
  });

  try {
    await client.connect();
    
    // Check if taskmaster database exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'taskmaster'");
    if (res.rowCount === 0) {
      console.log('Database "taskmaster" does not exist. Creating...');
      await client.query('CREATE DATABASE taskmaster');
      console.log('Database "taskmaster" created successfully.');
    } else {
      console.log('Database "taskmaster" already exists.');
    }
  } catch (err) {
    console.error('Error ensuring database exists:', err);
    throw err;
  } finally {
    await client.end();
  }

  // Now connect to taskmaster database and create tables
  const taskmasterClient = new Client({
    ...dbConfig,
    database: 'taskmaster',
  });

  try {
    await taskmasterClient.connect();
    
    console.log('Ensuring tables exist...');
    
    // Create boards table
    await taskmasterClient.query(`
      CREATE TABLE IF NOT EXISTS boards (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create columns table
    await taskmasterClient.query(`
      CREATE TABLE IF NOT EXISTS columns (
        id SERIAL PRIMARY KEY,
        board_id INTEGER REFERENCES boards(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        position INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create tasks table
    await taskmasterClient.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        column_id INTEGER REFERENCES columns(id) ON DELETE CASCADE,
        description TEXT DEFAULT '',
        title VARCHAR(255) DEFAULT 'Untitled',
        position INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // MIGRATION: Check if 'content' column still exists in 'tasks' table
    const contentColRes = await taskmasterClient.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='tasks' and column_name='content';
    `);
    
    if (contentColRes.rowCount > 0) {
      console.log('Migrating tasks table: renaming content to description and adding title...');
      await taskmasterClient.query(`ALTER TABLE tasks RENAME COLUMN content TO description`);
      await taskmasterClient.query(`ALTER TABLE tasks ADD COLUMN title VARCHAR(255) DEFAULT 'Untitled'`);
      console.log('Migration completed.');
    }
    
    console.log('Tables are ready.');
  } catch (err) {
    console.error('Error creating tables:', err);
    throw err;
  } finally {
    await taskmasterClient.end();
  }
}

module.exports = initializeDb;
