package com.java.healSync.service.serviceImpl;

import com.fasterxml.jackson.databind.JsonNode;
import com.java.healSync.dto.PaymentOrderResponseDto;
import com.java.healSync.dto.PaymentVerifyRequestDto;
import com.java.healSync.entity.Appointment;
import com.java.healSync.entity.Payment;
import com.java.healSync.enums.PaymentStatus;
import com.java.healSync.enums.Status;
import com.java.healSync.repository.AppointmentRepository;
import com.java.healSync.repository.PaymentRepository;
import com.java.healSync.service.services.PaymentService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    public PaymentServiceImpl(AppointmentRepository appointmentRepository,
                              PaymentRepository paymentRepository,
                              RestTemplate restTemplate) {
        this.appointmentRepository = appointmentRepository;
        this.paymentRepository = paymentRepository;
        this.restTemplate = restTemplate;
    }

    @Override
    @Transactional
    public PaymentOrderResponseDto createOrder(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        BigDecimal feeRupees = appointment.getConsultationFeeSnapshot() != null
                ? appointment.getConsultationFeeSnapshot()
                : BigDecimal.valueOf(500);
        long amountInPaise = feeRupees.multiply(BigDecimal.valueOf(100)).longValue();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBasicAuth(razorpayKeyId, razorpayKeySecret);

        Map<String, Object> body = new HashMap<>();
        body.put("amount", amountInPaise);
        body.put("currency", "INR");
        body.put("receipt", "healsync_appt_" + appointment.getId());

        HttpEntity<Object> entity = new HttpEntity<>(body, headers);
        ResponseEntity<JsonNode> response = restTemplate.postForEntity(
                "https://api.razorpay.com/v1/orders",
                entity,
                JsonNode.class
        );

        JsonNode responseBody = response.getBody();
        if (!response.getStatusCode().is2xxSuccessful() || responseBody == null || !responseBody.has("id")) {
            throw new RuntimeException("Failed to create Razorpay order.");
        }

        String razorpayOrderId = responseBody.get("id").asText();

        Payment payment = paymentRepository.findByAppointmentId(appointmentId).orElse(new Payment());
        payment.setAppointment(appointment);
        payment.setPatient(appointment.getPatient());
        payment.setDoctor(appointment.getDoctor());
        payment.setAmount(feeRupees);
        payment.setCurrency("INR");
        payment.setRazorpayOrderId(razorpayOrderId);
        payment.setStatus(PaymentStatus.CREATED);
        paymentRepository.save(payment);

        PaymentOrderResponseDto dto = new PaymentOrderResponseDto();
        dto.setAppointmentId(appointment.getId());
        dto.setRazorpayOrderId(razorpayOrderId);
        dto.setAmountInPaise(amountInPaise);
        dto.setAmountInRupees(feeRupees);
        dto.setCurrency("INR");
        dto.setRazorpayKeyId(razorpayKeyId);
        dto.setDoctorName("Dr. " + appointment.getDoctor().getUser().getFirstName() + " " + appointment.getDoctor().getUser().getLastName());
        dto.setPatientName(appointment.getPatient().getUser().getFirstName() + " " + appointment.getPatient().getUser().getLastName());
        dto.setPatientEmail(appointment.getPatient().getUser().getEmail());
        return dto;
    }

    @Override
    @Transactional
    public Appointment verifyPayment(PaymentVerifyRequestDto request) {
        Payment payment = paymentRepository.findByAppointmentId(request.getAppointmentId())
                .orElseThrow(() -> new RuntimeException("Payment record not found"));

        String payload = payment.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
        String expectedSignature = hmacSha256Hex(payload, razorpayKeySecret);

        if (!expectedSignature.equals(request.getRazorpaySignature())) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new IllegalArgumentException("Invalid Razorpay payment signature.");
        }

        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        Appointment appointment = payment.getAppointment();
        appointment.setPaymentStatus(PaymentStatus.PAID);
        appointment.setStatus(Status.CONFIRMED);
        return appointmentRepository.save(appointment);
    }

    private String hmacSha256Hex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error verifying payment signature", e);
        }
    }
}