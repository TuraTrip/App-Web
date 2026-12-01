import apiClient from "@/lib/api-client";

export interface LoginPayload {
  correo: string;
  clave: string;
}

export interface RegistroPayload {
  nombre: string;
  correo: string;
  clave: string;
}

export const authService = {
  /**
   * Valida el token vigente contra el backend: devuelve el usuario autenticado
   * o lanza 401 si la sesión ya no es válida. Sirve tanto para la web como
   * para las apps Kotlin al arrancar con un token guardado.
   */
  async sesion() {
    const res = await apiClient.get("/v1/auth/sesion");
    return res.data;
  },

  async login(payload: LoginPayload) {
    const res = await apiClient.post("/v1/auth/login", payload);
    return res.data;
  },

  async loginConGoogle(idToken: string) {
    const res = await apiClient.post("/v1/auth/google", { idToken });
    return res.data;
  },

  async registroConGoogle(idToken: string) {
    const res = await apiClient.post("/v1/auth/google/registro", { idToken });
    return res.data;
  },

  async registroWithGoogle(idToken: string) {
    return this.registroConGoogle(idToken);
  },
  // Alias en inglés para compatibilidad con otros consumidores.
  async loginWithGoogle(idToken: string) {
    return this.loginConGoogle(idToken);
  },
  async registro(payload: RegistroPayload) {
    const res = await apiClient.post("/v1/auth/registro", payload);
    return res.data;
  },

  async confirmarCuenta(token: string) {
    const res = await apiClient.get(
      `/v1/auth/verificar?token=${encodeURIComponent(token)}`
    );
    return res.data;
  },

  async reenviarVerificacion(correo: string) {
    const res = await apiClient.post("/v1/auth/reenviar-verificacion", {
      correo,
    });
    return res.data;
  },

  async solicitarRestablecimiento(correo: string) {
    const res = await apiClient.post("/v1/auth/restablecer-clave/solicitar", {
      correo,
    });
    return res.data;
  },

  async confirmarRestablecimiento(token: string, nuevaClave: string) {
    const res = await apiClient.post("/v1/auth/restablecer-clave/confirmar", {
      token,
      nuevaClave,
    });
    return res.data;
  },
};
