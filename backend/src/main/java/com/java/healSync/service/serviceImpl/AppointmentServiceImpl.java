package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.*;
import com.java.healSync.entity.*;
import com.java.healSync.enums.PaymentMode;
import com.java.healSync.enums.PaymentStatus;
import com.java.healSync.enums.Status;
import com.java.healSync.repository.*;
import com.java.healSync.service.services.AppointmentService;
import jakarta.transaction.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final UserRepository userRepository;

    public AppointmentServiceImpl(AppointmentRepository appointmentRepository,
                                  DoctorRepository doctorRepository,
                                  PatientRepository patientRepository,
                                  FamilyMemberRepository familyMemberRepository,
                                  UserRepository userRepository) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.familyMemberRepository = familyMemberRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public Appointment createAppointment(AppointmentDto dto) {
        if (dto.getAppointmentDate() == null || dto.getTime() == null) {
            throw new IllegalArgumentException("Appointment date and time are required.");
        }
        if (!isDoctorAvailable(dto.getDoctorId(), dto.getAppointmentDate(), dto.getTime())) {
            throw new IllegalStateException("Selected slot is no longer available.");
        }

        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Appointment appointment = new Appointment();
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);

        if (dto.getFamilyMemberId() != null) {
            FamilyMember fm = familyMemberRepository.findById(dto.getFamilyMemberId())
                    .orElseThrow(() -> new RuntimeException("Family member not found"));
            appointment.setFamilyMember(fm);
        }

        appointment.setAppointmentDate(dto.getAppointmentDate());
        String dayName = dto.getAppointmentDate().getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        appointment.setDay(dayName);
        appointment.setTime(dto.getTime());

        BigDecimal fee = doctor.getConsultationFee() != null ? doctor.getConsultationFee() : BigDecimal.valueOf(500);
        appointment.setConsultationFeeSnapshot(fee);

        PaymentMode mode = dto.getPaymentMode() != null ? dto.getPaymentMode() : PaymentMode.PAY_AT_CLINIC;
        appointment.setPaymentMode(mode);

        if (mode == PaymentMode.ONLINE) {
            appointment.setStatus(Status.PAYMENT_PENDING);
            appointment.setPaymentStatus(PaymentStatus.CREATED);
        } else {
            appointment.setStatus(Status.PENDING);
            appointment.setPaymentStatus(PaymentStatus.UNPAID);
        }

        return appointmentRepository.save(appointment);
    }

    @Override
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Override
    public boolean deleteAppointment(Long id) {
        if (appointmentRepository.existsById(id)) {
            appointmentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public List<Appointment> getAppointmentsByDoctorId(Long doctorId) {
        return appointmentRepository.findByDoctorIdOrderByAppointmentDateDescTimeAsc(doctorId);
    }

    @Override
    @Transactional
    public Appointment updateAppointmentStatus(Long appointmentId, Status status, String doctorNotes) {
        Appointment appointment = appointmentRepository.findById(appointmentId).orElse(null);
        if (appointment != null) {
            appointment.setStatus(status);
            if (doctorNotes != null) {
                appointment.setDoctorNotes(doctorNotes);
            }
            if (status == Status.COMPLETED && appointment.getPaymentMode() == PaymentMode.PAY_AT_CLINIC) {
                appointment.setPaymentStatus(PaymentStatus.PAID);
            }
            return appointmentRepository.save(appointment);
        }
        return null;
    }

    @Override
    public List<Appointment> getAppointmentsByPatientId(Long patientId) {
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDescTimeAsc(patientId);
    }

    @Override
    public boolean isDoctorAvailable(Long doctorId, LocalDate appointmentDate, String time) {
        List<Appointment> existing = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndTimeAndStatusNot(doctorId, appointmentDate, time, Status.CANCELLED);
        return existing.isEmpty();
    }

    @Override
    public List<String> getFilteredAppointmentsByDate(Long doctorId, LocalDate appointmentDate) {
        Doctor doctor = doctorRepository.findById(doctorId).orElse(null);
        if (doctor == null || doctor.getWorkingHours() == null || doctor.getWorkingHours().isBlank()) {
            return Collections.emptyList();
        }

        // Check if doctor works on this weekday
        String dayName = appointmentDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        if (doctor.getWorkingDays() == null || !doctor.getWorkingDays().contains(dayName)) {
            return Collections.emptyList();
        }

        List<Appointment> booked = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, appointmentDate, Status.CANCELLED);
        Set<String> bookedTimes = booked.stream().map(Appointment::getTime).collect(Collectors.toSet());

        return Arrays.stream(doctor.getWorkingHours().split(","))
                .map(String::trim)
                .filter(slot -> !bookedTimes.contains(slot))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public Appointment updateAppointment(Long appointmentId, LocalDate appointmentDate, String time) {
        Appointment appointment = appointmentRepository.findById(appointmentId).orElse(null);
        if (appointment == null) return null;

        if (!isDoctorAvailable(appointment.getDoctor().getId(), appointmentDate, time)) {
            throw new IllegalStateException("Selected slot is not available.");
        }

        appointment.setAppointmentDate(appointmentDate);
        appointment.setDay(appointmentDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH));
        appointment.setTime(time);
        return appointmentRepository.save(appointment);
    }

    @Override
    public List<DoctorAppointmentSummaryDTO> getDoctorAppointmentSummary() {
        return appointmentRepository.getDoctorAppointmentSummary();
    }

    @Override
    public DoctorLoadResponseDTO getDoctorLoadById(Long doctorId) {
        List<Object[]> results = appointmentRepository.getAppointmentStatusCountPerDay(doctorId);
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Map<String, DayLoadDTO> loadMap = new HashMap<>();
        for (Object[] row : results) {
            String day = row[0] != null ? row[0].toString() : "Unknown";
            String status = row[1].toString();
            Long count = (Long) row[2];

            DayLoadDTO dayLoad = loadMap.getOrDefault(day, new DayLoadDTO());
            for (int i = 0; i < count; i++) {
                dayLoad.incrementStatus(status);
            }
            loadMap.put(day, dayLoad);
        }

        String doctorName = "Dr. " + doctor.getUser().getFirstName() + " " + doctor.getUser().getLastName();
        return new DoctorLoadResponseDTO(doctor.getId(), doctorName, loadMap);
    }

    @Override
    public DoctorAppointmentSummaryDTO getPatientAppointmentSummary(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        if (user.getPatient() == null) {
            throw new RuntimeException("User with id " + userId + " is not a patient.");
        }

        Patient patient = user.getPatient();
        List<Appointment> appointments = appointmentRepository.findByPatientIdOrderByAppointmentDateDescTimeAsc(patient.getId());

        long confirmed = appointments.stream().filter(a -> a.getStatus() == Status.CONFIRMED || a.getStatus() == Status.COMPLETED).count();
        long pending = appointments.stream().filter(a -> a.getStatus() == Status.PENDING).count();
        long cancelled = appointments.stream().filter(a -> a.getStatus() == Status.CANCELLED).count();

        String fullName = user.getFirstName() + " " + user.getLastName();
        return new DoctorAppointmentSummaryDTO(
                patient.getId(),
                fullName,
                (long) appointments.size(),
                confirmed,
                pending,
                cancelled
        );
    }

    // Auto-cancel abandoned Razorpay checkouts after 10 minutes so slots reopen
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void expireUnpaidSlots() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(10);
        List<Appointment> stale = appointmentRepository.findByStatusAndCreatedAtBefore(Status.PAYMENT_PENDING, cutoff);
        for (Appointment appt : stale) {
            appt.setStatus(Status.CANCELLED);
            appt.setPaymentStatus(PaymentStatus.FAILED);
        }
        if (!stale.isEmpty()) {
            appointmentRepository.saveAll(stale);
        }
    }
}