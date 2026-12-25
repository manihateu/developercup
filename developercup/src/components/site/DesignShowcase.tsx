import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const DesignLottie = dynamic(
  () => import("@/components/site/DesignLottie").then((module) => module.DesignLottie),
  {
    ssr: false,
    loading: () => <div className="design-showcase__placeholder" aria-hidden="true" />,
  }
);

const POINTS = [
  "Сетка, отступы и типографика",
  "Компоненты и состояния в UI-ките",
  "Адаптив от мобильного до десктопа",
];

export function DesignShowcase() {
  return (
    <section className="design-showcase" aria-label="Веб-дизайн в Figma">
      <div className="wrap">
        <div className="design-showcase__card">
          <div className="design-showcase__stage">
            <DesignLottie />
          </div>

          <div className="design-showcase__footer">
            <ul className="design-showcase__points">
              {POINTS.map((point) => (
                <li key={point}>
                  <Check size={15} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/#contact" className="btn btn--primary btn--small">
              Обсудить дизайн
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
