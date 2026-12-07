package com.java.healSync.repository;

import com.java.healSync.entity.Doctor;
import com.java.healSync.entity.Specialization;
import com.java.healSync.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

	Doctor findByUserEmail(String email);
	List<Doctor> findBySpecialization(Specialization specialization);
	List<Doctor> findBySpecializationId(Long specializationId);
	List<Doctor> findByHospitalId(Long hospitalId);
	List<Doctor> findByVerifiedTrue();
	Optional<Doctor> findByUser(User user);
	Optional<Doctor> findByUserId(Long userId);
	boolean existsByUserId(Long userId);

	@Query("SELECT d FROM Doctor d WHERE d.verified = true " +
			"AND (:specId IS NULL OR d.specialization.id = :specId) " +
			"AND (:hospitalId IS NULL OR d.hospital.id = :hospitalId) " +
			"AND (:city IS NULL OR :city = '' OR LOWER(d.hospital.city) LIKE LOWER(CONCAT('%', :city, '%'))) " +
			"AND (:minRating IS NULL OR d.averageRating >= :minRating) " +
			"ORDER BY d.averageRating DESC, d.totalReviews DESC")
	List<Doctor> searchPublicDoctors(@Param("specId") Long specId,
									 @Param("hospitalId") Long hospitalId,
									 @Param("city") String city,
									 @Param("minRating") Double minRating);
}