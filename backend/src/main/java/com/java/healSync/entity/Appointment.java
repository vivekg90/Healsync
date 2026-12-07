package com.java.healSync.entity;

import com.java.healSync.enums.PaymentMode;
import com.java.healSync.enums.PaymentStatus;
import com.java.healSync.enums.Status;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
public class Appointment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "doctor_id")
	private Doctor doctor;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "patient_id")
	private Patient patient;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "family_member_id")
	private FamilyMember familyMember; // Null means booked for self

	@Enumerated(EnumType.STRING)
	@Column(name = "status")
	private Status status;

	@Column(name = "appointment_date")
	private LocalDate appointmentDate;

	@Column(name = "day")
	private String day; // Day of week e.g. "Monday"

	@Column(name = "time")
	private String time;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_mode")
	private PaymentMode paymentMode = PaymentMode.PAY_AT_CLINIC;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_status")
	private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

	@Column(name = "consultation_fee_snapshot", precision = 10, scale = 2)
	private BigDecimal consultationFeeSnapshot;

	@Column(name = "doctor_notes", length = 1000)
	private String doctorNotes;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@PrePersist
	protected void onCreate() {
		this.createdAt = LocalDateTime.now();
	}

	public Appointment() {}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Doctor getDoctor() { return doctor; }
	public void setDoctor(Doctor doctor) { this.doctor = doctor; }

	public Patient getPatient() { return patient; }
	public void setPatient(Patient patient) { this.patient = patient; }

	public FamilyMember getFamilyMember() { return familyMember; }
	public void setFamilyMember(FamilyMember familyMember) { this.familyMember = familyMember; }

	public Status getStatus() { return status; }
	public void setStatus(Status status) { this.status = status; }

	public LocalDate getAppointmentDate() { return appointmentDate; }
	public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

	public String getDay() { return day; }
	public void setDay(String day) { this.day = day; }

	public String getTime() { return time; }
	public void setTime(String time) { this.time = time; }

	public PaymentMode getPaymentMode() { return paymentMode; }
	public void setPaymentMode(PaymentMode paymentMode) { this.paymentMode = paymentMode; }

	public PaymentStatus getPaymentStatus() { return paymentStatus; }
	public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }

	public BigDecimal getConsultationFeeSnapshot() { return consultationFeeSnapshot; }
	public void setConsultationFeeSnapshot(BigDecimal consultationFeeSnapshot) { this.consultationFeeSnapshot = consultationFeeSnapshot; }

	public String getDoctorNotes() { return doctorNotes; }
	public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

	public LocalDateTime getCreatedAt() { return createdAt; }
	public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}