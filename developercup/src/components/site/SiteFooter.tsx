import Link from "next/link";
import { Brand } from "./Brand";
import { SERVICES } from "@/lib/services";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <Brand />
            <p>
              Сайты, приложения, дизайн и инфраструктура — от первой схемы до запуска.
            </p>
          </div>
          <div className="footer-col">
            <h3>Студия</h3>
            <ul>
              <li><Link href="/projects">Проекты</Link></li>
              <li><Link href="/reviews">Отзывы</Link></li>
              <li><Link href="/#stack">Стек</Link></li>
              <li><Link href="/#contact">Контакты</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Услуги</h3>
            <ul>
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link href={"/services/" + service.slug}>{service.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} DeveloperCup</span>
          <span>Сайты, приложения, инфраструктура</span>
          <span className="footer-bottom__links">
            <Link href="/#contact">Обсудить проект</Link>
            <Link href="/admin">Админ-панель</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
