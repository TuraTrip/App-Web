ALTER TABLE publicaciones
    ADD COLUMN tipo VARCHAR(20) NOT NULL DEFAULT 'PUBLICACION',
    ADD COLUMN precio_por_persona DECIMAL(12, 2) NULL,
    ADD COLUMN duracion VARCHAR(100) NULL,
    ADD COLUMN contacto_reserva VARCHAR(500) NULL;

CREATE TABLE valoraciones_experiencia (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    publicacion_id BIGINT NOT NULL,
    calificacion TINYINT NOT NULL,
    fecha_creacion DATETIME(6) NOT NULL,
    CONSTRAINT uq_valoracion_usuario_publicacion UNIQUE (usuario_id, publicacion_id),
    CONSTRAINT chk_valoracion_calificacion CHECK (calificacion BETWEEN 1 AND 5),
    CONSTRAINT fk_valoracion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
    CONSTRAINT fk_valoracion_publicacion FOREIGN KEY (publicacion_id) REFERENCES publicaciones (id) ON DELETE CASCADE,
    INDEX idx_valoracion_publicacion (publicacion_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
