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
  if (req.method === 'GET') {
    try {
      const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all() as any[];
      
      const formattedReviews: Review[] = reviews.map(review => ({
        id: review.id,
        name: review.name,
        role: review.role,
        content: review.content,
        rating: review.rating,
        avatar: review.avatar,
      }));

      return res.status(200).json(formattedReviews);
    } catch (error) {
      console.error('Error reading reviews:', error);
      return res.status(500).json({ error: 'Ошибка при чтении отзывов' });
    }
  }

  if (req.method === 'POST') {
    const auth = requireAuth(req, res);
    if (!auth) return;

    try {
      const { name, role, content, rating, avatar } = req.body;

      if (!name || !role || !content) {
        return res.status(400).json({ error: 'Имя, роль и содержание обязательны' });
      }

      const result = db
        .prepare('INSERT INTO reviews (name, role, content, rating, avatar, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(
          name,
          role,
          content,
          rating || 5,
          avatar || null
        );

      const newReview = db
        .prepare('SELECT * FROM reviews WHERE id = ?')
        .get(result.lastInsertRowid) as any;

      const formattedReview: Review = {
        id: newReview.id,
        name: newReview.name,
        role: newReview.role,
        content: newReview.content,
        rating: newReview.rating,
        avatar: newReview.avatar,
      };

      return res.status(201).json(formattedReview);
    } catch (error) {
      console.error('Error creating review:', error);
      return res.status(500).json({ error: 'Ошибка при создании отзыва' });
    }
  }

  return res.status(405).json({ error: 'Метод не поддерживается' });
}
