import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const dbPath = path.join(rootDir, 'database', '05tech.sqlite');
const schemaPath = path.join(rootDir, 'database', 'schema.sql');
const productsPath = path.join(rootDir, 'data', 'seed-products.json');
const slidesPath = path.join(rootDir, 'data', 'seed-slides.json');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');
db.exec(fs.readFileSync(schemaPath, 'utf-8'));

function columnNames(tableName) {
  return db.prepare(`PRAGMA table_info(${tableName})`).all().map(column => column.name);
}

function addColumnIfMissing(tableName, columnName, definition) {
  if (!columnNames(tableName).includes(columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

addColumnIfMissing('slides', 'target', "TEXT DEFAULT 'all'");
addColumnIfMissing('users', 'password_hash', 'TEXT');
addColumnIfMissing('users', 'bonus_points', 'INTEGER NOT NULL DEFAULT 0');
addColumnIfMissing('products', 'specs', "TEXT DEFAULT ''");
addColumnIfMissing('orders', 'user_id', 'INTEGER');
addColumnIfMissing('orders', 'points_used', 'INTEGER NOT NULL DEFAULT 0');
addColumnIfMissing('orders', 'points_earned', 'INTEGER NOT NULL DEFAULT 0');
addColumnIfMissing('orders', 'payable_total', 'INTEGER NOT NULL DEFAULT 0');

function categoryId(name) {
  const existing = db.prepare('SELECT id FROM categories WHERE name = ?').get(name);
  if (existing) return existing.id;
  return db.prepare('INSERT INTO categories (name) VALUES (?)').run(name).lastInsertRowid;
}

const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));
const upsertProduct = db.prepare(`INSERT INTO products (id, category_id, title, brand, price, old, branch, img, stock, rating, desc, specs)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    category_id = excluded.category_id,
    title = excluded.title,
    brand = excluded.brand,
    price = excluded.price,
    old = excluded.old,
    branch = excluded.branch,
    img = excluded.img,
    stock = excluded.stock,
    rating = excluded.rating,
    desc = excluded.desc,
    specs = excluded.specs`);
for (const product of products) {
  upsertProduct.run(
    product.id,
    categoryId(product.cat),
    product.title,
    product.brand,
    product.price,
    product.old || 0,
    product.branch || 'Онлайн',
    product.img,
    product.stock || 0,
    product.rating || 5,
    product.desc,
    product.specs || ''
  );
}

const slideCount = db.prepare('SELECT COUNT(*) AS count FROM slides').get().count;
if (slideCount === 0) {
  const slides = JSON.parse(fs.readFileSync(slidesPath, 'utf-8'));
  const insertSlide = db.prepare('INSERT INTO slides (id, title, text, button, target, img) VALUES (?, ?, ?, ?, ?, ?)');
  for (const slide of slides) insertSlide.run(slide.id, slide.title, slide.text, slide.button || '', slide.target || 'all', slide.img);
}

const reviewCount = db.prepare('SELECT COUNT(*) AS count FROM reviews').get().count;
if (reviewCount === 0) {
  const insertReview = db.prepare('INSERT INTO reviews (name, text, stars, date) VALUES (?, ?, ?, ?)');
  insertReview.run('Амина', 'Быстро нашла смартфон через каталог, оформление заказа удобное.', 5, new Date().toLocaleDateString('ru-RU'));
  insertReview.run('Магомед', 'Понравились фильтры, карточки товаров и возможность сравнения.', 5, new Date().toLocaleDateString('ru-RU'));
}

console.log(`База данных готова: ${dbPath}`);
