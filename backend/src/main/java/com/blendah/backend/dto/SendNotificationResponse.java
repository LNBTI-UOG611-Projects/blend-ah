package com.blendah.backend.dto;

import com.blendah.backend.model.NotificationRecord;

import java.util.UUID;

public record SendNotificationResponse(
        UUID notificationId,
        NotificationRecord.TargetType targetType,
        int totalDevices,
        int successfulDeliveries,
        int failedDeliveries
) {
}