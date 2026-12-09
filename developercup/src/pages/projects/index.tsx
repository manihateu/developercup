import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProjects, type Project } from "@/lib/content";

type ProjectsProps = { projects: Project[] };

function plural(value: number, forms: [string, string, string]) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export default function ProjectsPage({ projects }: ProjectsProps) {
  const technologies = new Set(projects.flatMap((project) => project.tags));

  return (
    <>
      <Head>
        <title>Проекты — DeveloperCup</title>
        <meta
          name="description"
          content="Проекты веб-студии DeveloperCup: лендинги, веб-приложения и мобильные приложения."
        />
      </Head>

      <section className="page-hero">
        <div className="wrap">
          <div className="page-hero__grid">
            <div>
              <span className="kicker">Портфолио</span>
              <h1>Проекты</h1>
              <p className="page-hero__lead">
                Работы студии: от лендинга до мобильного приложения. В карточках —
                задача и технологии.
              </p>
            </div>
            <div className="page-hero__aside">
              <div className="page-hero__stat">
                <b>{projects.length}</b>
                <span>{plural(projects.length, ["проект", "проекта", "проектов"])} в портфолио</span>
              </div>
              <div className="page-hero__stat">
                <b>{technologies.size}</b>
                <span>{plural(technologies.size, ["технология", "технологии", "технологий"])} в проектах</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="wrap">
          {projects.length === 0 ? (
            <div className="empty-state">Проекты появятся здесь после публикации.</div>
          ) : (
            <div className="project-list">
              {projects.map((project) => {
                const content = (
                  <>
                    <h2>{project.title}</h2>
                    <p>{project.description}</p>
                    <div className="project-row__meta">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span className="chip" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    {project.slug && (
                      <span className="project-row__arrow" aria-hidden="true">
                        <ArrowUpRight />
                      </span>
                    )}
                  </>
                );

                return project.slug ? (
                  <Link
                    key={project.id}
                    href={"/projects/" + project.slug}
                    className="project-row"
                  >
                    {content}
                  </Link>
                ) : (
                  <article key={project.id} className="project-row project-row--static">
                    {content}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<ProjectsProps> = async () => ({
  props: { projects: getProjects() },
});
