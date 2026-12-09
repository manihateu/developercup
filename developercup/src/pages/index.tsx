import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Mail,
  MessageSquare,
} from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { Stars } from "@/components/site/Stars";
import { getProjects, getReviews, getTrustedBy, type Project, type Review, type TrustedBy } from "@/lib/content";
import { SERVICES } from "@/lib/services";
import { STACK_COUNT, STACK_GROUPS } from "@/lib/site";

type HomeProps = {
  projects: Project[];
  reviews: Review[];
  logos: TrustedBy[];
};

const STEPS = [
  {
    title: "Бриф",
    text: "Разбираем задачу и аудиторию. Договариваемся, что получится на выходе.",
  },
  {
    title: "Прототип",
    text: "Собираем структуру и основные экраны. Проверяем сценарии до первой строки кода.",
  },
  {
    title: "Разработка",
    text: "Верстаем интерфейс, подключаем API и базу данных, проверяем на разных ширинах.",
  },
  {
    title: "Запуск",
    text: "Собираем релиз, выкладываем на сервер и передаём доступы.",
  },
];

function plural(value: number, forms: [string, string, string]) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

const CONTACT_POINTS = [
  {
    title: "Заявка",
    text: "Оставьте форму — ответим на указанный email.",
    icon: Mail,
  },
  {
    title: "Форматы",
    text: "Проект целиком или отдельный этап: прототип, разработка, деплой.",
    icon: Layers,
  },
  {
    title: "Следующий шаг",
    text: "Уточним детали и предложим следующий шаг.",
    icon: MessageSquare,
  },
];

export default function Home({ projects, reviews, logos }: HomeProps) {
  const featured = projects.slice(0, 3);

  return (
    <>
      <Head>
        <title>DeveloperCup — веб-студия полного цикла</title>
        <meta
          name="description"
          content="Веб-студия DeveloperCup: сайты, мобильные приложения, дизайн и инфраструктура. Проектируем, разрабатываем и запускаем."
        />
      </Head>

      <section className="hero">
        <div className="wrap">
          <div className="hero__grid">
            <div className="hero__copy">
              <div data-enter="" >
                <span className="kicker">Веб-студия · полный цикл</span>
              </div>
              <h1 data-enter="" >
                Сайты и веб-приложения <em>для бизнеса</em>
              </h1>
              <p className="hero__lead" data-enter="" >
                Проектируем, программируем и запускаем сайты и приложения —
                от первой схемы до релиза.
              </p>
              <div className="hero__actions" data-enter="" >
                <Link href="/#contact" className="btn btn--primary">
                  Обсудить проект
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/projects" className="btn btn--ghost">
                  Смотреть проекты
                </Link>
              </div>
              <div className="hero__facts" data-enter="" >
                <div className="hero__fact">
                  <b>{projects.length}</b>
                  <span>{plural(projects.length, ["проект", "проекта", "проектов"])}</span>
                </div>
                <div className="hero__fact">
                  <b>{logos.length}</b>
                  <span>{plural(logos.length, ["клиент", "клиента", "клиентов"])}</span>
                </div>
                <div className="hero__fact">
                  <b>{STACK_COUNT}</b>
                  <span>{plural(STACK_COUNT, ["технология", "технологии", "технологий"])}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--line" id="services">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="kicker">Услуги</span>
              <h2>Что делает студия</h2>
            </div>
            <p className="section-head__lead">
              Пять направлений — от лендинга до инфраструктуры.
              Берём одно или ведём проект целиком.
            </p>
          </div>
          <div className="service-list">
            {SERVICES.map((service) => (
              <Link
                key={service.slug}
                href={"/services/" + service.slug}
                className="service-row"
              >
                <span className="service-row__title">{service.title}</span>
                <span className="service-row__desc">{service.short}</span>
                <span className="service-row__arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" id="work">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="kicker">Проекты</span>
              <h2>Избранные работы</h2>
            </div>
            <p className="section-head__lead">
              Три проекта: лендинг, веб-приложение и мобильное приложение.
            </p>
          </div>
          <div className="work-grid">
            {featured.map((project) => {
              const inner = (
                <>
                  <div className="work-card__plate" aria-hidden="true">
                    <span>{project.tags[0] ?? "Проект"}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="chip-row">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span className="chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  {project.slug && (
                    <span className="work-card__foot">
                      Смотреть проект
                      <ArrowUpRight aria-hidden="true" />
                    </span>
                  )}
                </>
              );

              return project.slug ? (
                <Link
                  key={project.id}
                  href={"/projects/" + project.slug}
                  className="work-card"
                >
                  {inner}
                </Link>
              ) : (
                <article key={project.id} className="work-card">
                  {inner}
                </article>
              );
            })}
          </div>
          <div className="section-foot">
            <Link href="/projects" className="text-link">
              Все проекты
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--line" id="approach">
        <div className="wrap">
          <div className="approach">
            <div className="approach__title">
              <span className="kicker">Процесс</span>
              <h2>Как идёт работа</h2>
              <p>
                Четыре этапа, и каждый заканчивается осязаемым результатом.
              </p>
            </div>
            <div className="steps">
              {STEPS.map((step) => (
                <div className="step" key={step.title}>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--surface" id="stack">
        <div className="wrap">
          <div className="stack-layout">
            <div className="approach__title">
              <span className="kicker">Стек</span>
              <h2>Технологии, на которых работаем</h2>
              <p>
                Инструменты подбираем под задачу. Основа — React, Next.js и Node.js.
              </p>
              <div className="section-foot section-foot--start">
                <Link href="/#contact" className="text-link">
                  Обсудить задачу
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="stack-groups">
              {STACK_GROUPS.map((group) => (
                <div className="stack-group" key={group.title}>
                  <h3>{group.title}</h3>
                  {group.items.map((item) => (
                    <div className="stack-item" key={item.name}>
                      <img src={item.icon} alt="" width={22} height={22} loading="lazy" />
                      <span className="stack-item__name">{item.name}</span>
                      <span className="stack-item__role">{item.role}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--line" id="reviews">
        <div className="wrap">
          {logos.length > 0 && (
            <div className="clients">
              <span className="clients__label">Нам доверяют</span>
              <div className="clients__track">
                <div className="clients__row">
                  {logos.map((logo) => (
                    <div className="client-logo" key={logo.id}>
                      <img src={logo.logo} alt={logo.name} loading="lazy" />
                    </div>
                  ))}
                </div>
                <div className="clients__row" aria-hidden="true">
                  {logos.map((logo) => (
                    <div className="client-logo" key={logo.id}>
                      <img src={logo.logo} alt="" loading="lazy" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="section-head">
            <div>
              <span className="kicker">Отзывы</span>
              <h2>Что говорят клиенты</h2>
            </div>
            <p className="section-head__lead">
              Отзывы клиентов о совместных проектах.
            </p>
          </div>
          <div className="reviews-grid">
            {reviews.slice(0, 3).map((review) => (
              <article className="review-card" key={review.id}>
                <Stars rating={review.rating} />
                <blockquote>{review.content}</blockquote>
                <div className="review-card__author">
                  <span className="avatar">
                    {review.avatar ? (
                      <img src={review.avatar} alt="" loading="lazy" />
                    ) : (
                      review.name.trim().charAt(0).toUpperCase()
                    )}
                  </span>
                  <div>
                    <b>{review.name}</b>
                    <span>{review.role}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="section-foot">
            <Link href="/reviews" className="text-link">
              Все отзывы
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--surface" id="contact">
        <div className="wrap">
          <div className="contact-grid">
            <div className="contact-copy">
              <span className="kicker">Контакты</span>
              <h2>Новый проект</h2>
              <p>
                Расскажите, что нужно сделать. Уточним детали, предложим состав
                работ и план запуска.
              </p>
              <div className="contact-points">
                {CONTACT_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div className="contact-point" key={point.title}>
                      <Icon aria-hidden="true" />
                      <div>
                        <b>{point.title}</b>
                        {point.text}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<HomeProps> = async () => {
  return {
    props: {
      projects: getProjects(),
      reviews: getReviews(),
      logos: getTrustedBy(),
    },
  };
};