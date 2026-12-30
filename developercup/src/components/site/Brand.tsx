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
        <img src="/logo.png" alt="" width={54} height={34} />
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
