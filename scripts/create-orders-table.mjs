
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function createOrdersTable() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "stripeSessionId" TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending',
        items JSONB NOT NULL,
        "amountTotal" INTEGER NOT NULL,
        "waitEstimateMinutes" INTEGER NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS orders_user_created_at_idx
      ON orders ("userId", "createdAt" DESC);
    `);

    console.log("Orders table is ready.");
  } catch (error) {
    console.error("Failed to create orders table:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing.");
}

await createOrdersTable();
