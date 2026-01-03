import jwt from 'jsonwebtoken';
import { NextApiRequest, NextApiResponse } from 'next';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'; // Измените в production!

export interface AuthToken {
  isAdmin: boolean;
  iat?: number;
  exp?: number;
}

export function generateToken(): string {
  return jwt.sign({ isAdmin: true }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthToken;
  } catch (error) {
    return null;
  }
}

export function getTokenFromRequest(req: NextApiRequest): string | null {
  // Проверяем cookies
  const cookieToken = req.cookies?.admin_token;
  if (cookieToken) {
    return cookieToken;
  }

  // Проверяем заголовок Authorization
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  return null;
}

export function requireAuth(
  req: NextApiRequest,
  res: NextApiResponse
): AuthToken | null {
  const token = getTokenFromRequest(req);
  
  if (!token) {
    res.status(401).json({ error: 'Требуется авторизация' });
    return null;
  }

  const decoded = verifyToken(token);
  
  if (!decoded || !decoded.isAdmin) {
    res.status(403).json({ error: 'Доступ запрещен' });
    return null;
  }

  return decoded;
}

export function checkPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

