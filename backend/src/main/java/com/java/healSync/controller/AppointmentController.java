package com.java.healSync.controller;

import com.java.healSync.dto.AppointmentDto;
import com.java.healSync.dto.DoctorAppointmentSummaryDTO;
import com.java.healSync.dto.DoctorLoadResponseDTO;
import com.java.healSync.entity.Appointment;
import com.java.healSync.enums.Status;
import com.java.healSync.service.services.AppointmentService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/create")
    public ResponseEntity<Appointment> createAppointment(@RequestBody AppointmentDto appointmentRequest) {
        return ResponseEntity.ok(appointmentService.createAppointment(appointmentRequest));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getAppointmentsByDoctorId(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctorId(doctorId));
    }

    @PutMapping("/update-status/{appointmentId}")
    public ResponseEntity<Appointment> updateAppointmentStatus(
            @PathVariable Long appointmentId,
            @RequestParam Status status,
            @RequestParam(required = false) String doctorNotes) {
        Appointment updated = appointmentService.updateAppointmentStatus(appointmentId, status, doctorNotes);
        return updated == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(updated);
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>> getAppointmentsByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByPatientId(patientId));
    }

    @PostMapping("/check-availability")
    public boolean checkAvailability(@RequestBody AppointmentDto appointment) {
        return appointmentService.isDoctorAvailable(
                appointment.getDoctorId(),
                appointment.getAppointmentDate(),
                appointment.getTime()
        );
    }

    @PutMapping("/update/{appointmentId}")
    public ResponseEntity<Appointment> updateAppointment(
            @PathVariable Long appointmentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate appointmentDate,
            @RequestParam String time) {
        Appointment updated = appointmentService.updateAppointment(appointmentId, appointmentDate, time);
        return updated == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(updated);
    }

    @PostMapping("/get-filtered-time")
    public ResponseEntity<List<String>> getFilteredTimeByDate(@RequestBody AppointmentDto appointment) {
        return ResponseEntity.ok(appointmentService.getFilteredAppointmentsByDate(
                appointment.getDoctorId(),
                appointment.getAppointmentDate()
        ));
    }

    @GetMapping("/doctors-availability-summary")
    public List<DoctorAppointmentSummaryDTO> getDoctorAppointmentSummary() {
        return appointmentService.getDoctorAppointmentSummary();
    }

    @GetMapping("/doctor-load/{doctorId}")
    public ResponseEntity<DoctorLoadResponseDTO> getDoctorLoad(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentService.getDoctorLoadById(doctorId));
    }

    @GetMapping("/patient-appointment-summary/{userId}")
    public ResponseEntity<DoctorAppointmentSummaryDTO> getPatientSummary(@PathVariable Long userId) {
        return ResponseEntity.ok(appointmentService.getPatientAppointmentSummary(userId));
    }
}