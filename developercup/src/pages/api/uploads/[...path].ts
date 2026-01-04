import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

// Определяем путь к папке uploads
// В standalone режиме process.cwd() может указывать на другую директорию
const getUploadDir = () => {
  const cwd = process.cwd();
  // Проверяем разные возможные пути
  const possiblePaths = [
    path.join(cwd, 'public', 'uploads'),
    path.join(cwd, '..', 'public', 'uploads'),
    path.join(__dirname, '..', '..', '..', '..', 'public', 'uploads'),
  ];
  
  for (const uploadPath of possiblePaths) {
    if (fs.existsSync(uploadPath)) {
      return uploadPath;
    }
  }
  
  // Если ничего не найдено, возвращаем стандартный путь
  return path.join(cwd, 'public', 'uploads');
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Метод не поддерживается' });
  }

  try {
    const { path: filePath } = req.query;
    
    if (!filePath || !Array.isArray(filePath)) {
      return res.status(400).json({ error: 'Неверный путь к файлу' });
    }

    // Безопасно формируем путь к файлу
    const fileName = path.basename(filePath.join('/'));
    const uploadDir = getUploadDir();
    const fileFullPath = path.join(uploadDir, fileName);

    // Проверяем, что файл находится в папке uploads (защита от path traversal)
    const resolvedPath = path.resolve(fileFullPath);
    const resolvedUploadDir = path.resolve(uploadDir);
    
    if (!resolvedPath.startsWith(resolvedUploadDir)) {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    // Проверяем существование файла
    if (!fs.existsSync(fileFullPath)) {
      console.error(`Файл не найден: ${fileFullPath}, uploadDir: ${uploadDir}, cwd: ${process.cwd()}`);
      return res.status(404).json({ error: 'Файл не найден' });
    }

    // Определяем MIME-тип на основе расширения
    const ext = path.extname(fileName).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';

    // Читаем и отдаем файл
    const fileBuffer = fs.readFileSync(fileFullPath);
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', fileBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    
    return res.status(200).send(fileBuffer);
  } catch (error: any) {
    console.error('Ошибка при чтении файла:', error);
    return res.status(500).json({ error: 'Ошибка при чтении файла' });
  }
}

