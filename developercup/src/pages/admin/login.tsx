import * as React from 'react';
import { motion } from "framer-motion";
import { useState } from 'react';
import { useRouter } from 'next/router';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Перенаправляем на админ-панель проектов
        router.push('/admin/projects');
      } else {
        setError(data.error || 'Ошибка при входе');
      }
    } catch (error) {
      console.error('Ошибка:', error);
      setError('Ошибка при подключении к серверу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen flex items-center justify-center py-12 px-4"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-8 w-full max-w-md"
      >
        <h1 className="text-3xl font-bold mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
          Вход в админ-панель
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Введите пароль"
            />
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-medium transition-colors"
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <p className="text-sm text-purple-300 mt-6 text-center">
          По умолчанию пароль: <code className="bg-purple-900/50 px-2 py-1 rounded">admin123</code>
          <br />
          <span className="text-xs text-purple-400">Измените его через переменную окружения ADMIN_PASSWORD</span>
        </p>
      </motion.div>
    </motion.div>
  );
}

