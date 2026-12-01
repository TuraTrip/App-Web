package com.TuraTrip.backend.controllers;

import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.TuraTrip.backend.dtos.response.DescargasResponse;
import com.TuraTrip.backend.services.DescargaService;

import lombok.RequiredArgsConstructor;

/**
 * Manifiesto público de descargas de las apps móviles (usuarios y empresas).
 *
 * Los binarios se sirven desde {@code GET /api/v1/descargas/archivo/{nombre}} con
 * los encabezados adecuados (Content-Type y Content-Disposition). La ruta
 * {@code /descargas/**} también se mantiene servida como estático vía
 * {@code WebConfig}, pero el endpoint bajo la API evita 401 por reglas heredadas
 * y permite controlar los headers.
 */
@RestController
@RequestMapping("/api/v1/descargas")
@RequiredArgsConstructor
public class DescargaController {

    private final DescargaService descargaService;

    @Value("${app.downloads-dir:/app/downloads}")
    private String downloadsDir;

    @GetMapping
    public ResponseEntity<DescargasResponse> listar() {
        return ResponseEntity.ok(descargaService.listar());
    }

    /**
     * Sirve un binario publicado por el pipeline (APK/AAB u otro archivo permitido).
     * Se valida que el nombre no contenga rutas y que el archivo exista dentro de
     * {@code app.downloads-dir}.
     */
    @GetMapping("/archivo/{nombre:.+}")
    public ResponseEntity<Resource> descargar(@PathVariable String nombre) {
        Path raiz = Paths.get(downloadsDir).toAbsolutePath().normalize();
        Path archivo = raiz.resolve(nombre).normalize();

        if (!archivo.startsWith(raiz) || !Files.isRegularFile(archivo)) {
            return ResponseEntity.notFound().build();
        }

        try {
            Resource recurso = new UrlResource(archivo.toUri());
            if (!recurso.exists() || !recurso.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
            String nombreLower = nombre.toLowerCase();
            if (nombreLower.endsWith(".apk")) {
                mediaType = MediaType.parseMediaType("application/vnd.android.package-archive");
            } else if (nombreLower.endsWith(".aab")) {
                mediaType = MediaType.APPLICATION_OCTET_STREAM;
            } else if (nombreLower.endsWith(".json")) {
                mediaType = MediaType.APPLICATION_JSON;
            }

            ContentDisposition contentDisposition = ContentDisposition.attachment()
                    .filename(archivo.getFileName().toString())
                    .build();

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition.toString())
                    .body(recurso);
        } catch (MalformedURLException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
