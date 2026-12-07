package com.java.healSync.controller;

import com.java.healSync.dto.DoctorDto;
import com.java.healSync.entity.Specialization;
import com.java.healSync.service.services.DoctorService;
import com.java.healSync.service.services.SpecializationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

    private final DoctorService doctorService;
    private final SpecializationService specializationService;

    public DoctorController(DoctorService doctorService, SpecializationService specializationService) {
        this.doctorService = doctorService;
        this.specializationService = specializationService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<DoctorDto>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/public/search")
    public ResponseEntity<List<DoctorDto>> searchPublicDoctors(
            @RequestParam(required = false) Long specializationId,
            @RequestParam(required = false) Long hospitalId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Double minRating) {
        return ResponseEntity.ok(doctorService.searchPublicDoctors(specializationId, hospitalId, city, minRating));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorDto> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorDtoById(id));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<String> updateDoctor(@PathVariable Long id, @RequestBody DoctorDto doctorDto) {
        boolean isUpdated = doctorService.updateDoctor(id, doctorDto);
        return isUpdated
                ? ResponseEntity.ok("Doctor profile updated successfully!")
                : ResponseEntity.status(400).body("Doctor not found!");
    }

    @PatchMapping("/verify/{id}")
    public ResponseEntity<String> verifyDoctor(@PathVariable Long id, @RequestParam boolean verified) {
        boolean ok = doctorService.setDoctorVerification(id, verified);
        return ok
                ? ResponseEntity.ok("Doctor verification updated.")
                : ResponseEntity.status(400).body("Doctor not found!");
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorDto>> getDoctorsBySpecialization(@RequestParam String specializationName) {
        Specialization specialization = specializationService.findByName(specializationName);
        return ResponseEntity.ok(doctorService.findBySpecialization(specialization));
    }
}