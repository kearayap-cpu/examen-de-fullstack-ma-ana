package com.asere.booking.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String clientName;
    private String clientEmail;
    private String clientPhone;

    /** RUT del cliente (formato 12345678-5) */
    @Column(length = 12)
    private String rut;

    /** Comuna de procedencia del cliente */
    @Column(length = 80)
    private String commune;

    @Column(length = 3000)
    private String itemsJson;

    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.LOCAL;

    private String status = "PENDING";

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
