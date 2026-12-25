import type { GetStaticPaths, GetStaticProps } from "next";
import dynamic from "next/dynamic";
import Head from "next/head";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { MobileScrollShowcase } from "@/components/site/MobileScrollShowcase";
import { DesignShowcase } from "@/components/site/DesignShowcase";
import { DevOpsShowcase } from "@/components/site/DevOpsShowcase";
import { getService, SERVICES, type Service, type ServiceStep } from "@/lib/services";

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

const EASE = [0.22, 1, 0.36, 1] as const;

function ProcessStepCard({
  step,
  index,
  total,
  progress,
  reduce,
}: {
  step: { title: string; text: string };
  index: number;
  total: number;
  progress: ReturnType<typeof useSpring>;
  reduce: boolean | null;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const mid = start + (end - start) * 0.35;
  const lineScale = useTransform(progress, [start, mid], [0, 1]);
  const cardOpacity = useTransform(progress, [Math.max(0, start - 0.12), mid], [0.45, 1]);
  const cardY = useTransform(progress, [Math.max(0, start - 0.12), mid], [18, 0]);
  return (
    <motion.article
      className="process-card"
      style={reduce ? undefined : { opacity: cardOpacity, y: cardY }}
      initial={reduce ? { opacity: 1, y: 0 } : false}
      whileHover={reduce ? undefined : { y: -4, transition: { duration: 0.25, ease: EASE } }}
    >
      <div className="process-card__top">
        <span className="process-card__line" aria-hidden="true">
          <motion.span className="process-card__line-fill" style={reduce ? { scaleX: 1 } : { scaleX: lineScale }} />
        </span>
      </div>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
    </motion.article>
  );
}

function ServiceProcess({
  steps,
  reduce,
}: {
  steps: ServiceStep[];
  reduce: boolean | null;
}) {
  const processRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: processProgress } = useScroll({
    target: processRef,
    offset: ["start 0.72", "end 0.28"],
  });
  const processLineScale = useSpring(processProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="service-process-wrap" ref={processRef}>
      <div className="service-process-sticky">
        <div className="service-process-track">
          <div className="service-process-track__meta">
            <span className="service-process-track__label">Путь проекта</span>
            <span className="service-process-track__count">{steps.length} шага</span>
          </div>
          <div className="service-process-track__rail" aria-hidden="true">
            <motion.span
              className="service-process-track__fill"
              style={{ scaleX: reduce ? 1 : processLineScale }}
            />
          </div>
          <div className="service-process-track__steps">
            {steps.map((step) => (
              <span className="service-process-track__step" key={step.title}>
                <span className="service-process-track__step-name">{step.title}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="service-process">
          {steps.map((step, index) => (
            <ProcessStepCard
              key={step.title}
              step={step}
              index={index}
              total={steps.length}
              progress={processLineScale}
              reduce={reduce}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ServicePage({ service }: ServiceProps) {
  const reduce = useReducedMotion();
  const others = SERVICES.filter((item) => item.slug !== service.slug);

  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);

  const { scrollYProgress: pageProgress } = useScroll();
  const pageScaleX = useSpring(pageProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProgress, [0, 1], [0, 90]);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0.28]);
  const panelY = useTransform(heroProgress, [0, 1], [0, -40]);
  const glowY = useTransform(heroProgress, [0, 1], [0, 140]);
  const glowX = useTransform(heroProgress, [0, 1], [0, -50]);

  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ["start 0.8", "end 0.6"],
  });
  const storyGlowY = useTransform(storyProgress, [0, 1], [30, -30]);

  const fadeUp = (delay = 0, distance = 22) => ({
    initial: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.62, delay: reduce ? 0 : delay, ease: EASE },
  });

  const inView = (delay = 0, distance = 24) => ({
    initial: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: reduce ? 0 : 0.62, delay: reduce ? 0 : delay, ease: EASE },
  });

  return (
    <>
      <Head>
        <title>{service.title} — DeveloperCup</title>
        <meta name="description" content={service.lead} />
      </Head>

      <motion.div className="service-scroll-progress" aria-hidden="true">
        <motion.span className="service-scroll-progress__bar" style={{ scaleX: reduce ? 1 : pageScaleX }} />
      </motion.div>

      <section className="service-hero" ref={heroRef}>
        <div className="wrap">
          <div className="service-hero-grid">
            <motion.div
              className="service-hero__copy"
              style={reduce ? undefined : { y: heroY, opacity: heroOpacity }}
            >
              <motion.div className="breadcrumbs" {...fadeUp(0.02, 10)}>
                <Link href="/#services">Услуги</Link>
              </motion.div>

              <motion.span className="service-hero__eyebrow" {...fadeUp(0.08, 12)}>
                <span className="service-hero__eyebrow-dot" aria-hidden="true" />
                Услуга студии
              </motion.span>

              <motion.h1 {...fadeUp(0.14, 26)}>{service.title}</motion.h1>

              <motion.p className="service-hero__lead" {...fadeUp(0.22, 20)}>
                {service.lead}
              </motion.p>

              <motion.div className="hero__actions service-actions" {...fadeUp(0.3, 16)}>
                <Link href="/#contact" className="btn btn--primary">
                  Обсудить задачу
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/#services" className="btn btn--ghost">
                  <ArrowLeft size={16} aria-hidden="true" />
                  Все услуги
                </Link>
              </motion.div>

              <motion.div className="service-hero__scrollcue" {...fadeUp(0.52, 10)} aria-hidden="true">
                <span className="service-hero__scrollcue-line" />
                <span className="service-hero__scrollcue-text">листайте вниз</span>
              </motion.div>
            </motion.div>

            <motion.aside
              className="service-panel"
              style={reduce ? undefined : { y: panelY }}
              initial={reduce ? { opacity: 1, x: 0 } : { opacity: 0, x: 28, y: 8 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.72, delay: reduce ? 0 : 0.2, ease: EASE }}
            >
              <div className="service-panel__head">
                <h2>Что входит</h2>
                <span className="service-panel__count">{service.includes.length}</span>
              </div>
              <ul className="check-list">
                {service.includes.map((item, index) => (
                  <motion.li
                    key={item}
                    initial={reduce ? { opacity: 1, x: 0 } : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: reduce ? 0 : 0.42,
                      delay: reduce ? 0 : 0.34 + index * 0.055,
                      ease: EASE,
                    }}
                  >
                    <span className="check-list__icon" aria-hidden="true">
                      <Check />
                    </span>
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.aside>
          </div>
        </div>
        <motion.div className="service-hero__glow" aria-hidden="true" style={reduce ? undefined : { y: glowY, x: glowX }} />
      </section>

      <section className="page-section page-section--line service-story" ref={storyRef}>
        <motion.div className="service-story__glow" aria-hidden="true" style={reduce ? undefined : { y: storyGlowY }} />
        <div className="wrap">
          <div className="service-story__layout">
            <motion.aside className="service-story__aside" {...inView(0)}>
              <span className="kicker">Подробнее</span>
              <h2>Как устроена работа</h2>
              <p className="service-story__lead">
                От идеи до запуска — без хаоса и лишних сюрпризов.
              </p>
              <div className="service-story__aside-mark" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </motion.aside>

            <div className="service-story__main">
              <ol className="service-story__list">
                {service.description.map((paragraph, index) => (
                  <motion.li
                    className="service-story__item"
                    key={paragraph}
                    {...inView(0.05 + index * 0.05)}
                  >
                    <span className="service-story__index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p>{paragraph}</p>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>

          {service.slug === "web-development" && (
            <ServiceProcess steps={service.process} reduce={reduce} />
          )}

          <motion.div className="service-story__stack" {...inView(0.08)}>
            <span className="service-story__stack-label">Стек</span>
            <div className="chip-row">
              {service.stack.map((item, index) => (
                <motion.span
                  className="chip"
                  key={item}
                  initial={reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: reduce ? 0 : 0.36,
                    delay: reduce ? 0 : 0.12 + index * 0.035,
                    ease: EASE,
                  }}
                  whileHover={reduce ? undefined : { y: -2, transition: { duration: 0.18 } }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {service.slug === "design" && <DesignShowcase />}

      {service.slug === "ci-cd" && <DevOpsShowcase />}

      {service.slug === "mobile-development" && <MobileScrollShowcase />}

      {service.slug === "web-development" && (
        <section className="kb-flow">
          <div className="wrap kb-grid">
            <motion.div
              className="kb-visual"
              initial={reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.985, y: 18 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
            >
              <div className="kb-visual__frame">
                <Keyboard3D />
                <div className="kb-visual__hint" aria-hidden="true">
                  <span className="kb-visual__hint-dot" />
                  интерактивная 3D-модель
                </div>
              </div>
            </motion.div>

            <motion.div
              className="kb-copy"
              initial={reduce ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.12, ease: EASE }}
            >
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
              <div className="kb-copy__points">
                {[
                  "Адаптив под реальные устройства",
                  "Плавные состояния и переходы",
                  "Чистый код для развития проекта",
                ].map((point, index) => (
                  <motion.div
                    className="kb-copy__point"
                    key={point}
                    initial={reduce ? { opacity: 1, x: 0 } : { opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.24 + index * 0.07, ease: EASE }}
                  >
                    <span className="kb-copy__point-icon" aria-hidden="true">
                      <Check />
                    </span>
                    <span>{point}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      <section className="page-section page-section--line">
        <div className="wrap">
          <motion.div className="section-head" {...inView(0)}>
            <div>
              <span className="kicker">Навигация</span>
              <h2>Нужно что-то другое?</h2>
            </div>
            <p className="section-head__lead">
              Остальные направления студии — выберите подходящее или скомбинируйте несколько.
            </p>
          </motion.div>
          <div className="service-list">
            {others.map((item, index) => (
              <motion.div
                key={item.slug}
                initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : index * 0.05, ease: EASE }}
              >
                <Link href={"/services/" + item.slug} className="service-row">
                  <span className="service-row__title">{item.title}</span>
                  <span className="service-row__desc">{item.short}</span>
                  <span className="service-row__arrow" aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section service-cta-section">
        <div className="wrap">
          <motion.div
            className="cta-band"
            initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: reduce ? 0 : 0.65, ease: EASE }}
          >
            <div>
              <span className="kicker">Следующий шаг</span>
              <h2>Нужна эта услуга?</h2>
              <p>Опишите задачу — уточним детали и предложим план.</p>
            </div>
            <Link href="/#contact" className="btn btn--primary">
              Обсудить проект
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </motion.div>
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
