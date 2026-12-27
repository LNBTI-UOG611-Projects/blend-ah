package com.blendah.backend.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "notification_records", schema = "public")
public class NotificationRecord {

    public enum TargetType {
        ALL_ACTIVE_USERS,
        SELECTED_USERS
    }

    @Id
    @Column(name = "notification_id")
    private UUID notificationId;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 1000)
    private String body;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 30)
    private TargetType targetType;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "total_devices", nullable = false)
    private Integer totalDevices = 0;

    @Column(name = "successful_deliveries", nullable = false)
    private Integer successfulDeliveries = 0;

    @Column(name = "failed_deliveries", nullable = false)
    private Integer failedDeliveries = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    public void onCreate() {
        if (notificationId == null) {
            notificationId = UUID.randomUUID();
        }
        createdAt = OffsetDateTime.now();
    }

    public UUID getNotificationId() { return notificationId; }
    public void setNotificationId(UUID notificationId) { this.notificationId = notificationId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }

    public TargetType getTargetType() { return targetType; }
    public void setTargetType(TargetType targetType) { this.targetType = targetType; }

    public UUID getCreatedBy() { return createdBy; }
    public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }

    public Integer getTotalDevices() { return totalDevices; }
    public void setTotalDevices(Integer totalDevices) { this.totalDevices = totalDevices; }

    public Integer getSuccessfulDeliveries() { return successfulDeliveries; }
    public void setSuccessfulDeliveries(Integer successfulDeliveries) {
        this.successfulDeliveries = successfulDeliveries;
    }

    public Integer getFailedDeliveries() { return failedDeliveries; }
    public void setFailedDeliveries(Integer failedDeliveries) {
        this.failedDeliveries = failedDeliveries;
    }

    public OffsetDateTime getCreatedAt() { return createdAt; }
}