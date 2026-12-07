package com.java.healSync.service.services;

import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

public interface CloudinaryService {
    Map<String, String> uploadImage(MultipartFile file, String folder);
}