package com.asere.user.controller;

import com.asere.user.enums.Role;
import com.asere.user.model.User;
import com.asere.user.repository.UserRepository;
import com.asere.user.security.JwtService;
import com.asere.user.util.RutUtil;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class UserController {

    private final UserRepository repo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserController(UserRepository repo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.repo = repo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // ========== AUTH ==========

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@Valid @RequestBody User user) {
        if (repo.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("error", "El email ya está registrado"));
        }
        String rut = RutUtil.normalize(user.getRut());
        if (rut == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "RUT inválido. Ejemplo: 12.345.678-5"));
        }
        if (repo.existsByRut(rut)) {
            return ResponseEntity.badRequest().body(Map.of("error", "El RUT ya está registrado"));
        }
        user.setRut(rut);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if (user.getRole() == null) {
            user.setRole(Role.CLIENTE);
        }
        // Solo se permite auto-registro como CLIENTE
        if (user.getRole() != Role.CLIENTE) {
            user.setRole(Role.CLIENTE);
        }
        User saved = repo.save(user);
        String token = jwtService.generateToken(saved);
        saved.setPassword(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "user", saved
        ));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email y contraseña obligatorios"));
        }
        return repo.findByEmail(email)
                .map(u -> {
                    if (!passwordEncoder.matches(password, u.getPassword())) {
                        // Compatibilidad: si la contraseña está en texto plano (datos antiguos)
                        if (!u.getPassword().equals(password)) {
                            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                    .body(Map.of("error", "Contraseña incorrecta"));
                        }
                    }
                    String token = jwtService.generateToken(u);
                    u.setPassword(null);
                    return ResponseEntity.ok(Map.of(
                            "token", token,
                            "user", u
                    ));
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Usuario no encontrado")));
    }

    // ========== USERS (ADMIN) ==========

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> allUsers() {
        List<User> users = repo.findAll();
        users.forEach(u -> u.setPassword(null));
        return users;
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDEDOR', 'CLIENTE')")
    public ResponseEntity<?> byId(@PathVariable Long id) {
        return repo.findById(id).map(u -> {
            u.setPassword(null);
            return ResponseEntity.ok(u);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> changeRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String roleStr = body.get("role");
        if (roleStr == null) return ResponseEntity.badRequest().body(Map.of("error", "role requerido"));
        try {
            Role role = Role.valueOf(roleStr.toUpperCase());
            return repo.findById(id).map(u -> {
                u.setRole(role);
                User saved = repo.save(u);
                saved.setPassword(null);
                return ResponseEntity.ok(saved);
            }).orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Rol inválido. Use: ADMIN, VENDEDOR, CLIENTE"));
        }
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ========== TETRIS / FREE CUTS ==========

    @PostMapping("/users/{id}/tetris-score")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> tetrisScore(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer score = body.get("score");
        if (score == null) return ResponseEntity.badRequest().body(Map.of("error", "score requerido"));
        return repo.findById(id).map(user -> {
            boolean awarded = false;
            if (score > user.getBestTetrisScore()) user.setBestTetrisScore(score);
            if (score >= 10000 && user.getFreeCuts() == 0) {
                user.setFreeCuts(1);
                awarded = true;
            }
            User saved = repo.save(user);
            saved.setPassword(null);
            return ResponseEntity.ok(Map.of(
                    "user", saved,
                    "freeCutAwarded", awarded,
                    "message", awarded ? "¡Ganaste 1 corte gratis!" : "Puntaje actualizado"
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/users/{id}/use-free-cut")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> useFreeCut(@PathVariable Long id) {
        return repo.findById(id).map(user -> {
            if (user.getFreeCuts() <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "No tienes cortes gratis"));
            }
            user.setFreeCuts(user.getFreeCuts() - 1);
            User saved = repo.save(user);
            saved.setPassword(null);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }
}
