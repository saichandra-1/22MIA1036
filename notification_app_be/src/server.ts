import express from 'express';
import dotenv from 'dotenv';
import { fetchNotifications } from './api';
import { getTopNPriorityNotifications } from './heap';
import { initLogger, Log } from '../../logging_middleware/dist/index';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
const token = process.env.AUTH_TOKEN || '';
initLogger(baseUrl, token);

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/notifications/priority', async (req, res) => {
  try {
    Log('backend', 'info', 'controller', 'Fetching priority notifications');

    const limit = parseInt(req.query.limit as string) || 10;
    const notifications = await fetchNotifications();
    const priorityNotifications = getTopNPriorityNotifications(notifications, limit);

    Log('backend', 'info', 'controller', `Returned top ${limit} priority notifications`);
    res.json({ success: true, data: priorityNotifications });
  } catch (error: any) {
    Log('backend', 'error', 'controller', `Priority fetch failed: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  Log('backend', 'info', 'service', `Notification service started on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
});
