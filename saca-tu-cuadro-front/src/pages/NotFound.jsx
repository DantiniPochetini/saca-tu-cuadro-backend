import { Link } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import Button from "../components/ui/Button";
import ThemeToggle from "../components/layout/ThemeToggle";
import { useAuth } from "../context/AuthContext";

export default function NotFound() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" />
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" />
        <div className="absolute left-1/2 top-1/2 h-px w-2/3 -translate-x-1/2 bg-brand/10" />
        <div className="absolute left-1/2 top-1/2 h-2/3 w-px -translate-y-1/2 bg-brand/10" />
      </div>

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <Link to="/" className="mb-8 flex items-center gap-2.5">
        <img
          src="/logo.png"
          alt="Saca tu Cuadro"
          className="logo-animado h-12 w-12 rounded-2xl object-contain"
        />
        <span className="font-display text-lg font-bold tracking-tight text-ink">
          SACA TU{" "}
          <span className="bg-gradient-to-r from-emerald-500 to-cyan-400 bg-clip-text text-transparent">
            CUADRO
          </span>
        </span>
      </Link>

      <p className="font-display text-[92px] font-bold leading-none text-ink/10 sm:text-[130px]">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
        Este balón salió de la cancha
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        La página que buscas no existe o cambió de lugar. Vuelve al inicio y sigue
        armando tu próximo reto.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button as={Link} to={isAuthenticated ? "/" : "/login"}>
          <Home className="h-4 w-4" />
          {isAuthenticated ? "Ir al inicio" : "Iniciar sesión"}
        </Button>
        <Button variant="secondary" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4" />
          Volver atrás
        </Button>
      </div>
    </div>
  );
}
