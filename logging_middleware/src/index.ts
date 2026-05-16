import axios from 'axios';

type Stack = 'backend' | 'frontend';
type Level = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
type Package = 'cache' | 'controller' | 'cron_job' | 'db' | 'domain' | 'handler' | 
               'repository' | 'route' | 'service' | 'api' | 'component' | 'hook' | 
               'page' | 'state' | 'style' | 'auth' | 'config' | 'middleware' | 'utils';

interface LogConfig {
  baseUrl: string;
  token: string;
}

let config: LogConfig | null = null;

export function initLogger(baseUrl: string, token: string): void {
  config = { baseUrl, token };
}

export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<void> {
  if (!config) {
    throw new Error('Logger not initialized. Call initLogger() first.');
  }

  try {
    const response = await axios.post(
      `${config.baseUrl}/evaluation-service/logs`,
      { stack, level, package: pkg, message },
      { headers: { Authorization: `Bearer ${config.token}` } }
    );
    
    if (response.status !== 200 && response.status !== 201) {
      console.error(`Log failed: ${response.status}`);
    }
  } catch (error: any) {
    console.error(`Log error: ${error.message}`);
  }
}

export { Stack, Level, Package };
