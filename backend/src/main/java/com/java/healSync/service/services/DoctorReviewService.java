package com.java.healSync.service.services;

import com.java.healSync.dto.DoctorReviewDto;
import java.util.List;

public interface DoctorReviewService {
    DoctorReviewDto addReview(DoctorReviewDto dto);
    List<DoctorReviewDto> getReviewsByDoctorId(Long doctorId);
}