package com.java.healSync.service.serviceImpl;

import com.fasterxml.jackson.databind.JsonNode;
import com.java.healSync.service.services.CloudinaryService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@Service
public class CloudinaryServiceImpl implements CloudinaryService {

    @Value("${cloudinary.cloud.name}")
    private String cloudName;

    @Value("${cloudinary.api.key}")
    private String apiKey;

    @Value("${cloudinary.api.secret}")
    private String apiSecret;

    private final RestTemplate restTemplate;

    public CloudinaryServiceImpl(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @Override
    public Map<String, String> uploadImage(MultipartFile file, String folder) {
        try {
            String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.setBasicAuth(apiKey, apiSecret);

            ByteArrayResource fileResource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.jpg";
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource);
            if (folder != null && !folder.isBlank()) {
                body.add("folder", "healsync/" + folder);
            }

            HttpEntity<Object> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, requestEntity, JsonNode.class);

            JsonNode responseBody = response.getBody();
            if (!response.getStatusCode().is2xxSuccessful() || responseBody == null || !responseBody.has("secure_url")) {
                throw new RuntimeException("Cloudinary image upload failed.");
            }

            Map<String, String> result = new HashMap<>();
            result.put("url", responseBody.get("secure_url").asText());
            result.put("publicId", responseBody.has("public_id") ? responseBody.get("public_id").asText() : "");
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload image: " + e.getMessage(), e);
        }
    }
}