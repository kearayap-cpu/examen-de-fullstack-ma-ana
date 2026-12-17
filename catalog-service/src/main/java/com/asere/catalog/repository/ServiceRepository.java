package com.asere.catalog.repository;
import com.asere.catalog.model.BarberServiceEntity;
import com.asere.catalog.model.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceRepository extends JpaRepository<BarberServiceEntity, Long> {
    List<BarberServiceEntity> findByActiveTrue();
    List<BarberServiceEntity> findByFeaturedTrueAndActiveTrue();
    List<BarberServiceEntity> findByCategoryAndActiveTrue(ServiceCategory category);
}
