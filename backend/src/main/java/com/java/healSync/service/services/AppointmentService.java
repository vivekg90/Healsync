package com.java.healSync.service.services;

import com.java.healSync.dto.AppointmentDto;
import com.java.healSync.dto.DoctorAppointmentSummaryDTO;
import com.java.healSync.dto.DoctorLoadResponseDTO;
import com.java.healSync.entity.Appointment;
import com.java.healSync.enums.Status;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentService {
	Appointment createAppointment(AppointmentDto dto);
	List<Appointment> getAllAppointments();
	boolean deleteAppointment(Long id);
	List<Appointment> getAppointmentsByDoctorId(Long doctorId);
	Appointment updateAppointmentStatus(Long appointmentId, Status status, String doctorNotes);
	List<Appointment> getAppointmentsByPatientId(Long patientId);
	boolean isDoctorAvailable(Long doctorId, LocalDate appointmentDate, String time);
	Appointment updateAppointment(Long appointmentId, LocalDate appointmentDate, String time);
	List<String> getFilteredAppointmentsByDate(Long doctorId, LocalDate appointmentDate);
	List<DoctorAppointmentSummaryDTO> getDoctorAppointmentSummary();
	DoctorLoadResponseDTO getDoctorLoadById(Long doctorId);
	DoctorAppointmentSummaryDTO getPatientAppointmentSummary(Long userId);
}