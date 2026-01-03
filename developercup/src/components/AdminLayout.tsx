import { useRouter } from 'next/router';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  FolderKanban, 
  MessageSquare, 
  Building2, 
  LogOut,
  Home
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

export default function AdminLayout({ children, title }: AdminLayoutProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
  };

  const menuItems = [
    { href: '/admin', label: 'Главная', icon: LayoutDashboard },
    { href: '/admin/projects', label: 'Проекты', icon: FolderKanban },
    { href: '/admin/reviews', label: 'Отзывы', icon: MessageSquare },
    { href: '/admin/trusted-by', label: 'Нам доверяют', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white">
      {/* Боковое меню */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#1e1b4b]/90 backdrop-blur-sm border-r border-purple-900/30 z-50">
        <div className="p-6">
          <Link href="/admin" className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
              Админ-панель
            </h1>
          </Link>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname === item.href;
              
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-200 hover:bg-purple-900/30'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 pt-8 border-t border-purple-900/30">
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg text-purple-200 hover:bg-purple-900/30 transition-colors mb-4">
              <Home className="w-5 h-5" />
              <span className="font-medium">На сайт</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-300 hover:bg-red-900/30 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Выйти</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Основной контент */}
      <div className="ml-64">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
              {title}
            </h2>
          </motion.div>
          {children}
        </div>
      </div>
    </div>
  );
}

