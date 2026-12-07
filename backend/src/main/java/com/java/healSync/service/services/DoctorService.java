package com.java.healSync.service.services;

import com.java.healSync.dto.DoctorDto;
import com.java.healSync.entity.Doctor;
import com.java.healSync.entity.Specialization;
import java.util.List;

public interface DoctorService {
	List<DoctorDto> getAllDoctors();
	List<DoctorDto> searchPublicDoctors(Long specializationId, Long hospitalId, String city, Double minRating);
	DoctorDto getDoctorDtoById(Long id);
	Doctor getDoctorById(Long id);
	List<DoctorDto> findBySpecialization(Specialization specialization);
	boolean updateDoctor(Long id, DoctorDto doctorDto);
	boolean setDoctorVerification(Long id, boolean verified);
}