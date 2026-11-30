package com.saborcriollo.pedidos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.saborcriollo.pedidos.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByNombreAsc();

    List<Producto> findByDisponibleTrueOrderByNombreAsc();

    List<Producto> findByCategoria_IdCategoriaOrderByNombreAsc(Long idCategoria);

    List<Producto> findByCategoria_IdCategoriaAndDisponibleTrueOrderByNombreAsc(Long idCategoria);

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdProductoNot(String nombre, Long idProducto);
}
