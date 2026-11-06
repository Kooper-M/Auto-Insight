import 'server-only';

import { createPool, type Pool } from 'mysql2/promise';

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (value === undefined || value === '') {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

function createDatabasePool(): Pool {
  const port = Number(requiredEnv('DB_PORT'));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be a valid TCP port');
  }

  return createPool({
    host: requiredEnv('DB_HOST'),
    port,
    user: requiredEnv('DB_USER'),
    password: requiredEnv('DB_PASSWORD'),
    database: requiredEnv('DB_NAME'),
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60_000,
    queueLimit: 0,
    connectTimeout: 10_000,
  });
}

const globalForDb = globalThis as typeof globalThis & {
  mysqlPool?: Pool;
};

export const pool: Pool =
  globalForDb.mysqlPool ?? createDatabasePool();

if (process.env.NODE_ENV !== 'production') {
  globalForDb.mysqlPool = pool;
}