import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className={"theme-toggle " + className}
      onClick={toggleTheme}
      aria-label="Переключить тему"
      title="Переключить тему"
    >
      <Sun className="theme-toggle__sun" aria-hidden="true" />
      <Moon className="theme-toggle__moon" aria-hidden="true" />
    </button>
  );
}
