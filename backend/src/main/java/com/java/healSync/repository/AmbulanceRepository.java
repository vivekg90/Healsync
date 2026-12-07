package com.java.healSync.repository;

import com.java.healSync.entity.Ambulance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AmbulanceRepository extends JpaRepository<Ambulance, Long> {
    List<Ambulance> findByAvailableTrue();
    List<Ambulance> findByTypeIgnoreCaseAndAvailableTrue(String type);
    List<Ambulance> findByAvailableFalseAndBookedAtBefore(LocalDateTime cutoff);
}