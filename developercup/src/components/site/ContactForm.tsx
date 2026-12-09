import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

type Status = { type: "ok" | "error"; text: string } | null;

export function ContactForm() {
  const [status, setStatus] = useState<Status>(null);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Сайт",
    message: "",
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/sendForm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error("request failed");
      setStatus({ type: "ok", text: "Заявка отправлена. Ответим на email из формы." });
      setForm({ name: "", email: "", topic: "Сайт", message: "" });
    } catch {
      setStatus({
        type: "error",
        text: "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам позже.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">Имя</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Как к вам обращаться"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="contact-topic">Что нужно сделать</label>
        <select
          id="contact-topic"
          name="topic"
          value={form.topic}
          onChange={(event) => setForm({ ...form, topic: event.target.value })}
        >
          <option>Сайт</option>
          <option>Веб-приложение</option>
          <option>Мобильное приложение</option>
          <option>Дизайн</option>
          <option>DevOps и CI/CD</option>
          <option>Telegram-бот</option>
          <option>Другое</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="contact-message">Задача</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="Коротко о проекте, сроках и том, что уже есть"
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          required
        />
      </div>
      <button type="submit" className="btn btn--primary" style={{ width: "100%" }} disabled={sending}>
        {sending ? "Отправляем" : "Отправить заявку"}
        {!sending && <ArrowRight size={17} aria-hidden="true" />}
      </button>
      {status && (
        <div
          className={"form-status " + (status.type === "ok" ? "form-status--ok" : "form-status--error")}
          role="status"
          aria-live="polite"
        >
          {status.text}
        </div>
      )}
    </form>
  );
}
