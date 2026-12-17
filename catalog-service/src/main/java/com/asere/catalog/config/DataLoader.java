package com.asere.catalog.config;

import com.asere.catalog.model.*;
import com.asere.catalog.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

/**
 * Seed + actualización de fotos temáticas (cortes, barba, productos grooming).
 * Elimina a Diego si existe.
 */
@Component
public class DataLoader implements CommandLineRunner {
    private final BarberRepository barberRepo;
    private final ServiceRepository serviceRepo;
    private final ProductRepository productRepo;

    public DataLoader(BarberRepository barberRepo, ServiceRepository serviceRepo, ProductRepository productRepo) {
        this.barberRepo = barberRepo;
        this.serviceRepo = serviceRepo;
        this.productRepo = productRepo;
    }

    // Fotos reales temáticas (Unsplash) — cortes, barba, productos
    private static final Map<String, String> SERVICE_IMAGES = Map.ofEntries(
        Map.entry("Corte Clásico", "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Fade Medio", "https://images.unsplash.com/photo-1622286342621-4bd786c244b9?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Skin Fade / Fade Alto", "https://images.unsplash.com/photo-1605497788044-5a32c7079054?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Corte + Diseño", "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Ritual de Barba", "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Barba Express", "https://images.unsplash.com/photo-1585747860715-2ba37e789b2b?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Perfilado de Cejas", "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Combo VIP (Corte + Barba)", "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Combo Premium", "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Afeitado Tradicional", "https://images.unsplash.com/photo-1585747860715-2ba37e789b2b?auto=format&fit=crop&w=800&q=80")
    );

    private static final Map<String, String> PRODUCT_IMAGES = Map.ofEntries(
        Map.entry("Pomada Mate", "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Pomada Brillo", "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Aceite para Barba", "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Aftershave Clásico", "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Shampoo Premium", "https://images.unsplash.com/photo-1571875257727-256c39da42af?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Cera Moldeadora", "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Bálsamo para Barba", "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80"),
        Map.entry("Kit Viajero", "https://images.unsplash.com/photo-1580870069867-74c57ee1bb07?auto=format&fit=crop&w=800&q=80")
    );

    @Override
    public void run(String... args) {
        // Eliminar Diego siempre
        barberRepo.findAll().stream()
                .filter(b -> b.getName() != null && b.getName().toLowerCase().contains("diego"))
                .forEach(barberRepo::delete);

        if (barberRepo.count() == 0) {
            barberRepo.save(Barber.builder().name("Kevin Arraya").specialty("Cortes clásicos y fades")
                    .photoUrl("https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80")
                    .active(true).build());
            barberRepo.save(Barber.builder().name("Rafael Miotta").specialty("Barba y diseños")
                    .photoUrl("https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=400&q=80")
                    .active(true).build());
        }

        if (serviceRepo.count() == 0) {
            seedServices();
        } else {
            // Actualizar fotos temáticas por nombre
            serviceRepo.findAll().forEach(s -> {
                String url = SERVICE_IMAGES.get(s.getName());
                if (url != null) {
                    s.setImageUrl(url);
                    serviceRepo.save(s);
                }
            });
            System.out.println("✅ Fotos de servicios (cortes/barba) actualizadas");
        }

        if (productRepo.count() == 0) {
            seedProducts();
        } else {
            productRepo.findAll().forEach(p -> {
                String url = PRODUCT_IMAGES.get(p.getName());
                if (url != null) {
                    p.setImageUrl(url);
                    productRepo.save(p);
                }
                if (p.getStock() == null || p.getStock() < 0) {
                    p.setStock(15);
                    productRepo.save(p);
                }
            });
            System.out.println("✅ Fotos de productos (grooming) actualizadas");
        }

        System.out.println("✅ Catalog OK | barberos=" + barberRepo.count()
                + " servicios=" + serviceRepo.count()
                + " productos=" + productRepo.count());
    }

    private void seedServices() {
        serviceRepo.save(svc("Corte Clásico",
                "Corte tradicional con acabado limpio. Incluye lavado y peinado final.",
                "Máquina Wahl Professional Magic Clip + tijera Jaguar White Line 5.5\". Peine guía 1–4.",
                "12000", 30, ServiceCategory.HAIRCUT, true));
        serviceRepo.save(svc("Fade Medio",
                "Degradado medio con diseño personalizado. Look moderno y limpio.",
                "Wahl Senior Cordless + Andis Slimline Pro Li. Blend con peines 0.5 a 3.",
                "15000", 40, ServiceCategory.HAIRCUT, true));
        serviceRepo.save(svc("Skin Fade / Fade Alto",
                "Degradado alto a cero. Estilo limpio y agresivo.",
                "Cero en la base, transición Wahl Magic Clip. Contornos Andis Slimline.",
                "16000", 45, ServiceCategory.HAIRCUT, true));
        serviceRepo.save(svc("Corte + Diseño",
                "Corte completo con diseño lineal o geométrico a elección.",
                "Diseño a mano alzada con Andis Slimline y navaja. Base Wahl + tijera Jaguar.",
                "18000", 50, ServiceCategory.HAIRCUT, false));
        serviceRepo.save(svc("Ritual de Barba",
                "Perfilado, afeitado con toalla caliente, aceite y bálsamo.",
                "Toalla caliente 2 min. Navaja Parker + crema Proraso.",
                "10000", 25, ServiceCategory.BEARD, true));
        serviceRepo.save(svc("Barba Express",
                "Perfilado rápido de barba y bigote.",
                "Andis Slimline + tijera de detalle. 15 minutos.",
                "7000", 15, ServiceCategory.BEARD, false));
        serviceRepo.save(svc("Perfilado de Cejas",
                "Diseño y limpieza de cejas con navaja.",
                "Navaja de precisión y pinza. Simetría a mano.",
                "5000", 15, ServiceCategory.EYEBROW, false));
        serviceRepo.save(svc("Combo VIP (Corte + Barba)",
                "Corte + ritual de barba + bebida de cortesía.",
                "Fade o Clásico + Ritual de Barba. Wahl/Andis + navaja Parker.",
                "22000", 60, ServiceCategory.COMBO, true));
        serviceRepo.save(svc("Combo Premium",
                "Corte + Barba + Cejas + mascarilla facial.",
                "Paquete completo. Mascarilla de carbón 10 min.",
                "28000", 75, ServiceCategory.COMBO, true));
        serviceRepo.save(svc("Afeitado Tradicional",
                "Afeitado clásico con navaja, toalla caliente y aftershave.",
                "Navaja de doble filo + jabón en bowl. Toalla caliente y fría.",
                "12000", 30, ServiceCategory.BEARD, false));
    }

    private BarberServiceEntity svc(String name, String desc, String tech, String price, int min, ServiceCategory cat, boolean featured) {
        return BarberServiceEntity.builder()
                .name(name).description(desc).technicalDetails(tech)
                .price(new BigDecimal(price)).durationMinutes(min).category(cat)
                .featured(featured).active(true)
                .imageUrl(SERVICE_IMAGES.get(name))
                .build();
    }

    private void seedProducts() {
        productRepo.save(prod("Pomada Mate", "Fijación media, acabado mate.", "Uppercut Deluxe", "Australia", "8990", 25, true));
        productRepo.save(prod("Pomada Brillo", "Fijación fuerte con brillo.", "Layrite", "Estados Unidos", "9490", 18, true));
        productRepo.save(prod("Aceite para Barba", "Hidratación y brillo natural.", "Proraso", "Italia", "12990", 20, true));
        productRepo.save(prod("Aftershave Clásico", "Refrescante post-afeitado.", "Proraso", "Italia", "9990", 30, false));
        productRepo.save(prod("Shampoo Premium", "Limpieza profunda sin resecar.", "American Crew", "Estados Unidos", "10990", 22, true));
        productRepo.save(prod("Cera Moldeadora", "Textura flexible, fijación media-alta.", "Gatsby", "Japón", "8490", 15, false));
        productRepo.save(prod("Bálsamo para Barba", "Nutrición intensiva + fijación ligera.", "Beardbrand", "Estados Unidos", "11990", 12, true));
        productRepo.save(prod("Kit Viajero", "Pomada + aceite tamaño viaje.", "Asere House", "Chile", "15990", 10, true));
    }

    private Product prod(String name, String desc, String brand, String country, String price, int stock, boolean featured) {
        return Product.builder()
                .name(name).description(desc).brand(brand).originCountry(country)
                .price(new BigDecimal(price)).stock(stock).featured(featured).active(true)
                .imageUrl(PRODUCT_IMAGES.get(name))
                .build();
    }
}
