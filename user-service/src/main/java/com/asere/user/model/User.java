package com.asere.user.model;

import com.asere.user.enums.Role;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false, length = 100)
    private String name;

    @NotBlank @Email @Column(nullable = false, unique = true, length = 150)
    private String email;

    /** RUT chileno normalizado (12345678-5). Se valida en el registro; las cuentas antiguas pueden no tenerlo. */
    @Column(unique = true, length = 12)
    private String rut;

    @NotBlank @Size(min = 4)
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Role role = Role.CLIENTE;

    @Builder.Default
    private Integer freeCuts = 0;

    @Builder.Default
    private Integer bestTetrisScore = 0;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (freeCuts == null) freeCuts = 0;
        if (bestTetrisScore == null) bestTetrisScore = 0;
        if (role == null) role = Role.CLIENTE;
    }
}
