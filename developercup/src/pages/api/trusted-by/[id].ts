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
  const { id } = req.query;
  const logoId = parseInt(id as string, 10);

  if (isNaN(logoId)) {
    return res.status(400).json({ error: 'Неверный ID логотипа' });
  }

  if (req.method === 'PUT') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { name, logo, order } = req.body;

      if (!name || !logo) {
        return res.status(400).json({ error: 'Название и URL логотипа обязательны' });
      }

      const existingLogo = db
        .prepare('SELECT * FROM trusted_by WHERE id = ?')
        .get(logoId) as any;

      if (!existingLogo) {
        return res.status(404).json({ error: 'Логотип не найден' });
      }

      db.prepare(
        'UPDATE trusted_by SET name = ?, logo = ?, `order` = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(
        name,
        logo,
        order !== undefined ? order : existingLogo.order,
        logoId
      );

      const updatedLogo = db
        .prepare('SELECT * FROM trusted_by WHERE id = ?')
        .get(logoId) as any;

      const formattedLogo: TrustedByLogo = {
        id: updatedLogo.id,
        name: updatedLogo.name,
        logo: updatedLogo.logo,
        order: updatedLogo.order,
      };

      return res.status(200).json(formattedLogo);
    } catch (error) {
      console.error('Error updating logo:', error);
      return res.status(500).json({ error: 'Ошибка при обновлении логотипа' });
    }
  }

  if (req.method === 'DELETE') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const existingLogo = db
        .prepare('SELECT * FROM trusted_by WHERE id = ?')
        .get(logoId) as any;

      if (!existingLogo) {
        return res.status(404).json({ error: 'Логотип не найден' });
      }

      db.prepare('DELETE FROM trusted_by WHERE id = ?').run(logoId);

      return res.status(200).json({ message: 'Логотип удален' });
    } catch (error) {
      console.error('Error deleting logo:', error);
      return res.status(500).json({ error: 'Ошибка при удалении логотипа' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
