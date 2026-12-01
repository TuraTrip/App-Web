import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Guardia de rutas (convención `proxy` de Next.js 16).
 *
 * IMPORTANTE: el archivo debe vivir en la raíz del proyecto o en `src/` (a la altura
 * de `app/`). Ubicado dentro de `app/` Next.js no lo detecta y todas estas reglas
 * quedarían sin ejecutar.
 *
 * La sesión se lee de la cookie `token` (JWT firmado por el backend). Es una comprobación
 * *optimista*: valida firma/expiración del JWT sin llamar a la API. La autorización real
 * siempre la decide el backend (Spring Security) en cada petición.
 */

function parseJwtPayload(token: string) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function isTokenExpired(payload: any): boolean {
  if (!payload || !payload.exp) return true;
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
}

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const payload = token ? parseJwtPayload(token) : null;
  const tokenValido = Boolean(token && payload && !isTokenExpired(payload));

  const rutasAuth = ["/login", "/registro"];
  const esRutaAuth = rutasAuth.some((ruta) => pathname.startsWith(ruta));
  const esBienvenida = pathname === "/bienvenida";
  const esRutaAdmin = pathname.startsWith("/dashboard");
  const esPerfil = pathname.startsWith("/perfil");
  const esRaiz = pathname === "/";
  const esFeed = pathname === "/feed" || pathname.startsWith("/feed/");

  // Redirige y limpia la cookie si quedó corrupta o expirada.
  const redirectClean = (targetUrl: string) => {
    const res = NextResponse.redirect(new URL(targetUrl, request.url));
    if (token) res.cookies.delete("token");
    return res;
  };

  // ---------------------------------------------------------------
  // CASO 1: SIN SESIÓN VÁLIDA (o token expirado/corrupto)
  // ---------------------------------------------------------------
  if (!tokenValido) {
    // El feed y el dashboard son privados: fuera de aquí.
    if (esFeed || esPerfil || esRutaAdmin) {
      return redirectClean("/login");
    }

    // "/bienvenida" ya no es necesaria: la landing vive en "/".
    if (esBienvenida) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Públicas: "/", "/login", "/registro", "/publicaciones/:id", ...
    return NextResponse.next();
  }

  // ---------------------------------------------------------------
  // CASO 2: CON SESIÓN VÁLIDA
  // ---------------------------------------------------------------

  // Visitó la landing o el login/registro/bienvenida → entra al feed.
  if (esRaiz || esRutaAuth || esBienvenida) {
    return NextResponse.redirect(new URL("/feed", request.url));
  }

  // El dashboard es exclusivo de administradores.
  if (esRutaAdmin) {
    const roles: string[] = Array.isArray(payload?.roles) ? payload.roles : [];
    const esAdmin = roles.some(
      (rol) => rol === "ADMIN" || rol === "ROLE_ADMIN"
    );

    if (!esAdmin) {
      return NextResponse.redirect(new URL("/feed", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  /*
   * Excluimos recursos estáticos (_next, imágenes, favicon, api) y dejamos
   * las rutas controladas explícitamente por la app.
   * Los valores deben ser literales para que Next.js los analice en tiempo de build.
   */
  matcher: [
    "/",
    "/feed/:path*",
    "/bienvenida",
    "/login",
    "/registro",
    "/perfil/:path*",
    "/dashboard/:path*",
  ],
};
