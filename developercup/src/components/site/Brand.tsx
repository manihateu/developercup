import Link from "next/link";

type BrandProps = {
  href?: string;
  className?: string;
};

export function Brand({ href = "/", className = "" }: BrandProps) {
  return (
    <Link
      href={href}
      className={"brand " + className}
      aria-label="DeveloperCup — на главную"
    >
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 8.5h11v6.2a4.3 4.3 0 0 1-4.3 4.3H8.8a4.3 4.3 0 0 1-4.3-4.3V8.5Z" />
          <path d="M15.5 10h2a2.4 2.4 0 0 1 0 4.8h-2" />
          <path d="M7.5 3.8 6.7 5.4M11.5 3.8l-.8 1.6" />
        </svg>
      </span>
      <span>
        <span className="brand__name">
          Developer<span>Cup</span>
        </span>
        <span className="brand__sub">web studio</span>
      </span>
    </Link>
  );
}
