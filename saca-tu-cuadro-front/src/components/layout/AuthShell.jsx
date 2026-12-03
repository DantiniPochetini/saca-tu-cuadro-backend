import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Swords, Trophy } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const FEATURES = [
  {
    icon: Swords,
    title: "Reta a cualquier cuadro",
    text: "Acuerda fecha, cancha y apuesta en segundos.",
  },
  {
    icon: Trophy,
    title: "Sube en el ranking",
    text: "Suma puntos y escala de Bronce a Diamante.",
  },
  {
    icon: ShieldCheck,
    title: "Resultados confiables",
    text: "Doble confirmación del marcador entre capitanes.",
  },
];

export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[1.08fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#04140f] text-emerald-50 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(900px_600px_at_20%_0%,rgba(16,185,129,0.35),transparent_60%),radial-gradient(700px_500px_at_100%_80%,rgba(34,211,238,0.2),transparent_60%)]" />
          <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,0.55)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.55)_1px,transparent_1px)] [background-size:64px_64px]" />
          <div className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-300/20" />
          <div className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-300/15" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-emerald-300/15" />
          <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Saca tu Cuadro"
              className="logo-animado h-12 w-12 rounded-2xl object-contain"
            />
            <div>
              <p className="font-display text-xl font-bold tracking-tight">
                SACA TU{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-300 bg-clip-text text-transparent">
                  CUADRO
                </span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-emerald-200/70">
                Retos · Fútbol 6
              </p>
            </div>
          </div>

          <div className="mt-16 max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              La cancha te espera
            </span>
            <h1 className="mt-5 font-display text-[42px] font-bold leading-[1.05] tracking-tight text-balance xl:text-5xl">
              Arma tu cuadro.
              <br />
              Reta al barrio.
              <br />
              <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                Hazte leyenda.
              </span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-emerald-100/70">
              La plataforma donde los equipos de fútbol 6 se retan, compiten y
              escalan el ranking del barrio. Sin excusas, solo fútbol.
            </p>
          </div>

          <div className="mt-12 grid max-w-lg gap-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-3.5 backdrop-blur-sm"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-emerald-50">
                      {feature.title}
                    </p>
                    <p className="text-xs leading-snug text-emerald-100/60">
                      {feature.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto flex items-center gap-2 pt-10 text-[11px] text-emerald-100/45">
            <span className="h-px w-10 bg-emerald-300/30" />
            Bronce · Plata · Oro · Diamante
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-4 py-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2 lg:hidden">
            <Logo />
          </div>
          <Link
            to="/"
            className="hidden items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink lg:flex"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-8">
          <div className="w-full max-w-[430px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
