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
  const { id } = req.query;
  const projectId = parseInt(id as string, 10);

  if (isNaN(projectId)) {
    return res.status(400).json({ error: 'Неверный ID проекта' });
  }

  if (req.method === 'PUT') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { title, description, tags, image, slug, content, technologies, demo_url, github_url, client, year } = req.body;

      if (!title || !description) {
        return res.status(400).json({ error: 'Название и описание обязательны' });
      }

      const existingProject = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(projectId) as ProjectRow | undefined;

      if (!existingProject) {
        return res.status(404).json({ error: 'Проект не найден' });
      }

      // Генерируем slug из title, если не указан
      let projectSlug = slug;
      if (!projectSlug && title) {
        projectSlug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      db.prepare(
        'UPDATE projects SET title = ?, description = ?, tags = ?, image = ?, slug = ?, content = ?, technologies = ?, demo_url = ?, github_url = ?, client = ?, year = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(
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
        year || null,
        projectId
      );

      const updatedProject = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(projectId) as ProjectRow;

      const formattedProject: Project = {
        id: updatedProject.id,
        title: updatedProject.title,
        description: updatedProject.description,
        tags: JSON.parse(updatedProject.tags || '[]'),
        image: updatedProject.image,
        slug: updatedProject.slug,
        content: updatedProject.content,
        technologies: updatedProject.technologies ? JSON.parse(updatedProject.technologies) : null,
        demo_url: updatedProject.demo_url,
        github_url: updatedProject.github_url,
        client: updatedProject.client,
        year: updatedProject.year,
      };

      return res.status(200).json(formattedProject);
    } catch (error) {
      console.error('Error updating project:', error);
      return res.status(500).json({ error: 'Ошибка при обновлении проекта' });
    }
  }

  if (req.method === 'DELETE') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const existingProject = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(projectId) as ProjectRow | undefined;

      if (!existingProject) {
        return res.status(404).json({ error: 'Проект не найден' });
      }

      db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);

      return res.status(200).json({ message: 'Проект удален' });
    } catch (error) {
      console.error('Error deleting project:', error);
      return res.status(500).json({ error: 'Ошибка при удалении проекта' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
