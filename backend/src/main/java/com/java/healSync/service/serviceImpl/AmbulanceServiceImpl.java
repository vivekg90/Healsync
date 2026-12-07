package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.BookingRequestDto;
import com.java.healSync.entity.Ambulance;
import com.java.healSync.entity.Booking;
import com.java.healSync.entity.Patient;
import com.java.healSync.repository.AmbulanceRepository;
import com.java.healSync.repository.BookingRepository;
import com.java.healSync.repository.PatientRepository;
import com.java.healSync.service.services.AmbulanceService;
import jakarta.transaction.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AmbulanceServiceImpl implements AmbulanceService {

    private final AmbulanceRepository ambulanceRepository;
    private final BookingRepository bookingRepository;
    private final PatientRepository patientRepository;

    public AmbulanceServiceImpl(AmbulanceRepository ambulanceRepository,
                                BookingRepository bookingRepository,
                                PatientRepository patientRepository) {
        this.ambulanceRepository = ambulanceRepository;
        this.bookingRepository = bookingRepository;
        this.patientRepository = patientRepository;
    }

    @Override
    public List<Ambulance> getAll() {
        return ambulanceRepository.findAll();
    }

    @Override
    public List<Ambulance> getAvailableAmbulances() {
        return ambulanceRepository.findByAvailableTrue();
    }

    @Override
    public List<Ambulance> getAvailableAmbulancesByType(String type) {
        return ambulanceRepository.findByTypeIgnoreCaseAndAvailableTrue(type);
    }

    @Override
    public Ambulance addAmbulance(Ambulance ambulance) {
        ambulance.setAvailable(true);
        if (ambulance.getType() != null) {
            ambulance.setType(ambulance.getType().toUpperCase());
        }
        return ambulanceRepository.save(ambulance);
    }

    @Override
    @Transactional
    public Booking bookAmbulance(BookingRequestDto request) {
        Ambulance ambulance;
        if (request.getAmbulanceId() != null) {
            ambulance = ambulanceRepository.findById(request.getAmbulanceId())
                    .orElseThrow(() -> new RuntimeException("Ambulance not found"));
            if (!ambulance.isAvailable()) {
                throw new IllegalStateException("Selected ambulance is already booked.");
            }
        } else {
            List<Ambulance> pool = (request.getType() != null && !request.getType().isBlank())
                    ? ambulanceRepository.findByTypeIgnoreCaseAndAvailableTrue(request.getType())
                    : ambulanceRepository.findByAvailableTrue();
            if (pool.isEmpty()) {
                throw new IllegalStateException("No available ambulances right now.");
            }
            ambulance = pool.get(0);
        }

        Booking booking = new Booking();
        if (request.getPatientId() != null) {
            Patient patient = patientRepository.findById(request.getPatientId()).orElse(null);
            booking.setPatient(patient);
            if (patient != null && (request.getPatientName() == null || request.getPatientName().isBlank())) {
                booking.setPatientName(patient.getUser().getFirstName() + " " + patient.getUser().getLastName());
            }
        }
        if (booking.getPatientName() == null) {
            booking.setPatientName(request.getPatientName());
        }

        booking.setPatientPhone(request.getPatientPhone());
        booking.setPickupLocation(request.getPickupLocation());
        booking.setDropLocation(request.getDropLocation());
        booking.setPickupLat(request.getPickupLat());
        booking.setPickupLng(request.getPickupLng());
        booking.setNotes(request.getNotes());
        booking.setBookedAt(LocalDateTime.now());
        booking.setAmbulance(ambulance);

        ambulance.setAvailable(false);
        ambulance.setBookedAt(LocalDateTime.now());
        ambulanceRepository.save(ambulance);

        return bookingRepository.save(booking);
    }

    @Override
    public List<Booking> getPatientBookings(Long patientId) {
        return bookingRepository.findByPatientIdOrderByBookedAtDesc(patientId);
    }

    @Override
    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByBookedAtDesc();
    }

    // Automatically release booked ambulances after 30 minutes
    @Scheduled(fixedRate = 300000)
    @Transactional
    public void releaseAmbulances() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(30);
        List<Ambulance> toRelease = ambulanceRepository.findByAvailableFalseAndBookedAtBefore(cutoff);
        for (Ambulance ambulance : toRelease) {
            ambulance.setAvailable(true);
            ambulance.setBookedAt(null);
        }
        if (!toRelease.isEmpty()) {
            ambulanceRepository.saveAll(toRelease);
        }
    }
}