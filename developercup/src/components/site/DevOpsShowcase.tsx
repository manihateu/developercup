"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { DEVOPS_STEPS } from "@/lib/devopsPipeline";

const DevOpsPipeline3D = dynamic(
  () =>
    import("@/components/site/DevOpsPipeline3D").then((module) => module.DevOpsPipeline3D),
  {
    ssr: false,
    loading: () => <div className="devops-showcase__placeholder" aria-hidden="true" />,
  }
);

export function DevOpsShowcase() {
  const [activeStep, setActiveStep] = useState(0);
  const handleStageChange = useCallback((index: number) => setActiveStep(index), []);

  return (
    <section
      className="devops-showcase"
      aria-label="Как оживает инфраструктура: от коммита до продакшена"
    >
      <div className="wrap">
        <div className="devops-showcase__card">
          <div className="devops-showcase__stage">
            <DevOpsPipeline3D onStageChange={handleStageChange} />
          </div>

          <aside className="devops-showcase__side">
            <div className="devops-showcase__side-head">
              <span className="devops-showcase__eyebrow">Pipeline</span>
              <span className="devops-showcase__live">
                <span aria-hidden="true" />
                live
              </span>
            </div>

            <ol className="devops-steps">
              {DEVOPS_STEPS.map((step, index) => {
                const state =
                  index === activeStep ? " is-active" : index < activeStep ? " is-done" : "";
                return (
                  <li key={step.label} className={"devops-steps__item" + state}>
                    <span className="devops-steps__num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="devops-steps__label">{step.label}</span>
                    <span className="devops-steps__dot" aria-hidden="true" />
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      </div>
    </section>
  );
}
