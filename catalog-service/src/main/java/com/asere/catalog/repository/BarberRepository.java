package com.asere.catalog.repository;
import com.asere.catalog.model.Barber;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BarberRepository extends JpaRepository<Barber, Long> {
    List<Barber> findByActiveTrue();
}
