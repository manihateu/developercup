import fs from 'fs';
import path from 'path';
import { getDb, initDatabase } from '../src/lib/db';

// Инициализируем БД
const db = getDb();
initDatabase(db);

const dataDir = path.join(process.cwd(), 'data');

async function migrateData() {
  console.log('Начинаем миграцию данных из JSON в SQLite...\n');

  try {
    // Проверяем, есть ли уже данные в БД
    const existingProjects = db.prepare('SELECT COUNT(*) as count FROM projects').get() as { count: number };
    const existingReviews = db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number };
    const existingLogos = db.prepare('SELECT COUNT(*) as count FROM trusted_by').get() as { count: number };

    if (existingProjects.count > 0 || existingReviews.count > 0 || existingLogos.count > 0) {
      console.log('⚠ В базе данных уже есть данные. Пропускаем миграцию.');
      console.log(`  Проектов: ${existingProjects.count}`);
      console.log(`  Отзывов: ${existingReviews.count}`);
      console.log(`  Логотипов: ${existingLogos.count}`);
      return;
    }

    // Миграция проектов
    const projectsPath = path.join(dataDir, 'projects.json');
    if (fs.existsSync(projectsPath)) {
      console.log('Миграция проектов...');
      const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));
      
      const insertProject = db.prepare(
        'INSERT INTO projects (id, title, description, tags, image) VALUES (?, ?, ?, ?, ?)'
      );

      const insertProjects = db.transaction((projects: any[]) => {
        for (const project of projects) {
          insertProject.run(
            project.id,
            project.title,
            project.description,
            JSON.stringify(project.tags || []),
            project.image || null
          );
        }
      });

      insertProjects(projects);
      console.log(`✓ Мигрировано ${projects.length} проектов`);
    }

    // Миграция отзывов
    const reviewsPath = path.join(dataDir, 'reviews.json');
    if (fs.existsSync(reviewsPath)) {
      console.log('Миграция отзывов...');
      const reviews = JSON.parse(fs.readFileSync(reviewsPath, 'utf8'));
      
      const insertReview = db.prepare(
        'INSERT INTO reviews (id, name, role, content, rating, avatar) VALUES (?, ?, ?, ?, ?, ?)'
      );

      const insertReviews = db.transaction((reviews: any[]) => {
        for (const review of reviews) {
          insertReview.run(
            review.id,
            review.name,
            review.role,
            review.content,
            review.rating || 5,
            review.avatar || null
          );
        }
      });

      insertReviews(reviews);
      console.log(`✓ Мигрировано ${reviews.length} отзывов`);
    }

    // Миграция логотипов
    const trustedByPath = path.join(dataDir, 'trusted-by.json');
    if (fs.existsSync(trustedByPath)) {
      console.log('Миграция логотипов...');
      const logos = JSON.parse(fs.readFileSync(trustedByPath, 'utf8'));
      
      const insertLogo = db.prepare(
        'INSERT INTO trusted_by (id, name, logo, `order`) VALUES (?, ?, ?, ?)'
      );

      const insertLogos = db.transaction((logos: any[]) => {
        for (const logo of logos) {
          insertLogo.run(
            logo.id,
            logo.name,
            logo.logo,
            logo.order || 0
          );
        }
      });

      insertLogos(logos);
      console.log(`✓ Мигрировано ${logos.length} логотипов`);
    }

    console.log('\n✓ Миграция завершена успешно!');
    console.log('База данных создана в: data/database.db');
    
  } catch (error) {
    console.error('Ошибка при миграции:', error);
    process.exit(1);
  }
}

migrateData();

