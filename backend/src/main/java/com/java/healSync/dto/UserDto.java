package com.java.healSync.dto;

import com.java.healSync.enums.Gender;
import com.java.healSync.enums.Role;

public class UserDto {
	private String email;
	private String password;
	private Role role;
	private Gender gender;
	private String firstName;
	private String lastName;
	private String phoneNumber;
	private Long specializationId;

	public UserDto() {}

	public String getEmail() { return email; }
	public void setEmail(String email) { this.email = email; }

	public String getPassword() { return password; }
	public void setPassword(String password) { this.password = password; }

	public Role getRole() { return role; }
	public void setRole(Role role) { this.role = role; }

	public Gender getGender() { return gender; }
	public void setGender(Gender gender) { this.gender = gender; }

	public String getFirstName() { return firstName; }
	public void setFirstName(String firstName) { this.firstName = firstName; }

	public String getLastName() { return lastName; }
	public void setLastName(String lastName) { this.lastName = lastName; }

	public String getPhoneNumber() { return phoneNumber; }
	public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

	public Long getSpecializationId() { return specializationId; }
	public void setSpecializationId(Long specializationId) { this.specializationId = specializationId; }
}