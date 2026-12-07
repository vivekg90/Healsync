package com.java.healSync.controller;

import com.java.healSync.dto.DoctorReviewDto;
import com.java.healSync.service.services.DoctorReviewService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reviews")
public class DoctorReviewController {

    private final DoctorReviewService reviewService;

    public DoctorReviewController(DoctorReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/add")
    public ResponseEntity<DoctorReviewDto> addReview(@RequestBody DoctorReviewDto dto) {
        return ResponseEntity.ok(reviewService.addReview(dto));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorReviewDto>> getDoctorReviews(@PathVariable Long doctorId) {
        return ResponseEntity.ok(reviewService.getReviewsByDoctorId(doctorId));
    }
}