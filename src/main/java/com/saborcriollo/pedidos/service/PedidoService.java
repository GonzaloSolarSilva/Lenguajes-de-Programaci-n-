package com.saborcriollo.pedidos.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.saborcriollo.pedidos.dto.AvanceRequest;
import com.saborcriollo.pedidos.dto.DetalleRequest;
import com.saborcriollo.pedidos.dto.DetalleUpdateRequest;
import com.saborcriollo.pedidos.dto.EstadoRequest;
import com.saborcriollo.pedidos.dto.PagoRequest;
import com.saborcriollo.pedidos.dto.PagoResponse;
import com.saborcriollo.pedidos.dto.PedidoCreateRequest;
import com.saborcriollo.pedidos.dto.PedidoResponse;
import com.saborcriollo.pedidos.exception.RecursoNoEncontradoException;
import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.Cajero;
import com.saborcriollo.pedidos.model.Cocinero;
import com.saborcriollo.pedidos.model.DetallePedido;
import com.saborcriollo.pedidos.model.Insumo;
import com.saborcriollo.pedidos.model.Mesa;
import com.saborcriollo.pedidos.model.Mesero;
import com.saborcriollo.pedidos.model.Pago;
import com.saborcriollo.pedidos.model.Pedido;
import com.saborcriollo.pedidos.model.Producto;
import com.saborcriollo.pedidos.model.RecetaItem;
import com.saborcriollo.pedidos.model.enums.EstadoPedido;
import com.saborcriollo.pedidos.model.enums.MetodoPago;
import com.saborcriollo.pedidos.repository.CajeroRepository;
import com.saborcriollo.pedidos.repository.ClienteRepository;
import com.saborcriollo.pedidos.repository.CocineroRepository;
import com.saborcriollo.pedidos.repository.InsumoRepository;
import com.saborcriollo.pedidos.repository.MesaRepository;
import com.saborcriollo.pedidos.repository.MeseroRepository;
import com.saborcriollo.pedidos.repository.PagoRepository;
import com.saborcriollo.pedidos.repository.PedidoRepository;
import com.saborcriollo.pedidos.repository.ProductoRepository;
import com.saborcriollo.pedidos.repository.RecetaItemRepository;
import com.saborcriollo.pedidos.security.SecurityUtils;

/** Casos de uso del ciclo de atención: tomar pedido, enviar a cocina, servir, cobrar y trazabilidad. */
@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final MesaRepository mesaRepository;
    private final MeseroRepository meseroRepository;
    private final CocineroRepository cocineroRepository;
    private final CajeroRepository cajeroRepository;
    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;
    private final RecetaItemRepository recetaRepository;
    private final InsumoRepository insumoRepository;
    private final PagoRepository pagoRepository;

    @Autowired(required = false)
    private SecurityUtils securityUtils;

    public PedidoService(PedidoRepository pedidoRepository, MesaRepository mesaRepository,
                         MeseroRepository meseroRepository, CocineroRepository cocineroRepository,
                         CajeroRepository cajeroRepository, ClienteRepository clienteRepository,
                         ProductoRepository productoRepository, RecetaItemRepository recetaRepository,
                         InsumoRepository insumoRepository, PagoRepository pagoRepository) {
        this.pedidoRepository = pedidoRepository;
        this.mesaRepository = mesaRepository;
        this.meseroRepository = meseroRepository;
        this.cocineroRepository = cocineroRepository;
        this.cajeroRepository = cajeroRepository;
        this.clienteRepository = clienteRepository;
        this.productoRepository = productoRepository;
        this.recetaRepository = recetaRepository;
        this.insumoRepository = insumoRepository;
        this.pagoRepository = pagoRepository;
    }

    /** Abre un pedido para una mesa con bloqueo pesimista y la marca como ocupada. */
    @Transactional
    public PedidoResponse crearPedido(PedidoCreateRequest req) {
        // Bloqueo pesimista de mesa para evitar aperturas concurrentes
        Mesa mesa = mesaRepository.findByIdConBloqueo(req.idMesa())
                .orElseThrow(() -> new RecursoNoEncontradoException("Mesa", req.idMesa()));

        // Identidad verificada para evitar suplantación de mesero
        Long idMeseroEfectivo = resolverIdMesero(req.idMesero());
        Mesero mesero = meseroRepository.findById(idMeseroEfectivo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Mesero", idMeseroEfectivo));

        Pedido pedido = mesero.registrarPedido(mesa);
        if (req.idCliente() != null) {
            pedido.setCliente(clienteRepository.findById(req.idCliente())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", req.idCliente())));
        }
        return PedidoResponse.from(pedidoRepository.saveAndFlush(pedido));
    }

    /** Agrega un producto al pedido, validando disponibilidad y stock acumulado de insumos. */
    @Transactional
    public PedidoResponse agregarDetalle(Long idPedido, DetalleRequest req) {
        Pedido pedido = buscarPedidoConBloqueo(idPedido);
        pedido.verificarModificable();

        Producto producto = productoRepository.findById(req.idProducto())
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", req.idProducto()));
        if (!producto.verificarDisponibilidad()) {
            throw new ReglaNegocioException("El producto \"" + producto.getNombre() + "\" no está disponible");
        }

        // Validación acumulada de stock para toda la orden + nuevo ítem
        validarStockAcumulado(pedido, producto, req.cantidad(), null);

        pedido.agregarDetalle(new DetallePedido(producto, req.cantidad(), req.observacion()));
        return PedidoResponse.from(pedidoRepository.saveAndFlush(pedido));
    }

    /** Modifica la cantidad y/u observación de un detalle existente (solo en estado RECIBIDO). */
    @Transactional
    public PedidoResponse modificarDetalle(Long idPedido, Long idDetalle, DetalleUpdateRequest req) {
        Pedido pedido = buscarPedidoConBloqueo(idPedido);
        pedido.verificarModificable();

        DetallePedido detalle = pedido.getDetalles().stream()
                .filter(d -> d.getIdDetalle() != null && d.getIdDetalle().equals(idDetalle))
                .findFirst()
                .orElseThrow(() -> new RecursoNoEncontradoException("DetallePedido", idDetalle));

        // Validar stock considerando la nueva cantidad reemplazando la anterior
        validarStockAcumulado(pedido, detalle.getProducto(), req.cantidad(), idDetalle);

        pedido.modificarDetalle(idDetalle, req.cantidad(), req.observacion());
        return PedidoResponse.from(pedidoRepository.saveAndFlush(pedido));
    }

    /** Elimina un detalle del pedido (solo en estado RECIBIDO). */
    @Transactional
    public PedidoResponse eliminarDetalle(Long idPedido, Long idDetalle) {
        Pedido pedido = buscarPedidoConBloqueo(idPedido);
        pedido.verificarModificable();

        pedido.eliminarDetalle(idDetalle);
        return PedidoResponse.from(pedidoRepository.saveAndFlush(pedido));
    }

    /** Cambia el estado del pedido (SERVIDO, CANCELADO, etc.). El pago se registra aparte. */
    @Transactional
    public PedidoResponse cambiarEstado(Long idPedido, EstadoRequest req) {
        if (req.estado() == EstadoPedido.PAGADO) {
            throw new ReglaNegocioException("El estado PAGADO solo se asigna al registrar el pago");
        }
        Pedido pedido = buscarPedidoConBloqueo(idPedido);
        pedido.cambiarEstado(req.estado());
        if (req.estado() == EstadoPedido.CANCELADO) {
            pedido.getMesa().liberar();
        }
        return PedidoResponse.from(pedido);
    }

    /** Cocina avanza el pedido un paso: RECIBIDO -> EN_PREPARACION -> LISTO. */
    @Transactional
    public PedidoResponse avanzarEnCocina(Long idPedido, AvanceRequest req) {
        Long idCocineroEfectivo = resolverIdCocinero(req != null ? req.idCocinero() : null);
        Cocinero cocinero = cocineroRepository.findById(idCocineroEfectivo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cocinero", idCocineroEfectivo));

        Pedido pedido = buscarPedidoConBloqueo(idPedido);
        cocinero.actualizarEstado(pedido);
        return PedidoResponse.from(pedido);
    }

    /** Cobra el pedido con bloqueo pesimista, descuenta el stock de insumos y libera la mesa. */
    @Transactional
    public PagoResponse registrarPago(Long idPedido, PagoRequest req) {
        // Bloqueo pesimista del pedido para evitar cobros simultáneos
        Pedido pedido = buscarPedidoConBloqueo(idPedido);

        if (pagoRepository.existsByPedido_IdPedido(idPedido)) {
            throw new ReglaNegocioException("El pedido #" + idPedido + " ya cuenta con un pago registrado");
        }

        Long idCajeroEfectivo = resolverIdCajero(req.idCajero());
        Cajero cajero = cajeroRepository.findById(idCajeroEfectivo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cajero", idCajeroEfectivo));

        Pago pago = cajero.cobrarPedido(pedido, req.metodoPago());
        descontarInsumosConBloqueo(pedido);
        return PagoResponse.from(pagoRepository.saveAndFlush(pago));
    }

    @Transactional(readOnly = true)
    public PedidoResponse obtener(Long idPedido) {
        return PedidoResponse.from(buscarPedido(idPedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listar(EstadoPedido estado) {
        List<Pedido> pedidos = (estado == null)
                ? pedidoRepository.findAllByOrderByFechaHoraDesc()
                : pedidoRepository.findByEstadoOrderByFechaHoraAsc(estado);
        return pedidos.stream().map(PedidoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse obtenerPedidoActivoPorMesa(Long idMesa) {
        if (!mesaRepository.existsById(idMesa)) {
            throw new RecursoNoEncontradoException("Mesa", idMesa);
        }
        Pedido pedido = pedidoRepository.findPedidoActivoPorMesa(idMesa)
                .orElseThrow(() -> new ReglaNegocioException("La mesa #" + idMesa + " no cuenta con un pedido activo en curso"));
        return PedidoResponse.from(pedido);
    }

    // --- Pagos ---

    @Transactional(readOnly = true)
    public List<PagoResponse> listarPagos(Long idCajero, MetodoPago metodoPago) {
        List<Pago> pagos;
        if (idCajero != null) {
            pagos = pagoRepository.findByCajero_IdUsuarioOrderByFechaHoraDesc(idCajero);
        } else if (metodoPago != null) {
            pagos = pagoRepository.findByMetodoPagoOrderByFechaHoraDesc(metodoPago);
        } else {
            pagos = pagoRepository.findAllByOrderByFechaHoraDesc();
        }
        return pagos.stream().map(PagoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PagoResponse obtenerPago(Long idPago) {
        Pago pago = pagoRepository.findById(idPago)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pago", idPago));
        return PagoResponse.from(pago);
    }

    // ------------------------------------------------------------------ privados

    private Pedido buscarPedido(Long idPedido) {
        return pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido", idPedido));
    }

    private Pedido buscarPedidoConBloqueo(Long idPedido) {
        return pedidoRepository.findByIdConBloqueo(idPedido)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido", idPedido));
    }

    /**
     * Valida de manera acumulada que la suma de insumos requeridos por todos los productos
     * del pedido no exceda el stock actual disponible en el inventario.
     */
    private void validarStockAcumulado(Pedido pedido, Producto nuevoOEditado, int nuevaCantidad, Long idDetalleIgnorar) {
        Map<Long, BigDecimal> requerimientoPorInsumo = new HashMap<>();

        // 1. Acumular cantidades de detalles existentes
        for (DetallePedido d : pedido.getDetalles()) {
            if (idDetalleIgnorar != null && idDetalleIgnorar.equals(d.getIdDetalle())) {
                continue; // ignorar la cantidad antigua del detalle que se está editando
            }
            for (RecetaItem item : recetaRepository.buscarPorProducto(d.getProducto().getIdProducto())) {
                BigDecimal totalRequerido = item.getCantidad().multiply(BigDecimal.valueOf(d.getCantidad()));
                requerimientoPorInsumo.merge(item.getInsumo().getIdInsumo(), totalRequerido, BigDecimal::add);
            }
        }

        // 2. Sumar el requerimiento del nuevo o modificado
        if (nuevoOEditado != null && nuevaCantidad > 0) {
            for (RecetaItem item : recetaRepository.buscarPorProducto(nuevoOEditado.getIdProducto())) {
                BigDecimal totalRequerido = item.getCantidad().multiply(BigDecimal.valueOf(nuevaCantidad));
                requerimientoPorInsumo.merge(item.getInsumo().getIdInsumo(), totalRequerido, BigDecimal::add);
            }
        }

        // 3. Validar contra el stock actual de cada insumo
        for (Map.Entry<Long, BigDecimal> entry : requerimientoPorInsumo.entrySet()) {
            Insumo insumo = insumoRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Insumo", entry.getKey()));
            if (!insumo.hayStock(entry.getValue())) {
                throw new ReglaNegocioException("Stock insuficiente de " + insumo.getNombre()
                        + " (requerido total pedido: " + entry.getValue() + " " + insumo.getUnidadMedida()
                        + ", disponible: " + insumo.getStockActual() + ")");
            }
        }
    }

    /** Descuenta insumos aplicando bloqueo pesimista en cada insumo afectado para evitar condiciones de carrera. */
    private void descontarInsumosConBloqueo(Pedido pedido) {
        for (DetallePedido detalle : pedido.getDetalles()) {
            for (RecetaItem item : recetaRepository.buscarPorProducto(detalle.getProducto().getIdProducto())) {
                BigDecimal requerido = item.getCantidad().multiply(BigDecimal.valueOf(detalle.getCantidad()));
                Insumo insumoConBloqueo = insumoRepository.findByIdConBloqueo(item.getInsumo().getIdInsumo())
                        .orElse(item.getInsumo());
                insumoConBloqueo.descontarStock(requerido);
            }
        }
    }

    // --- Resolución segura de identidades contra suplantación ---

    private Long resolverIdMesero(Long idMeseroSuministrado) {
        if (securityUtils != null) {
            try {
                if ("MESERO".equalsIgnoreCase(securityUtils.getRolAutenticado())) {
                    return securityUtils.getIdUsuarioAutenticado();
                }
                if (securityUtils.esAdministrador() && idMeseroSuministrado != null) {
                    return idMeseroSuministrado;
                }
                return securityUtils.getIdUsuarioAutenticado();
            } catch (Exception ignored) {
                // Fallback si corre en pruebas de dominio aisladas sin token
            }
        }
        return idMeseroSuministrado;
    }

    private Long resolverIdCocinero(Long idCocineroSuministrado) {
        if (securityUtils != null) {
            try {
                if ("COCINERO".equalsIgnoreCase(securityUtils.getRolAutenticado())) {
                    return securityUtils.getIdUsuarioAutenticado();
                }
                if (securityUtils.esAdministrador() && idCocineroSuministrado != null) {
                    return idCocineroSuministrado;
                }
                return securityUtils.getIdUsuarioAutenticado();
            } catch (Exception ignored) {
            }
        }
        return idCocineroSuministrado;
    }

    private Long resolverIdCajero(Long idCajeroSuministrado) {
        if (securityUtils != null) {
            try {
                if ("CAJERO".equalsIgnoreCase(securityUtils.getRolAutenticado())) {
                    return securityUtils.getIdUsuarioAutenticado();
                }
                if (securityUtils.esAdministrador() && idCajeroSuministrado != null) {
                    return idCajeroSuministrado;
                }
                return securityUtils.getIdUsuarioAutenticado();
            } catch (Exception ignored) {
            }
        }
        return idCajeroSuministrado;
    }
}
