import { closeDb, initSchema } from './index.js';

initSchema()
  .then(() => {
    console.log('Database schema initialized successfully.');
  })
  .catch((err) => {
    console.error('Failed to initialize schema:', err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
