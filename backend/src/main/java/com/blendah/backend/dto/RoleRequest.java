package com.blendah.backend.dto;

import java.util.List;

/** Create or edit a role. */
public record RoleRequest(String name, String description, List<String> permissions) {}
