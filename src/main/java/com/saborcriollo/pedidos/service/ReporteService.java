package com.saborcriollo.pedidos.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.saborcriollo.pedidos.dto.DashboardResponse;
import com.saborcriollo.pedidos.dto.VentaResumenDto;
import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.EstadoMesa;
import com.saborcriollo.pedidos.model.enums.EstadoPedido;
import com.saborcriollo.pedidos.repository.DetallePedidoRepository;
import com.saborcriollo.pedidos.repository.InsumoRepository;
import com.saborcriollo.pedidos.repository.MesaRepository;
import com.saborcriollo.pedidos.repository.PagoRepository;
import com.saborcriollo.pedidos.repository.PedidoRepository;

/** Reportes y panel de control con métricas en tiempo real. */
@Service
public class ReporteService {

    private final DetallePedidoRepository detalleRepository;
    private final MesaRepository mesaRepository;
    private final PedidoRepository pedidoRepository;
    private final PagoRepository pagoRepository;
    private final InsumoRepository insumoRepository;

    public ReporteService(DetallePedidoRepository detalleRepository,
                          MesaRepository mesaRepository,
                          PedidoRepository pedidoRepository,
                          PagoRepository pagoRepository,
                          InsumoRepository insumoRepository) {
        this.detalleRepository = detalleRepository;
        this.mesaRepository = mesaRepository;
        this.pedidoRepository = pedidoRepository;
        this.pagoRepository = pagoRepository;
        this.insumoRepository = insumoRepository;
    }

    /** Ventas de pedidos PAGADOS entre dos fechas (ambas inclusive), por turno y producto. */
    @Transactional(readOnly = true)
    public List<VentaResumenDto> generarReporteVentas(LocalDate desde, LocalDate hasta) {
        if (desde == null || hasta == null) {
            throw new ReglaNegocioException("Las fechas de inicio y fin son obligatorias");
        }
        if (desde.isAfter(hasta)) {
            throw new ReglaNegocioException("La fecha inicial no puede ser posterior a la final");
        }
        return detalleRepository.ventasPorTurnoYProducto(EstadoPedido.PAGADO,
                desde.atStartOfDay(), hasta.plusDays(1).atStartOfDay());
    }

    /** Indicadores clave del panel de control calculados a partir de los datos operacionales reales. */
    @Transactional(readOnly = true)
    public DashboardResponse obtenerDashboard() {
        long mesasTotales = mesaRepository.count();
        long mesasOcupadas = mesaRepository.countByEstado(EstadoMesa.OCUPADA);
        long mesasLibres = mesaRepository.countByEstado(EstadoMesa.LIBRE);

        long pedidosActivos = pedidoRepository.countByEstadoIn(
                List.of(EstadoPedido.RECIBIDO, EstadoPedido.EN_PREPARACION, EstadoPedido.LISTO, EstadoPedido.SERVIDO));
        long pedidosEnCocina = pedidoRepository.countByEstado(EstadoPedido.EN_PREPARACION);
        long pedidosListos = pedidoRepository.countByEstado(EstadoPedido.LISTO);

        LocalDate hoy = LocalDate.now();
        LocalDateTime inicioDia = hoy.atStartOfDay();
        LocalDateTime finDia = hoy.plusDays(1).atStartOfDay();

        long ventasHoyCantidad = pagoRepository.cantidadVentasEnRango(inicioDia, finDia);
        BigDecimal ventasHoyMonto = pagoRepository.totalVentasEnRango(inicioDia, finDia);

        long insumosBajoMinimo = insumoRepository.contarBajoMinimo();

        return new DashboardResponse(
                mesasTotales,
                mesasOcupadas,
                mesasLibres,
                pedidosActivos,
                pedidosEnCocina,
                pedidosListos,
                ventasHoyCantidad,
                ventasHoyMonto,
                insumosBajoMinimo
        );
    }
}
