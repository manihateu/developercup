import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClientsMarquee } from "@/components/site/ClientsMarquee";
import { Stars } from "@/components/site/Stars";
import { getReviews, getTrustedBy, type Review, type TrustedBy } from "@/lib/content";

type ReviewsProps = { reviews: Review[]; logos: TrustedBy[] };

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
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="wrap">
          <ClientsMarquee logos={logos} />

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
