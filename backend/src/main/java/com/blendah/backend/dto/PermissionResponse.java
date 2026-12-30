package com.blendah.backend.dto;

/** One permission, e.g. users.view. "group" is the heading it is shown under. */
public record PermissionResponse(String code, String name, String group) {}
