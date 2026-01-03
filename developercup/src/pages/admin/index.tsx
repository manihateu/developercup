import * as React from 'react';
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminGuard from '@/components/AdminGuard';
import AdminLayout from '@/components/AdminLayout';
import { FolderKanban, MessageSquare, Building2, TrendingUp } from 'lucide-react';
import Link from 'next/link';

interface Stats {
  projects: number;
  reviews: number;
  logos: number;
}

function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({ projects: 0, reviews: 0, logos: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [projectsRes, reviewsRes, logosRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/reviews'),
        fetch('/api/trusted-by'),
      ]);

      const projects = await projectsRes.json();
      const reviews = await reviewsRes.json();
      const logos = await logosRes.json();

      setStats({
        projects: projects.length,
        reviews: reviews.length,
        logos: logos.length,
      });
    } catch (error) {
      console.error('Ошибка при загрузке статистики:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Проекты',
      value: stats.projects,
      icon: FolderKanban,
      href: '/admin/projects',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Отзывы',
      value: stats.reviews,
      icon: MessageSquare,
      href: '/admin/reviews',
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: 'Логотипы',
      value: stats.logos,
      icon: Building2,
      href: '/admin/trusted-by',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  if (loading) {
    return (
      <AdminLayout title="Главная">
        <div className="flex items-center justify-center h-64">
          <div className="text-2xl">Загрузка...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Главная">
      <div className="space-y-8">
        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Link key={card.href} href={card.href}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6 cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold mb-1">{card.value}</h3>
                  <p className="text-purple-300">{card.title}</p>
                </motion.div>
              </Link>
            );
          })}
        </div>

        {/* Быстрые действия */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6"
        >
          <h3 className="text-2xl font-semibold mb-4">Быстрые действия</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/admin/projects">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                + Добавить проект
              </motion.button>
            </Link>
            <Link href="/admin/reviews">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                + Добавить отзыв
              </motion.button>
            </Link>
            <Link href="/admin/trusted-by">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                + Добавить логотип
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Информация */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6"
        >
          <h3 className="text-2xl font-semibold mb-4">Информация</h3>
          <div className="space-y-3 text-purple-200">
            <p>Добро пожаловать в админ-панель!</p>
            <p className="text-sm text-purple-400">
              Используйте боковое меню для навигации между разделами.
            </p>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}

