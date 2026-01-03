import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/lib/db';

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
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Метод не поддерживается' });
  }

  const { slug } = req.query;

  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: 'Slug обязателен' });
  }

  try {
    const project = db
      .prepare('SELECT * FROM projects WHERE slug = ?')
      .get(slug) as ProjectRow | undefined;

    if (!project) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    const formattedProject: Project = {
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
    };

    return res.status(200).json(formattedProject);
  } catch (error) {
    console.error('Error reading project:', error);
    return res.status(500).json({ error: 'Ошибка при чтении проекта' });
  }
}

