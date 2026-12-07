package com.java.healSync.dto;

import com.java.healSync.enums.Gender;
import com.java.healSync.enums.Role;
import java.math.BigDecimal;

public class DoctorDto {
	private Long id;
	private Long userId;
	private String firstName;
	private String lastName;
	private String email;
	private Gender gender;
	private String phoneNumber;
	private Role role;

	private String workingDays;
	private String workingHours;
	private Long hospitalId;
	private String hospital;
	private String hospitalCity;
	private Long specializationId;
	private String specialization;

	private String profileImageUrl;
	private String qualifications;
	private Integer experienceYears;
	private BigDecimal consultationFee;
	private String bio;
	private String languages;
	private Double averageRating;
	private Integer totalReviews;
	private boolean verified;

	public DoctorDto() {}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Long getUserId() { return userId; }
	public void setUserId(Long userId) { this.userId = userId; }

	public String getFirstName() { return firstName; }
	public void setFirstName(String firstName) { this.firstName = firstName; }

	public String getLastName() { return lastName; }
	public void setLastName(String lastName) { this.lastName = lastName; }

	public String getEmail() { return email; }
	public void setEmail(String email) { this.email = email; }

	public Gender getGender() { return gender; }
	public void setGender(Gender gender) { this.gender = gender; }

	public String getPhoneNumber() { return phoneNumber; }
	public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

	public Role getRole() { return role; }
	public void setRole(Role role) { this.role = role; }

	public String getWorkingDays() { return workingDays; }
	public void setWorkingDays(String workingDays) { this.workingDays = workingDays; }

	public String getWorkingHours() { return workingHours; }
	public void setWorkingHours(String workingHours) { this.workingHours = workingHours; }

	public Long getHospitalId() { return hospitalId; }
	public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }

	public String getHospital() { return hospital; }
	public void setHospital(String hospital) { this.hospital = hospital; }

	public String getHospitalCity() { return hospitalCity; }
	public void setHospitalCity(String hospitalCity) { this.hospitalCity = hospitalCity; }

	public Long getSpecializationId() { return specializationId; }
	public void setSpecializationId(Long specializationId) { this.specializationId = specializationId; }

	public String getSpecialization() { return specialization; }
	public void setSpecialization(String specialization) { this.specialization = specialization; }

	public String getProfileImageUrl() { return profileImageUrl; }
	public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }

	public String getQualifications() { return qualifications; }
	public void setQualifications(String qualifications) { this.qualifications = qualifications; }

	public Integer getExperienceYears() { return experienceYears; }
	public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }

	public BigDecimal getConsultationFee() { return consultationFee; }
	public void setConsultationFee(BigDecimal consultationFee) { this.consultationFee = consultationFee; }

	public String getBio() { return bio; }
	public void setBio(String bio) { this.bio = bio; }

	public String getLanguages() { return languages; }
	public void setLanguages(String languages) { this.languages = languages; }

	public Double getAverageRating() { return averageRating; }
	public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

	public Integer getTotalReviews() { return totalReviews; }
	public void setTotalReviews(Integer totalReviews) { this.totalReviews = totalReviews; }

	public boolean isVerified() { return verified; }
	public void setVerified(boolean verified) { this.verified = verified; }
}