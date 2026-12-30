import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProjects, type Project } from "@/lib/content";

type ProjectsProps = { projects: Project[] };

export default function ProjectsPage({ projects }: ProjectsProps) {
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
                    <div className="project-row__media">
                      <span className="project-row__media-fallback" aria-hidden="true">
                        {project.title.trim().charAt(0).toUpperCase()}
                      </span>
                      {project.image && (
                        <img
                          src={project.image}
                          alt={`Интерфейс проекта ${project.title}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                    <div className="project-row__body">
                      <h2>{project.title}</h2>
                      <p>{project.description}</p>
                      <div className="project-row__meta">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span className="chip" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </div>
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
