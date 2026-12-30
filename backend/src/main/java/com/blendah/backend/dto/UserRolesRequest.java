package com.blendah.backend.dto;

import java.util.List;

/** The complete list of roles the user should have afterwards. */
public record UserRolesRequest(List<Integer> roleIds) {}
