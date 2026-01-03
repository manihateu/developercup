import * as React from 'react';
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import AdminGuard from '@/components/AdminGuard';
import AdminLayout from '@/components/AdminLayout';

interface TrustedByLogo {
  id: number;
  name: string;
  logo: string;
  order: number;
}

function AdminTrustedByContent() {
  const [logos, setLogos] = useState<TrustedByLogo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLogo, setEditingLogo] = useState<TrustedByLogo | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    order: 1,
  });
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);

  useEffect(() => {
    fetchLogos();
  }, []);

  const fetchLogos = async () => {
    try {
      const response = await fetch('/api/trusted-by');
      const data = await response.json();
      setLogos(data);
    } catch (error) {
      console.error('Ошибка при загрузке логотипов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingLogo) {
      // Обновление логотипа
      try {
        const response = await fetch(`/api/trusted-by/${editingLogo.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            logo: formData.logo,
            order: formData.order,
          }),
        });

        if (response.ok) {
          fetchLogos();
          resetForm();
        } else {
          alert('Ошибка при обновлении логотипа');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при обновлении логотипа');
      }
    } else {
      // Создание нового логотипа
      try {
        const response = await fetch('/api/trusted-by', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            logo: formData.logo,
            order: formData.order,
          }),
        });

        if (response.ok) {
          fetchLogos();
          resetForm();
        } else {
          alert('Ошибка при создании логотипа');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при создании логотипа');
      }
    }
  };

  const handleEdit = (logo: TrustedByLogo) => {
    setEditingLogo(logo);
    setFormData({
      name: logo.name,
      logo: logo.logo,
      order: logo.order,
    });
    setPreviewLogo(logo.logo || null);
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Файл слишком большой. Максимальный размер: 10MB');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setFormData(prev => ({ ...prev, logo: data.path }));
        setPreviewLogo(data.path);
      } else {
        alert(data.error || 'Ошибка при загрузке файла');
      }
    } catch (error) {
      console.error('Ошибка при загрузке файла:', error);
      alert('Ошибка при загрузке файла');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот логотип?')) {
      return;
    }

    try {
      const response = await fetch(`/api/trusted-by/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchLogos();
      } else {
        alert('Ошибка при удалении логотипа');
      }
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка при удалении логотипа');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      logo: '',
      order: logos.length + 1,
    });
    setPreviewLogo(null);
    setEditingLogo(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <AdminLayout title="Нам доверяют">
        <div className="flex items-center justify-center h-64">
          <div className="text-2xl">Загрузка...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Нам доверяют">
      <div className="mb-6">
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          + Добавить логотип
        </button>
      </div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6 mb-8"
          >
            <h2 className="text-2xl font-semibold mb-4">
              {editingLogo ? 'Редактировать логотип' : 'Новый логотип'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название компании</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Название компании"
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Логотип</label>
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    required={!formData.logo}
                    className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 file:cursor-pointer disabled:opacity-50"
                  />
                  {uploading && (
                    <p className="text-sm text-purple-300">Загрузка...</p>
                  )}
                  {previewLogo && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Предпросмотр:</p>
                      <div className="relative flex items-center justify-center w-32 h-16 bg-white/10 rounded-lg">
                        <Image
                          src={previewLogo}
                          alt={formData.name || 'Preview'}
                          width={128}
                          height={64}
                          className="max-h-12 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewLogo(null);
                            setFormData(prev => ({ ...prev, logo: '' }));
                          }}
                          className="absolute top-0 right-0 bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-full text-xs"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                  {formData.logo && !previewLogo && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Текущий логотип:</p>
                      <div className="flex items-center justify-center w-32 h-16 bg-white/10 rounded-lg">
                        <Image
                          src={formData.logo}
                          alt={formData.name || 'Current'}
                          width={128}
                          height={64}
                          className="max-h-12 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-purple-400 mt-2">Максимальный размер: 10MB. Поддерживаемые форматы: JPG, PNG, GIF, WebP, SVG</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Порядок отображения</label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
                  min="1"
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-sm text-purple-300 mt-1">Чем меньше число, тем раньше отображается</p>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {editingLogo ? 'Сохранить' : 'Создать'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Отмена
                </button>
              </div>
            </form>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {logos.map((logo) => (
            <motion.div
              key={logo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6"
            >
              <div className="mb-4">
                <div className="flex items-center justify-center w-full h-24 bg-white/10 rounded-lg mb-4">
                  <Image
                    src={logo.logo}
                    alt={logo.name}
                    width={200}
                    height={100}
                    className="max-h-16 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
                <h3 className="text-xl font-semibold mb-2">{logo.name}</h3>
                <p className="text-sm text-purple-300 mb-1">Порядок: {logo.order}</p>
                <p className="text-xs text-purple-400 break-all">{logo.logo}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(logo)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Редактировать
                </button>
                <button
                  onClick={() => handleDelete(logo.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Удалить
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {logos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-purple-200 text-lg">Логотипов пока нет. Добавьте первый логотип!</p>
          </div>
        )}
    </AdminLayout>
  );
}

export default function AdminTrustedBy() {
  return (
    <AdminGuard>
      <AdminTrustedByContent />
    </AdminGuard>
  );
}

