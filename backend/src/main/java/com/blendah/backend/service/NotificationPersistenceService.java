package com.blendah.backend.service;

import com.blendah.backend.model.*;
import com.blendah.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Service
public class NotificationPersistenceService {

    private final NotificationRecordRepository recordRepository;
    private final NotificationDeliveryRepository deliveryRepository;

    public NotificationPersistenceService(
            NotificationRecordRepository recordRepository,
            NotificationDeliveryRepository deliveryRepository) {
        this.recordRepository = recordRepository;
        this.deliveryRepository = deliveryRepository;
    }

    @Transactional
    public UUID createPending(
            String title,
            String body,
            NotificationRecord.TargetType targetType,
            UUID createdBy,
            List<DeviceToken> devices) {

        NotificationRecord record = new NotificationRecord();
        record.setTitle(title);
        record.setBody(body);
        record.setTargetType(targetType);
        record.setCreatedBy(createdBy);
        record.setTotalDevices(devices.size());

        recordRepository.save(record);

        List<NotificationDelivery> deliveries = new ArrayList<>();

        for (DeviceToken device : devices) {

            NotificationDelivery delivery = new NotificationDelivery();

            delivery.setNotificationId(record.getNotificationId());
            delivery.setDeviceId(device.getDeviceId());
            delivery.setUserId(device.getUserId());
            delivery.setInstallationId(device.getInstallationId());
            delivery.setDevicePlatform(device.getDevicePlatform());
            delivery.setDeliveryStatus(
                    NotificationDelivery.DeliveryStatus.PENDING);

            deliveries.add(delivery);
        }

        deliveryRepository.saveAll(deliveries);

        return record.getNotificationId();
    }

    @Transactional
    public void complete(
            UUID notificationId,
            Map<UUID, FirebaseNotificationSender.DeliveryResult> results) {

        List<NotificationDelivery> deliveries =
                deliveryRepository.findByNotificationId(notificationId);

        int successful = 0;
        int failed = 0;

        for (NotificationDelivery delivery : deliveries) {

            FirebaseNotificationSender.DeliveryResult result =
                    results.get(delivery.getInstallationId());

            if (result == null) {
                delivery.setDeliveryStatus(
                        NotificationDelivery.DeliveryStatus.FAILED);
                delivery.setErrorCode("MISSING_RESULT");
                delivery.setErrorMessage("No FCM result was returned.");
                failed++;
                continue;
            }

            if (result.successful()) {

                delivery.setDeliveryStatus(
                        NotificationDelivery.DeliveryStatus.SENT);
                delivery.setFcmMessageId(result.messageId());
                delivery.setSentAt(OffsetDateTime.now(ZoneOffset.UTC));
                successful++;

            } else {

                delivery.setDeliveryStatus(
                        NotificationDelivery.DeliveryStatus.FAILED);
                delivery.setErrorCode(result.errorCode());
                delivery.setErrorMessage(result.errorMessage());
                failed++;
            }
        }

        deliveryRepository.saveAll(deliveries);

        NotificationRecord record =
                recordRepository.findById(notificationId)
                        .orElseThrow();

        record.setSuccessfulDeliveries(successful);
        record.setFailedDeliveries(failed);

        recordRepository.save(record);
    }
}