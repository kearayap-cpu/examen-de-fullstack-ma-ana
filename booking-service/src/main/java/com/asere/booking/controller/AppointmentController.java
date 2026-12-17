package com.asere.booking.controller;

import com.asere.booking.dto.AppointmentRequest;
import com.asere.booking.model.*;
import com.asere.booking.repository.AppointmentRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentRepository repo;
    private final RestTemplate restTemplate;

    @Value("${asere.catalog-url:http://localhost:8081}")
    private String catalogUrl;

    public AppointmentController(AppointmentRepository repo, RestTemplate restTemplate) {
        this.repo = repo;
        this.restTemplate = restTemplate;
    }

    @GetMapping
    public List<Appointment> all() { return repo.findAll(); }

    @GetMapping("/status/{status}")
    public List<Appointment> byStatus(@PathVariable AppointmentStatus status) {
        return repo.findByStatus(status);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody AppointmentRequest req) {
        // Consultar microservicio de catálogo
        String barberName = null;
        String serviceName = null;
        try {
            Map barber = restTemplate.getForObject(catalogUrl + "/api/barbers/" + req.getBarberId(), Map.class);
            if (barber != null) barberName = (String) barber.get("name");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "No se pudo validar el barbero (catalog-service)"));
        }
        try {
            Map service = restTemplate.getForObject(catalogUrl + "/api/services/" + req.getServiceId(), Map.class);
            if (service != null) serviceName = (String) service.get("name");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "No se pudo validar el servicio (catalog-service)"));
        }

        LocalDateTime dateTime;
        try {
            String raw = req.getAppointmentDateTime().trim();
            if (raw.length() == 16) raw = raw + ":00";
            dateTime = LocalDateTime.parse(raw);
        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Formato de fecha inválido"));
        }

        Appointment a = Appointment.builder()
                .clientName(req.getClientName())
                .clientEmail(req.getClientEmail())
                .clientPhone(req.getClientPhone())
                .commune(req.getCommune().trim())
                .barberId(req.getBarberId())
                .barberName(barberName)
                .serviceId(req.getServiceId())
                .serviceName(serviceName)
                .appointmentDateTime(dateTime)
                .paymentMethod(req.getPaymentMethod() != null ? req.getPaymentMethod() : PaymentMethod.LOCAL)
                .status(AppointmentStatus.PENDING)
                .notes(req.getNotes())
                .cartItemsJson(req.getCartItemsJson())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(a));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String statusStr = body.get("status");
        if (statusStr == null) return ResponseEntity.badRequest().body(Map.of("error", "status requerido"));
        try {
            AppointmentStatus st = AppointmentStatus.valueOf(statusStr.toUpperCase());
            return repo.findById(id).map(a -> {
                a.setStatus(st);
                return ResponseEntity.ok(repo.save(a));
            }).orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Estado inválido"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
