"use client";

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import animationData from "../../../lottie/Figma_Website_Design_Animation_v1.json";

export function DesignLottie() {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<AnimationItem | null>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      const lottie = (await import("lottie-web/build/player/lottie_light")).default;
      if (cancelled || !containerRef.current) return;
      const animation = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: true,
        autoplay: !reduceMotion,
        animationData,
        rendererSettings: {
          preserveAspectRatio: "xMidYMid meet",
          progressiveLoad: true,
        },
      });
      animationRef.current = animation;
      if (reduceMotion) {
        animation.goToAndStop(0, true);
      } else if (!visibleRef.current) {
        animation.pause();
      }
    })();

    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((entry) => entry.isIntersecting);
        const animation = animationRef.current;
        if (!animation || reduceMotion) return;
        if (visibleRef.current) {
          animation.play();
        } else {
          animation.pause();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      animationRef.current?.destroy();
      animationRef.current = null;
    };
  }, []);

  return (
    <div className="design-lottie">
      <div
        ref={containerRef}
        className="design-lottie__canvas"
        role="img"
        aria-label="Анимация: создание макета сайта в Figma"
      />
    </div>
  );
}
