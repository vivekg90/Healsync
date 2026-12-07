package com.java.healSync.controller;

import com.java.healSync.dto.AuthRequestDto;
import com.java.healSync.dto.AuthResponseDto;
import com.java.healSync.dto.UserDto;
import com.java.healSync.entity.Appointment;
import com.java.healSync.entity.User;
import com.java.healSync.repository.DoctorRepository;
import com.java.healSync.repository.PatientRepository;
import com.java.healSync.service.services.AppointmentService;
import com.java.healSync.service.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auth")
public class UserController {

	private final UserService userService;
	private final AppointmentService appointmentService;
	private final PatientRepository patientRepository;
	private final DoctorRepository doctorRepository;

	public UserController(UserService userService,
						  AppointmentService appointmentService,
						  PatientRepository patientRepository,
						  DoctorRepository doctorRepository) {
		this.userService = userService;
		this.appointmentService = appointmentService;
		this.patientRepository = patientRepository;
		this.doctorRepository = doctorRepository;
	}

	@PostMapping("/registration")
	public ResponseEntity<User> saveUser(@RequestBody UserDto userDto) {
		return ResponseEntity.ok(userService.save(userDto));
	}

	@PostMapping("/login")
	public ResponseEntity<AuthResponseDto> loginUser(@RequestBody AuthRequestDto authRequestDto) {
		return ResponseEntity.ok(userService.authenticateAndGetToken(authRequestDto));
	}

	@GetMapping("/all")
	public ResponseEntity<List<User>> getAllUsers() {
		return ResponseEntity.ok(userService.getAllUsers());
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteUser(@PathVariable Long id) {
		userService.deleteUser(id);
		return ResponseEntity.ok("User deleted successfully!");
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<String> updateUser(@PathVariable Long id, @RequestBody User user) {
		boolean isUpdated = userService.updateUser(id, user);
		return isUpdated
				? ResponseEntity.ok("User updated successfully!")
				: ResponseEntity.status(400).body("User not found!");
	}

	@GetMapping("/appointments")
	public ResponseEntity<List<Appointment>> getAllAppointments() {
		return ResponseEntity.ok(appointmentService.getAllAppointments());
	}

	@DeleteMapping("/appointments/delete/{id}")
	public ResponseEntity<String> deleteAppointment(@PathVariable Long id) {
		boolean isDeleted = appointmentService.deleteAppointment(id);
		return isDeleted
				? ResponseEntity.ok("Appointment deleted successfully!")
				: ResponseEntity.status(400).body("Appointment not found!");
	}

	@GetMapping("/patientId-by-user/{userId}")
	public ResponseEntity<Long> getPatientIdByUserId(@PathVariable Long userId) {
		return patientRepository.findByUserId(userId)
				.map(patient -> ResponseEntity.ok(patient.getId()))
				.orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
	}

	@GetMapping("/doctorId-by-user/{userId}")
	public ResponseEntity<Long> getDoctorIdByUserId(@PathVariable Long userId) {
		return doctorRepository.findByUserId(userId)
				.map(doctor -> ResponseEntity.ok(doctor.getId()))
				.orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
	}
}