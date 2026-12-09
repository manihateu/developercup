import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { key: "services", label: "Услуги", href: "/#services" },
  { key: "projects", label: "Проекты", href: "/projects" },
  { key: "stack", label: "Стек", href: "/#stack" },
  { key: "reviews", label: "Отзывы", href: "/reviews" },
];

export function SiteHeader() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const activeKey = router.pathname.startsWith("/services")
    ? "services"
    : router.pathname === "/projects" || router.pathname.startsWith("/projects/")
      ? "projects"
      : router.pathname === "/reviews"
        ? "reviews"
        : "";

  useEffect(() => {
    setOpen(false);
  }, [router.pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        <nav className="site-nav" aria-label="Основная навигация">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={"site-nav__link" + (activeKey === item.key ? " is-active" : "")}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link href="/#contact" className="btn btn--primary btn--small">
            Обсудить проект
          </Link>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          <nav aria-label="Мобильная навигация">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="mobile-menu__link"
                onClick={() => setOpen(false)}
              >
                {item.label}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__foot">
            <Link
              href="/#contact"
              className="btn btn--primary"
              onClick={() => setOpen(false)}
            >
              Обсудить проект
            </Link>
            <Link href="/admin" className="text-link" onClick={() => setOpen(false)}>
              Панель управления
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
