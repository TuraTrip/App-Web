package com.TuraTrip.backend.dtos.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ValoracionExperienciaRequest(
    @NotNull(message = "La calificación es obligatoria")
    @Min(value = 1, message = "La calificación debe ser de al menos 1 estrella")
    @Max(value = 5, message = "La calificación no puede exceder 5 estrellas")
    Integer calificacion
) {}
