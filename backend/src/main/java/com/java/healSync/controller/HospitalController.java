package com.java.healSync.controller;

import com.java.healSync.dto.HospitalRequestDto;
import com.java.healSync.entity.Hospital;
import com.java.healSync.entity.HospitalImage;
import com.java.healSync.service.services.HospitalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/hospitals")
public class HospitalController {

	private final HospitalService hospitalService;

	public HospitalController(HospitalService hospitalService) {
		this.hospitalService = hospitalService;
	}

	@PostMapping("/add")
	public ResponseEntity<Hospital> addHospital(@RequestBody HospitalRequestDto dto) {
		return ResponseEntity.ok(hospitalService.addHospital(dto));
	}

	@GetMapping("/all")
	public ResponseEntity<List<Hospital>> getAllHospitals() {
		return ResponseEntity.ok(hospitalService.getAllHospitals());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Hospital> getHospitalById(@PathVariable Long id) {
		return ResponseEntity.ok(hospitalService.getHospitalById(id));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteHospital(@PathVariable Long id) {
		return hospitalService.deleteHospital(id)
				? ResponseEntity.ok("Hospital deleted successfully!")
				: ResponseEntity.status(400).body("Hospital not found!");
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<String> updateHospital(@PathVariable Long id, @RequestBody HospitalRequestDto dto) {
		return hospitalService.updateHospital(id, dto)
				? ResponseEntity.ok("Hospital updated successfully!")
				: ResponseEntity.status(400).body("Hospital not found!");
	}

	@PostMapping("/{id}/images")
	public ResponseEntity<HospitalImage> addHospitalImage(@PathVariable Long id, @RequestBody Map<String, String> payload) {
		HospitalImage saved = hospitalService.addHospitalImage(
				id,
				payload.get("imageUrl"),
				payload.get("publicId"),
				payload.get("caption")
		);
		return ResponseEntity.ok(saved);
	}

	@DeleteMapping("/{hospitalId}/images/{imageId}")
	public ResponseEntity<String> deleteHospitalImage(@PathVariable Long hospitalId, @PathVariable Long imageId) {
		return hospitalService.deleteHospitalImage(hospitalId, imageId)
				? ResponseEntity.ok("Image removed")
				: ResponseEntity.status(400).body("Image not found");
	}
}