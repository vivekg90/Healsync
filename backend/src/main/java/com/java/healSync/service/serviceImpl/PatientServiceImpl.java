package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.FamilyMemberDto;
import com.java.healSync.dto.PatientProfileDto;
import com.java.healSync.entity.FamilyMember;
import com.java.healSync.entity.Patient;
import com.java.healSync.entity.User;
import com.java.healSync.repository.FamilyMemberRepository;
import com.java.healSync.repository.PatientRepository;
import com.java.healSync.repository.UserRepository;
import com.java.healSync.service.services.PatientService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final FamilyMemberRepository familyMemberRepository;

    public PatientServiceImpl(PatientRepository patientRepository,
                              UserRepository userRepository,
                              FamilyMemberRepository familyMemberRepository) {
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.familyMemberRepository = familyMemberRepository;
    }

    @Override
    public PatientProfileDto getProfileByPatientId(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return toDto(patient);
    }

    @Override
    public PatientProfileDto getProfileByUserId(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found for user"));
        return toDto(patient);
    }

    @Override
    @Transactional
    public PatientProfileDto updateProfile(Long patientId, PatientProfileDto dto) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        User user = patient.getUser();
        if (user != null) {
            if (dto.getFirstName() != null && !dto.getFirstName().isBlank()) user.setFirstName(dto.getFirstName());
            if (dto.getLastName() != null && !dto.getLastName().isBlank()) user.setLastName(dto.getLastName());
            if (dto.getPhoneNumber() != null) user.setPhoneNumber(dto.getPhoneNumber());
            if (dto.getProfileImageUrl() != null) user.setProfileImageUrl(dto.getProfileImageUrl());
            if (dto.getGender() != null) user.setGender(dto.getGender());
            userRepository.save(user);
        }

        if (dto.getProfileImageUrl() != null) patient.setProfileImageUrl(dto.getProfileImageUrl());
        if (dto.getDateOfBirth() != null) patient.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getPhoneNumber() != null) patient.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getAddress() != null) patient.setAddress(dto.getAddress());
        if (dto.getCity() != null) patient.setCity(dto.getCity());
        if (dto.getPincode() != null) patient.setPincode(dto.getPincode());
        if (dto.getMaritalStatus() != null) patient.setMaritalStatus(dto.getMaritalStatus());
        if (dto.getEmergencyContact() != null) patient.setEmergencyContact(dto.getEmergencyContact());

        if (dto.getBloodGroup() != null) patient.setBloodGroup(dto.getBloodGroup());
        if (dto.getHeightCm() != null) patient.setHeightCm(dto.getHeightCm());
        if (dto.getWeightKg() != null) patient.setWeightKg(dto.getWeightKg());
        if (dto.getIsDiabetic() != null) patient.setIsDiabetic(dto.getIsDiabetic());
        if (dto.getHasHypertension() != null) patient.setHasHypertension(dto.getHasHypertension());
        if (dto.getAllergies() != null) patient.setAllergies(dto.getAllergies());
        if (dto.getChronicConditions() != null) patient.setChronicConditions(dto.getChronicConditions());
        if (dto.getCurrentMedications() != null) patient.setCurrentMedications(dto.getCurrentMedications());
        if (dto.getPastSurgeries() != null) patient.setPastSurgeries(dto.getPastSurgeries());
        if (dto.getMedicalNotes() != null) patient.setMedicalNotes(dto.getMedicalNotes());

        return toDto(patientRepository.save(patient));
    }

    @Override
    @Transactional
    public FamilyMemberDto addFamilyMember(Long patientId, FamilyMemberDto dto) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        FamilyMember fm = new FamilyMember();
        fm.setPatient(patient);
        fm.setName(dto.getName());
        fm.setRelation(dto.getRelation());
        fm.setAge(dto.getAge());
        fm.setGender(dto.getGender());
        fm.setBloodGroup(dto.getBloodGroup());

        FamilyMember saved = familyMemberRepository.save(fm);
        return toFamilyDto(saved);
    }

    @Override
    @Transactional
    public void deleteFamilyMember(Long patientId, Long memberId) {
        FamilyMember fm = familyMemberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Family member not found"));
        if (!fm.getPatient().getId().equals(patientId)) {
            throw new IllegalArgumentException("Family member does not belong to this patient");
        }
        familyMemberRepository.delete(fm);
    }

    private PatientProfileDto toDto(Patient p) {
        PatientProfileDto dto = new PatientProfileDto();
        dto.setPatientId(p.getId());
        if (p.getUser() != null) {
            dto.setUserId(p.getUser().getId());
            dto.setFirstName(p.getUser().getFirstName());
            dto.setLastName(p.getUser().getLastName());
            dto.setEmail(p.getUser().getEmail());
            dto.setGender(p.getUser().getGender());
            dto.setPhoneNumber(p.getPhoneNumber() != null ? p.getPhoneNumber() : p.getUser().getPhoneNumber());
            dto.setProfileImageUrl(p.getProfileImageUrl() != null ? p.getProfileImageUrl() : p.getUser().getProfileImageUrl());
        }
        dto.setDateOfBirth(p.getDateOfBirth());
        dto.setAddress(p.getAddress());
        dto.setCity(p.getCity());
        dto.setPincode(p.getPincode());
        dto.setMaritalStatus(p.getMaritalStatus());
        dto.setEmergencyContact(p.getEmergencyContact());
        dto.setBloodGroup(p.getBloodGroup());
        dto.setHeightCm(p.getHeightCm());
        dto.setWeightKg(p.getWeightKg());
        dto.setIsDiabetic(p.getIsDiabetic());
        dto.setHasHypertension(p.getHasHypertension());
        dto.setAllergies(p.getAllergies());
        dto.setChronicConditions(p.getChronicConditions());
        dto.setCurrentMedications(p.getCurrentMedications());
        dto.setPastSurgeries(p.getPastSurgeries());
        dto.setMedicalNotes(p.getMedicalNotes());

        List<FamilyMemberDto> members = familyMemberRepository.findByPatientId(p.getId())
                .stream()
                .map(this::toFamilyDto)
                .collect(Collectors.toList());
        dto.setFamilyMembers(members);
        return dto;
    }

    private FamilyMemberDto toFamilyDto(FamilyMember fm) {
        FamilyMemberDto dto = new FamilyMemberDto();
        dto.setId(fm.getId());
        dto.setName(fm.getName());
        dto.setRelation(fm.getRelation());
        dto.setAge(fm.getAge());
        dto.setGender(fm.getGender());
        dto.setBloodGroup(fm.getBloodGroup());
        return dto;
    }
}