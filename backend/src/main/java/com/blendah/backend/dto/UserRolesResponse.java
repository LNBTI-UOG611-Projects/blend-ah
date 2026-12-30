package com.blendah.backend.dto;

import java.util.List;
import java.util.Set;
import java.util.UUID;

/** A user's roles, and everything those roles allow when added together. */
public record UserRolesResponse(
    UUID userId,
    List<RoleResponse> roles,
    Set<String> effectivePermissions
) {}