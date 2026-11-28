import 'dotenv/config';
import cron from 'node-cron';
import { runCycle } from './worker.js';
import { startServer } from './server.js';

if (process.argv.includes('--once')) {
  await runCycle();
  process.exit(0);
}

const minutes = Math.max(1, Number(process.env.CHECK_INTERVAL_MINUTES || 15));
startServer(Number(process.env.PORT || 3000));
cron.schedule(`*/${minutes} * * * *`, () => runCycle());
console.log(`Verificando a cada ${minutes} min.`);
runCycle();
