package com.asere.catalog.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 2000)
    private String description;

    /** Marca / empresa */
    @Column(length = 100)
    private String brand;

    /** País de origen */
    @Column(length = 80)
    private String originCountry;

    @NotNull @Positive
    private BigDecimal price;

    @Min(0)
    private Integer stock = 0;

    private String imageUrl;
    private boolean featured = false;
    private boolean active = true;
}
