package com.saborcriollo.pedidos.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.saborcriollo.pedidos.model.Insumo;

import jakarta.persistence.LockModeType;

public interface InsumoRepository extends JpaRepository<Insumo, Long> {

    List<Insumo> findAllByOrderByNombreAsc();

    @Query("select i from Insumo i where i.stockActual <= i.stockMinimo order by i.nombre asc")
    List<Insumo> buscarBajoMinimo();

    @Query("select count(i) from Insumo i where i.stockActual <= i.stockMinimo")
    long contarBajoMinimo();

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdInsumoNot(String nombre, Long idInsumo);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Insumo i where i.idInsumo = :id")
    Optional<Insumo> findByIdConBloqueo(@Param("id") Long id);
}
