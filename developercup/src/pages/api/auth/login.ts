import type { NextApiRequest, NextApiResponse } from 'next';
import { generateToken, checkPassword } from '@/lib/auth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Метод не поддерживается' });
  }

  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: 'Пароль обязателен' });
  }

  if (!checkPassword(password)) {
    return res.status(401).json({ error: 'Неверный пароль' });
  }

  const token = generateToken();

  // Устанавливаем cookie
  res.setHeader(
    'Set-Cookie',
    `admin_token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Strict`
  );

  return res.status(200).json({ success: true, token });
}

