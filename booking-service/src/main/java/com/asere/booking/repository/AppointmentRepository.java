package com.asere.booking.repository;
import com.asere.booking.model.Appointment;
import com.asere.booking.model.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByStatus(AppointmentStatus status);
}
