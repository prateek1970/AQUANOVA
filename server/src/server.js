import app from './app.js';
import { env } from './config/env.js';
import { connectOptionalDatabase } from './config/db.js';

async function startServer() {
  await connectOptionalDatabase();

  app.listen(env.port, () => {
    console.log(`[Server] JALRAKSHA API running at http://localhost:${env.port}`);
  });
}

startServer();
