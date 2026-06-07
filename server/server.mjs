import './init-db.mjs';
import { DatabaseSync } from 'node:sqlite';
import { pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const db = new DatabaseSync(path.join(rootDir, 'database', '05tech.sqlite'));
db.exec('PRAGMA foreign_keys = ON');

const PORT = 3001;

const productSelect = `SELECT products.id, products.title, categories.name AS cat, products.brand, products.price, products.old,
  products.branch, products.img, products.stock, products.rating, products.desc, products.specs
  FROM products JOIN categories ON categories.id = products.category_id`;

function sendJson(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

function sendText(res, text, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (error) { reject(error); }
    });
  });
}

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash = '') {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const checkHash = pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  const storedBuffer = Buffer.from(hash, 'hex');
  const checkBuffer = Buffer.from(checkHash, 'hex');
  if (storedBuffer.length !== checkBuffer.length) return false;
  return timingSafeEqual(storedBuffer, checkBuffer);
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, bonusPoints: Number(user.bonus_points || 0) };
}

function getOrCreateCategory(name) {
  const existing = db.prepare('SELECT id FROM categories WHERE name = ?').get(name);
  if (existing) return existing.id;
  return db.prepare('INSERT INTO categories (name) VALUES (?)').run(name).lastInsertRowid;
}

function productById(id) {
  return db.prepare(`${productSelect} WHERE products.id = ?`).get(id);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathName = url.pathname;

  try {
    if (req.method === 'GET' && pathName === '/api/health') {
      return sendJson(res, { ok: true, database: 'SQLite', project: '05TECH' });
    }

    if (req.method === 'GET' && pathName === '/api/products') {
      const products = db.prepare(`${productSelect} ORDER BY products.id DESC`).all();
      return sendJson(res, products);
    }

    const productGet = pathName.match(/^\/api\/products\/(\d+)$/);
    if (req.method === 'GET' && productGet) {
      const product = productById(Number(productGet[1]));
      if (!product) return sendText(res, 'Товар не найден', 404);
      return sendJson(res, product);
    }

    if (req.method === 'POST' && pathName === '/api/products') {
      const product = await readBody(req);
      const id = product.id || Date.now();
      const categoryId = getOrCreateCategory(product.cat);
      db.prepare(`INSERT INTO products (id, category_id, title, brand, price, old, branch, img, stock, rating, desc, specs)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          id,
          categoryId,
          product.title,
          product.brand,
          Number(product.price),
          Number(product.old || 0),
          product.branch || 'Онлайн',
          product.img,
          Number(product.stock || 0),
          Number(product.rating || 5),
          product.desc,
          product.specs || ''
        );
      return sendJson(res, productById(id), 201);
    }

    const productDelete = pathName.match(/^\/api\/products\/(\d+)$/);
    if (req.method === 'DELETE' && productDelete) {
      db.prepare('DELETE FROM products WHERE id = ?').run(Number(productDelete[1]));
      return sendJson(res, { ok: true });
    }

    if (req.method === 'GET' && pathName === '/api/slides') {
      return sendJson(res, db.prepare('SELECT * FROM slides ORDER BY id ASC').all());
    }

    if (req.method === 'POST' && pathName === '/api/slides') {
      const slide = await readBody(req);
      const id = slide.id || Date.now();
      db.prepare('INSERT INTO slides (id, title, text, button, target, img) VALUES (?, ?, ?, ?, ?, ?)').run(id, slide.title, slide.text, slide.button || '', slide.target || 'all', slide.img);
      return sendJson(res, db.prepare('SELECT * FROM slides WHERE id = ?').get(id), 201);
    }

    const slideDelete = pathName.match(/^\/api\/slides\/(\d+)$/);
    if (req.method === 'DELETE' && slideDelete) {
      db.prepare('DELETE FROM slides WHERE id = ?').run(Number(slideDelete[1]));
      return sendJson(res, { ok: true });
    }

    if (req.method === 'GET' && pathName === '/api/reviews') {
      return sendJson(res, db.prepare('SELECT * FROM reviews ORDER BY id DESC').all());
    }

    if (req.method === 'POST' && pathName === '/api/reviews') {
      const review = await readBody(req);
      const date = new Date().toLocaleDateString('ru-RU');
      const info = db.prepare('INSERT INTO reviews (name, text, stars, date) VALUES (?, ?, ?, ?)').run(review.name, review.text, Number(review.stars), date);
      return sendJson(res, db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid), 201);
    }

    if (req.method === 'POST' && pathName === '/api/auth/register') {
      const user = await readBody(req);
      const name = String(user.name || '').trim();
      const email = normalizeEmail(user.email);
      const password = String(user.password || '');

      if (name.length < 2) return sendText(res, 'Введите имя не короче 2 символов', 400);
      if (!email.includes('@')) return sendText(res, 'Введите корректный email', 400);
      if (password.length < 6) return sendText(res, 'Пароль должен быть не короче 6 символов', 400);

      const existing = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);
      if (existing?.password_hash) return sendText(res, 'Пользователь с таким email уже зарегистрирован', 409);

      const passwordHash = hashPassword(password);
      if (existing) {
        db.prepare('UPDATE users SET name = ?, password_hash = ? WHERE email = ?').run(name, passwordHash, email);
      } else {
        db.prepare('INSERT INTO users (name, email, password_hash, bonus_points) VALUES (?, ?, ?, 0)').run(name, email, passwordHash);
      }

      const savedUser = db.prepare('SELECT id, name, email, bonus_points FROM users WHERE email = ?').get(email);
      return sendJson(res, publicUser(savedUser), 201);
    }

    if (req.method === 'POST' && pathName === '/api/auth/login') {
      const credentials = await readBody(req);
      const email = normalizeEmail(credentials.email);
      const password = String(credentials.password || '');
      const user = db.prepare('SELECT id, name, email, password_hash, bonus_points FROM users WHERE email = ?').get(email);

      if (!user || !verifyPassword(password, user.password_hash)) {
        return sendText(res, 'Неверный email или пароль', 401);
      }

      return sendJson(res, publicUser(user));
    }

    if (req.method === 'POST' && pathName === '/api/orders') {
      const order = await readBody(req);
      const userId = order.userId ? Number(order.userId) : null;
      let pointsUsed = 0;
      let pointsEarned = 0;
      let updatedUser = null;
      const total = Number(order.total || 0);

      db.exec('BEGIN');
      try {
        if (userId) {
          const user = db.prepare('SELECT id, name, email, bonus_points FROM users WHERE id = ?').get(userId);
          if (!user) throw new Error('Пользователь не найден');
          const requestedPoints = Math.max(0, Number(order.pointsToUse || 0));
          pointsUsed = Math.min(requestedPoints, Number(user.bonus_points || 0), total);
        }

        const payableTotal = Math.max(total - pointsUsed, 0);
        pointsEarned = userId ? Math.floor(payableTotal * 0.01) : 0;

        const orderInfo = db.prepare(`INSERT INTO orders (user_id, customer_name, phone, email, delivery_method, payment_method, address, total, points_used, points_earned, payable_total)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
            userId,
            order.customerName,
            order.phone,
            order.email,
            order.deliveryMethod,
            order.paymentMethod,
            order.address,
            total,
            pointsUsed,
            pointsEarned,
            payableTotal
          );
        const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, title, price, quantity) VALUES (?, ?, ?, ?, ?)');
        for (const item of order.items || []) {
          insertItem.run(orderInfo.lastInsertRowid, item.id || null, item.title, Number(item.price), Number(item.quantity || 1));
        }

        if (userId) {
          db.prepare('UPDATE users SET bonus_points = bonus_points - ? + ? WHERE id = ?').run(pointsUsed, pointsEarned, userId);
          const user = db.prepare('SELECT id, name, email, bonus_points FROM users WHERE id = ?').get(userId);
          updatedUser = publicUser(user);
        }

        db.exec('COMMIT');
        return sendJson(res, { ok: true, id: orderInfo.lastInsertRowid, pointsUsed, pointsEarned, payableTotal, user: updatedUser }, 201);
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }

    if (req.method === 'GET' && pathName === '/api/orders') {
      const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
      return sendJson(res, orders);
    }

    if (req.method === 'GET' && pathName === '/api/schema') {
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
      return sendJson(res, tables);
    }

    sendText(res, 'Маршрут не найден', 404);
  } catch (error) {
    console.error(error);
    sendText(res, error.message || 'Ошибка сервера', 500);
  }
});

server.listen(PORT, () => {
  console.log(`API 05TECH запущен: http://localhost:${PORT}`);
});
