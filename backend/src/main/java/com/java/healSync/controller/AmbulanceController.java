package com.java.healSync.controller;

import com.java.healSync.dto.BookingRequestDto;
import com.java.healSync.entity.Ambulance;
import com.java.healSync.entity.Booking;
import com.java.healSync.service.services.AmbulanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ambulances")
public class AmbulanceController {

    private final AmbulanceService ambulanceService;

    public AmbulanceController(AmbulanceService ambulanceService) {
        this.ambulanceService = ambulanceService;
    }

    @GetMapping("/all")
    public List<Ambulance> getAllAmbulances() {
        return ambulanceService.getAll();
    }

    @PostMapping("/add")
    public Ambulance addAmbulance(@RequestBody Ambulance ambulance) {
        return ambulanceService.addAmbulance(ambulance);
    }

    @GetMapping("/available")
    public List<Ambulance> getAvailableAmbulances() {
        return ambulanceService.getAvailableAmbulances();
    }

    @GetMapping("/available/{type}")
    public List<Ambulance> getAvailableAmbulancesByType(@PathVariable String type) {
        return ambulanceService.getAvailableAmbulancesByType(type);
    }

    @PostMapping("/book")
    public ResponseEntity<Booking> bookAmbulance(@RequestBody BookingRequestDto request) {
        return ResponseEntity.ok(ambulanceService.bookAmbulance(request));
    }

    @GetMapping("/bookings/patient/{patientId}")
    public List<Booking> getPatientBookings(@PathVariable Long patientId) {
        return ambulanceService.getPatientBookings(patientId);
    }

    @GetMapping("/bookings/all")
    public List<Booking> getAllBookings() {
        return ambulanceService.getAllBookings();
    }
}