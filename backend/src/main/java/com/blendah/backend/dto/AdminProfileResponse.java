package com.blendah.backend.dto;

import java.util.List;
import java.util.Set;
import java.util.UUID;

/** The administrator who is logged in to the Admin Portal. */
public record AdminProfileResponse(
    UUID userId,
    String fullName,
    String email,
    List<String> roles,
    Set<String> permissions
) {}
