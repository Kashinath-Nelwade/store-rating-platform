import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDb, initSchema, testConnection } from './db/index.js';
import { seedDatabase } from './db/seed.js';

async function start() {
  if (env.dbDriver === 'pglite') {
    await initSchema();
    await seedDatabase();
  } else {
    try {
      await testConnection();
      console.log('Connected to PostgreSQL database successfully.');
    } catch (err) {
      console.error(
        'Could not connect to PostgreSQL. Check DATABASE_URL in backend/.env and ensure PostgreSQL is running.'
      );
      throw err;
    }

    if (env.autoInitDb) {
      await initSchema();
      await seedDatabase();
      console.log('Database schema and seed data verified.');
    }
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `Store Rating API listening on http://localhost:${env.port} (driver=${env.dbDriver})`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
