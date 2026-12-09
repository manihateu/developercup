import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Stars } from "@/components/site/Stars";
import { getReviews, getTrustedBy, type Review, type TrustedBy } from "@/lib/content";

type ReviewsProps = { reviews: Review[]; logos: TrustedBy[] };

function plural(value: number, forms: [string, string, string]) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export default function ReviewsPage({ reviews, logos }: ReviewsProps) {
  return (
    <>
      <Head>
        <title>Отзывы — DeveloperCup</title>
        <meta
          name="description"
          content="Отзывы клиентов веб-студии DeveloperCup о работе над сайтами и приложениями."
        />
      </Head>

      <section className="page-hero">
        <div className="wrap">
          <div className="page-hero__grid">
            <div>
              <span className="kicker">Клиенты</span>
              <h1>Отзывы</h1>
              <p className="page-hero__lead">
                Что говорят люди, с которыми мы работали.
              </p>
            </div>
            <div className="page-hero__aside">
              <div className="page-hero__stat">
                <b>{reviews.length}</b>
                <span>{plural(reviews.length, ["отзыв", "отзыва", "отзывов"])}</span>
              </div>
              <div className="page-hero__stat">
                <b>{logos.length}</b>
                <span>{plural(logos.length, ["компания", "компании", "компаний"])}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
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

          {reviews.length === 0 ? (
            <div className="empty-state">Отзывы появятся здесь после публикации.</div>
          ) : (
            <div className="reviews-grid">
              {reviews.map((review) => (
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
          )}

          <div className="cta-band" style={{ marginTop: 40 }}>
            <div>
              <h2>Обсудим ваш проект</h2>
              <p>Расскажите задачу — предложим следующий шаг.</p>
            </div>
            <Link href="/#contact" className="btn btn--primary">
              Оставить заявку
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<ReviewsProps> = async () => ({
  props: { reviews: getReviews(), logos: getTrustedBy() },
});
