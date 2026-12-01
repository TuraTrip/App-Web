package com.TuraTrip.backend.dtos.response;

import java.time.Instant;
import java.util.List;

/** Manifiesto público de descargas de las apps móviles (usuarios y empresas). */
public record DescargasResponse(
        Instant actualizadoEn,
        List<DescargaAppResponse> apps
) {
}
