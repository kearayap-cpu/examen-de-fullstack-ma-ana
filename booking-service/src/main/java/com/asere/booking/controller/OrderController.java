package com.asere.booking.controller;

import com.asere.booking.model.OrderEntity;
import com.asere.booking.model.PaymentMethod;
import com.asere.booking.repository.OrderRepository;
import com.asere.booking.util.RutUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final Set<String> STATUSES = Set.of("PENDING", "CONFIRMED", "DELIVERED", "CANCELLED");

    private final OrderRepository repo;
    private final RestTemplate restTemplate;

    @Value("${asere.catalog-url:http://localhost:8081}")
    private String catalogUrl;

    public OrderController(OrderRepository repo, RestTemplate restTemplate) {
        this.repo = repo;
        this.restTemplate = restTemplate;
    }

    @GetMapping
    public List<OrderEntity> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<OrderEntity> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        try {
            String rut = RutUtil.normalize(body.get("rut") != null ? body.get("rut").toString() : null);
            if (rut == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "RUT inválido. Ejemplo: 12.345.678-5"));
            }

            Object communeRaw = body.get("commune");
            String commune = communeRaw != null ? communeRaw.toString().trim() : "";
            if (commune.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "La comuna es obligatoria"));
            }

            OrderEntity order = OrderEntity.builder()
                    .clientName((String) body.get("clientName"))
                    .clientEmail((String) body.get("clientEmail"))
                    .clientPhone((String) body.get("clientPhone"))
                    .rut(rut)
                    .commune(commune)
                    .itemsJson(body.get("itemsJson") != null ? body.get("itemsJson").toString() : "[]")
                    .total(new BigDecimal(body.get("total").toString()))
                    .paymentMethod(body.get("paymentMethod") != null
                            ? PaymentMethod.valueOf(body.get("paymentMethod").toString())
                            : PaymentMethod.LOCAL)
                    .status("PENDING")
                    .build();

            // Intentar descontar stock en catalog-service
            // (items esperados como lista en el frontend; aquí solo registramos la orden)
            OrderEntity saved = repo.save(order);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String st = body.get("status");
        if (st == null) return ResponseEntity.badRequest().body(Map.of("error", "status requerido"));
        st = st.toUpperCase();
        if (!STATUSES.contains(st)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Estado inválido. Use: PENDING, CONFIRMED, DELIVERED, CANCELLED"));
        }
        final String newStatus = st;
        return repo.findById(id).map(o -> {
            o.setStatus(newStatus);
            return ResponseEntity.ok(repo.save(o));
        }).orElse(ResponseEntity.notFound().build());
    }
}
