package com.saborcriollo.pedidos.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.saborcriollo.pedidos.model.Pago;
import com.saborcriollo.pedidos.model.enums.MetodoPago;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    boolean existsByPedido_IdPedido(Long idPedido);

    List<Pago> findAllByOrderByFechaHoraDesc();

    List<Pago> findByCajero_IdUsuarioOrderByFechaHoraDesc(Long idCajero);

    List<Pago> findByMetodoPagoOrderByFechaHoraDesc(MetodoPago metodoPago);

    List<Pago> findByFechaHoraBetweenOrderByFechaHoraDesc(LocalDateTime desde, LocalDateTime hasta);

    @Query("select coalesce(sum(p.monto), 0) from Pago p where p.fechaHora >= :inicio and p.fechaHora < :fin")
    BigDecimal totalVentasEnRango(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);

    @Query("select count(p) from Pago p where p.fechaHora >= :inicio and p.fechaHora < :fin")
    long cantidadVentasEnRango(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);
}
