import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./Navbar";
import MobileNav from "./MobileNav";

export default function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full border border-brand/10" />
        <div className="absolute -right-24 top-24 h-[320px] w-[320px] rounded-full border border-accent/10" />
        <div className="absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-brand/20 to-transparent" />
      </div>

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-14 lg:pt-9">
        <Outlet />
      </main>

      <footer className="hidden border-t border-line/60 py-5 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 text-xs text-muted">
          <span className="font-display font-semibold tracking-tight text-ink">
            SACA TU CUADRO
          </span>
          <span>Retos, ranking y fútbol 6 para el barrio.</span>
        </div>
      </footer>

      <MobileNav />
    </div>
  );
}
