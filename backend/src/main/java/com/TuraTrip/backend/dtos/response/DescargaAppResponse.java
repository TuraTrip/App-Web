package com.TuraTrip.backend.dtos.response;

import java.time.Instant;
import java.util.List;

/**
 * Descripción de una de las apps móviles publicadas (usuarios o empresas).
 *
 * {@code url} es una ruta relativa al propio backend, p. ej.
 * {@code /descargas/turatrip-usuarios-1.0.0.apk}. Cuando {@code disponible} es
 * {@code false} significa que todavía no hay un binario en el servidor.
 */
public record DescargaAppResponse(
        String id,
        String nombre,
        String descripcion,
        String version,
        List<String> plataformas,
        List<String> formatos,
        String url,
        boolean disponible,
        Long tamanoBytes,
        Instant publicadoEn
) {
}
