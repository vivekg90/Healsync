package com.java.healSync.controller;

import com.java.healSync.dto.FamilyMemberDto;
import com.java.healSync.dto.PatientProfileDto;
import com.java.healSync.service.services.PatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<PatientProfileDto> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(patientService.getProfileByPatientId(patientId));
    }

    @GetMapping("/by-user/{userId}")
    public ResponseEntity<PatientProfileDto> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(patientService.getProfileByUserId(userId));
    }

    @PutMapping("/{patientId}")
    public ResponseEntity<PatientProfileDto> updateProfile(@PathVariable Long patientId,
                                                           @RequestBody PatientProfileDto dto) {
        return ResponseEntity.ok(patientService.updateProfile(patientId, dto));
    }

    @PostMapping("/{patientId}/family")
    public ResponseEntity<FamilyMemberDto> addFamilyMember(@PathVariable Long patientId,
                                                           @RequestBody FamilyMemberDto dto) {
        return ResponseEntity.ok(patientService.addFamilyMember(patientId, dto));
    }

    @DeleteMapping("/{patientId}/family/{memberId}")
    public ResponseEntity<String> deleteFamilyMember(@PathVariable Long patientId,
                                                     @PathVariable Long memberId) {
        patientService.deleteFamilyMember(patientId, memberId);
        return ResponseEntity.ok("Family member removed.");
    }
}