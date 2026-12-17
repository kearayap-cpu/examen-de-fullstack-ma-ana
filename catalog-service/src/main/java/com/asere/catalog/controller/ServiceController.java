package com.asere.catalog.controller;

import com.asere.catalog.model.BarberServiceEntity;
import com.asere.catalog.model.ServiceCategory;
import com.asere.catalog.repository.ServiceRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceController {
    private final ServiceRepository repo;
    public ServiceController(ServiceRepository repo) { this.repo = repo; }

    @GetMapping
    public List<BarberServiceEntity> active() { return repo.findByActiveTrue(); }

    @GetMapping("/all")
    public List<BarberServiceEntity> all() { return repo.findAll(); }

    @GetMapping("/featured")
    public List<BarberServiceEntity> featured() { return repo.findByFeaturedTrueAndActiveTrue(); }

    @GetMapping("/category/{cat}")
    public List<BarberServiceEntity> byCategory(@PathVariable ServiceCategory cat) {
        return repo.findByCategoryAndActiveTrue(cat);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BarberServiceEntity> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<BarberServiceEntity> create(@Valid @RequestBody BarberServiceEntity s) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(s));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BarberServiceEntity> update(@PathVariable Long id, @Valid @RequestBody BarberServiceEntity s) {
        return repo.findById(id).map(existing -> {
            s.setId(id);
            return ResponseEntity.ok(repo.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
