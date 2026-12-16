import Link from "next/link";
import { Activity, ArrowRight, Atom, Check, Zap } from "lucide-react";

const TECHS = [
  { label: "React Native", Icon: Atom, position: "phone-chip--a" },
  { label: "Expo", Icon: Zap, position: "phone-chip--b" },
  { label: "Reanimated", Icon: Activity, position: "phone-chip--c" },
];

const POINTS = [
  "iOS и Android из одной кодовой базы",
  "Живые анимации и понятные жесты",
  "Сборка, тестирование и релиз в сторах",
];

export function PhoneMockup() {
  return (
    <section className="phone-flow" aria-labelledby="mobile-mockup-title">
      <div className="wrap phone-flow__grid">
        <div className="phone-stage">
          <div className="phone-wrap">
            <div
              className="phone"
              role="img"
              aria-label="Демонстрационный макет экрана мобильного приложения: поиск подработки, карта и карточки заказов"
            >
              <div className="phone__screen">
                <img
                  src="/projects/mobile-mock.svg"
                  alt=""
                  width={300}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="phone__notch" aria-hidden="true" />
              <span className="phone__side phone__side--silent" aria-hidden="true" />
              <span className="phone__side phone__side--volume" aria-hidden="true" />
              <span className="phone__side phone__side--power" aria-hidden="true" />
            </div>

            {TECHS.map(({ label, Icon, position }) => (
              <span className={"phone-chip " + position} key={label} aria-hidden="true">
                <Icon size={13} strokeWidth={2.2} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="phone-copy">
          <span className="kicker">Мобильная разработка</span>
          <h2 id="mobile-mockup-title">Приложение, которое удобно держать в руке</h2>
          <p>
            Показываем не слайды, а живой интерфейс: экран, навигацию, состояния
            и анимации. По макету видно, как приложение будет ощущаться
            в работе.
          </p>
          <ul className="phone-points">
            {POINTS.map((point) => (
              <li key={point}>
                <Check size={15} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <p className="phone-note">
            На экране — демонстрационный макет. Позже поставим сюда реальный скрин.
          </p>
          <Link href="/#contact" className="text-link phone-copy__link">
            Обсудить приложение
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
