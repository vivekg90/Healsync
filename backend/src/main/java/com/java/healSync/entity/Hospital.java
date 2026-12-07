package com.java.healSync.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Hospital {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String name;

	private String address;
	private String city;
	private String coverImageUrl;

	@Column(length = 1000)
	private String description;

	private String phone;
	private String email;

	@Column(length = 1000)
	private String facilities;

	// Prepped for Phase 4 Map View
	private Double latitude;
	private Double longitude;

	@OneToMany(mappedBy = "hospital", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("displayOrder ASC")
	private List<HospitalImage> images = new ArrayList<>();

	public Hospital() {}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public String getAddress() { return address; }
	public void setAddress(String address) { this.address = address; }

	public String getCity() { return city; }
	public void setCity(String city) { this.city = city; }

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

	public List<HospitalImage> getImages() { return images; }
	public void setImages(List<HospitalImage> images) { this.images = images; }
}