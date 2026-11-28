package com.TuraTrip.backend.dtos.request;

import jakarta.validation.constraints.NotBlank;

/**
 * Credencial (id_token) emitida por Google para iniciar sesión / registrarse.
 */
public record GoogleLoginRequest(
        @NotBlank(message = "La credencial de Google es obligatoria")
        String idToken
) {
}