import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";

type Project = {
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
};

type FormState = {
  title: string;
  description: string;
  tags: string;
  image: string;
  slug: string;
  content: string;
  technologies: string;
  demo_url: string;
  github_url: string;
  client: string;
  year: string;
};

const EMPTY: FormState = {
  title: "",
  description: "",
  tags: "",
  image: "",
  slug: "",
  content: "",
  technologies: "",
  demo_url: "",
  github_url: "",
  client: "",
  year: "",
};

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toForm(project: Project): FormState {
  return {
    title: project.title,
    description: project.description,
    tags: project.tags.join(", "),
    image: project.image ?? "",
    slug: project.slug ?? "",
    content: project.content ?? "",
    technologies: (project.technologies ?? []).join(", "),
    demo_url: project.demo_url ?? "",
    github_url: project.github_url ?? "",
    client: project.client ?? "",
    year: project.year ? String(project.year) : "",
  };
}

export default function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editing, setEditing] = useState<Project | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch {
      setError("Не удалось загрузить проекты");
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

  function openEdit(project: Project) {
    setEditing(project);
    setForm(toForm(project));
    setError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setError("");
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки");
      setForm((current) => ({ ...current, image: data.path }));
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
      title: form.title.trim(),
      description: form.description.trim(),
      tags: splitList(form.tags),
      image: form.image.trim() || null,
      slug: form.slug.trim() || undefined,
      content: form.content.trim() || null,
      technologies: form.technologies.trim() ? splitList(form.technologies) : null,
      demo_url: form.demo_url.trim() || null,
      github_url: form.github_url.trim() || null,
      client: form.client.trim() || null,
      year: form.year.trim() ? Number(form.year) : null,
    };

    try {
      const response = await fetch(
        editing ? "/api/projects/" + editing.id : "/api/projects",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Не удалось сохранить проект");
      await load();
      closeForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Не удалось сохранить проект");
    } finally {
      setSaving(false);
    }
  }

  async function remove(project: Project) {
    if (!window.confirm("Удалить проект «" + project.title + "»?")) return;
    try {
      const response = await fetch("/api/projects/" + project.id, { method: "DELETE" });
      if (!response.ok) throw new Error("Не удалось удалить проект");
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch {
      setError("Не удалось удалить проект");
    }
  }

  return (
    <AdminGuard>
      <AdminLayout
        title="Проекты"
        description="Карточки работ на главной странице и в портфолио."
        active="projects"
        actions={
          <button type="button" className="btn btn--primary btn--small" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Новый проект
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
                <h2>{editing ? "Изменить проект" : "Новый проект"}</h2>
                <p>
                  {editing
                    ? "Правки появятся на сайте после сохранения."
                    : "Заполните основные поля — остальное можно добавить позже."}
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={closeForm} aria-label="Закрыть форму">
                <X aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="field field--wide">
                  <label htmlFor="project-title">Название</label>
                  <input
                    id="project-title"
                    value={form.title}
                    onChange={(event) => setForm({ ...form, title: event.target.value })}
                    required
                  />
                </div>
                <div className="field field--wide">
                  <label htmlFor="project-description">Короткое описание</label>
                  <textarea
                    id="project-description"
                    rows={3}
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="project-tags">Теги</label>
                  <input
                    id="project-tags"
                    placeholder="Next.js, Strapi, Дизайн"
                    value={form.tags}
                    onChange={(event) => setForm({ ...form, tags: event.target.value })}
                  />
                  <span className="field__hint">Через запятую</span>
                </div>
                <div className="field">
                  <label htmlFor="project-slug">Адрес страницы</label>
                  <input
                    id="project-slug"
                    placeholder="rimsol"
                    value={form.slug}
                    onChange={(event) => setForm({ ...form, slug: event.target.value })}
                  />
                  <span className="field__hint">Оставьте пустым — сгенерируется из названия</span>
                </div>
                <div className="field field--wide">
                  <label htmlFor="project-content">Описание проекта</label>
                  <textarea
                    id="project-content"
                    rows={6}
                    value={form.content}
                    onChange={(event) => setForm({ ...form, content: event.target.value })}
                    placeholder="Задача, решение, результат. Абзацы разделяйте переводом строки."
                  />
                </div>
                <div className="field">
                  <label htmlFor="project-technologies">Технологии</label>
                  <input
                    id="project-technologies"
                    placeholder="React, NestJS, PostgreSQL"
                    value={form.technologies}
                    onChange={(event) => setForm({ ...form, technologies: event.target.value })}
                  />
                  <span className="field__hint">Через запятую</span>
                </div>
                <div className="field">
                  <label htmlFor="project-image">Обложка</label>
                  <div className="upload-row">
                    <input
                      id="project-image"
                      value={form.image}
                      onChange={(event) => setForm({ ...form, image: event.target.value })}
                      placeholder="/uploads/cover.png"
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
                          if (file) uploadImage(file);
                        }}
                      />
                    </label>
                  </div>
                  {form.image && (
                    <div className="upload-preview">
                      <img src={form.image} alt="Обложка проекта" />
                    </div>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="project-demo">Демо</label>
                  <input
                    id="project-demo"
                    type="url"
                    placeholder="https://"
                    value={form.demo_url}
                    onChange={(event) => setForm({ ...form, demo_url: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="project-github">GitHub</label>
                  <input
                    id="project-github"
                    type="url"
                    placeholder="https://"
                    value={form.github_url}
                    onChange={(event) => setForm({ ...form, github_url: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="project-client">Клиент</label>
                  <input
                    id="project-client"
                    value={form.client}
                    onChange={(event) => setForm({ ...form, client: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="project-year">Год</label>
                  <input
                    id="project-year"
                    type="number"
                    min="2000"
                    max="2100"
                    value={form.year}
                    onChange={(event) => setForm({ ...form, year: event.target.value })}
                  />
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
                  {saving ? "Сохраняем" : editing ? "Сохранить" : "Создать проект"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Все проекты</h2>
              <p>{projects.length ? projects.length + " записей" : "Пока пусто"}</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-list">
              {[0, 1, 2].map((item) => (
                <div className="admin-list__row" key={item}>
                  <span className="skeleton" style={{ width: 56, height: 40 }} />
                  <span className="skeleton" style={{ width: "50%", height: 14 }} />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              Добавьте первый проект — карточка появится на главной.
            </div>
          ) : (
            <div className="admin-list">
              {projects.map((project) => (
                <div className="admin-list__row" key={project.id}>
                  {project.image ? (
                    <img src={project.image} alt="" className="admin-list__thumb admin-list__thumb--wide" />
                  ) : (
                    <span className="admin-list__thumb admin-list__thumb--wide admin-list__thumb--empty">
                      {project.title.charAt(0)}
                    </span>
                  )}
                  <span className="admin-list__body">
                    <b>{project.title}</b>
                    <span>{project.slug ? "/projects/" + project.slug : "Без слага"}</span>
                    {project.tags.length > 0 && (
                      <span className="admin-list__tags">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span className="chip" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="admin-row__actions">
                    {project.slug && (
                      <a
                        href={"/projects/" + project.slug}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        aria-label="Открыть на сайте"
                      >
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(project)}
                      aria-label="Изменить"
                    >
                      <Pencil aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => remove(project)}
                      aria-label="Удалить"
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </AdminLayout>
    </AdminGuard>
  );
}
