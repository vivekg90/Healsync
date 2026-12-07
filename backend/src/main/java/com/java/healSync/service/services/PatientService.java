package com.java.healSync.service.services;

import com.java.healSync.dto.FamilyMemberDto;
import com.java.healSync.dto.PatientProfileDto;

public interface PatientService {
    PatientProfileDto getProfileByPatientId(Long patientId);
    PatientProfileDto getProfileByUserId(Long userId);
    PatientProfileDto updateProfile(Long patientId, PatientProfileDto dto);
    FamilyMemberDto addFamilyMember(Long patientId, FamilyMemberDto dto);
    void deleteFamilyMember(Long patientId, Long memberId);
}