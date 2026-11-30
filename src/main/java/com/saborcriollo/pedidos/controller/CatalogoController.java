package com.saborcriollo.pedidos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.saborcriollo.pedidos.dto.CategoriaRequest;
import com.saborcriollo.pedidos.dto.CategoriaResponse;
import com.saborcriollo.pedidos.dto.DisponibilidadRequest;
import com.saborcriollo.pedidos.dto.InsumoRequest;
import com.saborcriollo.pedidos.dto.InsumoResponse;
import com.saborcriollo.pedidos.dto.InsumoUpdateRequest;
import com.saborcriollo.pedidos.dto.MesaResponse;
import com.saborcriollo.pedidos.dto.ProductoRequest;
import com.saborcriollo.pedidos.dto.ProductoResponse;
import com.saborcriollo.pedidos.dto.RecetaRequest;
import com.saborcriollo.pedidos.dto.RecetaResponse;
import com.saborcriollo.pedidos.dto.ReposicionRequest;
import com.saborcriollo.pedidos.service.CatalogoService;

import jakarta.validation.Valid;

/** API de mesas, categorías, carta de productos, recetas e inventario de insumos. */
@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final CatalogoService catalogoService;

    public CatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    // --- Mesas ---

    @GetMapping("/mesas")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'CAJERO')")
    public List<MesaResponse> mesas() {
        return catalogoService.listarMesas();
    }

    @GetMapping("/mesas/{id}")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'CAJERO')")
    public MesaResponse obtenerMesa(@PathVariable Long id) {
        return catalogoService.obtenerMesa(id);
    }

    // --- Categorías ---

    @GetMapping("/categorias")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'COCINERO', 'CAJERO')")
    public List<CategoriaResponse> listarCategorias() {
        return catalogoService.listarCategorias();
    }

    @PostMapping("/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public CategoriaResponse crearCategoria(@Valid @RequestBody CategoriaRequest request) {
        return catalogoService.crearCategoria(request);
    }

    @PutMapping("/categorias/{id}")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public CategoriaResponse editarCategoria(@PathVariable Long id, @Valid @RequestBody CategoriaRequest request) {
        return catalogoService.editarCategoria(id, request);
    }

    // --- Productos ---

    @GetMapping("/productos")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'COCINERO', 'CAJERO')")
    public List<ProductoResponse> productos(@RequestParam(defaultValue = "false") boolean soloDisponibles) {
        return catalogoService.listarProductos(soloDisponibles);
    }

    @GetMapping("/productos/{id}")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'COCINERO', 'CAJERO')")
    public ProductoResponse obtenerProducto(@PathVariable Long id) {
        return catalogoService.obtenerProducto(id);
    }

    @GetMapping("/productos/categoria/{idCategoria}")
    @PreAuthorize("hasAnyRole('MESERO', 'ADMINISTRADOR', 'COCINERO', 'CAJERO')")
    public List<ProductoResponse> productosPorCategoria(
            @PathVariable Long idCategoria,
            @RequestParam(defaultValue = "false") boolean soloDisponibles) {
        return catalogoService.listarProductosPorCategoria(idCategoria, soloDisponibles);
    }

    @PostMapping("/productos")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public ProductoResponse crearProducto(@Valid @RequestBody ProductoRequest request) {
        return catalogoService.crearProducto(request);
    }

    @PutMapping("/productos/{id}")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public ProductoResponse editarProducto(@PathVariable Long id, @Valid @RequestBody ProductoRequest request) {
        return catalogoService.editarProducto(id, request);
    }

    @PatchMapping("/productos/{id}/disponibilidad")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public ProductoResponse cambiarDisponibilidad(@PathVariable Long id,
                                                  @Valid @RequestBody DisponibilidadRequest request) {
        return catalogoService.cambiarDisponibilidad(id, request.disponible());
    }

    // --- Insumos ---

    @GetMapping("/insumos")
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'COCINERO')")
    public List<InsumoResponse> insumos() {
        return catalogoService.listarInsumos();
    }

    @GetMapping("/insumos/alertas")
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'COCINERO')")
    public List<InsumoResponse> alertasStock() {
        return catalogoService.listarInsumosAlertas();
    }

    @GetMapping("/insumos/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'COCINERO')")
    public InsumoResponse obtenerInsumo(@PathVariable Long id) {
        return catalogoService.obtenerInsumo(id);
    }

    @PostMapping("/insumos")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public InsumoResponse crearInsumo(@Valid @RequestBody InsumoRequest request) {
        return catalogoService.crearInsumo(request);
    }

    @PutMapping("/insumos/{id}")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public InsumoResponse editarInsumo(@PathVariable Long id, @Valid @RequestBody InsumoUpdateRequest request) {
        return catalogoService.editarInsumo(id, request);
    }

    @PostMapping("/insumos/{id}/reposicion")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public InsumoResponse reponer(@PathVariable Long id, @Valid @RequestBody ReposicionRequest request) {
        return catalogoService.reponerStock(id, request.cantidad());
    }

    // --- Recetas ---

    @GetMapping("/productos/{idProducto}/receta")
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'COCINERO')")
    public List<RecetaResponse> obtenerReceta(@PathVariable Long idProducto) {
        return catalogoService.obtenerReceta(idProducto);
    }

    @PostMapping("/productos/{idProducto}/receta")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public RecetaResponse agregarOActualizarReceta(@PathVariable Long idProducto,
                                                  @Valid @RequestBody RecetaRequest request) {
        return catalogoService.agregarOActualizarReceta(idProducto, request);
    }

    @DeleteMapping("/productos/{idProducto}/receta/{idInsumo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public void eliminarItemReceta(@PathVariable Long idProducto, @PathVariable Long idInsumo) {
        catalogoService.eliminarItemReceta(idProducto, idInsumo);
    }
}
