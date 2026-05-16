import dotenv from 'dotenv';
dotenv.config();

import { fetchNotifications } from './api';
import { getTopNPriorityNotifications } from './heap';
import { initLogger, Log } from '../../logging_middleware/dist/index';

const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
const token = process.env.AUTH_TOKEN || '';

initLogger(baseUrl, token);

async function main() {
  try {
    Log('backend', 'info', 'service', 'Starting priority notification processing');

    const notifications = await fetchNotifications();
    const top10 = getTopNPriorityNotifications(notifications, 10);

    console.log('\n=== TOP 10 PRIORITY NOTIFICATIONS ===\n');
    top10.forEach((notif, index) => {
      console.log(`${index + 1}. [${notif.Type}] ${notif.Message}`);
      console.log(`   Priority: ${notif.priority} | Time: ${notif.Timestamp}\n`);
    });

    Log('backend', 'info', 'service', `Successfully processed top 10 from ${notifications.length} notifications`);
  } catch (error: any) {
    Log('backend', 'error', 'service', `Priority processing failed: ${error.message}`);
    console.error('Error:', error.message);
  }
}

main();
