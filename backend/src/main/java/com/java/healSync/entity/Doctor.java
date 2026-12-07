package com.java.healSync.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Doctor {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@OneToOne
	@JoinColumn(name = "user_id", referencedColumnName = "id")
	private User user;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "specialization_id", referencedColumnName = "id")
	@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
	private Specialization specialization;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "hospital_id", referencedColumnName = "id")
	@JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "images"})
	private Hospital hospital;

	@Column(name = "working_days")
	private String workingDays;

	@Column(name = "working_hours")
	private String workingHours;

	@Column(name = "profile_image_url")
	private String profileImageUrl;

	private String qualifications;

	@Column(name = "experience_years")
	private Integer experienceYears = 0;

	@Column(name = "consultation_fee", precision = 10, scale = 2)
	private BigDecimal consultationFee = BigDecimal.valueOf(500);

	@Column(length = 1000)
	private String bio;

	private String languages;

	@Column(name = "average_rating")
	private Double averageRating = 0.0;

	@Column(name = "total_reviews")
	private Integer totalReviews = 0;

	@Column(nullable = false)
	private boolean verified = true;

	public Doctor() {}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public User getUser() { return user; }
	public void setUser(User user) { this.user = user; }

	public Specialization getSpecialization() { return specialization; }
	public void setSpecialization(Specialization specialization) { this.specialization = specialization; }

	public Hospital getHospital() { return hospital; }
	public void setHospital(Hospital hospital) { this.hospital = hospital; }

	public String getWorkingDays() { return workingDays; }
	public void setWorkingDays(String workingDays) { this.workingDays = workingDays; }

	public String getWorkingHours() { return workingHours; }
	public void setWorkingHours(String workingHours) { this.workingHours = workingHours; }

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