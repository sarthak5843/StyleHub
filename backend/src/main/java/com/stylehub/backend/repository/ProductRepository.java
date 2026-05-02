package com.stylehub.backend.repository;

import com.stylehub.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // Spring auto-generates SQL from method names
    List<Product> findByCategoryId(Long categoryId);
    List<Product> findByNameContainingIgnoreCase(String name); // search by name
    List<Product> findByActiveTrue(); // only fetch active products
}
