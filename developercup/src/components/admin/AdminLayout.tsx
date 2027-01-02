import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Activity,
  ArrowUpRight,
  Building2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
} from "lucide-react";
import { Brand } from "@/components/site/Brand";
import { ThemeToggle } from "@/components/site/ThemeToggle";

type AdminLayoutProps = {
  title: string;
  description?: string;
  active: "overview" | "analytics" | "projects" | "reviews" | "trusted";
  actions?: ReactNode;
  children: ReactNode;
};

const NAV = [
  { href: "/admin", key: "overview", label: "Обзор", icon: LayoutDashboard },
  { href: "/admin/analytics", key: "analytics", label: "Аналитика", icon: Activity },
  { href: "/admin/projects", key: "projects", label: "Проекты", icon: FolderKanban },
  { href: "/admin/reviews", key: "reviews", label: "Отзывы", icon: MessageSquareQuote },
  { href: "/admin/trusted-by", key: "trusted", label: "Клиенты", icon: Building2 },
] as const;

export function AdminLayout({ title, description, active, actions, children }: AdminLayoutProps) {
  const router = useRouter();

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-side__brand">
          <Brand href="/admin" />
        </div>
        <nav className="admin-nav" aria-label="Разделы админки">
          <span className="admin-nav__label">Управление</span>
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={"admin-nav__link" + (active === item.key ? " is-active" : "")}
              >
                <Icon aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="admin-side__foot">
          <Link href="/" className="admin-side__link" target="_blank">
            Открыть сайт
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <div className="admin-side__row">
            <ThemeToggle />
            <button type="button" className="admin-side__logout" onClick={logout}>
              <LogOut aria-hidden="true" />
              Выйти
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-mobile-bar">
        <Brand href="/admin" />
        <nav className="admin-mobile-nav" aria-label="Разделы админки">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={"admin-mobile-nav__link" + (active === item.key ? " is-active" : "")}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="admin-main">
        <header className="admin-top">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="admin-top__actions">{actions}</div>}
        </header>
        {children}
      </div>
    </div>
  );
}
