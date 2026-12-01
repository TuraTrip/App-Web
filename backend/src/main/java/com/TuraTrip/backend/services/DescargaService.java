package com.TuraTrip.backend.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.TuraTrip.backend.dtos.response.DescargaAppResponse;
import com.TuraTrip.backend.dtos.response.DescargasResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lee los binarios (APK/AAB) que publica el pipeline del repo App-Movil y arma el
 * manifiesto que consume la Landing Page.
 *
 * Los archivos viven en {@code app.downloads-dir} y se sirven públicamente en
 * {@code /descargas/**}. Es opcional un {@code descargas.json} en esa misma carpeta
 * con metadatos escritos por el pipeline (versión real, plataformas, formatos):
 * si no existe, el manifiesto se reconstruye listando los APK disponibles.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DescargaService {

    /** Nombre del archivo de metadatos opcional que genera el pipeline móvil. */
    static final String MANIFIESTO = "descargas.json";

    /** Carpeta pública bajo la que se sirven los binarios (ver {@code WebConfig}). */
    static final String RUTA_DESCARGAS = "descargas";

    private static final List<String> EXTENSIONES = List.of(".apk", ".aab");
    private static final Comparator<Instant> FECHA =
            Comparator.nullsFirst(Comparator.naturalOrder());

    /** Las dos apps que se distribuyen. El orden define el orden en la Landing. */
    private static final List<AppDefecto> APPS = List.of(
            new AppDefecto("usuarios", "TuraTrip Viajeros",
                    "Descubre destinos, guarda los que te encantan y comparte tus "
                            + "experiencias con la comunidad."),
            new AppDefecto("empresas", "TuraTrip Empresas",
                    "Publica tu hotel, restaurante o experiencia, gestiona tu contenido "
                            + "y mide el impacto de tu negocio.")
    );

    private final ObjectMapper objectMapper;

    @Value("${app.downloads-dir:/app/downloads}")
    private String downloadsDir;

    public DescargasResponse listar() {
        List<Path> artefactos = listarArtefactos();
        Map<String, JsonNode> metadatos = leerManifiesto();

        List<DescargaAppResponse> apps = APPS.stream()
                .map(app -> construir(app, metadatos.get(app.id()), artefactos))
                .toList();

        Instant actualizadoEn = artefactos.stream()
                .map(this::fechaDe)
                .filter(Objects::nonNull)
                .max(FECHA)
                .orElse(null);

        return new DescargasResponse(actualizadoEn, apps);
    }

    private DescargaAppResponse construir(AppDefecto app, JsonNode meta, List<Path> artefactos) {
        String nombre = texto(meta, "nombre").orElse(app.nombre());
        String descripcion = texto(meta, "descripcion").orElse(app.descripcion());
        String version = texto(meta, "version").orElse(null);
        List<String> plataformas = lista(meta, "plataformas", List.of("Android 8.0+"));
        List<String> formatos = lista(meta, "formatos", List.of("APK"));

        Optional<Path> archivo = elegirArchivo(app.id(), meta, artefactos);

        if (archivo.isEmpty()) {
            // Sin binario todavía: la Landing mostrará "Próximamente".
            return new DescargaAppResponse(
                    app.id(), nombre, descripcion, version, plataformas, formatos,
                    null, false, null, null);
        }

        Path elegido = archivo.get();
        return new DescargaAppResponse(
                app.id(), nombre, descripcion, version, plataformas, formatos,
                "/" + RUTA_DESCARGAS + "/" + elegido.getFileName(),
                true,
                tamanoDe(elegido),
                fechaDe(elegido));
    }

    /**
     * Prioriza el archivo exacto que indique el manifiesto; si no, el más reciente
     * de la app, prefiriendo el APK (descarga directa) sobre el AAB.
     */
    private Optional<Path> elegirArchivo(String appId, JsonNode meta, List<Path> artefactos) {
        String indicado = texto(meta, "archivo").orElse(null);
        if (indicado != null) {
            Path raiz = directorio();
            Path candidato = raiz.resolve(indicado).normalize();

            // El manifiesto lo escribe nuestro propio pipeline, pero no se admite
            // ninguna ruta que escape de la carpeta de descargas.
            if (candidato.startsWith(raiz) && Files.isRegularFile(candidato)) {
                return Optional.of(candidato);
            }
            log.warn("descargas: el manifiesto indica '{}', pero no existe en {}", indicado, downloadsDir);
        }

        return artefactos.stream()
                .filter(archivo -> nombreDe(archivo).contains(appId))
                .max(this::compararArtefactos);
    }

    /** Ordena por fecha (la más reciente gana) y, a igual fecha, prefiere el APK. */
    private int compararArtefactos(Path izquierda, Path derecha) {
        int porFecha = FECHA.compare(fechaDe(izquierda), fechaDe(derecha));
        if (porFecha != 0) {
            return porFecha;
        }
        return Boolean.compare(esApk(izquierda), esApk(derecha));
    }

    private List<Path> listarArtefactos() {
        Path dir = directorio();
        if (!Files.isDirectory(dir)) {
            return List.of();
        }

        try (Stream<Path> contenido = Files.list(dir)) {
            return contenido
                    .filter(Files::isRegularFile)
                    .filter(archivo -> EXTENSIONES.stream().anyMatch(e -> nombreDe(archivo).endsWith(e)))
                    .toList();
        } catch (IOException e) {
            log.warn("No se pudo listar la carpeta de descargas {}: {}", downloadsDir, e.getMessage());
            return List.of();
        }
    }

    private Map<String, JsonNode> leerManifiesto() {
        Path archivo = directorio().resolve(MANIFIESTO);
        if (!Files.isRegularFile(archivo)) {
            return Map.of();
        }

        try {
            JsonNode raiz = objectMapper.readTree(archivo.toFile());
            JsonNode apps = raiz.path("apps");
            if (!apps.isArray()) {
                return Map.of();
            }

            Map<String, JsonNode> porId = new HashMap<>();
            for (JsonNode app : apps) {
                String id = app.path("id").asText(null);
                if (id != null && !id.isBlank()) {
                    porId.put(id, app);
                }
            }
            return porId;
        } catch (IOException e) {
            log.warn("No se pudo leer {}: {}", archivo, e.getMessage());
            return Map.of();
        }
    }

    private Path directorio() {
        return Paths.get(downloadsDir).toAbsolutePath().normalize();
    }

    private String nombreDe(Path archivo) {
        return archivo.getFileName().toString().toLowerCase(Locale.ROOT);
    }

    private boolean esApk(Path archivo) {
        return nombreDe(archivo).endsWith(".apk");
    }

    private Long tamanoDe(Path archivo) {
        try {
            return Files.size(archivo);
        } catch (IOException e) {
            return null;
        }
    }

    private Instant fechaDe(Path archivo) {
        try {
            return Files.getLastModifiedTime(archivo).toInstant();
        } catch (IOException e) {
            return null;
        }
    }

    private Optional<String> texto(JsonNode meta, String campo) {
        if (meta == null) {
            return Optional.empty();
        }
        JsonNode valor = meta.get(campo);
        if (valor == null || valor.isNull() || valor.asText().isBlank()) {
            return Optional.empty();
        }
        return Optional.of(valor.asText());
    }

    private List<String> lista(JsonNode meta, String campo, List<String> porDefecto) {
        JsonNode valor = meta == null ? null : meta.get(campo);
        if (valor == null || !valor.isArray() || valor.isEmpty()) {
            return porDefecto;
        }

        List<String> elementos = new ArrayList<>();
        valor.forEach(n -> {
            if (n != null && !n.isNull() && !n.asText().isBlank()) {
                elementos.add(n.asText());
            }
        });
        return elementos.isEmpty() ? porDefecto : List.copyOf(elementos);
    }

    private record AppDefecto(String id, String nombre, String descripcion) {
    }
}
