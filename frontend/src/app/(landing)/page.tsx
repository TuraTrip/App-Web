import Link from "next/link";
import DescargasApp from "@/components/landing/DescargasApp";
import { Compass, HeartHandshake, MapPinned, Sparkles } from "lucide-react";

const CARACTERISTICAS = [
  {
    icono: Compass,
    titulo: "Explora destinos",
    texto:
      "Encuentra lugares, rutas y experiencias recomendadas por viajeros reales, con fotos y mapas.",
  },
  {
    icono: HeartHandshake,
    titulo: "Comparte tu experiencia",
    texto:
      "Publica tus aventuras, recibe comentarios y guarda los lugares que no quieres olvidar.",
  },
  {
    icono: MapPinned,
    titulo: "Para tu negocio",
    texto:
      "Las empresas publican su oferta y llegan a viajeros que ya están planeando su próximo viaje.",
  },
];

export const metadata = {
  title: "TuraTrip - Tu red social de turismo",
  description:
    "Descubre lugares increíbles, comparte tus aventuras y conecta con viajeros y empresas de todo el mundo.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[hsl(0_0%_98%)] dark:bg-[hsl(210_22%_8%)] text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)]">
      {/* ---------------------------------------------------------- Barra */}
      <header className="sticky top-0 z-40 border-b border-[hsl(174_20%_90%)] dark:border-[hsl(210_15%_18%)] bg-white/80 dark:bg-[hsl(210_22%_8%)]/85 backdrop-blur-md">
        <div className="mx-auto w-full max-w-6xl px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-black text-xl tracking-wider text-[hsl(174_72%_40%)]"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Tura<span className="text-[hsl(38_95%_55%)]">Trip</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)] hover:text-[hsl(174_72%_40%)] transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="px-4 py-2 rounded-xl bg-[hsl(174_72%_40%)] text-white text-sm font-semibold hover:bg-[hsl(174_72%_35%)] transition-colors shadow-sm"
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      {/* ---------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -left-32 w-[28rem] h-[28rem] rounded-full bg-[hsl(174_72%_40%)] opacity-10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-32 w-[26rem] h-[26rem] rounded-full bg-[hsl(38_95%_55%)] opacity-10 blur-2xl" />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-20 sm:py-28 grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] bg-white dark:bg-[hsl(210_22%_10%)] px-4 py-1.5 text-xs font-semibold text-[hsl(174_72%_35%)] dark:text-[hsl(174_72%_55%)]">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2.5} />
              Tu red social de turismo
            </span>

            <h1
              className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Descubre el mundo.
              <br />
              <span className="text-[hsl(174_72%_40%)]">Comparte</span> cada{" "}
              <span className="text-[hsl(38_95%_45%)] dark:text-[hsl(38_95%_55%)]">
                aventura
              </span>
              .
            </h1>

            <p className="mt-5 text-[hsl(210_10%_52%)] text-base sm:text-lg leading-relaxed max-w-xl">
              TuraTrip conecta viajeros, lugares y empresas en un solo lugar:
              publica tus experiencias, sigue a quienes te inspiran y descubre
              destinos recomendados por la comunidad.
            </p>

            {/* CTA principales */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/registro"
                className="inline-flex items-center justify-center rounded-2xl bg-[hsl(174_72%_40%)] px-8 py-4 text-white font-semibold text-base hover:bg-[hsl(174_72%_35%)] transition-colors shadow-lg shadow-[hsl(174_72%_40%)]/20"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Crear cuenta gratis
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-2xl border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] bg-white dark:bg-[hsl(210_22%_10%)] px-8 py-4 font-semibold text-base hover:border-[hsl(174_72%_40%)] hover:text-[hsl(174_72%_40%)] transition-colors"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Iniciar sesión
              </Link>
            </div>

            <p className="mt-4 text-xs text-[hsl(210_10%_65%)]">
              ¿Ya tienes cuenta? Inicia sesión para volver a tu feed.
            </p>
          </div>

          {/* Panel decorativo con destinos destacados */}
          <div className="relative">
            <div className="rounded-3xl bg-[hsl(174_72%_15%)] dark:bg-[hsl(174_72%_12%)] p-8 shadow-2xl">
              <p
                className="text-2xl font-black text-white"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Destinos que{" "}
                <span className="text-[hsl(38_95%_55%)]">están de moda</span>
              </p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    emoji: "🏔️",
                    name: "Sierra Nevada",
                    loc: "Colombia",
                    likes: 234,
                  },
                  {
                    emoji: "🏖️",
                    name: "Playa Spratt Bight",
                    loc: "San Andrés",
                    likes: 189,
                  },
                  {
                    emoji: "🏛️",
                    name: "Castillo San Felipe",
                    loc: "Cartagena",
                    likes: 312,
                  },
                ].map((place) => (
                  <div
                    key={place.name}
                    className="flex items-center gap-3 bg-white/10 rounded-2xl px-4 py-3"
                  >
                    <span className="text-2xl">{place.emoji}</span>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">
                        {place.name}
                      </p>
                      <p className="text-[hsl(174_40%_70%)] text-xs">
                        {place.loc}
                      </p>
                    </div>
                    <span className="text-[hsl(38_95%_65%)] text-xs font-semibold">
                      ♥ {place.likes}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- Características */}
      <section className="border-t border-[hsl(174_20%_90%)] dark:border-[hsl(210_15%_18%)] bg-white dark:bg-[hsl(210_22%_10%)]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 grid gap-6 sm:grid-cols-3">
          {CARACTERISTICAS.map(({ icono: Icono, titulo, texto }) => (
            <div
              key={titulo}
              className="rounded-3xl border border-[hsl(174_20%_90%)] dark:border-[hsl(210_15%_18%)] p-6"
            >
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[hsl(174_72%_40%)]/10 text-[hsl(174_72%_40%)]">
                <Icono className="w-5 h-5" strokeWidth={2.25} />
              </span>
              <h3
                className="mt-4 font-black text-base"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {titulo}
              </h3>
              <p className="mt-2 text-sm text-[hsl(210_10%_52%)] leading-relaxed">
                {texto}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- Descargas */}
      <DescargasApp />

      {/* ---------------------------------------------------------- Footer */}
      <footer className="mt-auto border-t border-[hsl(174_20%_90%)] dark:border-[hsl(210_15%_18%)]">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[hsl(210_10%_52%)]">
          <p>© 2026 TuraTrip. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <Link href="/registro" className="hover:text-[hsl(174_72%_40%)]">
              Crear cuenta
            </Link>
            <Link href="/login" className="hover:text-[hsl(174_72%_40%)]">
              Iniciar sesión
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
