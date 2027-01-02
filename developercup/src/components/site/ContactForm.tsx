import { useRef, useState, type FormEvent } from "react";
import {
  Bot,
  Boxes,
  Code2,
  MoreHorizontal,
  Palette,
  Smartphone,
} from "lucide-react";
import { TopicSelect, type TopicOption } from "@/components/site/TopicSelect";
import { getFormAnalyticsContext, trackFormStart } from "@/lib/analytics-client";

type Status = { type: "ok" | "error"; text: string } | null;

const DEFAULT_TOPIC = "Веб-разработка";

const TOPIC_OPTIONS: TopicOption[] = [
  {
    value: "Веб-разработка",
    label: "Веб-разработка",
    hint: "Сайт, веб-приложение, интеграции",
    icon: Code2,
  },
  {
    value: "Мобильное приложение",
    label: "Мобильное приложение",
    hint: "iOS и Android на React Native",
    icon: Smartphone,
  },
  {
    value: "UI/UX дизайн",
    label: "UI/UX дизайн",
    hint: "Прототип, макеты, дизайн-система",
    icon: Palette,
  },
  {
    value: "DevOps и CI/CD",
    label: "DevOps и CI/CD",
    hint: "Docker, деплой, серверы",
    icon: Boxes,
  },
  {
    value: "Telegram-бот",
    label: "Telegram-бот",
    hint: "Заявки, уведомления, интеграции",
    icon: Bot,
  },
  {
    value: "Другое",
    label: "Другое",
    hint: "Опишите задачу в поле ниже",
    icon: MoreHorizontal,
  },
];

export function ContactForm() {
  const [status, setStatus] = useState<Status>(null);
  const [sending, setSending] = useState(false);
  const formStartedRef = useRef(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: DEFAULT_TOPIC,
    message: "",
  });

  function markFormStarted() {
    if (formStartedRef.current) return;
    formStartedRef.current = true;
    trackFormStart({ label: "contact_form", section: "contact" });
  }

  function update(field: "name" | "email" | "topic" | "message", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (status) setStatus(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    markFormStarted();
    setSending(true);
    setStatus(null);
    const analytics = getFormAnalyticsContext();
    try {
      const response = await fetch("/api/sendForm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          visitorId: analytics.visitorId,
          sessionId: analytics.sessionId,
          page: analytics.page,
        }),
      });
      if (!response.ok) throw new Error("request failed");
      setStatus({ type: "ok", text: "Заявка отправлена. Ответим на email из формы." });
      setForm({ name: "", email: "", topic: DEFAULT_TOPIC, message: "" });
    } catch {
      setStatus({
        type: "error",
        text: "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам позже.",
      });
    } finally {
      setSending(false);
    }
  }

  const iconState = sending ? " is-sending" : status?.type === "ok" ? " is-sent" : "";
  const buttonLabel = sending
    ? "Отправляем заявку"
    : status?.type === "ok"
      ? "Заявка отправлена"
      : "Отправить заявку";

  return (
    <form
      className="contact-form"
      onSubmit={onSubmit}
      onPointerDownCapture={markFormStarted}
      onFocusCapture={markFormStarted}
      onChangeCapture={markFormStarted}
    >
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">Имя</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Как к вам обращаться"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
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
            onChange={(event) => update("email", event.target.value)}
            required
          />
        </div>
      </div>
      <div className="field">
        <span className="field__label" id="contact-topic-label">
          Что нужно сделать
        </span>
        <TopicSelect
          value={form.topic}
          options={TOPIC_OPTIONS}
          onChange={(value) => update("topic", value)}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">Задача</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="Коротко о проекте, сроках и том, что уже есть"
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          required
        />
      </div>
      <button
        type="submit"
        className={"btn btn--primary btn--submit" + iconState}
        disabled={sending}
        aria-busy={sending}
      >
        <span className="submit-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
            <circle
              className="submit-ico__ring"
              cx="12"
              cy="12"
              r="9"
              pathLength="100"
            />
            <path
              className="submit-ico__plane"
              d="M3.6 11.2 20.1 4c.7-.3 1.3.3 1 1l-7.1 16.6c-.3.7-1.3.7-1.6 0l-2-5.3-5.4-2.1c-.7-.3-.8-1.3-.4-1.6Z"
              fill="currentColor"
            />
            <path className="submit-ico__speed" d="M3 8h4M1.5 13h4.5" />
            <path
              className="submit-ico__check"
              d="m6.5 12.4 3.4 3.5 7.6-8"
              pathLength="100"
            />
          </svg>
        </span>
        <span>{buttonLabel}</span>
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
