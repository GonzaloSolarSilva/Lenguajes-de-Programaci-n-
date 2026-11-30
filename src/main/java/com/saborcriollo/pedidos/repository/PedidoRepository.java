package com.saborcriollo.pedidos.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.saborcriollo.pedidos.model.Pedido;
import com.saborcriollo.pedidos.model.enums.EstadoPedido;

import jakarta.persistence.LockModeType;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findAllByOrderByFechaHoraDesc();

    List<Pedido> findByEstadoOrderByFechaHoraAsc(EstadoPedido estado);

    List<Pedido> findByEstadoInOrderByFechaHoraAsc(List<EstadoPedido> estados);

    List<Pedido> findByMesero_IdUsuarioOrderByFechaHoraDesc(Long idMesero);

    List<Pedido> findByMesero_IdUsuarioAndEstadoOrderByFechaHoraAsc(Long idMesero, EstadoPedido estado);

    @Query("select p from Pedido p where p.mesa.idMesa = :idMesa and p.estado not in ('PAGADO', 'CANCELADO')")
    Optional<Pedido> findPedidoActivoPorMesa(@Param("idMesa") Long idMesa);

    long countByEstado(EstadoPedido estado);

    long countByEstadoIn(List<EstadoPedido> estados);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pedido p where p.idPedido = :id")
    Optional<Pedido> findByIdConBloqueo(@Param("id") Long id);
}
