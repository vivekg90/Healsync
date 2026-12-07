package com.java.healSync.dto;

import java.math.BigDecimal;

public class PaymentOrderResponseDto {
    private Long appointmentId;
    private String razorpayOrderId;
    private Long amountInPaise;
    private BigDecimal amountInRupees;
    private String currency;
    private String razorpayKeyId;
    private String doctorName;
    private String patientName;
    private String patientEmail;

    public Long getAppointmentId() { return appointmentId; }
    public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

    public String getRazorpayOrderId() { return razorpayOrderId; }
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }

    public Long getAmountInPaise() { return amountInPaise; }
    public void setAmountInPaise(Long amountInPaise) { this.amountInPaise = amountInPaise; }

    public BigDecimal getAmountInRupees() { return amountInRupees; }
    public void setAmountInRupees(BigDecimal amountInRupees) { this.amountInRupees = amountInRupees; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getRazorpayKeyId() { return razorpayKeyId; }
    public void setRazorpayKeyId(String razorpayKeyId) { this.razorpayKeyId = razorpayKeyId; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
}