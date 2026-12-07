package com.java.healSync.dto;

public class HospitalRequestDto {
	private Long id;
	private String name;
	private String city;
	private String address;
	private String coverImageUrl;
	private String description;
	private String phone;
	private String email;
	private String facilities;
	private Double latitude;
	private Double longitude;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public String getCity() { return city; }
	public void setCity(String city) { this.city = city; }

	public String getAddress() { return address; }
	public void setAddress(String address) { this.address = address; }

	public String getCoverImageUrl() { return coverImageUrl; }
	public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }

	public String getPhone() { return phone; }
	public void setPhone(String phone) { this.phone = phone; }

	public String getEmail() { return email; }
	public void setEmail(String email) { this.email = email; }

	public String getFacilities() { return facilities; }
	public void setFacilities(String facilities) { this.facilities = facilities; }

	public Double getLatitude() { return latitude; }
	public void setLatitude(Double latitude) { this.latitude = latitude; }

	public Double getLongitude() { return longitude; }
	public void setLongitude(Double longitude) { this.longitude = longitude; }
}