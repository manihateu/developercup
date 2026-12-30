import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content";

type CaseCardProps = {
  project: Project;
  index: number;
};

export function CaseCard({ project, index }: CaseCardProps) {
  const paragraphs = project.content
    ? project.content.split("\n").map((item) => item.trim()).filter(Boolean)
    : [];
  const solution = paragraphs[1] ?? paragraphs.find((item) => item !== project.description) ?? "";
  const tags = project.tags.slice(0, 4);

  const content = (
    <>
      <div className="case-card__media">
        <div className="case-fallback" aria-hidden="true">
          <span className="case-fallback__tag">Проект</span>
          <strong>{project.title}</strong>
          <span className="case-fallback__stack">{project.tags.slice(0, 3).join(" · ")}</span>
        </div>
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
        <span className="case-card__number">0{index + 1}</span>
        <span className="case-card__kind">{project.tags[0] ?? "Проект"}</span>
      </div>
      <div className="case-card__body">
        <div className="case-card__title-row">
          <h3>{project.title}</h3>
          <span className="case-card__arrow" aria-hidden="true">
            <ArrowUpRight />
          </span>
        </div>
        <p className="case-card__lead">{project.description}</p>
        {solution && (
          <div className="case-card__solution">
            <span>Решение</span>
            <p>{solution}</p>
          </div>
        )}
        <div className="case-card__stack">
          <span>Стек</span>
          <div className="chip-row">
            {tags.map((tag) => (
              <span className="chip" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <article className="case-card">
      {project.slug ? (
        <Link href={`/projects/${project.slug}`} className="case-card__link">
          {content}
        </Link>
      ) : (
        <div className="case-card__link">{content}</div>
      )}
    </article>
  );
}
