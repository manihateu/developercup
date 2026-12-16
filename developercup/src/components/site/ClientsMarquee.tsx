import type { CSSProperties } from "react";
import type { TrustedBy } from "@/lib/content";

export function ClientsMarquee({ logos }: { logos: TrustedBy[] }) {
  if (logos.length === 0) return null;

  const rows = [0, 1, 2].map((rowIndex) => {
    const row = logos.map((_, index) => logos[(index + rowIndex) % logos.length]);
    const repeat = Math.max(2, Math.ceil(10 / logos.length));
    const half = Array.from({ length: repeat }).flatMap(() => row);
    return [...half, ...half];
  });

  return (
    <div className="clients">
      <div className="clients__head">
        <span className="clients__label">Нам доверяют</span>
        <span className="clients__hint">компании, с которыми уже работали</span>
      </div>
      <div className="clients__marquee">
        {rows.map((row, rowIndex) => (
          <div
            className="clients__lane"
            key={rowIndex}
            style={{ "--duration": 48 + rowIndex * 7 + "s" } as CSSProperties}
          >
            <div className="clients__row">
              {row.map((logo, index) => {
                const accessible = rowIndex === 0 && index < logos.length;
                return (
                  <div
                    className="client-logo"
                    key={rowIndex + "-" + logo.id + "-" + index}
                    aria-hidden={accessible ? undefined : true}
                  >
                    <img
                      src={logo.logo}
                      alt={accessible ? logo.name : ""}
                      loading="lazy"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
