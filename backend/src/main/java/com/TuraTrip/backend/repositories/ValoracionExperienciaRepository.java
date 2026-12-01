package com.TuraTrip.backend.repositories;

import com.TuraTrip.backend.models.ValoracionExperiencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ValoracionExperienciaRepository extends JpaRepository<ValoracionExperiencia, Long> {

    Optional<ValoracionExperiencia> findByUsuarioIdAndPublicacionId(Long usuarioId, Long publicacionId);

    @Query("""
        select v.publicacion.id as publicacionId,
               avg(v.calificacion) as calificacionPromedio,
               count(v.id) as totalValoraciones
        from ValoracionExperiencia v
        where v.publicacion.id in :publicacionIds
        group by v.publicacion.id
        """)
    List<ResumenValoracionProjection> resumirPorPublicacionIds(
        @Param("publicacionIds") Collection<Long> publicacionIds
    );

    @Query("""
        select v.publicacion.id as publicacionId, v.calificacion as calificacion
        from ValoracionExperiencia v
        where v.usuario.id = :usuarioId and v.publicacion.id in :publicacionIds
        """)
    List<ValoracionUsuarioProjection> findValoracionesDeUsuario(
        @Param("usuarioId") Long usuarioId,
        @Param("publicacionIds") Collection<Long> publicacionIds
    );

    interface ResumenValoracionProjection {
        Long getPublicacionId();
        Double getCalificacionPromedio();
        Long getTotalValoraciones();
    }

    interface ValoracionUsuarioProjection {
        Long getPublicacionId();
        Integer getCalificacion();
    }
}
