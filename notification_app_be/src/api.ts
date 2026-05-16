import axios from 'axios';
import { Notification } from './types';
import { Log } from '../../logging_middleware/dist/index';

export async function fetchNotifications(): Promise<Notification[]> {
  const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
  const token = process.env.AUTH_TOKEN || '';
  
  try {
    Log('backend', 'info', 'service', 'Fetching notifications from API');
    const response = await axios.get(`${baseUrl}/evaluation-service/notifications`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    Log('backend', 'info', 'service', `Fetched ${response.data.notifications.length} notifications`);
    return response.data.notifications;
  } catch (error: any) {
    Log('backend', 'error', 'service', `Failed to fetch notifications: ${error.message}`);
    throw error;
  }
}
