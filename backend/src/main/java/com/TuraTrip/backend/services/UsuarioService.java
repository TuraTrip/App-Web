package com.TuraTrip.backend.services;

import com.TuraTrip.backend.dtos.request.LoginRequest;
import com.TuraTrip.backend.dtos.request.RegistroRequest;
import com.TuraTrip.backend.dtos.response.AuthResponse;
import com.TuraTrip.backend.dtos.response.UsuarioResponse;

public interface UsuarioService {

    UsuarioResponse registrar(RegistroRequest request);

    AuthResponse login(LoginRequest request);

    /** Inicia sesión o registra al usuario a partir de la credencial (id_token) de Google. */
    AuthResponse autenticarConGoogle(String idToken);

    /** Alias explícito de registro con Google (crea la cuenta si no existe). */
    AuthResponse registrarConGoogle(String idToken);

    /** Alias explícito de inicio de sesión con Google (exige que la cuenta exista). */
    AuthResponse loginConGoogle(String idToken);
    void confirmarToken(String token);

    void solicitarRecuperacionClave(String correo);

    void cambiarClaveConToken(String token, String nuevaClave);

    void generarNuevoTokenVerificacion(String correo);
}
