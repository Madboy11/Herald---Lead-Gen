import fs from 'fs';
import path from 'path';
import os from 'os';
import { ConfigSchema, Config } from '@herald/engine';

const CONFIG_DIR = path.join(os.homedir(), '.herald');
const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');

export function loadConfig(): Partial<Config> {
  if (!fs.existsSync(CONFIG_PATH)) {
    return {};
  }
  try {
    const data = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return {};
  }
}

export function saveConfig(config: Config) {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}



export async function validateLLMKey(provider: string, key: string): Promise<boolean> {
  if (!key) return false;
  try {
    if (provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1,
          messages: [{ role: 'user', content: 'test' }]
        })
      });
      return res.status !== 401;
    } else if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${key}` }
      });
      return res.status !== 401;
    } else if (provider === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
      return res.status === 200;
    } else if (provider === 'openrouter') {
      const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: { 'Authorization': `Bearer ${key}` }
      });
      return res.status === 200;
    }
    return false;
  } catch (e) {
    return false;
  }
}


