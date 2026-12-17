package com.asere.booking.dto;

import com.asere.booking.model.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AppointmentRequest {
    @NotBlank private String clientName;
    private String clientEmail;
    @NotBlank private String clientPhone;
    @NotBlank private String commune;
    @NotNull private Long barberId;
    @NotNull private Long serviceId;
    @NotBlank private String appointmentDateTime;
    private PaymentMethod paymentMethod = PaymentMethod.LOCAL;
    private String notes;
    private String cartItemsJson;
}
