package com.asere.catalog.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "services")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BarberServiceEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 2000)
    private String description;

    /** Detalle técnico: máquinas, tijeras, técnicas */
    @Column(length = 2000)
    private String technicalDetails;

    @NotNull @Positive
    private BigDecimal price;

    @Min(5) @Max(180)
    private Integer durationMinutes = 30;

    @Enumerated(EnumType.STRING)
    private ServiceCategory category = ServiceCategory.HAIRCUT;

    private String imageUrl;
    private boolean featured = false;
    private boolean active = true;
}
