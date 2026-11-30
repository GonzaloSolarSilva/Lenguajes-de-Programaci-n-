package com.saborcriollo.pedidos.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.saborcriollo.pedidos.dto.CategoriaRequest;
import com.saborcriollo.pedidos.dto.CategoriaResponse;
import com.saborcriollo.pedidos.dto.InsumoRequest;
import com.saborcriollo.pedidos.dto.InsumoResponse;
import com.saborcriollo.pedidos.dto.InsumoUpdateRequest;
import com.saborcriollo.pedidos.dto.MesaResponse;
import com.saborcriollo.pedidos.dto.ProductoRequest;
import com.saborcriollo.pedidos.dto.ProductoResponse;
import com.saborcriollo.pedidos.dto.RecetaRequest;
import com.saborcriollo.pedidos.dto.RecetaResponse;
import com.saborcriollo.pedidos.exception.RecursoNoEncontradoException;
import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.Categoria;
import com.saborcriollo.pedidos.model.Insumo;
import com.saborcriollo.pedidos.model.Producto;
import com.saborcriollo.pedidos.model.RecetaItem;
import com.saborcriollo.pedidos.repository.CategoriaRepository;
import com.saborcriollo.pedidos.repository.InsumoRepository;
import com.saborcriollo.pedidos.repository.MesaRepository;
import com.saborcriollo.pedidos.repository.ProductoRepository;
import com.saborcriollo.pedidos.repository.RecetaItemRepository;

/** Consulta y mantenimiento de mesas, categorías, carta de productos, recetas e insumos. */
@Service
public class CatalogoService {

    private final MesaRepository mesaRepository;
    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final InsumoRepository insumoRepository;
    private final RecetaItemRepository recetaRepository;

    public CatalogoService(MesaRepository mesaRepository, ProductoRepository productoRepository,
                           CategoriaRepository categoriaRepository, InsumoRepository insumoRepository,
                           RecetaItemRepository recetaRepository) {
        this.mesaRepository = mesaRepository;
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.insumoRepository = insumoRepository;
        this.recetaRepository = recetaRepository;
    }

    // --- Mesas ---

    @Transactional(readOnly = true)
    public List<MesaResponse> listarMesas() {
        return mesaRepository.findAllByOrderByNumeroAsc().stream().map(MesaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public MesaResponse obtenerMesa(Long idMesa) {
        return MesaResponse.from(mesaRepository.findById(idMesa)
                .orElseThrow(() -> new RecursoNoEncontradoException("Mesa", idMesa)));
    }

    // --- Categorías ---

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarCategorias() {
        return categoriaRepository.findAllByOrderByNombreAsc().stream().map(CategoriaResponse::from).toList();
    }

    @Transactional
    public CategoriaResponse crearCategoria(CategoriaRequest req) {
        if (categoriaRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw new ReglaNegocioException("Ya existe una categoría con el nombre \"" + req.nombre().trim() + "\"");
        }
        Categoria categoria = new Categoria(req.nombre().trim());
        return CategoriaResponse.from(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse editarCategoria(Long idCategoria, CategoriaRequest req) {
        Categoria categoria = categoriaRepository.findById(idCategoria)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", idCategoria));

        if (categoriaRepository.existsByNombreIgnoreCaseAndIdCategoriaNot(req.nombre().trim(), idCategoria)) {
            throw new ReglaNegocioException("Ya existe otra categoría con el nombre \"" + req.nombre().trim() + "\"");
        }
        categoria.setNombre(req.nombre().trim());
        return CategoriaResponse.from(categoria);
    }

    // --- Productos ---

    @Transactional(readOnly = true)
    public List<ProductoResponse> listarProductos(boolean soloDisponibles) {
        List<Producto> productos = soloDisponibles
                ? productoRepository.findByDisponibleTrueOrderByNombreAsc()
                : productoRepository.findAllByOrderByNombreAsc();
        return productos.stream().map(ProductoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listarProductosPorCategoria(Long idCategoria, boolean soloDisponibles) {
        if (!categoriaRepository.existsById(idCategoria)) {
            throw new RecursoNoEncontradoException("Categoría", idCategoria);
        }
        List<Producto> productos = soloDisponibles
                ? productoRepository.findByCategoria_IdCategoriaAndDisponibleTrueOrderByNombreAsc(idCategoria)
                : productoRepository.findByCategoria_IdCategoriaOrderByNombreAsc(idCategoria);
        return productos.stream().map(ProductoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtenerProducto(Long idProducto) {
        return ProductoResponse.from(productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", idProducto)));
    }

    @Transactional
    public ProductoResponse crearProducto(ProductoRequest req) {
        if (productoRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw new ReglaNegocioException("Ya existe un producto con el nombre \"" + req.nombre().trim() + "\"");
        }
        Categoria categoria = categoriaRepository.findById(req.idCategoria())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", req.idCategoria()));
        Producto producto = new Producto(req.nombre().trim(), req.descripcion(), req.precio(), req.estacion(), categoria);
        return ProductoResponse.from(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse editarProducto(Long idProducto, ProductoRequest req) {
        Producto producto = productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", idProducto));

        if (productoRepository.existsByNombreIgnoreCaseAndIdProductoNot(req.nombre().trim(), idProducto)) {
            throw new ReglaNegocioException("Ya existe otro producto con el nombre \"" + req.nombre().trim() + "\"");
        }
        Categoria categoria = categoriaRepository.findById(req.idCategoria())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", req.idCategoria()));

        producto.actualizar(req.nombre().trim(), req.descripcion(), req.precio(), req.estacion(), categoria);
        return ProductoResponse.from(producto);
    }

    @Transactional
    public ProductoResponse cambiarDisponibilidad(Long idProducto, boolean disponible) {
        Producto producto = productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", idProducto));
        producto.setDisponible(disponible);
        return ProductoResponse.from(producto);
    }

    // --- Insumos ---

    @Transactional(readOnly = true)
    public List<InsumoResponse> listarInsumos() {
        return insumoRepository.findAllByOrderByNombreAsc().stream().map(InsumoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<InsumoResponse> listarInsumosAlertas() {
        return insumoRepository.buscarBajoMinimo().stream().map(InsumoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public InsumoResponse obtenerInsumo(Long idInsumo) {
        return InsumoResponse.from(insumoRepository.findById(idInsumo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Insumo", idInsumo)));
    }

    @Transactional
    public InsumoResponse crearInsumo(InsumoRequest req) {
        if (insumoRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw new ReglaNegocioException("Ya existe un insumo con el nombre \"" + req.nombre().trim() + "\"");
        }
        Insumo insumo = new Insumo(req.nombre().trim(), req.unidadMedida().trim(), req.stockActual(), req.stockMinimo());
        return InsumoResponse.from(insumoRepository.save(insumo));
    }

    @Transactional
    public InsumoResponse editarInsumo(Long idInsumo, InsumoUpdateRequest req) {
        Insumo insumo = insumoRepository.findById(idInsumo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Insumo", idInsumo));

        if (insumoRepository.existsByNombreIgnoreCaseAndIdInsumoNot(req.nombre().trim(), idInsumo)) {
            throw new ReglaNegocioException("Ya existe otro insumo con el nombre \"" + req.nombre().trim() + "\"");
        }
        insumo.actualizar(req.nombre().trim(), req.unidadMedida().trim(), req.stockMinimo());
        return InsumoResponse.from(insumo);
    }

    @Transactional
    public InsumoResponse reponerStock(Long idInsumo, BigDecimal cantidad) {
        Insumo insumo = insumoRepository.findByIdConBloqueo(idInsumo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Insumo", idInsumo));
        insumo.reponerStock(cantidad);
        return InsumoResponse.from(insumo);
    }

    // --- Recetas (N:M Producto <-> Insumo) ---

    @Transactional(readOnly = true)
    public List<RecetaResponse> obtenerReceta(Long idProducto) {
        if (!productoRepository.existsById(idProducto)) {
            throw new RecursoNoEncontradoException("Producto", idProducto);
        }
        return recetaRepository.buscarPorProducto(idProducto).stream().map(RecetaResponse::from).toList();
    }

    @Transactional
    public RecetaResponse agregarOActualizarReceta(Long idProducto, RecetaRequest req) {
        Producto producto = productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", idProducto));
        Insumo insumo = insumoRepository.findById(req.idInsumo())
                .orElseThrow(() -> new RecursoNoEncontradoException("Insumo", req.idInsumo()));

        RecetaItem item = recetaRepository.findByProducto_IdProductoAndInsumo_IdInsumo(idProducto, req.idInsumo())
                .map(existente -> {
                    // Si ya existe la relación, se reemplaza con la nueva cantidad
                    recetaRepository.delete(existente);
                    return new RecetaItem(producto, insumo, req.cantidad());
                })
                .orElseGet(() -> new RecetaItem(producto, insumo, req.cantidad()));

        return RecetaResponse.from(recetaRepository.save(item));
    }

    @Transactional
    public void eliminarItemReceta(Long idProducto, Long idInsumo) {
        if (!productoRepository.existsById(idProducto)) {
            throw new RecursoNoEncontradoException("Producto", idProducto);
        }
        if (!insumoRepository.existsById(idInsumo)) {
            throw new RecursoNoEncontradoException("Insumo", idInsumo);
        }
        recetaRepository.deleteByProducto_IdProductoAndInsumo_IdInsumo(idProducto, idInsumo);
    }
}
