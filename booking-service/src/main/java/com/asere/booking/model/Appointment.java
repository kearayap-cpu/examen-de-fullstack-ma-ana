package com.asere.booking.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank private String clientName;
    private String clientEmail;
    @NotBlank private String clientPhone;

    /** Comuna de procedencia del cliente */
    @Column(length = 80)
    private String commune;

    @NotNull private Long barberId;
    private String barberName;

    @NotNull private Long serviceId;
    private String serviceName;

    @NotNull private LocalDateTime appointmentDateTime;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.LOCAL;

    @Enumerated(EnumType.STRING)
    private AppointmentStatus status = AppointmentStatus.PENDING;

    @Column(length = 500)
    private String notes;

    /** JSON simple de productos del carrito asociados a la cita */
    @Column(length = 2000)
    private String cartItemsJson;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
