import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  slug: string | null;
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      // Берем только первые 3 проекта для главной страницы
      setProjects(data.slice(0, 3));
    } catch (error) {
      console.error('Ошибка при загрузке проектов:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmoji = (title: string): string => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('чат') || lowerTitle.includes('ai') || lowerTitle.includes('психолог')) {
      return '🧠';
    }
    if (lowerTitle.includes('лендинг') || lowerTitle.includes('landing')) {
      return '🎮';
    }
    if (lowerTitle.includes('высоконагружен') || lowerTitle.includes('приложение')) {
      return '📊';
    }
    return '🚀';
  };

  if (loading) {
    return (
      <section className="bg-[#101342] py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="text-white">Загрузка проектов...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#101342] text-white py-24">
      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
        {/* Текстовая часть */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            🚀 Мы уже сделали
          </h2>
          <p className="text-gray-300 mb-4">
            Мы не просто пишем код — мы создаём продукты. Вот несколько свежих
            работ:
          </p>
        </motion.div>

        {/* Карточки */}
        <div className="flex flex-col gap-y-6">
          {projects.map((p, i) => {
            const projectUrl = p.slug ? `/projects/${p.slug}` : `/projects#project-${p.id}`;
            
            return (
              <Link key={p.id} href={projectUrl}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.2 }}
                  viewport={{ once: true }}
                  className="bg-[#1b1e4e] p-3 md:p-6 rounded-2xl border border-white/10 shadow-md hover:shadow-lg transition cursor-pointer hover:border-white/30"
                >
                  <div className="flex items-center gap-4 mb-2">
                    <div className="text-xl md:text-3xl">{getEmoji(p.title)}</div>
                    <h3 className="text-md md:text-lg font-semibold">{p.title}</h3>
                  </div>
                  <p className="text-gray-300 text-sm">{p.description}</p>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
