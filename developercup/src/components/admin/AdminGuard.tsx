import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/router";

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/check")
      .then((response) => {
        if (!active) return;
        if (response.ok) {
          setReady(true);
        } else {
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="admin-loading">
        <span className="skeleton" style={{ width: 180, height: 14 }} />
        <span className="skeleton" style={{ width: 260, height: 14 }} />
      </div>
    );
  }

  return <>{children}</>;
}
