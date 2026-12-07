package com.java.healSync.controller;

import com.java.healSync.dto.PaymentOrderResponseDto;
import com.java.healSync.dto.PaymentVerifyRequestDto;
import com.java.healSync.entity.Appointment;
import com.java.healSync.service.services.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create-order/{appointmentId}")
    public ResponseEntity<PaymentOrderResponseDto> createOrder(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(paymentService.createOrder(appointmentId));
    }

    @PostMapping("/verify")
    public ResponseEntity<Appointment> verifyPayment(@RequestBody PaymentVerifyRequestDto request) {
        return ResponseEntity.ok(paymentService.verifyPayment(request));
    }
}