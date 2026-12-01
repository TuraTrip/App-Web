"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthActions } from "@/hooks/useAuthActions";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentityApi {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          theme: "outline";
          size: "large";
          text: "signup_with" | "signin_with";
          shape: "pill";
          width: number;
        }
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentityApi;
    __turatripGoogleInitializedClientId?: string;
    __turatripGoogleCredentialHandler?: (
      response: GoogleCredentialResponse
    ) => void;
  }
}

const GOOGLE_SCRIPT_ID = "google-identity-services";
const GOOGLE_SCRIPT_URL = "https://accounts.google.com/gsi/client";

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

    let cancelled = false;

    const handleCredential = async (response: GoogleCredentialResponse) => {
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
    };

    window.__turatripGoogleCredentialHandler = handleCredential;

    const initialize = () => {
      if (cancelled || !window.google || !ref.current) return;

      const initializedClientId =
        window.__turatripGoogleInitializedClientId;
      if (initializedClientId && initializedClientId !== clientId) {
        setError("Google está inicializado con otro cliente. Recarga la página.");
        return;
      }

      if (!initializedClientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            window.__turatripGoogleCredentialHandler?.(response);
          },
        });
        window.__turatripGoogleInitializedClientId = clientId;
      }

      ref.current.replaceChildren();
      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        text: mode === "registro" ? "signup_with" : "signin_with",
        shape: "pill",
        width: 320,
      });
    };

    let script = document.getElementById(
      GOOGLE_SCRIPT_ID
    ) as HTMLScriptElement | null;
    const onScriptLoad = () => {
      if (script) script.dataset.loaded = "true";
      initialize();
    };
    const onScriptError = () => {
      if (script) script.dataset.failed = "true";
      setError("No se pudo cargar el servicio de Google.");
    };

    if (window.google) {
      initialize();
    } else if (script?.dataset.loaded === "true") {
      initialize();
    } else if (script?.dataset.failed === "true") {
      onScriptError();
    } else {
      if (!script) {
        script = document.createElement("script");
        script.id = GOOGLE_SCRIPT_ID;
        script.src = GOOGLE_SCRIPT_URL;
        script.async = true;
        script.defer = true;
      }

      script.addEventListener("load", onScriptLoad);
      script.addEventListener("error", onScriptError);
      if (!script.parentNode) document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (window.__turatripGoogleCredentialHandler === handleCredential) {
        window.__turatripGoogleCredentialHandler = undefined;
      }
      script?.removeEventListener("load", onScriptLoad);
      script?.removeEventListener("error", onScriptError);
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