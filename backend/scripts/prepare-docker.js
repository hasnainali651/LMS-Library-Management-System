const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const dotenv = require('dotenv');
const root = path.resolve(__dirname, '../..');
const target = path.join(root, '.env.docker.local');
const readEnv = (file) => fs.existsSync(file) ? dotenv.parse(fs.readFileSync(file)) : {};
const existing = readEnv(target);
const source = { ...readEnv(path.join(root, '.env')), ...readEnv(path.join(root, 'backend/.env')), ...process.env };
let password = existing.REDIS_PASSWORD || source.REDIS_PASSWORD;
if (!password && source.REDIS_URL) {
  try { password = decodeURIComponent(new URL(source.REDIS_URL).password); } catch { throw new Error('Invalid REDIS_URL'); }
}
password ||= crypto.randomBytes(32).toString('hex');
if (/[\r\n]/.test(password)) throw new Error('Redis password cannot contain line breaks');
const usable = (key) => {
  const value = existing[key] || source[key];
  return typeof value === 'string' && value.trim() && !/^(?:your_|replace-with)/i.test(value) ? value.trim() : undefined;
};
const settings = {
  ...existing,
  NODE_ENV: 'development',
  PORT: '5000',
  MONGO_URI: 'mongodb://mongodb:27017/lms_db?replicaSet=rs0',
  REDIS_PASSWORD: password,
  REDIS_URL: `redis://:${encodeURIComponent(password)}@redis:6379`,
  JWT_SECRET: usable('JWT_SECRET') && usable('JWT_SECRET').length >= 32 ? usable('JWT_SECRET') : crypto.randomBytes(48).toString('hex'),
  JWT_REFRESH_SECRET: usable('JWT_REFRESH_SECRET') && usable('JWT_REFRESH_SECRET').length >= 32 ? usable('JWT_REFRESH_SECRET') : crypto.randomBytes(48).toString('hex'),
  MAIL_HOST: usable('MAIL_HOST') || 'smtp.gmail.com',
  MAIL_PORT: usable('MAIL_PORT') || '587',
  MAIL_USER: usable('MAIL_USER') || '',
  MAIL_PASS: usable('MAIL_PASS') || '',
  MAIL_FROM: usable('MAIL_FROM') || 'Library<noreply@library.com>',
  FRONTEND_URL: existing.FRONTEND_URL || source.FRONTEND_URL || 'http://localhost:3000',
  LIBRARY_TIMEZONE: existing.LIBRARY_TIMEZONE || source.LIBRARY_TIMEZONE || 'Asia/Karachi',
  RESERVATION_HOLD_HOURS: existing.RESERVATION_HOLD_HOURS || source.RESERVATION_HOLD_HOURS || '48',
};
const geminiKey = usable('GEMINI_API_KEY');
if (geminiKey) settings.GEMINI_API_KEY = geminiKey;
if (geminiKey) {
  const model = usable('GEMINI_MODEL');
  if (model && /^gemini-[\w.-]+$/.test(model) && !/preview|latest|experimental/.test(model)) settings.GEMINI_MODEL = model;
  else settings.GEMINI_MODEL = 'gemini-3.8-flash';
}
fs.writeFileSync(target, Object.entries(settings).map(([key, value]) => `${key}=${value}`).join('\n') + '\n', { mode: 0o600 });
console.log('Prepared .env.docker.local with Docker service URLs and secure generated JWT secrets when needed.');
