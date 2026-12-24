
package com.blendah.backend.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record DeveloperProfileResponse(
    UUID developerId,
    UUID userId,
    String fullName,
    String email,
    String developerType,
    String organizationName,
    String contactPersonName,
    String contactNumber,
    String country,
    String address,
    String portfolioUrl,
    String description,
    String status,
    String rejectionReason,
    OffsetDateTime createdAt,
    OffsetDateTime reviewedAt
) {}
