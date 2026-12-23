
package com.blendah.backend.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record DeveloperRegistrationResponse(
    UUID developerId,
    String developerType,
    String status,
    OffsetDateTime createdAt,
    String message
) {}
