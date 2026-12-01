-- V14: alinea `valoraciones_experiencia.calificacion` con la entidad JPA.
--
-- Motivo: `ValoracionExperiencia.calificacion` es `Integer`, y Hibernate espera
-- `INT (Types#INTEGER)`. Con `JPA_DDL_AUTO=validate` (valor por defecto en el
-- workflow de despliegue) el arranque abortaba con:
--
--   Schema validation: wrong column type encountered in column [calificacion]
--   in table [valoraciones_experiencia];
--   found [tinyint (Types#TINYINT)], but expecting [integer (Types#INTEGER)]
--
-- No se edita V13 porque ya está aplicado en producción (Flyway compararía el
-- checksum y fallaría la validación al arrancar).
--
-- La tabla está vacía al momento de desplegar, así que el ALTER es instantáneo.
-- La restricción chk_valoracion_calificacion (calificacion BETWEEN 1 AND 5) no
-- se redefine: MODIFY COLUMN la conserva (verificado sobre MySQL 9.7).
ALTER TABLE valoraciones_experiencia
    MODIFY COLUMN calificacion INT NOT NULL;
