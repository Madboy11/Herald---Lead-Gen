import express from 'express';
import cors from 'cors';
import pino from 'pino';
import { getServerConfig } from './config';
import { discoverHandler } from './routes/discover';
import { generateHandler } from './routes/generate';

const config = getServerConfig();

const logger = pino({
  redact: {
    paths: ['placesApiKey', 'llmApiKey', 'supabaseKey', 'razorpayKeyId', 'razorpayKeySecret'],
    censor: '[REDACTED]'
  }
});

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Root endpoint for browser visits
app.get('/', (req, res) => {
  res.send('HERALD API Server is running. Use the frontend or CLI to interact with /discover and /generate endpoints.');
});

// Discover endpoint
app.post('/discover', discoverHandler);

// Generate endpoint
app.post('/generate', generateHandler);

// Start server on localhost only
const PORT = config.serverPort || 4177;
app.listen(PORT, '127.0.0.1', () => {
  logger.info(`HERALD local server running at http://127.0.0.1:${PORT}`);
});
