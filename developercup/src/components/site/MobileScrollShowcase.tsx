"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const APP = "/images/projects/project-02";

const POINTS = [
  "Интерфейс, который ведёт пользователя за руку",
  "Нативная скорость и плавные жесты",
  "Готовность к запуску в сторах",
];

export function MobileScrollShowcase() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const card = cardRef.current;
    if (!root || !track || !card) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 900px)").matches
    ) {
      gsap.set("[data-floating-piece], [data-phone]", { autoAlpha: 1 });
      gsap.set("[data-copy] > *", { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set("[data-phone]", { transformOrigin: "50% 50%", z: 0.1 });
      gsap.set("[data-floating-piece]", { transformOrigin: "50% 50%", z: 0.1 });
      gsap.set("[data-copy] > *", { opacity: 0, y: 64 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to("[data-copy] > *", {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.18,
        ease: "power2.out",
      }, 0)
        .fromTo("[data-phone]",
          { y: 420, z: -600, rotationX: 26, scale: 0.72, autoAlpha: 0, filter: "blur(18px)", immediateRender: true },
          { y: 0, z: 0, rotationX: 0, scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 1.6, ease: "power2.out" },
          0.15)
        .fromTo("[data-floating-piece]",
          { y: 90, z: -180, rotationX: -36, autoAlpha: 0, filter: "blur(14px)", immediateRender: true },
          { y: 0, z: 0, rotationX: 0, autoAlpha: 1, filter: "blur(0px)", stagger: 0.22, duration: 1.1, ease: "power2.out" },
          1.0)
        .to({}, { duration: 0.9 })
        .to("[data-copy] > *", {
          y: -90, autoAlpha: 0, filter: "blur(10px)", stagger: 0.1, duration: 0.9,
        }, ">")
        .to("[data-floating-piece]", {
          y: -90, z: -260, scale: 0.88, rotationX: -10, autoAlpha: 0, filter: "blur(12px)", stagger: 0.1, duration: 1.2,
        }, "<")
        .to("[data-phone]", {
          y: -220, z: -500, rotationX: -26, rotationY: -18, scale: 0.62, autoAlpha: 0, filter: "blur(18px)", duration: 1.4,
        }, "<");
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = requestAnimationFrame(() => {
        const stage = cardRef.current?.querySelector<HTMLElement>("[data-device-stage]");
        if (!stage) return;
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        gsap.to(stage, {
          rotationY: x * 3,
          rotationX: -y * 3,
          duration: 1.2,
          ease: "power3.out",
          overwrite: "auto",
        });
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <section ref={rootRef} className="mobile-showcase">
      <div ref={trackRef} className="mobile-showcase__track">
        <div ref={cardRef} className="mobile-showcase__card">
          <div className="mobile-showcase__grid">
            <div data-copy className="mobile-showcase__copy">
              <div className="mobile-showcase__badges">
                <span className="mobile-showcase__badge">Мобильная разработка</span>
                <span className="mobile-showcase__badge">Приложение №2</span>
                <span className="mobile-showcase__badge">React Native · Expo</span>
              </div>
              <h2 className="mobile-showcase__title">Приложение, которое удобно держать в руке</h2>
              <p className="mobile-showcase__lead">
                Собираем приложения, в которых каждая кнопка на месте, а экран
                отвечает мгновенно — от первого запуска до релиза в сторах.
              </p>
              <ul className="mobile-showcase__points">
                {POINTS.map((point) => (
                  <li key={point}>
                    <Check size={16} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              {/*<p className="mobile-showcase__note">
                Интерфейс, карточки и телефон здесь — живая
                демонстрация того, как выглядит продукт в движении.
              </p>*/}
              <Link href="/#contact" className="mobile-showcase__link">
                Обсудить приложение
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="mobile-showcase__stage">
              <div data-device-stage className="mobile-showcase__device">
                <div className="mobile-showcase__device-inner">
                  <Image
                    data-phone
                    unoptimized
                    src={APP + "/phone2.png"}
                    alt="Экран мобильного приложения"
                    width={672}
                    height={868}
                    draggable={false}
                    className="mobile-showcase__phone"
                  />
                  <Image data-floating-piece unoptimized src={APP + "/top.png"} alt="" width={389} height={203} draggable={false} className="mobile-showcase__piece mobile-showcase__piece--top" />
                  <Image data-floating-piece unoptimized src={APP + "/bot3.png"} alt="" width={389} height={218} draggable={false} className="mobile-showcase__piece mobile-showcase__piece--b3" />
                  <Image data-floating-piece unoptimized src={APP + "/bot2.png"} alt="" width={389} height={218} draggable={false} className="mobile-showcase__piece mobile-showcase__piece--b2" />
                  <Image data-floating-piece unoptimized src={APP + "/bot1.png"} alt="" width={389} height={218} draggable={false} className="mobile-showcase__piece mobile-showcase__piece--b1" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
