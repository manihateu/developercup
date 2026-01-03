import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'database.db');

// Создаем директорию, если её нет
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Создаем подключение к БД
const db = new Database(dbPath);

// Включаем foreign keys
db.pragma('foreign_keys = ON');

// Инициализация схемы БД
export function initDatabase() {
  // Таблица проектов
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tags TEXT NOT NULL,
      image TEXT,
      slug TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Добавляем поля, если их нет (миграция)
  const migrations = [
    { column: 'slug', type: 'TEXT' },
    { column: 'content', type: 'TEXT' },
    { column: 'technologies', type: 'TEXT' },
    { column: 'demo_url', type: 'TEXT' },
    { column: 'github_url', type: 'TEXT' },
    { column: 'client', type: 'TEXT' },
    { column: 'year', type: 'INTEGER' },
  ];

  migrations.forEach(({ column, type }) => {
    try {
      db.exec(`ALTER TABLE projects ADD COLUMN ${column} ${type}`);
    } catch (e) {
      // Колонка уже существует, игнорируем ошибку
    }
  });

  // Создаем индекс для slug
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug)
  `);

  // Таблица отзывов
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Таблица логотипов "Нам доверяют"
  db.exec(`
    CREATE TABLE IF NOT EXISTS trusted_by (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo TEXT NOT NULL,
      \`order\` INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Создаем индексы для оптимизации
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_trusted_by_order ON trusted_by(\`order\`)
  `);
}

// Инициализируем БД при первом импорте
initDatabase();

export default db;

