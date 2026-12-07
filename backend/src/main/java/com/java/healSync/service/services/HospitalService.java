package com.java.healSync.service.services;

import com.java.healSync.dto.HospitalRequestDto;
import com.java.healSync.entity.Hospital;
import com.java.healSync.entity.HospitalImage;
import java.util.List;

public interface HospitalService {
	Hospital addHospital(HospitalRequestDto dto);
	List<Hospital> getAllHospitals();
	Hospital getHospitalById(Long id);
	boolean deleteHospital(Long id);
	boolean updateHospital(Long id, HospitalRequestDto dto);
	HospitalImage addHospitalImage(Long hospitalId, String imageUrl, String publicId, String caption);
	boolean deleteHospitalImage(Long hospitalId, Long imageId);
}