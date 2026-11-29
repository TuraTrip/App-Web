"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthActions } from "@/hooks/useAuthActions";

declare global {
  interface Window {
    google?: any;
  }
}

interface GoogleAuthButtonProps {
  mode?: "login" | "registro";
}

export function GoogleAuthButton({ mode = "login" }: GoogleAuthButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { loginConGoogle, registroConGoogle } = useAuthActions();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !ref.current) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (!window.google || !ref.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          setCargando(true);
          setError(null);
          try {
            if (mode === "registro") {
              await registroConGoogle(response.credential);
            } else {
              await loginConGoogle(response.credential);
            }
          } catch (err: any) {
            const mensaje =
              err?.response?.data?.error ||
              err?.response?.data?.message ||
              err?.message ||
              "No se pudo iniciar sesión con Google. Intenta más tarde.";
            setError(mensaje);
          } finally {
            setCargando(false);
          }
        },
      });

      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        text: mode === "registro" ? "signup_with" : "signin_with",
        shape: "pill",
        width: 320,
      });
    };

    document.body.appendChild(script);

    return () => {
      if (script.parentNode) script.parentNode.removeChild(script);
    };
  }, [clientId, mode, loginConGoogle, registroConGoogle]);

  if (!clientId) {
    return (
      <button
        type="button"
        disabled
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[hsl(174_20%_88%)] dark:border-[hsl(210_15%_20%)] px-6 py-3 text-sm text-[hsl(210_10%_52%)] cursor-not-allowed opacity-60"
      >
        Google (configurar NEXT_PUBLIC_GOOGLE_CLIENT_ID)
      </button>
    );
  }

  return (
    <div className="w-full flex flex-col gap-2">
      <div ref={ref} className="w-full flex justify-center" />
      {cargando && (
        <p className="text-xs text-center text-[hsl(210_10%_52%)]">
          Conectando con Google…
        </p>
      )}
      {error && (
        <p className="text-xs text-center text-red-600">{error}</p>
      )}
    </div>
  );
}