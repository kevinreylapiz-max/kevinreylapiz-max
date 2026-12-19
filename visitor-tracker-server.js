const crypto = require('crypto');
const fs = require('fs');
const net = require('net');
const path = require('path');
const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_SECRET = (process.env.ADMIN_SECRET || '').trim();
const IGNORE_IPS = (process.env.IGNORE_IPS || '')
  .split(',')
  .map((ip) => normalizeIP(ip))
  .filter(Boolean);

const rawTrustProxy = (process.env.TRUST_PROXY || '').trim().toLowerCase();
if (rawTrustProxy === 'true') {
  app.set('trust proxy', 1);
} else if (/^\d+$/.test(rawTrustProxy)) {
  app.set('trust proxy', Number(rawTrustProxy));
} else {
  app.set('trust proxy', false);
}

const STORAGE_PATH = path.join(__dirname, 'data', 'visitors.json');

function normalizeIP(raw) {
  return String(raw || '').trim().replace(/^::ffff:/i, '');
}

function isPrivateIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && (parts[2] === 0 || parts[2] === 2)) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && parts[2] === 100) return true;
  if (a === 203 && b === 0 && parts[2] === 113) return true;
  if (a >= 224) return true;
  return false;
}

function isPublicIP(raw) {
  const ip = normalizeIP(raw);
  const version = net.isIP(ip);
  if (version === 4) return !isPrivateIPv4(ip);
  if (version === 6) {
    const low = ip.toLowerCase();
    if (low === '::' || low === '::1') return false;
    if (low.startsWith('fc') || low.startsWith('fd')) return false;
    if (/^fe[89ab]/.test(low)) return false;
    if (low.startsWith('ff')) return false;
    if (low.startsWith('2001:db8:')) return false;
    if (low.startsWith('::ffff:')) return isPublicIP(low.slice(7));
    return true;
  }
  return false;
}

function countryCodeToFlag(code) {
  const cc = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '\u2753';
  return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1));
}

function secretsEqual(provided, expected) {
  if (!provided || !expected) return false;
  const a = crypto.createHash('sha256').update(String(provided), 'utf8').digest();
  const b = crypto.createHash('sha256').update(String(expected), 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function requireAdmin(req, res, next) {
  if (!ADMIN_SECRET) {
    return res.status(503).json({ error: 'Admin endpoints disabled: ADMIN_SECRET not configured' });
  }
  const authHeader = String(req.get('authorization') || '');
  const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const provided = String(req.get('x-admin-secret') || bearer || '');
  if (!secretsEqual(provided, ADMIN_SECRET)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  return next();
}

function loadData() {
  try {
    const raw = fs.readFileSync(STORAGE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      visitors: Array.isArray(parsed.visitors) ? parsed.visitors : [],
      totalVisits: Number(parsed.totalVisits || 0),
    };
  } catch (error) {
    return { visitors: [], totalVisits: 0 };
  }
}

function saveData(data) {
  const dir = path.dirname(STORAGE_PATH);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = STORAGE_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORAGE_PATH);
}

function getClientIP(req) {
  return normalizeIP(req.ip || req.socket?.remoteAddress || 'unknown') || 'unknown';
}

function hideIP(ip) {
  if (!ip || ip === 'unknown') return 'unknown';
  const parts = ip.split('.');
  if (parts.length === 4) {
    return `${parts.slice(0, 3).join('.')}.***`;
  }
  return `${ip.slice(0, 8)}***`;
}

async function getGeo(rawIp) {
  const ip = normalizeIP(rawIp);
  if (!isPublicIP(ip)) {
    return { country: 'Local', city: 'Local', flag: '\u{1F3E0}' };
  }

  try {
    const url = `https://ipapi.co/${encodeURIComponent(ip)}/json/`;
    const response = await axios.get(url, { timeout: 3000 });
    const data = response.data || {};
    return {
      country: data.country_name || 'Unknown',
      city: data.city || 'Unknown',
      flag: countryCodeToFlag(data.country_code),
    };
  } catch (error) {
    return { country: 'Unknown', city: 'Unknown', flag: '\u2753' };
  }
}

function safeBadgeText(text) {
  return String(text || '').replace(/[<>&"']/g, (char) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function createPngBuffer() {
  return Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
}

app.get('/api/track', async (req, res) => {
  const ip = getClientIP(req);

  if (IGNORE_IPS.includes(ip)) {
    res.set('Content-Type', 'image/png');
    return res.send(createPngBuffer());
  }

  const data = loadData();
  let visitor = data.visitors.find((entry) => entry.ip === ip);

  if (!visitor) {
    const geo = await getGeo(ip);
    visitor = {
      ip,
      visits: 1,
      firstVisit: new Date().toISOString(),
      lastVisit: new Date().toISOString(),
      country: geo.country,
      city: geo.city,
      flag: geo.flag,
    };
    data.visitors.push(visitor);
  } else {
    visitor.visits += 1;
    visitor.lastVisit = new Date().toISOString();
  }

  data.totalVisits += 1;
  saveData(data);

  res.set('Content-Type', 'image/png');
  res.send(createPngBuffer());
});

app.get('/api/stats', (req, res) => {
  const data = loadData();
  const topVisitors = [...data.visitors]
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10)
    .map((visitor) => ({
      ip: hideIP(visitor.ip),
      visits: visitor.visits,
      country: `${visitor.flag || '\u2753'} ${visitor.country || 'Unknown'}`,
      city: visitor.city || 'Unknown',
      lastVisit: visitor.lastVisit,
    }));

  const countryMap = {};
  for (const visitor of data.visitors) {
    const key = visitor.country || 'Unknown';
    countryMap[key] = (countryMap[key] || 0) + 1;
  }

  const topCountries = Object.entries(countryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, count]) => ({ country, count }));

  res.json({
    totalVisitors: data.visitors.length,
    totalVisits: data.totalVisits,
    topVisitors,
    topCountries,
  });
});

app.get('/api/my-ip', (req, res) => {
  const ip = getClientIP(req);
  res.json({ ip, ignored: IGNORE_IPS.includes(ip) });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
  const data = loadData();
  res.json({
    totalVisitors: data.visitors.length,
    totalVisits: data.totalVisits,
    visitors: [...data.visitors]
      .sort((a, b) => b.visits - a.visits)
      .map((visitor) => ({
        ip: visitor.ip,
        visits: visitor.visits,
        country: `${visitor.flag || '\u2753'} ${visitor.country || 'Unknown'}`,
        city: visitor.city || 'Unknown',
        firstVisit: visitor.firstVisit,
        lastVisit: visitor.lastVisit,
      })),
  });
});

app.post('/api/admin/reset', requireAdmin, (req, res) => {
  saveData({ visitors: [], totalVisits: 0 });
  res.json({ success: true, message: 'Visitor data reset successfully.' });
});

app.get('/badge.svg', (req, res) => {
  const data = loadData();
  const top = [...data.visitors].sort((a, b) => b.visits - a.visits)[0];
  const label = 'Profile Views';
  const message = top
    ? `${data.visitors.length} unique | top ${top.visits}x`
    : '0 unique';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="28" role="img" aria-label="${safeBadgeText(label)}: ${safeBadgeText(message)}">
      <linearGradient id="g" x2="0" y2="100%">
        <stop offset="0" stop-color="#4a90ff" stop-opacity=".1"/>
        <stop offset="1" stop-opacity=".1"/>
      </linearGradient>
      <rect rx="3" width="320" height="28" fill="#333"/>
      <rect rx="3" x="120" width="200" height="28" fill="#00d9ff"/>
      <rect width="320" height="28" fill="url(#g)"/>
      <g fill="#fff" font-family="Verdana,Arial,sans-serif" font-size="11">
        <text x="60" y="18" text-anchor="middle" fill="#ffffff">${safeBadgeText(label)}</text>
        <text x="220" y="18" text-anchor="middle" fill="#ffffff">${safeBadgeText(message)}</text>
      </g>
    </svg>
  `;

  res.set('Content-Type', 'image/svg+xml');
  res.send(svg);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Visitor tracker running on http://localhost:${PORT}`);
    console.log(`Use your ip in .env to exclude yourself: ${IGNORE_IPS.join(', ') || 'none configured yet'}`);
    if (!ADMIN_SECRET) {
      console.warn('WARNING: ADMIN_SECRET is not set; admin endpoints will return 503.');
    }
  });
}

module.exports = { app, isPublicIP, countryCodeToFlag, secretsEqual, hideIP, safeBadgeText };
