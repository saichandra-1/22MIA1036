import axios from 'axios';
import { Vehicle, Depot } from './types';
import { Log } from '../../logging_middleware/dist/index';

export async function fetchDepots(): Promise<Depot[]> {
  const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
  const token = process.env.AUTH_TOKEN || '';
  
  try {
    Log('backend', 'info', 'service', 'Fetching depots from API');
    const response = await axios.get(`${baseUrl}/evaluation-service/depots`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    Log('backend', 'info', 'service', `Fetched ${response.data.depots.length} depots`);
    return response.data.depots;
  } catch (error: any) {
    Log('backend', 'error', 'service', `Failed to fetch depots: ${error.message}`);
    throw error;
  }
}

export async function fetchVehicles(): Promise<Vehicle[]> {
  const baseUrl = process.env.API_BASE_URL || 'http://4.224.186.213';
  const token = process.env.AUTH_TOKEN || '';
  
  try {
    Log('backend', 'info', 'service', 'Fetching vehicles from API');
    const response = await axios.get(`${baseUrl}/evaluation-service/vehicles`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    Log('backend', 'info', 'service', `Fetched ${response.data.vehicles.length} vehicles`);
    return response.data.vehicles;
  } catch (error: any) {
    Log('backend', 'error', 'service', `Failed to fetch vehicles: ${error.message}`);
    throw error;
  }
}
