import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";

type Logo = { id: number; name: string; logo: string; order: number };
type FormState = { name: string; logo: string; order: string };

const EMPTY: FormState = { name: "", logo: "", order: "" };

export default function AdminTrustedBy() {
  const [logos, setLogos] = useState<Logo[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editing, setEditing] = useState<Logo | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/trusted-by");
      const data = await response.json();
      setLogos(Array.isArray(data) ? data : []);
    } catch {
      setError("Не удалось загрузить клиентов");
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

  function openEdit(logo: Logo) {
    setEditing(logo);
    setForm({ name: logo.name, logo: logo.logo, order: String(logo.order) });
    setError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setError("");
  }

  async function uploadLogo(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки");
      setForm((current) => ({ ...current, logo: data.path }));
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
      logo: form.logo.trim(),
      order: form.order.trim() ? Number(form.order) : undefined,
    };
    try {
      const response = await fetch(
        editing ? "/api/trusted-by/" + editing.id : "/api/trusted-by",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Не удалось сохранить клиента");
      await load();
      closeForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Не удалось сохранить клиента");
    } finally {
      setSaving(false);
    }
  }

  async function remove(logo: Logo) {
    if (!window.confirm("Удалить клиента «" + logo.name + "»?")) return;
    try {
      const response = await fetch("/api/trusted-by/" + logo.id, { method: "DELETE" });
      if (!response.ok) throw new Error("Не удалось удалить клиента");
      setLogos((current) => current.filter((item) => item.id !== logo.id));
    } catch {
      setError("Не удалось удалить клиента");
    }
  }

  return (
    <AdminGuard>
      <AdminLayout
        title="Клиенты"
        description="Логотипы компаний в блоке «Нам доверяют»."
        active="trusted"
        actions={
          <button type="button" className="btn btn--primary btn--small" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Добавить клиента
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
                <h2>{editing ? "Изменить клиента" : "Новый клиент"}</h2>
                <p>Логотип показывается на главной и на странице отзывов.</p>
              </div>
              <button type="button" className="icon-btn" onClick={closeForm} aria-label="Закрыть форму">
                <X aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="logo-name">Название</label>
                  <input
                    id="logo-name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="logo-order">Порядок</label>
                  <input
                    id="logo-order"
                    type="number"
                    min="1"
                    value={form.order}
                    onChange={(event) => setForm({ ...form, order: event.target.value })}
                    placeholder="1"
                  />
                  <span className="field__hint">Меньше число — выше в списке</span>
                </div>
                <div className="field field--wide">
                  <label htmlFor="logo-file">Логотип</label>
                  <div className="upload-row">
                    <input
                      id="logo-file"
                      value={form.logo}
                      onChange={(event) => setForm({ ...form, logo: event.target.value })}
                      placeholder="/logos/logo.svg"
                      required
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
                          if (file) uploadLogo(file);
                        }}
                      />
                    </label>
                  </div>
                  {form.logo && (
                    <div className="upload-preview upload-preview--logo">
                      <img src={form.logo} alt="Логотип клиента" />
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
                  {saving ? "Сохраняем" : editing ? "Сохранить" : "Добавить"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Все клиенты</h2>
              <p>{logos.length ? logos.length + " компаний" : "Пока пусто"}</p>
            </div>
          </div>
          {loading ? (
            <div className="admin-logo-grid">
              {[0, 1, 2].map((item) => (
                <div className="admin-logo" key={item}>
                  <span className="skeleton" style={{ width: 110, height: 46 }} />
                </div>
              ))}
            </div>
          ) : logos.length === 0 ? (
            <div className="empty-state">Добавьте логотипы клиентов.</div>
          ) : (
            <div className="admin-logo-grid">
              {logos.map((logo) => (
                <article className="admin-logo" key={logo.id}>
                  <div className="admin-logo__image">
                    <img src={logo.logo} alt={logo.name} />
                  </div>
                  <div className="admin-logo__foot">
                    <span>
                      <b>{logo.name}</b>
                      #{logo.order}
                    </span>
                    <span className="admin-row__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEdit(logo)}
                        aria-label="Изменить"
                      >
                        <Pencil aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(logo)}
                        aria-label="Удалить"
                      >
                        <Trash2 aria-hidden="true" />
                      </button>
                    </span>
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
