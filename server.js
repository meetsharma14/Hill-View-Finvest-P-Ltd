require('dotenv').config();
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const nodemailer = require('nodemailer');

const PORT = Number(process.env.PORT || 3000);
const MAIL_TO = 'hillview.baran@gmail.com';
const ROOT = __dirname;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
const allowedFiles = new Map([['/', 'index.html'], ['/index.html', 'index.html'], ['/about.html', 'about.html'], ['/query.html', 'query.html'], ['/styles.css', 'styles.css'], ['/script.js', 'script.js'], ['/logo.png', 'logo.png']]);
const rates = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const LOAN_TYPES = new Set(['Two-wheeler loan', 'Four-wheeler loan', 'Refinance enquiry (regular customer)', 'Other']);

function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 12_000) { reject(new Error('Request too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch { reject(new Error('Invalid request')); }
    });
    req.on('error', reject);
  });
}
function clean(value, max) {
  return typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max) : '';
}
function allowRequest(ip) {
  const now = Date.now();
  const recent = (rates.get(ip) || []).filter(time => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) { rates.set(ip, recent); return false; }
  recent.push(now); rates.set(ip, recent);
  if (rates.size > 1000) for (const [key, times] of rates) if (!times.some(time => now - time < WINDOW_MS)) rates.delete(key);
  return true;
}
async function handleQuery(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'Method not allowed.' });
  if (!allowRequest(req.socket.remoteAddress || 'unknown')) return reply(res, 429, { error: 'Too many queries. Please try again later or call us.' });
  try {
    const data = await readJson(req);
    if (clean(data.website, 200)) return reply(res, 200, { ok: true });
    const name = clean(data.name, 100);
    const phone = clean(data.phone, 24);
    const email = clean(data.email, 254);
    const loanType = clean(data.loanType, 80);
    const message = clean(data.message, 3000);
    if (name.length < 2 || !/^[0-9 +()\-]{8,16}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !LOAN_TYPES.has(loanType)) {
      return reply(res, 400, { error: 'Please check your details and try again.' });
    }
    const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM'];
    if (required.some(key => !process.env[key])) return reply(res, 503, { error: 'Online enquiries are not available yet. Please call us on 94142 57081 or 94142 57082.' });
    const port = Number(process.env.SMTP_PORT);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });
    const lines = [
      'New vehicle loan query from the Hill View Finvest website',
      '', `Name: ${name}`, `Mobile: ${phone}`, `Email: ${email}`, `Enquiry: ${loanType}`,
      '', 'Message:', message || '(No additional message)'
    ];
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: MAIL_TO,
      replyTo: email,
      subject: `Website loan query: ${loanType}`,
      text: lines.join('\n')
    });
    return reply(res, 200, { ok: true });
  } catch (error) {
    if (error.message === 'Request too large') return reply(res, 413, { error: 'Your message is too long. Please shorten it and try again.' });
    if (error.message === 'Invalid request') return reply(res, 400, { error: 'Please submit the completed form again.' });
    console.error('Loan query email delivery failed:', error.code || error.name || 'email error');
    return reply(res, 502, { error: 'We could not send your enquiry right now. Please try again or call us.' });
  }
}

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/api/query') return handleQuery(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, { error: 'Method not allowed.' });
  const file = allowedFiles.get(pathname);
  if (!file) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
  const filePath = path.join(ROOT, file);
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});

server.listen(PORT, '0.0.0.0', () => console.log(`Hill View website listening on port ${PORT}`));
