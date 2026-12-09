import type { GetStaticPaths, GetStaticProps } from "next";
import dynamic from "next/dynamic";
import Head from "next/head";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getService, SERVICES, type Service } from "@/lib/services";

const Keyboard3D = dynamic(
  () => import("@/components/site/Keyboard3D").then((module) => module.Keyboard3D),
  {
    ssr: false,
    loading: () => (
      <div className="kb-stage kb-stage--loading">
        <span className="skeleton" style={{ width: 140, height: 14 }} />
      </div>
    ),
  }
);

type ServiceProps = { service: Service };

export default function ServicePage({ service }: ServiceProps) {
  const others = SERVICES.filter((item) => item.slug !== service.slug);

  return (
    <>
      <Head>
        <title>{service.title} — DeveloperCup</title>
        <meta name="description" content={service.lead} />
      </Head>

      <section>
        <div className="wrap">
          <div className="service-hero-grid">
            <div>
              <div className="breadcrumbs">
                <Link href="/#services">Услуги</Link>
              </div>
              <h1>{service.title}</h1>
              <p>{service.lead}</p>
              <div className="hero__actions service-actions">
                <Link href="/#contact" className="btn btn--primary">
                  Обсудить задачу
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/#services" className="btn btn--ghost">
                  <ArrowLeft size={16} aria-hidden="true" />
                  Все услуги
                </Link>
              </div>
            </div>
            <div className="service-panel">
              <h2>Что входит</h2>
              <ul className="check-list">
                {service.includes.map((item) => (
                  <li key={item}>
                    <Check aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section page-section--line">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="kicker">Подробнее</span>
              <h2>Как устроена работа</h2>
            </div>
          </div>
          <div className="service-cols">
            <div className="prose service-prose">
              {service.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="service-outcome">
              <span className="kicker">На выходе</span>
              <p>{service.outcome}</p>
            </div>
          </div>
          <div className="service-process">
            {service.process.map((step) => (
              <article className="process-card" key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
          <div className="chip-row service-chips">
            {service.stack.map((item) => (
              <span className="chip" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {service.slug === "web-development" && (
        <section className="kb-flow">
          <div className="wrap kb-grid">
            <Keyboard3D />
            <div className="kb-copy">
              <span className="kicker">Подход</span>
              <h2>Интерфейс, за который не стыдно</h2>
              <p>
                Пишем на React и Next.js: страницы открываются быстро, анимации
                не дёргаются, а код после нас поддерживать не больно.
              </p>
              <p>
                Каждый экран проверяем на телефоне и на десктопе, прежде чем
                сказать «готово».
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="page-section page-section--line">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="kicker">Навигация</span>
              <h2>Нужно что-то другое?</h2>
            </div>
            <p className="section-head__lead">
              Остальные направления студии — выберите подходящее или скомбинируйте несколько.
            </p>
          </div>
          <div className="service-list">
            {others.map((item) => (
              <Link key={item.slug} href={"/services/" + item.slug} className="service-row">
                <span className="service-row__title">{item.title}</span>
                <span className="service-row__desc">{item.short}</span>
                <span className="service-row__arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section service-cta-section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <h2>Нужна эта услуга?</h2>
              <p>Опишите задачу — уточним детали и предложим план.</p>
            </div>
            <Link href="/#contact" className="btn btn--primary">
              Обсудить проект
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: SERVICES.map((service) => ({ params: { slug: service.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<ServiceProps> = async (context) => {
  const slug = context.params?.slug;
  if (typeof slug !== "string") return { notFound: true };
  const service = getService(slug);
  if (!service) return { notFound: true };
  return { props: { service } };
};
