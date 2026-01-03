import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/lib/db';
import { requireAuth } from '@/lib/auth';

interface Review {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string | null;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const reviewId = parseInt(id as string, 10);

  if (isNaN(reviewId)) {
    return res.status(400).json({ error: 'Неверный ID отзыва' });
  }

  if (req.method === 'PUT') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { name, role, content, rating, avatar } = req.body;

      if (!name || !role || !content) {
        return res.status(400).json({ error: 'Имя, роль и содержание обязательны' });
      }

      const existingReview = db
        .prepare('SELECT * FROM reviews WHERE id = ?')
        .get(reviewId) as any;

      if (!existingReview) {
        return res.status(404).json({ error: 'Отзыв не найден' });
      }

      db.prepare(
        'UPDATE reviews SET name = ?, role = ?, content = ?, rating = ?, avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(
        name,
        role,
        content,
        rating || 5,
        avatar || null,
        reviewId
      );

      const updatedReview = db
        .prepare('SELECT * FROM reviews WHERE id = ?')
        .get(reviewId) as any;

      const formattedReview: Review = {
        id: updatedReview.id,
        name: updatedReview.name,
        role: updatedReview.role,
        content: updatedReview.content,
        rating: updatedReview.rating,
        avatar: updatedReview.avatar,
      };

      return res.status(200).json(formattedReview);
    } catch (error) {
      console.error('Error updating review:', error);
      return res.status(500).json({ error: 'Ошибка при обновлении отзыва' });
    }
  }

  if (req.method === 'DELETE') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const existingReview = db
        .prepare('SELECT * FROM reviews WHERE id = ?')
        .get(reviewId) as any;

      if (!existingReview) {
        return res.status(404).json({ error: 'Отзыв не найден' });
      }

      db.prepare('DELETE FROM reviews WHERE id = ?').run(reviewId);

      return res.status(200).json({ message: 'Отзыв удален' });
    } catch (error) {
      console.error('Error deleting review:', error);
      return res.status(500).json({ error: 'Ошибка при удалении отзыва' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
