import express from 'express';
import dotenv from 'dotenv';
import { scheduleVehicles } from './controller';
import { initLogger, Log } from '../../logging_middleware/dist/index';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize logger
const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
const token = process.env.AUTH_TOKEN || '';
initLogger(baseUrl, token);

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Schedule optimization endpoint
app.get('/api/schedule', scheduleVehicles);

app.listen(PORT, () => {
  Log('backend', 'info', 'service', `Server started on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
});
