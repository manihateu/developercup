import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Stars } from "@/components/site/Stars";

type Review = {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string | null;
};

type FormState = {
  name: string;
  role: string;
  content: string;
  rating: string;
  avatar: string;
};

const EMPTY: FormState = { name: "", role: "", content: "", rating: "5", avatar: "" };

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editing, setEditing] = useState<Review | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/reviews");
      const data = await response.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setError("Не удалось загрузить отзывы");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setFormOpen(true);
  }

  function openEdit(review: Review) {
    setEditing(review);
    setForm({
      name: review.name,
      role: review.role,
      content: review.content,
      rating: String(review.rating),
      avatar: review.avatar ?? "",
    });
    setError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setError("");
  }

  async function uploadAvatar(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки");
      setForm((current) => ({ ...current, avatar: data.path }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Ошибка загрузки");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      content: form.content.trim(),
      rating: Number(form.rating),
      avatar: form.avatar.trim() || null,
    };
    try {
      const response = await fetch(
        editing ? "/api/reviews/" + editing.id : "/api/reviews",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Не удалось сохранить отзыв");
      await load();
      closeForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Не удалось сохранить отзыв");
    } finally {
      setSaving(false);
    }
  }

  async function remove(review: Review) {
    if (!window.confirm("Удалить отзыв «" + review.name + "»?")) return;
    try {
      const response = await fetch("/api/reviews/" + review.id, { method: "DELETE" });
      if (!response.ok) throw new Error("Не удалось удалить отзыв");
      setReviews((current) => current.filter((item) => item.id !== review.id));
    } catch {
      setError("Не удалось удалить отзыв");
    }
  }

  return (
    <AdminGuard>
      <AdminLayout
        title="Отзывы"
        description="Тексты и оценки клиентов, которые видны на сайте."
        active="reviews"
        actions={
          <button type="button" className="btn btn--primary btn--small" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Новый отзыв
          </button>
        }
      >
        {error && !formOpen && (
          <div className="admin-error" role="alert">
            {error}
          </div>
        )}

        {formOpen && (
          <section className="admin-form-card">
            <div className="admin-card__head">
              <div>
                <h2>{editing ? "Изменить отзыв" : "Новый отзыв"}</h2>
                <p>Публикуется без правок — проверьте текст перед сохранением.</p>
              </div>
              <button type="button" className="icon-btn" onClick={closeForm} aria-label="Закрыть форму">
                <X aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="review-name">Имя</label>
                  <input
                    id="review-name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="review-role">Роль или компания</label>
                  <input
                    id="review-role"
                    value={form.role}
                    onChange={(event) => setForm({ ...form, role: event.target.value })}
                    required
                  />
                </div>
                <div className="field field--wide">
                  <label htmlFor="review-content">Текст отзыва</label>
                  <textarea
                    id="review-content"
                    rows={5}
                    value={form.content}
                    onChange={(event) => setForm({ ...form, content: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="review-rating">Оценка</label>
                  <select
                    id="review-rating"
                    value={form.rating}
                    onChange={(event) => setForm({ ...form, rating: event.target.value })}
                  >
                    <option value="5">5</option>
                    <option value="4">4</option>
                    <option value="3">3</option>
                    <option value="2">2</option>
                    <option value="1">1</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="review-avatar">Фото</label>
                  <div className="upload-row">
                    <input
                      id="review-avatar"
                      value={form.avatar}
                      onChange={(event) => setForm({ ...form, avatar: event.target.value })}
                      placeholder="/uploads/avatar.png"
                    />
                    <label className="btn btn--ghost btn--small upload-label">
                      <Upload size={14} aria-hidden="true" />
                      {uploading ? "Загрузка" : "Файл"}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) uploadAvatar(file);
                        }}
                      />
                    </label>
                  </div>
                  {form.avatar && (
                    <div className="upload-preview upload-preview--avatar">
                      <img src={form.avatar} alt="Фото автора отзыва" />
                    </div>
                  )}
                </div>
              </div>
              {error && (
                <div className="admin-error" role="alert">
                  {error}
                </div>
              )}
              <div className="admin-form-actions">
                <button type="button" className="btn btn--ghost btn--small" onClick={closeForm}>
                  Отмена
                </button>
                <button type="submit" className="btn btn--primary btn--small" disabled={saving || uploading}>
                  {saving ? "Сохраняем" : editing ? "Сохранить" : "Опубликовать"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Все отзывы</h2>
              <p>{reviews.length ? reviews.length + " записей" : "Пока пусто"}</p>
            </div>
          </div>
          {loading ? (
            <div className="admin-list">
              {[0, 1].map((item) => (
                <div className="admin-list__row" key={item}>
                  <span className="skeleton" style={{ width: 40, height: 40, borderRadius: 999 }} />
                  <span className="skeleton" style={{ width: "60%", height: 14 }} />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="empty-state">Добавьте первый отзыв — он появится на главной.</div>
          ) : (
            <div className="admin-review-list">
              {reviews.map((review) => (
                <article className="admin-review" key={review.id}>
                  <div className="admin-review__body">
                    <Stars rating={review.rating} />
                    <p>{review.content}</p>
                    <div className="admin-review__author">
                      {review.avatar ? (
                        <img src={review.avatar} alt="" className="admin-review__avatar" />
                      ) : (
                        <span className="admin-review__avatar admin-review__avatar--empty">
                          {review.name.charAt(0)}
                        </span>
                      )}
                      <span>
                        <b>{review.name}</b>
                        {review.role}
                      </span>
                    </div>
                  </div>
                  <div className="admin-row__actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(review)}
                      aria-label="Изменить"
                    >
                      <Pencil aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => remove(review)}
                      aria-label="Удалить"
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </AdminLayout>
    </AdminGuard>
  );
}
