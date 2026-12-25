import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

// Simple in-memory per-IP rate limiter (5 messages / 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  ipHits.set(ip, prev);
  return false;
}

function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        success: false,
        message: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot bot trap
    if (body.botcheck) {
      res.status(200).json({ success: true, message: 'Message received.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !message) {
      res.status(400).json({
        success: false,
        message: 'Please complete your name, email address, and message.',
      });
      return;
    }
    if (name.length > 120) {
      res.status(400).json({ success: false, message: 'Name must be 120 characters or fewer.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
      return;
    }
    if (message.length > 1000) {
      res.status(400).json({
        success: false,
        message: 'Message must be 1000 characters or fewer.',
      });
      return;
    }

    const accessKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
    if (!accessKey) {
      res.status(503).json({
        success: false,
        code: 'EMAIL_NOT_CONFIGURED',
        message:
          'Contact email delivery is not configured yet. Please add WEB3FORMS_ACCESS_KEY in Settings -> Secrets.',
      });
      return;
    }

    try {
      const upstream = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: 'New Portfolio Contact',
          from_name: name,
          name,
          email,
          topic: topic || 'Portfolio Inquiry',
          message,
          botcheck: '',
        }),
      });

      const payload = (await upstream.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!upstream.ok || !payload?.success) {
        res.status(502).json({
          success: false,
          message:
            payload?.message || 'Unable to deliver your message right now. Please try emailing directly.',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Message delivered successfully.',
      });
    } catch {
      res.status(502).json({
        success: false,
        message: 'Network error while sending your message. Please try again shortly.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
