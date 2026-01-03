import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/lib/db';
import { requireAuth } from '@/lib/auth';

interface TrustedByLogo {
  id: number;
  name: string;
  logo: string;
  order: number;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const logos = db
        .prepare('SELECT * FROM trusted_by ORDER BY `order` ASC, id ASC')
        .all() as any[];

      const formattedLogos: TrustedByLogo[] = logos.map(logo => ({
        id: logo.id,
        name: logo.name,
        logo: logo.logo,
        order: logo.order,
      }));

      return res.status(200).json(formattedLogos);
    } catch (error) {
      console.error('Error reading logos:', error);
      return res.status(500).json({ error: 'Ошибка при чтении логотипов' });
    }
  }

  if (req.method === 'POST') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { name, logo, order } = req.body;

      if (!name || !logo) {
        return res.status(400).json({ error: 'Название и URL логотипа обязательны' });
      }

      const maxOrder = db
        .prepare('SELECT MAX(`order`) as maxOrder FROM trusted_by')
        .get() as any;

      const result = db
        .prepare('INSERT INTO trusted_by (name, logo, `order`, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)')
        .run(
          name,
          logo,
          order !== undefined ? order : (maxOrder?.maxOrder || 0) + 1
        );

      const newLogo = db
        .prepare('SELECT * FROM trusted_by WHERE id = ?')
        .get(result.lastInsertRowid) as any;

      const formattedLogo: TrustedByLogo = {
        id: newLogo.id,
        name: newLogo.name,
        logo: newLogo.logo,
        order: newLogo.order,
      };

      return res.status(201).json(formattedLogo);
    } catch (error) {
      console.error('Error creating logo:', error);
      return res.status(500).json({ error: 'Ошибка при создании логотипа' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
