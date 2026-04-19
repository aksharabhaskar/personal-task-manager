import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

// Override node-pg date parser to preserve raw YYYY-MM-DD string
pg.types.setTypeParser(1082, (stringValue) => stringValue);

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export default pool;
