package com.blendah.backend.dto;

/**
 * Body of PUT /api/users/me/password
 * {"currentPassword": "...", "newPassword": "..."}
 */
public record ChangePasswordRequest(String currentPassword, String newPassword) {}