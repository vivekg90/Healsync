package com.java.healSync.repository;

import com.java.healSync.dto.DoctorAppointmentSummaryDTO;
import com.java.healSync.entity.Appointment;
import com.java.healSync.entity.Doctor;
import com.java.healSync.entity.Patient;
import com.java.healSync.enums.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

	List<Appointment> findByDoctorIdOrderByAppointmentDateDescTimeAsc(Long doctorId);
	List<Appointment> findByPatientIdOrderByAppointmentDateDescTimeAsc(Long patientId);
	List<Appointment> findByPatient(Patient patient);
	List<Appointment> findByDoctor(Doctor doctor);

	// Excludes CANCELLED appointments so cancelled slots become available again
	List<Appointment> findByDoctorIdAndAppointmentDateAndTimeAndStatusNot(
			Long doctorId, LocalDate appointmentDate, String time, Status status);

	List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
			Long doctorId, LocalDate appointmentDate, Status status);

	List<Appointment> findByDoctorIdAndDayInAndStatusNot(
			Long doctorId, List<String> days, Status status);

	// Used by scheduler to auto-release unpaid Razorpay holds after 10 minutes
	List<Appointment> findByStatusAndCreatedAtBefore(Status status, LocalDateTime cutoff);

	boolean existsByDoctorIdAndPatientIdAndStatus(Long doctorId, Long patientId, Status status);

	@Query("SELECT new com.java.healSync.dto.DoctorAppointmentSummaryDTO(" +
			"a.doctor.id, " +
			"CONCAT(a.doctor.user.firstName, ' ', a.doctor.user.lastName), " +
			"COUNT(a), " +
			"SUM(CASE WHEN a.status = com.java.healSync.enums.Status.CONFIRMED THEN 1 ELSE 0 END), " +
			"SUM(CASE WHEN a.status = com.java.healSync.enums.Status.PENDING THEN 1 ELSE 0 END), " +
			"SUM(CASE WHEN a.status = com.java.healSync.enums.Status.CANCELLED THEN 1 ELSE 0 END)) " +
			"FROM Appointment a GROUP BY a.doctor.id, a.doctor.user.firstName, a.doctor.user.lastName")
	List<DoctorAppointmentSummaryDTO> getDoctorAppointmentSummary();

	@Query("SELECT a.day, a.status, COUNT(a) " +
			"FROM Appointment a " +
			"WHERE a.doctor.id = :doctorId " +
			"GROUP BY a.day, a.status")
	List<Object[]> getAppointmentStatusCountPerDay(Long doctorId);
}