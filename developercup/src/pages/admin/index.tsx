import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  FolderKanban,
  MessageSquareQuote,
  Plus,
} from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";

type Project = { id: number; title: string; tags: string[]; image: string | null; slug: string | null };
type Review = { id: number; name: string; role: string; rating: number };
type Logo = { id: number; name: string; logo: string };

type Data = { projects: Project[]; reviews: Review[]; logos: Logo[] };

export default function AdminOverview() {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((response) => response.json()),
      fetch("/api/reviews").then((response) => response.json()),
      fetch("/api/trusted-by").then((response) => response.json()),
    ])
      .then(([projects, reviews, logos]) =>
        setData({
          projects: Array.isArray(projects) ? projects : [],
          reviews: Array.isArray(reviews) ? reviews : [],
          logos: Array.isArray(logos) ? logos : [],
        })
      )
      .catch(() => setData({ projects: [], reviews: [], logos: [] }));
  }, []);

  return (
    <AdminGuard>
      <AdminLayout
        title="Обзор"
        description="Сводка по контенту сайта и быстрый доступ к разделам."
        active="overview"
        actions={
          <Link href="/admin/projects" className="btn btn--primary btn--small">
            <Plus size={15} aria-hidden="true" />
            Новый проект
          </Link>
        }
      >
        <div className="admin-stats">
          {[
            {
              label: "Проекты",
              value: data?.projects.length,
              href: "/admin/projects",
              icon: FolderKanban,
            },
            {
              label: "Отзывы",
              value: data?.reviews.length,
              href: "/admin/reviews",
              icon: MessageSquareQuote,
            },
            {
              label: "Клиенты",
              value: data?.logos.length,
              href: "/admin/trusted-by",
              icon: Building2,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Link href={stat.href} className="admin-stat" key={stat.label}>
                <span className="admin-stat__icon">
                  <Icon aria-hidden="true" />
                </span>
                <b>{stat.value ?? "—"}</b>
                <span>{stat.label}</span>
                <ArrowUpRight className="admin-stat__arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>

        <div className="admin-grid">
          <section className="admin-card">
            <div className="admin-card__head">
              <div>
                <h2>Проекты</h2>
                <p>Последние записи в портфолио.</p>
              </div>
              <Link href="/admin/projects" className="text-link">
                Все
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            {!data ? (
              <div className="admin-list">
                {[0, 1, 2].map((item) => (
                  <div className="admin-list__row" key={item}>
                    <span className="skeleton" style={{ width: 48, height: 34 }} />
                    <span className="skeleton" style={{ width: "55%", height: 14 }} />
                  </div>
                ))}
              </div>
            ) : data.projects.length === 0 ? (
              <div className="empty-state">Проектов пока нет.</div>
            ) : (
              <div className="admin-list">
                {data.projects.slice(0, 4).map((project) => (
                  <Link href="/admin/projects" className="admin-list__row" key={project.id}>
                    {project.image ? (
                      <img src={project.image} alt="" className="admin-list__thumb" />
                    ) : (
                      <span className="admin-list__thumb admin-list__thumb--empty">
                        {project.title.charAt(0)}
                      </span>
                    )}
                    <span className="admin-list__body">
                      <b>{project.title}</b>
                      <span>{project.slug ? "/" + project.slug : "Без слага"}</span>
                    </span>
                    <ArrowUpRight className="admin-list__arrow" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="admin-card">
            <div className="admin-card__head">
              <div>
                <h2>Быстрые действия</h2>
                <p>Что можно обновить прямо сейчас.</p>
              </div>
            </div>
            <div className="admin-quick">
              <Link href="/admin/projects" className="admin-quick__item">
                <FolderKanban aria-hidden="true" />
                <span>
                  <b>Добавить проект</b>
                  Карточка работы, описание и технологии
                </span>
              </Link>
              <Link href="/admin/reviews" className="admin-quick__item">
                <MessageSquareQuote aria-hidden="true" />
                <span>
                  <b>Добавить отзыв</b>
                  Имя, роль, текст и оценка
                </span>
              </Link>
              <Link href="/admin/trusted-by" className="admin-quick__item">
                <Building2 aria-hidden="true" />
                <span>
                  <b>Обновить клиентов</b>
                  Логотипы компаний на главной
                </span>
              </Link>
              <Link href="/" className="admin-quick__item" target="_blank">
                <ArrowUpRight aria-hidden="true" />
                <span>
                  <b>Открыть сайт</b>
                  Посмотреть изменения на публичной странице
                </span>
              </Link>
            </div>
          </section>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
