import fs from 'fs';
import path from 'path';
import os from 'os';
import { ConfigSchema, Config } from '@herald/engine';

const CONFIG_PATH = path.join(os.homedir(), '.herald', 'config.json');

export function getServerConfig(): Config {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('Config file not found. Please run CLI setup wizard first.');
  }
  const data = fs.readFileSync(CONFIG_PATH, 'utf-8');
  const parsed = JSON.parse(data);
  return ConfigSchema.parse(parsed);
}
