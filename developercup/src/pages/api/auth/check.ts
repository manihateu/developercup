import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '@/lib/auth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Метод не поддерживается' });
  }

  const auth = requireAuth(req, res);
  if (!auth) {
    return; // requireAuth уже отправил ответ
  }

  return res.status(200).json({ authorized: true });
}

