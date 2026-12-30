package com.blendah.backend.dto;

import com.blendah.backend.model.NotificationRecord;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record SendNotificationRequest(
        @NotBlank
        @Size(max = 120)
        String title,

        @NotBlank
        @Size(max = 1000)
        String body,

        @NotNull
        NotificationRecord.TargetType targetType,

        List<@NotNull UUID> userIds
) {
}