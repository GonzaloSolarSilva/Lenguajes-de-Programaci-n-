package com.saborcriollo.pedidos.model;

import java.math.BigDecimal;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.Estacion;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Plato o bebida de la carta. */
@Entity
@Table(name = "producto")
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProducto;

    @Column(nullable = false, unique = true, length = 100)
    private String nombre;

    @Column(length = 255)
    private String descripcion;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Estacion estacion;

    @Column(nullable = false)
    private boolean disponible = true;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_categoria")
    private Categoria categoria;

    protected Producto() {
    }

    public Producto(String nombre, String descripcion, BigDecimal precio, Estacion estacion, Categoria categoria) {
        if (nombre == null || nombre.isBlank()) {
            throw new ReglaNegocioException("El nombre del producto no puede estar vacío");
        }
        if (precio == null || precio.compareTo(BigDecimal.ZERO) < 0) {
            throw new ReglaNegocioException("El precio del producto debe ser mayor o igual a cero");
        }
        if (estacion == null) {
            throw new ReglaNegocioException("La estación de cocina es obligatoria");
        }
        if (categoria == null) {
            throw new ReglaNegocioException("La categoría es obligatoria");
        }
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.precio = precio;
        this.estacion = estacion;
        this.categoria = categoria;
    }

    /** Indica si el producto puede ofrecerse en este momento. */
    public boolean verificarDisponibilidad() {
        return disponible;
    }

    public void setDisponible(boolean disponible) {
        this.disponible = disponible;
    }

    public void actualizar(String nombre, String descripcion, BigDecimal precio, Estacion estacion, Categoria categoria) {
        if (nombre == null || nombre.isBlank()) {
            throw new ReglaNegocioException("El nombre del producto no puede estar vacío");
        }
        if (precio == null || precio.compareTo(BigDecimal.ZERO) < 0) {
            throw new ReglaNegocioException("El precio del producto debe ser mayor o igual a cero");
        }
        if (estacion == null) {
            throw new ReglaNegocioException("La estación de cocina es obligatoria");
        }
        if (categoria == null) {
            throw new ReglaNegocioException("La categoría es obligatoria");
        }
        this.nombre = nombre.trim();
        this.descripcion = (descripcion != null && !descripcion.isBlank()) ? descripcion.trim() : null;
        this.precio = precio;
        this.estacion = estacion;
        this.categoria = categoria;
    }

    public void setNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new ReglaNegocioException("El nombre del producto no puede estar vacío");
        }
        this.nombre = nombre.trim();
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = (descripcion != null && !descripcion.isBlank()) ? descripcion.trim() : null;
    }

    public void setPrecio(BigDecimal precio) {
        if (precio == null || precio.compareTo(BigDecimal.ZERO) < 0) {
            throw new ReglaNegocioException("El precio del producto debe ser mayor o igual a cero");
        }
        this.precio = precio;
    }

    public void setEstacion(Estacion estacion) {
        if (estacion == null) {
            throw new ReglaNegocioException("La estación de cocina es obligatoria");
        }
        this.estacion = estacion;
    }

    public void setCategoria(Categoria categoria) {
        if (categoria == null) {
            throw new ReglaNegocioException("La categoría es obligatoria");
        }
        this.categoria = categoria;
    }

    public Long getIdProducto() {
        return idProducto;
    }

    public String getNombre() {
        return nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public BigDecimal getPrecio() {
        return precio;
    }

    public Estacion getEstacion() {
        return estacion;
    }

    public boolean isDisponible() {
        return disponible;
    }

    public Categoria getCategoria() {
        return categoria;
    }
}
