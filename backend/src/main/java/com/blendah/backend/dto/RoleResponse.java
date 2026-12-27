package com.blendah.backend.dto;

import java.util.List;

public record RoleResponse(
    int roleId,
    String name,
    String description,
    boolean systemRole,
    int userCount,
    List<String> permissions
) {}
