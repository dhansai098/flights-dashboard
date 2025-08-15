require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers
function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

function authRequired(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Auth routes
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const hash = bcrypt.hashSync(password, 10);
  const sql = 'INSERT INTO users(name, email, password_hash) VALUES (?, ?, ?)';
  db.run(sql, [name, email, hash], function(err) {
    if (err) {
      if (String(err).includes('UNIQUE')) return res.status(409).json({ error: 'Email already registered' });
      return res.status(500).json({ error: 'DB error' });
    }
    const user = { id: this.lastID, name, email };
    const token = createToken(user);
    res.json({ user, token });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!row) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = bcrypt.compareSync(password, row.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const user = { id: row.id, name: row.name, email: row.email };
    const token = createToken(user);
    res.json({ user, token });
  });
});

// Flights API (read via REST with server-side filtering + search + pagination)
app.get('/api/flights', (req, res) => {
  const { search = '', location = '', page = '1', limit = '10' } = req.query;
  const pageNum = Math.max(parseInt(page) || 1, 1);
  const lim = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const offset = (pageNum - 1) * lim;

  const params = [];
  let where = 'WHERE 1=1 ';
  if (search) {
    where += 'AND (f.location LIKE ? OR p.name LIKE ? OR strftime("%Y-%m-%d %H:%M", f.start_time) LIKE ?) ';
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (location) {
    where += 'AND f.location = ? ';
    params.push(location);
  }

  const baseSQL = `
    FROM flights f
    JOIN pilots p ON p.id = f.pilot_id
    ${where}
  `;

  const countSQL = 'SELECT COUNT(*) as total ' + baseSQL;
  const dataSQL = `
    SELECT f.id, f.start_time, f.duration_hours, p.name AS pilot_name, f.location
    ${baseSQL}
    ORDER BY datetime(f.start_time) DESC
    LIMIT ? OFFSET ?
  `;

  db.get(countSQL, params, (err, countRow) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    const total = countRow.total;
    db.all(dataSQL, [...params, lim, offset], (err2, rows) => {
      if (err2) return res.status(500).json({ error: 'DB error' });
      res.json({ total, page: pageNum, limit: lim, data: rows });
    });
  });
});

// Locations for dropdown
app.get('/api/locations', (req, res) => {
  db.all('SELECT DISTINCT location FROM flights ORDER BY location', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows.map(r => r.location));
  });
});

// Pilots list (optional)
app.get('/api/pilots', (req, res) => {
  db.all('SELECT id, name FROM pilots ORDER BY name', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// Fallback to login page if not found
app.use((req, res, next) => {
  if (req.path === '/' || req.path === '/index.html') {
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Use `npm run seed` to seed initial data if first run.');
});
