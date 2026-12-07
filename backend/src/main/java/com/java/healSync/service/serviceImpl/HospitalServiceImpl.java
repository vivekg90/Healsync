package com.java.healSync.service.serviceImpl;

import com.java.healSync.dto.HospitalRequestDto;
import com.java.healSync.entity.Hospital;
import com.java.healSync.entity.HospitalImage;
import com.java.healSync.repository.HospitalImageRepository;
import com.java.healSync.repository.HospitalRepository;
import com.java.healSync.service.services.HospitalService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HospitalServiceImpl implements HospitalService {

	private final HospitalRepository hospitalRepository;
	private final HospitalImageRepository hospitalImageRepository;

	public HospitalServiceImpl(HospitalRepository hospitalRepository,
							   HospitalImageRepository hospitalImageRepository) {
		this.hospitalRepository = hospitalRepository;
		this.hospitalImageRepository = hospitalImageRepository;
	}

	@Override
	public Hospital addHospital(HospitalRequestDto dto) {
		Hospital hospital = new Hospital();
		applyDto(hospital, dto);
		return hospitalRepository.save(hospital);
	}

	@Override
	public List<Hospital> getAllHospitals() {
		return hospitalRepository.findAll();
	}

	@Override
	public Hospital getHospitalById(Long id) {
		return hospitalRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Hospital not found"));
	}

	@Override
	public boolean deleteHospital(Long id) {
		if (hospitalRepository.existsById(id)) {
			hospitalRepository.deleteById(id);
			return true;
		}
		return false;
	}

	@Override
	@Transactional
	public boolean updateHospital(Long id, HospitalRequestDto dto) {
		return hospitalRepository.findById(id).map(existing -> {
			applyDto(existing, dto);
			hospitalRepository.save(existing);
			return true;
		}).orElse(false);
	}

	@Override
	@Transactional
	public HospitalImage addHospitalImage(Long hospitalId, String imageUrl, String publicId, String caption) {
		Hospital hospital = getHospitalById(hospitalId);
		HospitalImage img = new HospitalImage();
		img.setHospital(hospital);
		img.setImageUrl(imageUrl);
		img.setPublicId(publicId);
		img.setCaption(caption);
		img.setDisplayOrder(hospital.getImages().size());

		if (hospital.getCoverImageUrl() == null || hospital.getCoverImageUrl().isBlank()) {
			hospital.setCoverImageUrl(imageUrl);
			hospitalRepository.save(hospital);
		}
		return hospitalImageRepository.save(img);
	}

	@Override
	@Transactional
	public boolean deleteHospitalImage(Long hospitalId, Long imageId) {
		return hospitalImageRepository.findById(imageId).map(img -> {
			if (!img.getHospital().getId().equals(hospitalId)) {
				return false;
			}
			hospitalImageRepository.delete(img);
			return true;
		}).orElse(false);
	}

	private void applyDto(Hospital h, HospitalRequestDto dto) {
		if (dto.getName() != null) h.setName(dto.getName());
		if (dto.getCity() != null) h.setCity(dto.getCity());
		if (dto.getAddress() != null) h.setAddress(dto.getAddress());
		if (dto.getCoverImageUrl() != null) h.setCoverImageUrl(dto.getCoverImageUrl());
		if (dto.getDescription() != null) h.setDescription(dto.getDescription());
		if (dto.getPhone() != null) h.setPhone(dto.getPhone());
		if (dto.getEmail() != null) h.setEmail(dto.getEmail());
		if (dto.getFacilities() != null) h.setFacilities(dto.getFacilities());
		if (dto.getLatitude() != null) h.setLatitude(dto.getLatitude());
		if (dto.getLongitude() != null) h.setLongitude(dto.getLongitude());
	}
}