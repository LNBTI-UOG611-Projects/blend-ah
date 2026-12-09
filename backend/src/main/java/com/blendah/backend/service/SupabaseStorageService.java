package com.blendah.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.UUID;

/**
 * Uploads profile photos to a public Supabase Storage bucket.
 * The service key stays on the backend; the mobile app never sees it.
 */
@Service
public class SupabaseStorageService {

    private static final Logger log = LoggerFactory.getLogger(SupabaseStorageService.class);

    private final RestClient restClient = RestClient.create();
    private final String baseUrl;
    private final String serviceKey;
    private final String bucket;

    public SupabaseStorageService(
            @Value("${app.supabase.url:}") String url,
            @Value("${app.supabase.service-key:}") String serviceKey,
            @Value("${app.supabase.avatar-bucket:avatars}") String bucket) {
        this.baseUrl = url == null ? "" : url.trim().replaceAll("/+$", "");
        this.serviceKey = serviceKey == null ? "" : serviceKey.trim();
        this.bucket = bucket;
    }

    public boolean isConfigured() {
        return !baseUrl.isEmpty() && !serviceKey.isEmpty();
    }

    /**
     * Uploads the image and returns its public URL.
     * Every upload gets a new file name, so phones never show an old cached photo.
     */
    public String uploadAvatar(UUID userId, byte[] bytes, String contentType, String extension) {
        String path = userId + "/" + UUID.randomUUID() + "." + extension;
        restClient.post()
                .uri(baseUrl + "/storage/v1/object/" + bucket + "/" + path)
                .header("Authorization", "Bearer " + serviceKey)
                .header("apikey", serviceKey)
                .contentType(MediaType.parseMediaType(contentType))
                .body(bytes)
                .retrieve()
                .toBodilessEntity();
        return publicPrefix() + path;
    }

    /** Deletes a photo we uploaded earlier. Other URLs (or failures) are ignored. */
    public void deleteIfOurs(String publicUrl) {
        if (!isConfigured() || publicUrl == null || !publicUrl.startsWith(publicPrefix())) {
            return;
        }
        String path = publicUrl.substring(publicPrefix().length());
        try {
            restClient.delete()
                    .uri(baseUrl + "/storage/v1/object/" + bucket + "/" + path)
                    .header("Authorization", "Bearer " + serviceKey)
                    .header("apikey", serviceKey)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            log.warn("Could not delete old profile photo {}: {}", path, e.getMessage());
        }
    }

    private String publicPrefix() {
        return baseUrl + "/storage/v1/object/public/" + bucket + "/";
    }
}
