package com.java.healSync.service.services;

import com.java.healSync.dto.PaymentOrderResponseDto;
import com.java.healSync.dto.PaymentVerifyRequestDto;
import com.java.healSync.entity.Appointment;

public interface PaymentService {
    PaymentOrderResponseDto createOrder(Long appointmentId);
    Appointment verifyPayment(PaymentVerifyRequestDto request);
}