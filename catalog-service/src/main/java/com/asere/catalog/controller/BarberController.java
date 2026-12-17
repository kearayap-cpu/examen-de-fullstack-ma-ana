package com.asere.catalog.controller;

import com.asere.catalog.model.Barber;
import com.asere.catalog.repository.BarberRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/barbers")
public class BarberController {
    private final BarberRepository repo;
    public BarberController(BarberRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Barber> active() { return repo.findByActiveTrue(); }

    @GetMapping("/all")
    public List<Barber> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Barber> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Barber> create(@Valid @RequestBody Barber b) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(b));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Barber> update(@PathVariable Long id, @Valid @RequestBody Barber b) {
        return repo.findById(id).map(existing -> {
            b.setId(id);
            return ResponseEntity.ok(repo.save(b));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
