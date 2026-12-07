package com.java.healSync.service.services;

import com.java.healSync.dto.BookingRequestDto;
import com.java.healSync.entity.Ambulance;
import com.java.healSync.entity.Booking;
import java.util.List;

public interface AmbulanceService {
    List<Ambulance> getAll();
    List<Ambulance> getAvailableAmbulances();
    List<Ambulance> getAvailableAmbulancesByType(String type);
    Ambulance addAmbulance(Ambulance ambulance);
    Booking bookAmbulance(BookingRequestDto request);
    List<Booking> getPatientBookings(Long patientId);
    List<Booking> getAllBookings();
}