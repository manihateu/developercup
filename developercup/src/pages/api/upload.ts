import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { requireAuth } from '@/lib/auth';

// Отключаем парсинг body по умолчанию
export const config = {
  api: {
    bodyParser: false,
  },
};

const uploadDir = path.join(process.cwd(), 'public', 'uploads');

// Создаем директорию, если её нет
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Проверяем авторизацию
  const auth = requireAuth(req, res);
  if (!auth) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Метод не поддерживается' });
  }

  try {
    const form = formidable({
      uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
      filter: ({ name, originalFilename, mimetype }) => {
        // Разрешаем только изображения
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        return allowedTypes.includes(mimetype || '');
      },
    });

    const [fields, files] = await form.parse(req);

    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    
    if (!file) {
      return res.status(400).json({ error: 'Файл не был загружен' });
    }

    // Генерируем уникальное имя файла
    const timestamp = Date.now();
    const originalName = file.originalFilename || 'image';
    const ext = path.extname(originalName);
    const baseName = path.basename(originalName, ext);
    const uniqueName = `${baseName}-${timestamp}${ext}`;
    const newPath = path.join(uploadDir, uniqueName);

    // Переименовываем файл
    fs.renameSync(file.filepath, newPath);

    // Возвращаем путь относительно public
    const publicPath = `/uploads/${uniqueName}`;

    return res.status(200).json({ 
      success: true, 
      path: publicPath,
      filename: uniqueName
    });
  } catch (error: any) {
    console.error('Ошибка при загрузке файла:', error);
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Файл слишком большой. Максимальный размер: 10MB' });
    }
    
    if (error.message?.includes('mimetype')) {
      return res.status(400).json({ error: 'Неподдерживаемый тип файла. Разрешены только изображения' });
    }

    return res.status(500).json({ error: 'Ошибка при загрузке файла' });
  }
}

