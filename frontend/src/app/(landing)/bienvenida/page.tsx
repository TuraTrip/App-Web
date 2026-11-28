import Link from "next/link";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
export default function LandingPage() {
  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo decorativo */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[hsl(174_72%_15%)] flex-col items-center justify-center p-12">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[hsl(174_72%_25%)] opacity-40" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-[hsl(174_65%_30%)] opacity-30" />
        <div className="absolute top-1/2 left-1/4 w-40 h-40 rounded-full bg-[hsl(38_95%_55%)] opacity-10" />

        <div className="relative z-10 text-center">
          <h1
            className="text-6xl font-black text-white mb-4 tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Tura<span className="text-[hsl(38_95%_55%)]">Trip</span>
          </h1>
          <p className="text-[hsl(174_40%_75%)] text-lg leading-relaxed max-w-xs">
            Descubre lugares increíbles y comparte tus aventuras con viajeros de
            todo el mundo.
          </p>

          <div className="mt-12 space-y-3 text-left">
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
                  <p className="text-white text-sm font-medium">{place.name}</p>
                  <p className="text-[hsl(174_40%_70%)] text-xs">{place.loc}</p>
                </div>
                <span className="text-[hsl(38_95%_65%)] text-xs font-semibold">
                  ♥ {place.likes}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel derecho — CTA */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[hsl(0_0%_98%)] dark:bg-[hsl(210_22%_8%)]">
        <div className="w-full max-w-sm flex flex-col items-center gap-8">
          <div className="text-center lg:hidden">
            <h1
              className="text-4xl font-black tracking-tight text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)]"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Tura<span className="text-[hsl(174_72%_40%)]">Trip</span>
            </h1>
            <p className="mt-2 text-sm text-[hsl(210_10%_52%)]">
              Tu red social de turismo
            </p>
          </div>

          <div className="text-center hidden lg:block">
            <p className="text-sm text-[hsl(210_10%_52%)]">
              Bienvenido a TuraTrip
            </p>
            <p className="mt-1 text-xs text-[hsl(210_10%_65%)]">
              Únete a miles de viajeros
            </p>
          </div>

          <div className="w-full flex flex-col gap-3">
            <Link
              href="/registro"
              className="w-full flex items-center justify-center rounded-2xl bg-[hsl(174_72%_40%)] px-6 py-3.5 text-white font-semibold text-sm hover:bg-[hsl(174_72%_35%)] transition-colors"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Crear cuenta gratis
            </Link>

            <Link
              href="/login"
              className="w-full flex items-center justify-center rounded-2xl border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] px-6 py-3.5 text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)] font-semibold text-sm hover:border-[hsl(174_72%_40%)] hover:text-[hsl(174_72%_40%)] transition-colors"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Iniciar sesión
            </Link>
          </div>

          <div className="flex items-center gap-3 w-full">
            <div className="flex-1 h-px bg-[hsl(174_20%_88%)] dark:bg-[hsl(210_15%_20%)]" />
            <span className="text-xs text-[hsl(210_10%_52%)]">
              o continúa con
            </span>
            <div className="flex-1 h-px bg-[hsl(174_20%_88%)] dark:bg-[hsl(210_15%_20%)]" />
          </div>

          <GoogleAuthButton mode="login" />

          <p className="text-xs text-center text-[hsl(210_10%_52%)]">
            Al continuar aceptas nuestros{" "}
            <span className="text-[hsl(174_72%_40%)] cursor-pointer hover:underline">
              Términos de uso
            </span>{" "}
            y{" "}
            <span className="text-[hsl(174_72%_40%)] cursor-pointer hover:underline">
              Política de privacidad
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
