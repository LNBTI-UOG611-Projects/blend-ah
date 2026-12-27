package com.blendah.backend.dto;

import java.util.List;

/** Permissions shown together under one heading. */
public record PermissionGroupResponse(String group, List<PermissionResponse> permissions) {}
