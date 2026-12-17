package com.asere.catalog.repository;
import com.asere.catalog.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrue();
    List<Product> findByFeaturedTrueAndActiveTrue();
}
