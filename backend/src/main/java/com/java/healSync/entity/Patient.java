package com.java.healSync.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Patient {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@OneToOne
	@JoinColumn(name = "user_id", referencedColumnName = "id")
	@JsonIgnoreProperties({"patient", "doctor"})
	private User user;

	private String profileImageUrl;
	private LocalDate dateOfBirth;
	private String phoneNumber;
	private String address;
	private String city;
	private String pincode;
	private String maritalStatus; // SINGLE, MARRIED, WIDOWED, DIVORCED
	private String emergencyContact;

	// Optional Health & Medical Profile
	private String bloodGroup;
	private Double heightCm;
	private Double weightKg;
	private Boolean isDiabetic = false;
	private Boolean hasHypertension = false;

	@Column(length = 500)
	private String allergies;

	@Column(length = 500)
	private String chronicConditions;

	@Column(length = 500)
	private String currentMedications;

	@Column(length = 500)
	private String pastSurgeries;

	@Column(length = 1000)
	private String medicalNotes;

	@OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<FamilyMember> familyMembers = new ArrayList<>();

	public Patient() {}

	public Patient(User user) {
		this.user = user;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public User getUser() { return user; }
	public void setUser(User user) { this.user = user; }

	public String getProfileImageUrl() { return profileImageUrl; }
	public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }

	public LocalDate getDateOfBirth() { return dateOfBirth; }
	public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

	public String getPhoneNumber() { return phoneNumber; }
	public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

	public String getAddress() { return address; }
	public void setAddress(String address) { this.address = address; }

	public String getCity() { return city; }
	public void setCity(String city) { this.city = city; }

	public String getPincode() { return pincode; }
	public void setPincode(String pincode) { this.pincode = pincode; }

	public String getMaritalStatus() { return maritalStatus; }
	public void setMaritalStatus(String maritalStatus) { this.maritalStatus = maritalStatus; }

	public String getEmergencyContact() { return emergencyContact; }
	public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

	public String getBloodGroup() { return bloodGroup; }
	public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

	public Double getHeightCm() { return heightCm; }
	public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }

	public Double getWeightKg() { return weightKg; }
	public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }

	public Boolean getIsDiabetic() { return isDiabetic; }
	public void setIsDiabetic(Boolean isDiabetic) { this.isDiabetic = isDiabetic; }

	public Boolean getHasHypertension() { return hasHypertension; }
	public void setHasHypertension(Boolean hasHypertension) { this.hasHypertension = hasHypertension; }

	public String getAllergies() { return allergies; }
	public void setAllergies(String allergies) { this.allergies = allergies; }

	public String getChronicConditions() { return chronicConditions; }
	public void setChronicConditions(String chronicConditions) { this.chronicConditions = chronicConditions; }

	public String getCurrentMedications() { return currentMedications; }
	public void setCurrentMedications(String currentMedications) { this.currentMedications = currentMedications; }

	public String getPastSurgeries() { return pastSurgeries; }
	public void setPastSurgeries(String pastSurgeries) { this.pastSurgeries = pastSurgeries; }

	public String getMedicalNotes() { return medicalNotes; }
	public void setMedicalNotes(String medicalNotes) { this.medicalNotes = medicalNotes; }

	public List<FamilyMember> getFamilyMembers() { return familyMembers; }
	public void setFamilyMembers(List<FamilyMember> familyMembers) { this.familyMembers = familyMembers; }
}