package com.blendah.backend.dto;

/**
 * Body of PUT /api/users/me
 * {"fullName": "...", "profileImageUrl": "https://..." or null}
 * Email, role and status can NOT be changed here.
 */
public record UpdateProfileRequest(String fullName, String profileImageUrl) {}
