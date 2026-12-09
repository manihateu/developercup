import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { getProjectBySlug, type Project } from "@/lib/content";

type ProjectProps = { project: Project };

export default function ProjectPage({ project }: ProjectProps) {
  const links = [
    project.demo_url ? { href: project.demo_url, label: "Открыть демо" } : null,
    project.github_url ? { href: project.github_url, label: "Код на GitHub" } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  const details = [
    project.client ? { label: "Клиент", value: project.client } : null,
    project.year ? { label: "Год", value: String(project.year) } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <Head>
        <title>{project.title} — DeveloperCup</title>
        <meta name="description" content={project.description} />
      </Head>

      <section className="case-head">
        <div className="wrap">
          <div className="breadcrumbs">
            <Link href="/projects">Проекты</Link>
            <ChevronRight aria-hidden="true" />
            <span>{project.title}</span>
          </div>
          <h1>{project.title}</h1>
          <p className="case-head__lead">{project.description}</p>
          <div className="chip-row case-tags">
            {project.tags.map((tag) => (
              <span className="chip chip--accent" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="wrap">
          <div className="case-grid">
            <div>
              {project.image && (
                <div className="case-visual">
                  <Image
                    src={project.image}
                    alt={"Проект " + project.title}
                    width={1200}
                    height={760}
                  />
                </div>
              )}
              {project.content ? (
                <div
                  className="prose"
                  dangerouslySetInnerHTML={{
                    __html: project.content.replace(/\n/g, "<br />"),
                  }}
                />
              ) : (
                <div className="prose">
                  <p>
                    Проект сделан студией DeveloperCup. Подробности задачи и решения
                    можно обсудить напрямую — напишите нам.
                  </p>
                </div>
              )}
            </div>

            <aside className="case-side">
              {(project.technologies?.length || project.tags.length) && (
                <div className="case-side__block">
                  <h3>Технологии</h3>
                  <div className="chip-row">
                    {(project.technologies ?? project.tags).map((tag) => (
                      <span className="chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {details.length > 0 && (
                <div className="case-side__block">
                  <h3>Детали</h3>
                  {details.map((item) => (
                    <div className="case-meta" key={item.label}>
                      <span>{item.label}</span>
                      <b>{item.value}</b>
                    </div>
                  ))}
                </div>
              )}

              {links.length > 0 && (
                <div className="case-side__block">
                  <h3>Ссылки</h3>
                  <div className="case-links">
                    {links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="case-side__block">
                <h3>Нужен похожий проект</h3>
                <Link href="/#contact" className="btn btn--primary btn--small case-cta">
                  Обсудить задачу
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  href="/projects"
                  className="text-link case-back"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Все проекты
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<ProjectProps> = async (context) => {
  const slug = context.params?.slug;
  if (typeof slug !== "string") return { notFound: true };
  const project = getProjectBySlug(slug);
  if (!project) return { notFound: true };
  return { props: { project } };
};
