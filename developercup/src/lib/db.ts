import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { slugify } from './slug';

const legacyDbPath = path.join(process.cwd(), 'data', 'database.db');
// По умолчанию БД лежит рядом с seed-файлами, но в Docker её можно вынести
// на отдельный volume через DATABASE_PATH (bind mount на хосте плохо дружит
// с блокировками и fsync SQLite).
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : legacyDbPath;

// Если БД перенесена в новый volume, один раз копируем туда существующую базу,
// чтобы не потерять данные при переходе со старого bind mount.
function prepareDatabaseFile() {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  if (dbPath === legacyDbPath || fs.existsSync(dbPath) || !fs.existsSync(legacyDbPath)) {
    return;
  }

  fs.copyFileSync(legacyDbPath, dbPath);
  for (const suffix of ['-journal', '-wal']) {
    const legacySidecar = legacyDbPath + suffix;
    if (fs.existsSync(legacySidecar) && !fs.existsSync(dbPath + suffix)) {
      fs.copyFileSync(legacySidecar, dbPath + suffix);
    }
  }
  console.log(`[db] Скопирована существующая база: ${legacyDbPath} -> ${dbPath}`);
}

let instance: Database.Database | null = null;

// Инициализация схемы БД
export function initDatabase(db: Database.Database) {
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

  // Аналитика: сессии, события и заявки.
  // Идентификаторы анонимные, IP-адреса и User-Agent в базе не хранятся.
  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics_sessions (
      id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      engaged_ms INTEGER NOT NULL DEFAULT 0,
      entry_path TEXT NOT NULL DEFAULT '/',
      exit_path TEXT NOT NULL DEFAULT '/',
      referrer TEXT,
      source TEXT NOT NULL DEFAULT 'Прямой заход',
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      device TEXT NOT NULL DEFAULT 'desktop',
      browser TEXT NOT NULL DEFAULT 'Другое',
      os TEXT NOT NULL DEFAULT 'Другое',
      screen TEXT,
      language TEXT,
      pageviews INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      cta_clicks INTEGER NOT NULL DEFAULT 0,
      scroll_depth INTEGER NOT NULL DEFAULT 0,
      form_started INTEGER NOT NULL DEFAULT 0,
      form_attempts INTEGER NOT NULL DEFAULT 0,
      form_errors INTEGER NOT NULL DEFAULT 0,
      leads INTEGER NOT NULL DEFAULT 0,
      is_bot INTEGER NOT NULL DEFAULT 0
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      visitor_id TEXT,
      type TEXT NOT NULL,
      path TEXT,
      label TEXT,
      href TEXT,
      section TEXT,
      value INTEGER,
      duration_ms INTEGER,
      is_cta INTEGER NOT NULL DEFAULT 0,
      meta TEXT,
      created_at INTEGER NOT NULL
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      visitor_id TEXT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT,
      message TEXT,
      page TEXT,
      created_at INTEGER NOT NULL
    )
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started ON analytics_sessions(started_at);
    CREATE INDEX IF NOT EXISTS idx_analytics_sessions_visitor ON analytics_sessions(visitor_id);
    CREATE INDEX IF NOT EXISTS idx_analytics_sessions_source ON analytics_sessions(source);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON analytics_events(type, created_at);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_path ON analytics_events(path, type);
    CREATE INDEX IF NOT EXISTS idx_analytics_leads_created ON analytics_leads(created_at);
    CREATE INDEX IF NOT EXISTS idx_analytics_leads_session ON analytics_leads(session_id);
  `);
}

type ProjectSeed = {
  id?: number;
  title: string;
  description: string;
  tags?: string[];
  image?: string | null;
  slug?: string | null;
  content?: string | null;
  technologies?: string[] | null;
  demo_url?: string | null;
  github_url?: string | null;
  client?: string | null;
  year?: number | null;
};

type ReviewSeed = {
  name: string;
  role: string;
  content: string;
  rating?: number;
  avatar?: string | null;
};

type TrustedBySeed = {
  name: string;
  logo: string;
  order?: number;
};

function readSeed<T>(fileName: string): T[] {
  try {
    const filePath = path.join(process.cwd(), 'data', fileName);
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T[];
  } catch (error) {
    console.warn('Seed file is not available:', fileName, error);
    return [];
  }
}

// Заполняем пустую базу контентом из JSON, чтобы сайт не открывался пустым.
function seedDatabase(db: Database.Database) {
  const projectCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get() as { count: number };
  if (projectCount.count === 0) {
    const projects = readSeed<ProjectSeed>('projects.json');
    const insert = db.prepare(
      'INSERT INTO projects (title, description, tags, image, slug, content, technologies, demo_url, github_url, client, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertProjects = db.transaction((rows: ProjectSeed[]) => {
      rows.forEach((project, index) => {
        const slug = project.slug || slugify(project.title) || `project-${project.id ?? index + 1}`;
        insert.run(
          project.title,
          project.description,
          JSON.stringify(project.tags ?? []),
          project.image ?? null,
          slug,
          project.content ?? null,
          project.technologies ? JSON.stringify(project.technologies) : null,
          project.demo_url ?? null,
          project.github_url ?? null,
          project.client ?? null,
          project.year ?? null
        );
      });
    });
    insertProjects(projects);
  }

  const reviewCount = db.prepare('SELECT COUNT(*) AS count FROM reviews').get() as { count: number };
  if (reviewCount.count === 0) {
    const reviews = readSeed<ReviewSeed>('reviews.json');
    const insert = db.prepare(
      'INSERT INTO reviews (name, role, content, rating, avatar) VALUES (?, ?, ?, ?, ?)'
    );
    const insertReviews = db.transaction((rows: ReviewSeed[]) => {
      rows.forEach((review) => {
        insert.run(review.name, review.role, review.content, review.rating ?? 5, review.avatar ?? null);
      });
    });
    insertReviews(reviews);
  }

  const trustedCount = db.prepare('SELECT COUNT(*) AS count FROM trusted_by').get() as { count: number };
  if (trustedCount.count === 0) {
    const logos = readSeed<TrustedBySeed>('trusted-by.json');
    const insert = db.prepare('INSERT INTO trusted_by (name, logo, "order") VALUES (?, ?, ?)');
    const insertLogos = db.transaction((rows: TrustedBySeed[]) => {
      rows.forEach((logo, index) => {
        insert.run(logo.name, logo.logo, logo.order ?? index + 1);
      });
    });
    insertLogos(logos);
  }
}

// Ленивая инициализация: next build только импортирует модули страниц и не должен
// создавать/записывать runtime-БД. Подключение и сидирование происходят при первом
// обращении к БД уже в запущенном приложении.
function getDb(): Database.Database {
  if (instance) return instance;
  prepareDatabaseFile();
  const db = new Database(dbPath);
  db.pragma('busy_timeout = 5000');
  db.pragma('foreign_keys = ON');
  try {
    initDatabase(db);
    seedDatabase(db);
  } catch (error) {
    db.close();
    throw error;
  }
  instance = db;
  return db;
}

const db = new Proxy({} as Database.Database, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === 'function' ? value.bind(real) : value;
  },
});

export { getDb };
export default db;

