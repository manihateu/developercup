import { useState, type FormEvent } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Brand } from "@/components/site/Brand";
import { ThemeToggle } from "@/components/site/ThemeToggle";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        router.replace("/admin");
        return;
      }
      const data = await response.json().catch(() => null);
      setError(data?.error || "Неверный пароль");
    } catch {
      setError("Ошибка подключения к серверу");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Вход в панель — DeveloperCup</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="login">
        <aside className="login__aside">
          <Brand href="/" />
          <div className="login__aside-copy">
            <span className="kicker">Панель студии</span>
            <h2>Проекты, отзывы и клиенты в одном месте</h2>
            <p>
              Здесь обновляется контент сайта: карточки работ, отзывы и логотипы
              компаний. Изменения появляются на сайте сразу после сохранения.
            </p>
          </div>
          <span className="login__aside-foot">DeveloperCup · web studio</span>
        </aside>

        <div className="login__panel">
          <div className="login__toggle">
            <ThemeToggle />
          </div>
          <div className="login__form">
            <span className="kicker">Вход</span>
            <h1>Панель управления</h1>
            <p className="login__lead">Введите пароль администратора.</p>
            <form onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor="admin-password">Пароль</label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoFocus
                />
              </div>
              {error && (
                <div className="login__error" role="alert">
                  {error}
                </div>
              )}
              <button type="submit" className="btn btn--primary" disabled={loading} style={{ width: "100%" }}>
                {loading ? "Проверяем" : "Войти"}
                {!loading && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </form>
            <Link href="/" className="login__back">
              <ArrowLeft aria-hidden="true" />
              Вернуться на сайт
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
