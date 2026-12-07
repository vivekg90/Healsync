package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.DoctorReviewDto;
import com.java.healSync.entity.Appointment;
import com.java.healSync.entity.Doctor;
import com.java.healSync.entity.DoctorReview;
import com.java.healSync.entity.Patient;
import com.java.healSync.enums.Status;
import com.java.healSync.repository.AppointmentRepository;
import com.java.healSync.repository.DoctorRepository;
import com.java.healSync.repository.DoctorReviewRepository;
import com.java.healSync.repository.PatientRepository;
import com.java.healSync.service.services.DoctorReviewService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorReviewServiceImpl implements DoctorReviewService {

    private final DoctorReviewRepository reviewRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;

    public DoctorReviewServiceImpl(DoctorReviewRepository reviewRepository,
                                   DoctorRepository doctorRepository,
                                   PatientRepository patientRepository,
                                   AppointmentRepository appointmentRepository) {
        this.reviewRepository = reviewRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    @Transactional
    public DoctorReviewDto addReview(DoctorReviewDto dto) {
        if (dto.getRating() == null || dto.getRating() < 1 || dto.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5 stars.");
        }

        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Appointment appointment = null;
        if (dto.getAppointmentId() != null) {
            if (reviewRepository.existsByAppointmentId(dto.getAppointmentId())) {
                throw new IllegalStateException("You have already reviewed this appointment.");
            }
            appointment = appointmentRepository.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            if (appointment.getStatus() != Status.COMPLETED && appointment.getStatus() != Status.CONFIRMED) {
                throw new IllegalStateException("You can only review confirmed or completed appointments.");
            }
        } else {
            boolean hasVisit = appointmentRepository.existsByDoctorIdAndPatientIdAndStatus(
                    doctor.getId(), patient.getId(), Status.COMPLETED)
                    || appointmentRepository.existsByDoctorIdAndPatientIdAndStatus(
                    doctor.getId(), patient.getId(), Status.CONFIRMED);
            if (!hasVisit) {
                throw new IllegalStateException("You can only review doctors you have visited.");
            }
        }

        DoctorReview review = new DoctorReview();
        review.setDoctor(doctor);
        review.setPatient(patient);
        review.setAppointment(appointment);
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());

        DoctorReview saved = reviewRepository.save(review);

        // Recalculate doctor's average rating & count
        Double avg = reviewRepository.getAverageRatingByDoctorId(doctor.getId());
        long count = reviewRepository.countByDoctorId(doctor.getId());
        doctor.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        doctor.setTotalReviews((int) count);
        doctorRepository.save(doctor);

        return toDto(saved);
    }

    @Override
    public List<DoctorReviewDto> getReviewsByDoctorId(Long doctorId) {
        return reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private DoctorReviewDto toDto(DoctorReview r) {
        DoctorReviewDto dto = new DoctorReviewDto();
        dto.setId(r.getId());
        dto.setDoctorId(r.getDoctor().getId());
        if (r.getPatient() != null) {
            dto.setPatientId(r.getPatient().getId());
            if (r.getPatient().getUser() != null) {
                dto.setPatientName(r.getPatient().getUser().getFirstName() + " " + r.getPatient().getUser().getLastName());
            }
            dto.setPatientImageUrl(r.getPatient().getProfileImageUrl());
        }
        if (r.getAppointment() != null) {
            dto.setAppointmentId(r.getAppointment().getId());
        }
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }
}