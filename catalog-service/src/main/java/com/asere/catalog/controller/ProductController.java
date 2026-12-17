package com.asere.catalog.controller;

import com.asere.catalog.model.Product;
import com.asere.catalog.repository.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductRepository repo;
    public ProductController(ProductRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Product> active() { return repo.findByActiveTrue(); }

    @GetMapping("/all")
    public List<Product> all() { return repo.findAll(); }

    @GetMapping("/featured")
    public List<Product> featured() { return repo.findByFeaturedTrueAndActiveTrue(); }

    @GetMapping("/{id}")
    public ResponseEntity<Product> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Product> create(@Valid @RequestBody Product p) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(p));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> update(@PathVariable Long id, @Valid @RequestBody Product p) {
        return repo.findById(id).map(existing -> {
            p.setId(id);
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Descontar stock al comprar */
    @PatchMapping("/{id}/stock")
    public ResponseEntity<?> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer qty = body.get("quantity");
        if (qty == null || qty <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "quantity debe ser > 0"));
        }
        return repo.findById(id).map(p -> {
            if (p.getStock() < qty) {
                return ResponseEntity.badRequest().body(Map.of("error", "Stock insuficiente", "stock", p.getStock()));
            }
            p.setStock(p.getStock() - qty);
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
