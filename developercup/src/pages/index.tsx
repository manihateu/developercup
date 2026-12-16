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
import { CaseCard } from "@/components/site/CaseCard";
import { ClientsMarquee } from "@/components/site/ClientsMarquee";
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

const FRONTEND_TAGS = new Set([
  "React",
  "Next.js",
  "Three.js",
  "TypeScript",
  "Tailwind",
  "Effector",
  "Framer Motion",
  "React Aria",
  "Vue",
  "Nuxt",
  "Svelte",
]);

export default function Home({ projects, reviews, logos }: HomeProps) {
  const webProjects = projects.filter(
    (project) => !project.tags.includes("React Native")
  );
  const frontendProjects = webProjects.filter((project) =>
    project.tags.some((tag) => FRONTEND_TAGS.has(tag))
  );
  const cases = (frontendProjects.length ? frontendProjects : webProjects).slice(0, 2);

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

            <div className="hero__aside" data-enter="">
              <div className="hero-console">
                <div className="hero-console__bar">
                  <span className="hero-console__dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="hero-console__file">release / pipeline</span>
                  <span className="hero-console__tag">prod</span>
                </div>
                <div className="hero-console__body" aria-hidden="true">
                  <p className="hero-console__line hero-console__line--cmd">
                    <span className="hero-console__prompt">$</span> npm run build
                  </p>
                  <p className="hero-console__line">
                    <span className="hero-console__mark">▲</span> Next.js · App Router
                  </p>
                  <p className="hero-console__line">
                    <span className="hero-console__mark">✓</span> Compiled successfully
                  </p>
                  <p className="hero-console__line">
                    <span className="hero-console__mark">✓</span> Types and lint checked
                  </p>
                  <p className="hero-console__line hero-console__line--ready">
                    <span className="hero-console__mark">→</span> Ready on production
                    <span className="hero-console__caret" aria-hidden="true" />
                  </p>
                </div>
                <div className="hero-console__stages">
                  {STEPS.map((step, index) => (
                    <div
                      className={
                        "hero-stage" + (index === STEPS.length - 1 ? " hero-stage--active" : "")
                      }
                      key={step.title}
                    >
                      <span className="hero-stage__dot" aria-hidden="true" />
                      <span className="hero-stage__label">{step.title}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="hero-console__caption">Путь проекта — от брифа до релиза</p>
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

      <section className="section section--surface" id="cases">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="kicker">Кейсы</span>
              <h2>Фронтенд-проекты</h2>
            </div>
            <p className="section-head__lead">
              Задача, решение и стек — проекты подтягиваются из админки.
            </p>
          </div>
          {cases.length > 0 ? (
            <div className="cases-grid">
              {cases.map((project, index) => (
                <CaseCard project={project} index={index} key={project.id} />
              ))}
            </div>
          ) : (
            <p className="cases-empty">Проекты скоро появятся.</p>
          )}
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
                  <div className="stack-items">
                    {group.items.map((item) => (
                      <div className="stack-item" key={item.name}>
                        <span className="stack-item__icon" aria-hidden="true">
                          {item.icon ? (
                            <img src={item.icon} alt="" width={22} height={22} loading="lazy" />
                          ) : (
                            <span className="stack-item__mark">{item.mark}</span>
                          )}
                        </span>
                        <span className="stack-item__name">{item.name}</span>
                        <span className="stack-item__role">{item.role}</span>
                      </div>
                    ))}
                  </div>
                  <Link
                    href={"/services/" + group.service}
                    className="stack-group__more"
                    aria-label={"Подробнее — " + group.title}
                  >
                    Подробнее
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--line" id="reviews">
        <div className="wrap">
          <ClientsMarquee logos={logos} />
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