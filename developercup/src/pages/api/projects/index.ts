import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/lib/db';
import { requireAuth } from '@/lib/auth';

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  slug: string | null;
  content: string | null;
  technologies: string[] | null;
  demo_url: string | null;
  github_url: string | null;
  client: string | null;
  year: number | null;
}

interface ProjectRow {
  id: number;
  title: string;
  description: string;
  tags: string;
  image: string | null;
  slug: string | null;
  content: string | null;
  technologies: string | null;
  demo_url: string | null;
  github_url: string | null;
  client: string | null;
  year: number | null;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const projects = db.prepare('SELECT * FROM projects ORDER BY id DESC').all() as ProjectRow[];
      
      // Преобразуем tags из строки в массив
      const formattedProjects: Project[] = projects.map(project => ({
        id: project.id,
        title: project.title,
        description: project.description,
        tags: JSON.parse(project.tags || '[]'),
        image: project.image,
        slug: project.slug,
        content: project.content,
        technologies: project.technologies ? JSON.parse(project.technologies) : null,
        demo_url: project.demo_url,
        github_url: project.github_url,
        client: project.client,
        year: project.year,
      }));

      return res.status(200).json(formattedProjects);
    } catch (error) {
      console.error('Error reading projects:', error);
      return res.status(500).json({ error: 'Ошибка при чтении проектов' });
    }
  }

  if (req.method === 'POST') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { title, description, tags, image, slug, content, technologies, demo_url, github_url, client, year } = req.body;

      if (!title || !description) {
        return res.status(400).json({ error: 'Название и описание обязательны' });
      }

      // Генерируем slug из title, если не указан
      let projectSlug = slug;
      if (!projectSlug && title) {
        projectSlug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      const result = db
        .prepare('INSERT INTO projects (title, description, tags, image, slug, content, technologies, demo_url, github_url, client, year, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(
          title,
          description,
          JSON.stringify(tags || []),
          image || null,
          projectSlug || null,
          content || null,
          technologies ? JSON.stringify(technologies) : null,
          demo_url || null,
          github_url || null,
          client || null,
          year || null
        );

      const newProject = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(result.lastInsertRowid) as ProjectRow;

      const formattedProject: Project = {
        id: newProject.id,
        title: newProject.title,
        description: newProject.description,
        tags: JSON.parse(newProject.tags || '[]'),
        image: newProject.image,
        slug: newProject.slug,
        content: newProject.content,
        technologies: newProject.technologies ? JSON.parse(newProject.technologies) : null,
        demo_url: newProject.demo_url,
        github_url: newProject.github_url,
        client: newProject.client,
        year: newProject.year,
      };

      return res.status(201).json(formattedProject);
    } catch (error) {
      console.error('Error creating project:', error);
      return res.status(500).json({ error: 'Ошибка при создании проекта' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
