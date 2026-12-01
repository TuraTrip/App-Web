package com.TuraTrip.backend.dtos.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import com.TuraTrip.backend.models.TipoPublicacion;

import java.math.BigDecimal;

/**
 * Datos de una publicación. Se usa al crearla (parte JSON del multipart) y al editarla
 * (PUT con JSON). La ubicación es opcional, pero latitud y longitud van juntas.
 */
public record PublicacionRequest(
    @NotBlank(message = "El título es obligatorio")
    @Size(max = 255, message = "El título no puede exceder 255 caracteres")
    String titulo,

    @NotBlank(message = "La descripción es obligatoria")
    @Size(max = 1000, message = "La descripción no puede exceder 1000 caracteres")
    String descripcion,

    String categoria,

    @Size(max = 500, message = "La dirección no puede exceder 500 caracteres")
    String direccion,

    @DecimalMin(value = "-90.0", message = "Latitud inválida")
    @DecimalMax(value = "90.0", message = "Latitud inválida")
    Double latitud,

    @DecimalMin(value = "-180.0", message = "Longitud inválida")
    @DecimalMax(value = "180.0", message = "Longitud inválida")
    Double longitud,

    TipoPublicacion tipo,

    @DecimalMin(value = "0.0", message = "El precio por persona no puede ser negativo")
    @Digits(integer = 10, fraction = 2, message = "El precio debe tener hasta 10 enteros y 2 decimales")
    BigDecimal precioPorPersona,

    @Size(max = 100, message = "La duración no puede exceder 100 caracteres")
    String duracion,

    @Size(max = 500, message = "El contacto de reserva no puede exceder 500 caracteres")
    String contactoReserva

) {}
