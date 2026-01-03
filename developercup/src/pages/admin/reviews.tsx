import * as React from 'react';
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import AdminGuard from '@/components/AdminGuard';
import AdminLayout from '@/components/AdminLayout';

interface Review {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string | null;
}

function AdminReviewsContent() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    content: '',
    rating: 5,
    avatar: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews');
      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error('Ошибка при загрузке отзывов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingReview) {
      // Обновление отзыва
      try {
        const response = await fetch(`/api/reviews/${editingReview.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            role: formData.role,
            content: formData.content,
            rating: formData.rating,
            avatar: formData.avatar || null,
          }),
        });

        if (response.ok) {
          fetchReviews();
          resetForm();
        } else {
          alert('Ошибка при обновлении отзыва');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при обновлении отзыва');
      }
    } else {
      // Создание нового отзыва
      try {
        const response = await fetch('/api/reviews', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            role: formData.role,
            content: formData.content,
            rating: formData.rating,
            avatar: formData.avatar || null,
          }),
        });

        if (response.ok) {
          fetchReviews();
          resetForm();
        } else {
          alert('Ошибка при создании отзыва');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при создании отзыва');
      }
    }
  };

  const handleEdit = (review: Review) => {
    setEditingReview(review);
    setFormData({
      name: review.name,
      role: review.role,
      content: review.content,
      rating: review.rating,
      avatar: review.avatar || '',
    });
    setPreviewAvatar(review.avatar || null);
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
        setFormData(prev => ({ ...prev, avatar: data.path }));
        setPreviewAvatar(data.path);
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
    if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      return;
    }

    try {
      const response = await fetch(`/api/reviews/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchReviews();
      } else {
        alert('Ошибка при удалении отзыва');
      }
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка при удалении отзыва');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      content: '',
      rating: 5,
      avatar: '',
    });
    setPreviewAvatar(null);
    setEditingReview(null);
    setShowForm(false);
  };

  if (loading) {
    return (
        <AdminLayout title="Отзывы">
          <div className="flex items-center justify-center h-64">
            <div className="text-2xl">Загрузка...</div>
          </div>
        </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Отзывы">
      <div className="mb-6">
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          + Добавить отзыв
        </button>
      </div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6 mb-8"
          >
            <h2 className="text-2xl font-semibold mb-4">
              {editingReview ? 'Редактировать отзыв' : 'Новый отзыв'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Имя</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Роль/Должность</label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                  placeholder="CEO, Стартапер, и т.д."
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Текст отзыва</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  rows={4}
                  className="w-full bg-[#312e81]/50 border border-purple-900/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Рейтинг (1-5)</label>
                <div className="flex items-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating })}
                      className={`p-2 rounded ${
                        formData.rating >= rating
                          ? 'bg-yellow-400 text-yellow-900'
                          : 'bg-purple-700 text-purple-300'
                      }`}
                    >
                      <StarIcon className="w-6 h-6" />
                    </button>
                  ))}
                  <span className="ml-2 text-purple-200">{formData.rating} / 5</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Аватар (опционально)</label>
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
                  {previewAvatar && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Предпросмотр:</p>
                      <div className="relative w-24 h-24 bg-[#312e81]/30 rounded-full overflow-hidden">
                        <img
                          src={previewAvatar}
                          alt="Avatar preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewAvatar(null);
                            setFormData(prev => ({ ...prev, avatar: '' }));
                          }}
                          className="absolute top-0 right-0 bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-full text-xs"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                  {formData.avatar && !previewAvatar && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-300 mb-2">Текущий аватар:</p>
                      <div className="w-24 h-24 bg-[#312e81]/30 rounded-full overflow-hidden">
                        <img
                          src={formData.avatar}
                          alt="Current avatar"
                          className="w-full h-full object-cover"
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
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {editingReview ? 'Сохранить' : 'Создать'}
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
          {reviews.map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl border border-purple-900/30 p-6"
            >
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <StarIcon
                      key={rating}
                      className={`w-5 h-5 ${
                        rating <= review.rating ? 'text-yellow-400' : 'text-purple-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-purple-100 mb-4 italic">"{review.content}"</p>
                <div className="flex items-center">
                  {review.avatar ? (
                    <img
                      src={review.avatar}
                      alt={review.name}
                      className="w-12 h-12 rounded-full mr-3"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mr-3 flex items-center justify-center text-xl">
                      {review.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold">{review.name}</h3>
                    <p className="text-sm text-purple-300">{review.role}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(review)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Редактировать
                </button>
                <button
                  onClick={() => handleDelete(review.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Удалить
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {reviews.length === 0 && (
          <div className="text-center py-12">
            <p className="text-purple-200 text-lg">Отзывов пока нет. Добавьте первый отзыв!</p>
          </div>
        )}
    </AdminLayout>
  );
}

export default function AdminReviews() {
  return (
    <AdminGuard>
      <AdminReviewsContent />
    </AdminGuard>
  );
}

