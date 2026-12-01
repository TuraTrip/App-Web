"use client";

import { useEffect, useState } from "react";
import { Building2, Download, Smartphone } from "lucide-react";

/** Identificadores de las dos apps móviles que publica el pipeline del repo App-Movil. */
type AppId = "usuarios" | "empresas";

interface AppDescarga {
  id: AppId;
  nombre: string;
  descripcion?: string;
  version?: string;
  plataformas?: string[];
  formatos?: string[];
  /** Ruta pública (relativa al backend), p. ej. `/descargas/turatrip-usuarios-1.0.0.apk`. */
  url?: string | null;
  disponible?: boolean;
  tamanoBytes?: number | null;
  publicadoEn?: string | null;
}

interface ManifiestoDescargas {
  actualizadoEn?: string;
  apps: AppDescarga[];
}

/**
 * Valores por defecto: se usan si el backend no responde (API caída, CORS, despliegue
 * sin APKs) o si el manifiesto no trae la app. Se pueden sobrescribir en build con
 * `NEXT_PUBLIC_APP_USUARIOS_URL` / `NEXT_PUBLIC_APP_EMPRESAS_URL`.
 */
const APPS_POR_DEFECTO: Record<AppId, Required<Pick<AppDescarga, "id" | "nombre" | "descripcion" | "version" | "plataformas" | "formatos">>> = {
  usuarios: {
    id: "usuarios",
    nombre: "TuraTrip Viajeros",
    descripcion:
      "Descubre destinos, guarda los que te encantan y comparte tus experiencias con la comunidad.",
    version: "1.0.0",
    plataformas: ["Android 8.0+"],
    formatos: ["APK"],
  },
  empresas: {
    id: "empresas",
    nombre: "TuraTrip Empresas",
    descripcion:
      "Publica tu hotel, restaurante o experiencia, gestiona tu contenido y mide el impacto de tu negocio.",
    version: "1.0.0",
    plataformas: ["Android 8.0+"],
    formatos: ["APK"],
  },
};

const FALLBACK_URL: Record<AppId, string | undefined> = {
  usuarios: process.env.NEXT_PUBLIC_APP_USUARIOS_URL || undefined,
  empresas: process.env.NEXT_PUBLIC_APP_EMPRESAS_URL || undefined,
};

function formatearTamanio(bytes?: number | null) {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 0 : 1)} MB`;
}

function tarjeta(app: AppDescarga) {
  const porDefecto = APPS_POR_DEFECTO[app.id];
  const icono =
    app.id === "usuarios" ? (
      <Smartphone className="w-6 h-6" strokeWidth={2} />
    ) : (
      <Building2 className="w-6 h-6" strokeWidth={2} />
    );

  const url = FALLBACK_URL[app.id] || app.url || null;
  const version = app.version || porDefecto.version;
  const plataformas = app.plataformas?.length
    ? app.plataformas
    : porDefecto.plataformas;
  const formatos = app.formatos?.length ? app.formatos : porDefecto.formatos;
  const tamanio = formatearTamanio(app.tamanoBytes);

  return (
    <article className="flex flex-col rounded-3xl border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] bg-white dark:bg-[hsl(210_22%_10%)] p-6 shadow-sm hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[hsl(174_72%_40%)]/10 text-[hsl(174_72%_40%)]">
          {icono}
        </span>
        <span className="text-[11px] font-bold tracking-wide uppercase rounded-full bg-[hsl(38_95%_55%)]/15 text-[hsl(38_95%_35%)] dark:text-[hsl(38_95%_60%)] px-3 py-1">
          v{version}
        </span>
      </div>

      <h3
        className="mt-4 text-lg font-black text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)]"
        style={{ fontFamily: "Syne, sans-serif" }}
      >
        {app.nombre}
      </h3>
      <p className="mt-2 text-sm text-[hsl(210_10%_52%)] leading-relaxed flex-1">
        {app.descripcion || porDefecto.descripcion}
      </p>

      <dl className="mt-4 space-y-1.5 text-xs text-[hsl(210_10%_52%)]">
        <div className="flex justify-between gap-3">
          <dt className="font-semibold text-[hsl(210_15%_45%)]">Plataformas</dt>
          <dd className="text-right">{plataformas.join(", ")}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="font-semibold text-[hsl(210_15%_45%)]">Formato</dt>
          <dd className="text-right">{formatos.join(" · ")}</dd>
        </div>
        {tamanio && (
          <div className="flex justify-between gap-3">
            <dt className="font-semibold text-[hsl(210_15%_45%)]">Tamaño</dt>
            <dd className="text-right">{tamanio}</dd>
          </div>
        )}
      </dl>

      {url ? (
        <a
          href={url}
          download
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-[hsl(174_72%_40%)] px-6 py-3.5 text-white font-semibold text-sm hover:bg-[hsl(174_72%_35%)] transition-colors"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          <Download className="w-4 h-4" strokeWidth={2.5} />
          Descargar APK
        </a>
      ) : (
        <span
          aria-disabled="true"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] px-6 py-3.5 font-semibold text-sm text-[hsl(210_10%_52%)] cursor-not-allowed"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Próximamente
        </span>
      )}
    </article>
  );
}

/**
 * Sección de descargas de las dos apps móviles (usuarios y empresas).
 *
 * Lee el manifiesto publicado por el backend (`GET /api/v1/descargas`), que a su vez
 * refleja los APKs generados por el pipeline del repo App-Movil. Si el backend no
 * responde, se renderiza con los valores por defecto para no dejar la landing vacía.
 */
export default function DescargasApp() {
  const [apps, setApps] = useState<AppDescarga[]>([
    APPS_POR_DEFECTO.usuarios,
    APPS_POR_DEFECTO.empresas,
  ]);

  useEffect(() => {
    let cancelado = false;
    const base = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

    if (!base) return;

    const control = new AbortController();
    const tiempo = setTimeout(() => control.abort(), 6000);

    (async () => {
      try {
        const res = await fetch(`${base}/v1/descargas`, {
          signal: control.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return;
        const data = (await res.json()) as ManifiestoDescargas;
        if (cancelado || !Array.isArray(data.apps)) return;

        setApps(
          (["usuarios", "empresas"] as AppId[]).map((id) => {
            const remota = data.apps.find((a) => a.id === id);
            return { ...APPS_POR_DEFECTO[id], ...(remota || {}), id };
          })
        );
      } catch {
        // API caída o CORS: nos quedamos con los valores por defecto.
      } finally {
        clearTimeout(tiempo);
      }
    })();

    return () => {
      cancelado = true;
      control.abort();
      clearTimeout(tiempo);
    };
  }, []);

  return (
    <section
      id="descargas"
      className="mx-auto w-full max-w-5xl px-4 py-20 scroll-mt-20"
    >
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold tracking-[0.2em] uppercase text-[hsl(174_72%_40%)]">
          Apps móviles
        </span>
        <h2
          className="mt-3 text-3xl sm:text-4xl font-black text-[hsl(210_20%_12%)] dark:text-[hsl(174_20%_94%)] tracking-tight"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          Llévate TuraTrip contigo
        </h2>
        <p className="mt-3 text-[hsl(210_10%_52%)] text-sm sm:text-base leading-relaxed">
          Dos apps, un mismo destino: descarga la versión que corresponda a tu
          perfil y sincroniza tu experiencia con la web.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">{apps.map(tarjeta)}</div>
    </section>
  );
}
