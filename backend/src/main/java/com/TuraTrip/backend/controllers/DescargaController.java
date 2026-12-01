package com.TuraTrip.backend.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.TuraTrip.backend.dtos.response.DescargasResponse;
import com.TuraTrip.backend.services.DescargaService;

import lombok.RequiredArgsConstructor;

/**
 * Manifiesto público de descargas de las apps móviles (usuarios y empresas).
 *
 * Los binarios en sí se sirven estáticamente desde {@code /descargas/**}
 * (ver {@code WebConfig}); aquí solo se expone qué hay disponible, con versión,
 * plataformas y tamaño, para que la Landing Page lo pinte.
 */
@RestController
@RequestMapping("/api/v1/descargas")
@RequiredArgsConstructor
public class DescargaController {

    private final DescargaService descargaService;

    @GetMapping
    public ResponseEntity<DescargasResponse> listar() {
        return ResponseEntity.ok(descargaService.listar());
    }
}
