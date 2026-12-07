package com.java.healSync.repository;

import com.java.healSync.entity.HospitalImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HospitalImageRepository extends JpaRepository<HospitalImage, Long> {
    List<HospitalImage> findByHospitalIdOrderByDisplayOrderAsc(Long hospitalId);
}