package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.AuthRequestDto;
import com.java.healSync.dto.AuthResponseDto;
import com.java.healSync.dto.UserDto;
import com.java.healSync.entity.*;
import com.java.healSync.enums.Role;
import com.java.healSync.exception.InvalidCredentialsException;
import com.java.healSync.exception.InvalidRoleException;
import com.java.healSync.repository.*;
import com.java.healSync.service.services.JwtService;
import com.java.healSync.service.services.UserService;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {

	private final UserRepository userRepository;
	private final DoctorRepository doctorRepository;
	private final PatientRepository patientRepository;
	private final AppointmentRepository appointmentRepository;
	private final SpecializationRepository specializationRepository;
	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final PasswordEncoder passwordEncoder;

	public UserServiceImpl(UserRepository userRepository,
						   DoctorRepository doctorRepository,
						   PatientRepository patientRepository,
						   AppointmentRepository appointmentRepository,
						   SpecializationRepository specializationRepository,
						   AuthenticationManager authenticationManager,
						   JwtService jwtService,
						   PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.doctorRepository = doctorRepository;
		this.patientRepository = patientRepository;
		this.appointmentRepository = appointmentRepository;
		this.specializationRepository = specializationRepository;
		this.authenticationManager = authenticationManager;
		this.jwtService = jwtService;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public User save(UserDto userDto) {
		if (userRepository.existsByEmail(userDto.getEmail())) {
			throw new IllegalArgumentException("An account with this email already exists.");
		}

		if (userDto.getRole() == Role.ADMIN && userRepository.existsByRole(Role.ADMIN)) {
			throw new IllegalStateException("An admin already exists in the system.");
		}

		User user = new User(
				userDto.getEmail(),
				passwordEncoder.encode(userDto.getPassword()),
				userDto.getRole(),
				userDto.getGender(),
				userDto.getFirstName(),
				userDto.getLastName()
		);
		user.setPhoneNumber(userDto.getPhoneNumber());
		user = userRepository.save(user);

		if (userDto.getRole() == Role.PATIENT) {
			Patient patient = new Patient(user);
			patient.setPhoneNumber(userDto.getPhoneNumber());
			patientRepository.save(patient);
		} else if (userDto.getRole() == Role.DOCTOR) {
			Doctor doctor = new Doctor();
			doctor.setUser(user);
			doctor.setVerified(true);
			if (userDto.getSpecializationId() != null) {
				Specialization specialization = specializationRepository.findById(userDto.getSpecializationId())
						.orElseThrow(() -> new IllegalArgumentException("Specialization not found"));
				doctor.setSpecialization(specialization);
			}
			doctorRepository.save(doctor);
		}

		return user;
	}

	@Override
	public AuthResponseDto authenticateAndGetToken(AuthRequestDto authRequestDto) {
		try {
			authenticationManager.authenticate(
					new UsernamePasswordAuthenticationToken(authRequestDto.getEmail(), authRequestDto.getPassword())
			);
		} catch (BadCredentialsException e) {
			throw new InvalidCredentialsException("Invalid credentials. Please check email/password.");
		} catch (AuthenticationException e) {
			throw new InvalidCredentialsException("Authentication failed. Please try again.");
		}

		User user = userRepository.findByEmail(authRequestDto.getEmail());
		if (user == null || user.getRole() == null) {
			throw new InvalidRoleException("Role is not valid for this account.");
		}

		String token = jwtService.generateToken(authRequestDto.getEmail());
		return new AuthResponseDto(
				token,
				user.getRole(),
				user.getId(),
				user.getFirstName(),
				user.getLastName(),
				user.getProfileImageUrl()
		);
	}

	@Override
	public List<User> getAllUsers() {
		return userRepository.findAll();
	}

	@Override
	@Transactional
	public void deleteUser(Long userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new IllegalStateException("User not found"));

		if (user.getRole() == Role.PATIENT) {
			patientRepository.findByUser(user).ifPresent(patient -> {
				List<Appointment> appointments = appointmentRepository.findByPatient(patient);
				appointmentRepository.deleteAll(appointments);
				patientRepository.delete(patient);
			});
		} else if (user.getRole() == Role.DOCTOR) {
			doctorRepository.findByUser(user).ifPresent(doctor -> {
				List<Appointment> appointments = appointmentRepository.findByDoctor(doctor);
				appointmentRepository.deleteAll(appointments);
				doctorRepository.delete(doctor);
			});
		}

		userRepository.delete(user);
	}

	@Override
	@Transactional
	public boolean updateUser(Long id, User updated) {
		return userRepository.findById(id).map(existing -> {
			existing.setFirstName(updated.getFirstName());
			existing.setLastName(updated.getLastName());
			existing.setEmail(updated.getEmail());
			if (updated.getPhoneNumber() != null) {
				existing.setPhoneNumber(updated.getPhoneNumber());
			}
			if (updated.getPassword() != null && !updated.getPassword().isBlank()) {
				existing.setPassword(passwordEncoder.encode(updated.getPassword()));
			}
			if (updated.getRole() != null) {
				existing.setRole(updated.getRole());
			}
			if (updated.getGender() != null) {
				existing.setGender(updated.getGender());
			}
			userRepository.save(existing);
			return true;
		}).orElse(false);
	}

	@Override
	public User getUserByEmail(String email) {
		return userRepository.findByEmail(email);
	}
}