import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-line bg-surface/70 text-muted transition-all duration-300 hover:border-line-strong hover:text-brand"
      aria-label={isDark ? "Activar tema claro" : "Activar tema oscuro"}
      title={isDark ? "Tema claro" : "Tema oscuro"}
    >
      <Sun
        className={`absolute h-[18px] w-[18px] transition-all duration-500 ${
          isDark
            ? "translate-y-6 rotate-90 opacity-0"
            : "translate-y-0 rotate-0 opacity-100 text-amber-500"
        }`}
      />
      <Moon
        className={`absolute h-[18px] w-[18px] transition-all duration-500 ${
          isDark
            ? "translate-y-0 rotate-0 opacity-100 text-cyan-300"
            : "-translate-y-6 -rotate-90 opacity-0"
        }`}
      />
    </button>
  );
}
