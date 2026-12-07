package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.DoctorDto;
import com.java.healSync.entity.*;
import com.java.healSync.enums.Status;
import com.java.healSync.repository.*;
import com.java.healSync.service.services.DoctorService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;
    private final HospitalRepository hospitalRepository;
    private final SpecializationRepository specializationRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public DoctorServiceImpl(DoctorRepository doctorRepository,
                             HospitalRepository hospitalRepository,
                             SpecializationRepository specializationRepository,
                             AppointmentRepository appointmentRepository,
                             UserRepository userRepository) {
        this.doctorRepository = doctorRepository;
        this.hospitalRepository = hospitalRepository;
        this.specializationRepository = specializationRepository;
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<DoctorDto> getAllDoctors() {
        return doctorRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<DoctorDto> searchPublicDoctors(Long specializationId, Long hospitalId, String city, Double minRating) {
        return doctorRepository.searchPublicDoctors(specializationId, hospitalId, city, minRating)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public DoctorDto getDoctorDtoById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        return toDto(doctor);
    }

    @Override
    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
    }

    @Override
    public List<DoctorDto> findBySpecialization(Specialization specialization) {
        return doctorRepository.findBySpecialization(specialization)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public boolean updateDoctor(Long id, DoctorDto dto) {
        Doctor existing = doctorRepository.findById(id).orElse(null);
        if (existing == null) return false;

        User user = existing.getUser();
        if (user != null) {
            if (dto.getFirstName() != null && !dto.getFirstName().isBlank()) user.setFirstName(dto.getFirstName());
            if (dto.getLastName() != null && !dto.getLastName().isBlank()) user.setLastName(dto.getLastName());
            if (dto.getPhoneNumber() != null) user.setPhoneNumber(dto.getPhoneNumber());
            if (dto.getProfileImageUrl() != null) user.setProfileImageUrl(dto.getProfileImageUrl());
            userRepository.save(user);
        }

        if (dto.getHospitalId() != null) {
            Hospital hospital = hospitalRepository.findById(dto.getHospitalId())
                    .orElseThrow(() -> new IllegalArgumentException("Hospital not found"));
            existing.setHospital(hospital);
        } else if (dto.getHospital() != null && !dto.getHospital().isBlank()) {
            Hospital hospital = hospitalRepository.findByName(dto.getHospital())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid hospital name: " + dto.getHospital()));
            existing.setHospital(hospital);
        }

        if (dto.getSpecializationId() != null) {
            Specialization spec = specializationRepository.findById(dto.getSpecializationId())
                    .orElseThrow(() -> new IllegalArgumentException("Specialization not found"));
            existing.setSpecialization(spec);
        } else if (dto.getSpecialization() != null && !dto.getSpecialization().isBlank()) {
            Specialization spec = specializationRepository.findByName(dto.getSpecialization())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid specialization name: " + dto.getSpecialization()));
            existing.setSpecialization(spec);
        }

        String oldWorkingDays = existing.getWorkingDays();
        String newWorkingDays = dto.getWorkingDays();
        if (newWorkingDays != null) {
            existing.setWorkingDays(newWorkingDays);
            List<String> removedDays = (oldWorkingDays != null && !oldWorkingDays.isBlank())
                    ? Arrays.stream(oldWorkingDays.split(","))
                    .filter(day -> !newWorkingDays.contains(day))
                    .toList()
                    : new ArrayList<>();

            if (!removedDays.isEmpty()) {
                List<Appointment> toCancel = appointmentRepository
                        .findByDoctorIdAndDayInAndStatusNot(existing.getId(), removedDays, Status.COMPLETED);
                toCancel.forEach(appt -> appt.setStatus(Status.CANCELLED));
                appointmentRepository.saveAll(toCancel);
            }
        }

        if (dto.getWorkingHours() != null) existing.setWorkingHours(dto.getWorkingHours());
        if (dto.getProfileImageUrl() != null) existing.setProfileImageUrl(dto.getProfileImageUrl());
        if (dto.getQualifications() != null) existing.setQualifications(dto.getQualifications());
        if (dto.getExperienceYears() != null) existing.setExperienceYears(dto.getExperienceYears());
        if (dto.getConsultationFee() != null) existing.setConsultationFee(dto.getConsultationFee());
        if (dto.getBio() != null) existing.setBio(dto.getBio());
        if (dto.getLanguages() != null) existing.setLanguages(dto.getLanguages());

        doctorRepository.save(existing);
        return true;
    }

    @Override
    @Transactional
    public boolean setDoctorVerification(Long id, boolean verified) {
        return doctorRepository.findById(id).map(doc -> {
            doc.setVerified(verified);
            doctorRepository.save(doc);
            return true;
        }).orElse(false);
    }

    private DoctorDto toDto(Doctor d) {
        DoctorDto dto = new DoctorDto();
        dto.setId(d.getId());
        if (d.getUser() != null) {
            dto.setUserId(d.getUser().getId());
            dto.setFirstName(d.getUser().getFirstName());
            dto.setLastName(d.getUser().getLastName());
            dto.setEmail(d.getUser().getEmail());
            dto.setGender(d.getUser().getGender());
            dto.setPhoneNumber(d.getUser().getPhoneNumber());
        }
        if (d.getHospital() != null) {
            dto.setHospitalId(d.getHospital().getId());
            dto.setHospital(d.getHospital().getName());
            dto.setHospitalCity(d.getHospital().getCity());
        }
        if (d.getSpecialization() != null) {
            dto.setSpecializationId(d.getSpecialization().getId());
            dto.setSpecialization(d.getSpecialization().getName());
        }
        dto.setWorkingDays(d.getWorkingDays());
        dto.setWorkingHours(d.getWorkingHours());
        dto.setProfileImageUrl(d.getProfileImageUrl());
        dto.setQualifications(d.getQualifications());
        dto.setExperienceYears(d.getExperienceYears());
        dto.setConsultationFee(d.getConsultationFee());
        dto.setBio(d.getBio());
        dto.setLanguages(d.getLanguages());
        dto.setAverageRating(d.getAverageRating());
        dto.setTotalReviews(d.getTotalReviews());
        dto.setVerified(d.isVerified());
        return dto;
    }
}