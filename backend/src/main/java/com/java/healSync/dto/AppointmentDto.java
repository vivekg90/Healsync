package com.java.healSync.dto;

import com.java.healSync.enums.PaymentMode;
import java.time.LocalDate;

public class AppointmentDto {
    private Long doctorId;
    private Long patientId;
    private Long familyMemberId;
    private LocalDate appointmentDate;
    private String time;
    private PaymentMode paymentMode = PaymentMode.PAY_AT_CLINIC;

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public Long getFamilyMemberId() { return familyMemberId; }
    public void setFamilyMemberId(Long familyMemberId) { this.familyMemberId = familyMemberId; }

    public LocalDate getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public PaymentMode getPaymentMode() { return paymentMode; }
    public void setPaymentMode(PaymentMode paymentMode) { this.paymentMode = paymentMode; }
}