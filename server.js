const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const port = Number(process.env.PORT) || 5000;
const dataDir = path.join(root, 'data');
const usersFile = path.join(dataDir, 'users.json');
const sessions = new Map();
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'pennypath_session';
const protectedPages = new Set(['/dashboardd.html', '/monthly_report.html']);
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.avif':'image/avif', '.svg':'image/svg+xml', '.ico':'image/x-icon', '.woff2':'font/woff2' };

fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]', { mode: 0o600 });
function readUsers() { try { return JSON.parse(fs.readFileSync(usersFile, 'utf8')); } catch { return []; } }
function writeUsers(users) { fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), { mode: 0o600 }); }
function sendJson(res, status, body, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...extraHeaders });
  res.end(JSON.stringify(body));
}
function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(v => v.trim()).filter(Boolean).map(v => {
    const i = v.indexOf('='); return [v.slice(0, i), decodeURIComponent(v.slice(i + 1))];
  }));
}
function currentUser(req) {
  const token = parseCookies(req)[COOKIE_NAME];
  const session = token && sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) { sessions.delete(token); return null; }
  return readUsers().find(user => user.id === session.userId) || null;
}
function createSession(user, res) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId: user.id, expiresAt: Date.now() + SESSION_TTL });
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL / 1000}`);
}
function clearSession(req, res) {
  const token = parseCookies(req)[COOKIE_NAME];
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''; req.on('data', chunk => { body += chunk; if (body.length > 20_000) reject(new Error('Request too large')); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function passwordMatches(password, user) {
  const candidate = crypto.scryptSync(password, user.salt, 64);
  const stored = Buffer.from(user.passwordHash, 'hex');
  return stored.length === candidate.length && crypto.timingSafeEqual(stored, candidate);
}

http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }

  if (req.method === 'POST' && pathname === '/api/register') {
    try {
      const { name, email, password } = await readBody(req);
      const cleanName = String(name || '').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (cleanName.length < 2 || cleanName.length > 60) return sendJson(res, 400, { message:'Please enter a name between 2 and 60 characters.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return sendJson(res, 400, { message:'Please enter a valid email address.' });
      if (typeof password !== 'string' || password.length < 8) return sendJson(res, 400, { message:'Password must be at least 8 characters long.' });
      const users = readUsers();
      if (users.some(user => user.email === cleanEmail)) return sendJson(res, 409, { message:'An account with this email already exists. Please log in.' });
      const { salt, hash } = hashPassword(password);
      const user = { id: crypto.randomUUID(), name:cleanName, email:cleanEmail, salt, passwordHash:hash, createdAt:new Date().toISOString() };
      users.push(user); writeUsers(users); createSession(user, res);
      return sendJson(res, 201, { message:'Account created successfully.', user:{ id:user.id, name:user.name, email:user.email } });
    } catch (error) { return sendJson(res, 400, { message:error.message === 'Invalid JSON' ? error.message : 'Could not create your account. Please try again.' }); }
  }

  if (req.method === 'POST' && pathname === '/api/login') {
    try {
      const { email, password } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      const user = readUsers().find(item => item.email === cleanEmail);
      if (!user || typeof password !== 'string' || !passwordMatches(password, user)) return sendJson(res, 401, { message:'Incorrect email or password.' });
      createSession(user, res);
      return sendJson(res, 200, { message:'Login successful.', user:{ id:user.id, name:user.name, email:user.email } });
    } catch { return sendJson(res, 400, { message:'Please enter valid login details.' }); }
  }

  if (req.method === 'GET' && pathname === '/api/session') {
    const user = currentUser(req);
    return sendJson(res, 200, { authenticated:!!user, user:user ? { id:user.id, name:user.name, email:user.email } : null });
  }

  if (req.method === 'POST' && pathname === '/api/logout') {
    clearSession(req, res); return sendJson(res, 200, { message:'You have been logged out.' });
  }

  if (protectedPages.has(pathname) && !currentUser(req)) {
    res.writeHead(302, { Location:'/login.html?next=' + encodeURIComponent(pathname), 'Cache-Control':'no-store' });
    return res.end();
  }

  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end('File not found'); }
    res.writeHead(200, { 'Content-Type':types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options':'nosniff' });
    fs.createReadStream(file).pipe(res);
  });
}).listen(port, () => console.log(`PennyPath is running at http://localhost:${port}`));
