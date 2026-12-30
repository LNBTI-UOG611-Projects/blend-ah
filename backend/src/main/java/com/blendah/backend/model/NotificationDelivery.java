package com.blendah.backend.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(
    name = "notification_deliveries",
    schema = "public",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_notification_installation",
            columnNames = {"notification_id", "installation_id"}
        )
    }
)
public class NotificationDelivery {

    public enum DeliveryStatus {
        PENDING,
        SENT,
        FAILED
    }

    @Id
    @Column(name = "delivery_id")
    private UUID deliveryId;

    @Column(name = "notification_id", nullable = false)
    private UUID notificationId;

    @Column(name = "device_id")
    private Long deviceId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "installation_id", nullable = false)
    private UUID installationId;

    @Column(name = "device_platform", nullable = false)
    private String devicePlatform;

    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_status", nullable = false)
    private DeliveryStatus deliveryStatus = DeliveryStatus.PENDING;

    @Column(name = "fcm_message_id")
    private String fcmMessageId;

    @Column(name = "error_code", length = 100)
    private String errorCode;

    @Column(name = "error_message", length = 500)
    private String errorMessage;

    @Column(name = "sent_at")
    private OffsetDateTime sentAt;

    @PrePersist
    public void onCreate() {
        if (deliveryId == null) {
            deliveryId = UUID.randomUUID();
        }
    }

    public UUID getDeliveryId() { return deliveryId; }
    public void setDeliveryId(UUID deliveryId) { this.deliveryId = deliveryId; }

    public UUID getNotificationId() { return notificationId; }
    public void setNotificationId(UUID notificationId) { this.notificationId = notificationId; }

    public Long getDeviceId() { return deviceId; }
    public void setDeviceId(Long deviceId) { this.deviceId = deviceId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public UUID getInstallationId() { return installationId; }
    public void setInstallationId(UUID installationId) { this.installationId = installationId; }

    public String getDevicePlatform() { return devicePlatform; }
    public void setDevicePlatform(String devicePlatform) { this.devicePlatform = devicePlatform; }

    public DeliveryStatus getDeliveryStatus() { return deliveryStatus; }
    public void setDeliveryStatus(DeliveryStatus deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }

    public String getFcmMessageId() { return fcmMessageId; }
    public void setFcmMessageId(String fcmMessageId) { this.fcmMessageId = fcmMessageId; }

    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public OffsetDateTime getSentAt() { return sentAt; }
    public void setSentAt(OffsetDateTime sentAt) { this.sentAt = sentAt; }
}