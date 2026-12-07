package com.java.healSync.repository;

import com.java.healSync.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByPatientIdOrderByBookedAtDesc(Long patientId);
    List<Booking> findAllByOrderByBookedAtDesc();
}