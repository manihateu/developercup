import * as React from 'react';
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';
import AdminGuard from '@/components/AdminGuard';
import AdminLayout from '@/components/AdminLayout';

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  slug: string | null;
}

function AdminProjectsContent() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    image: '',
    slug: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Ошибка при загрузке проектов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);

    if (editingProject) {
      // Обновление проекта
      try {
        const response = await fetch(`/api/projects/${editingProject.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            tags: tagsArray,
            image: formData.image || null,
            slug: formData.slug || null,
          }),
        });

        if (response.ok) {
          fetchProjects();
          resetForm();
        } else {
          alert('Ошибка при обновлении проекта');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при обновлении проекта');
      }
    } else {
      // Создание нового проекта
      try {
        const response = await fetch('/api/projects', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            tags: tagsArray,
            image: formData.image || null,
            slug: formData.slug || null,
          }),
        });

        if (response.ok) {
          fetchProjects();
          resetForm();
        } else {
          alert('Ошибка при создании проекта');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при создании проекта');
      }
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      tags: project.tags.join(', '),
      image: project.image || '',
      slug: project.slug || '',
    });
    setPreviewImage(project.image || null);
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Проверяем тип файла
    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение');
      return;
    }

    // Проверяем размер (10MB)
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
        setFormData(prev => ({ ...prev, image: data.path }));
        setPreviewImage(data.path);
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
    if (!confirm('Вы уверены, что хотите удалить этот проект?')) {
      return;
    }

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchProjects();
      } else {
        alert('Ошибка при удалении проекта');
      }
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка при удалении проекта');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      tags: '',
      image: '',
      slug: '',
    });
    setPreviewImage(null);
    setEditingProject(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <AdminLayout title="Проекты">
        <div className="flex items-center justify-center h-64">
          <div className="text-2xl">Загрузка...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Проекты">
      <div className="mb-6">
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          + Добавить проект
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6 mb-8"
        >
            <h2 className="text-2xl font-semibold mb-4">
              {editingProject ? 'Редактировать проект' : 'Новый проект'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Описание</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Теги (через запятую)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Next.js, React, TypeScript"
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Изображение</label>
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 file:cursor-pointer disabled:opacity-50"
                  />
                  {uploading && (
                    <p className="text-sm text-purple-300">Загрузка...</p>
                  )}
                  {previewImage && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Предпросмотр:</p>
                      <div className="relative w-full h-48 bg-[#312e81]/30 rounded-lg overflow-hidden">
                        <img
                          src={previewImage}
                          alt="Preview"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewImage(null);
                            setFormData(prev => ({ ...prev, image: '' }));
                          }}
                          className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  )}
                  {formData.image && !previewImage && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Текущее изображение:</p>
                      <div className="relative w-full h-48 bg-[#312e81]/30 rounded-lg overflow-hidden">
                        <img
                          src={formData.image}
                          alt="Current"
                          className="w-full h-full object-contain"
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
                <label className="block text-sm font-medium mb-2">URL путь (slug)</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="my-project (автоматически из названия, если не указан)"
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-purple-300 mt-1">Используется для создания URL: /projects/your-slug</p>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {editingProject ? 'Сохранить' : 'Создать'}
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
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6"
            >
              <div className="mb-4">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-48 object-cover rounded-xl mb-4"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-purple-900/50 to-pink-800/50 rounded-xl mb-4 flex items-center justify-center">
                    <div className="text-5xl">📊</div>
                  </div>
                )}
                <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                <p className="text-purple-100 text-sm mb-4">{project.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="text-xs bg-purple-900/50 text-purple-200 px-2 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(project)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Редактировать
                </button>
                <button
                  onClick={() => handleDelete(project.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Удалить
                </button>
              </div>
            </motion.div>
          ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-purple-200 text-lg">Проектов пока нет. Добавьте первый проект!</p>
        </div>
      )}
    </AdminLayout>
  );
}

export default function AdminProjects() {
  return (
    <AdminGuard>
      <AdminProjectsContent />
    </AdminGuard>
  );
}

