import * as React from 'react';
import { motion } from "framer-motion";
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { ArrowLeft, ExternalLink, Github, Calendar, User, Code } from 'lucide-react';
import Link from 'next/link';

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

export default function ProjectPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      fetchProject();
    }
  }, [slug]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/slug/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        setError('Проект не найден');
      }
    } catch (error) {
      console.error('Ошибка при загрузке проекта:', error);
      setError('Ошибка при загрузке проекта');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen flex items-center justify-center"
      >
        <div className="text-2xl">Загрузка проекта...</div>
      </motion.div>
    );
  }

  if (error || !project) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen flex items-center justify-center"
      >
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Проект не найден</h1>
          <p className="text-purple-200 mb-6">{error || 'Проект с таким адресом не существует'}</p>
          <Link href="/projects">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Вернуться к проектам
            </motion.button>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen"
    >
      {/* Кнопка назад */}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Заголовок */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
            {project.title}
          </h1>
          <p className="text-xl text-purple-200 mb-6">{project.description}</p>

          {/* Мета-информация */}
          <div className="flex flex-wrap gap-6 mb-6">
            {project.year && (
              <div className="flex items-center gap-2 text-purple-300">
                <Calendar className="w-5 h-5" />
                <span>{project.year}</span>
              </div>
            )}
            {project.client && (
              <div className="flex items-center gap-2 text-purple-300">
                <User className="w-5 h-5" />
                <span>{project.client}</span>
              </div>
            )}
          </div>

          {/* Теги */}
          <div className="flex flex-wrap gap-2 mb-8">
            {project.tags.map((tag, index) => (
              <motion.span
                key={index}
                initial={{ scale: 0.9, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="text-sm bg-purple-900/50 text-purple-200 px-4 py-2 rounded-full"
              >
                {tag}
              </motion.span>
            ))}
          </div>

          {/* Ссылки */}
          {(project.demo_url || project.github_url) && (
            <div className="flex gap-4 mb-8">
              {project.demo_url && (
                <motion.a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  <ExternalLink className="w-5 h-5" />
                  Демо
                </motion.a>
              )}
              {project.github_url && (
                <motion.a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  <Github className="w-5 h-5" />
                  GitHub
                </motion.a>
              )}
            </div>
          )}
        </motion.div>

        {/* Изображение */}
        {project.image && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12 rounded-2xl overflow-hidden"
          >
            <div className="relative w-full h-96 md:h-[500px]">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          </motion.div>
        )}

        {/* Контент */}
        <div className="">
          {/* Основной контент */}
          <div className="">
            {project.content ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-8 mb-8"
              >
                <h2 className="text-3xl font-bold mb-6">О проекте</h2>
                <div 
                  className="prose prose-invert prose-purple max-w-none text-purple-100"
                  dangerouslySetInnerHTML={{ __html: project.content.replace(/\n/g, '<br />') }}
                />
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-8 mb-8"
              >
                <h2 className="text-3xl font-bold mb-6">О проекте</h2>
                <p className="text-purple-200 text-lg leading-relaxed">
                  {project.description}
                </p>
                <p className="text-purple-300 mt-4">
                  Подробная информация о проекте будет добавлена позже.
                </p>
              </motion.div>
            )}
          </div>

          
        </div>
      </div>
    </motion.div>
  );
}

