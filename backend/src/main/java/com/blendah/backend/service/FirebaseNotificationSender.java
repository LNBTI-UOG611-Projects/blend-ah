
package com.blendah.backend.service;

import com.blendah.backend.model.DeviceToken;
import com.blendah.backend.repository.DeviceTokenRepository;
import com.google.firebase.messaging.BatchResponse;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.MessagingErrorCode;
import com.google.firebase.messaging.MulticastMessage;
import com.google.firebase.messaging.Notification;
import com.google.firebase.messaging.SendResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class FirebaseNotificationSender {

    private static final int MAX_BATCH_SIZE = 500;
    private static final int MAX_ERROR_LENGTH = 500;

    private final ObjectProvider<FirebaseMessaging> messagingProvider;
    private final DeviceTokenRepository deviceTokenRepository;

    public FirebaseNotificationSender(
            ObjectProvider<FirebaseMessaging> messagingProvider,
            DeviceTokenRepository deviceTokenRepository) {
        this.messagingProvider = messagingProvider;
        this.deviceTokenRepository = deviceTokenRepository;
    }

    public boolean isAvailable() {
        return messagingProvider.getIfAvailable() != null;
    }

    public Map<UUID, DeliveryResult> send(
            String title,
            String body,
            List<DeviceToken> devices) {

        Map<UUID, DeliveryResult> results = new LinkedHashMap<>();

        FirebaseMessaging messaging = messagingProvider.getIfAvailable();

        if (messaging == null) {
            throw new IllegalStateException(
                    "Firebase messaging is not configured");
        }

        for (int start = 0; start < devices.size(); start += MAX_BATCH_SIZE) {

            List<DeviceToken> batch = devices.subList(
                    start,
                    Math.min(start + MAX_BATCH_SIZE, devices.size())
            );

            List<String> tokens = batch.stream()
                    .map(DeviceToken::getFcmToken)
                    .toList();

            MulticastMessage message = MulticastMessage.builder()
                    .addAllTokens(tokens)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(body)
                            .build())
                    .build();

            try {
                BatchResponse response =
                        messaging.sendEachForMulticast(message);

                for (int i = 0; i < batch.size(); i++) {

                    DeviceToken device = batch.get(i);
                    SendResponse sendResponse =
                            response.getResponses().get(i);

                    if (sendResponse.isSuccessful()) {

                        results.put(
                                device.getInstallationId(),
                                new DeliveryResult(
                                        true,
                                        sendResponse.getMessageId(),
                                        null,
                                        null
                                )
                        );

                    } else {

                        FirebaseMessagingException exception =
                                sendResponse.getException();

                        MessagingErrorCode messagingErrorCode =
                                exception != null
                                        ? exception.getMessagingErrorCode()
                                        : null;

                        String errorCode = messagingErrorCode != null
                                ? messagingErrorCode.name()
                                : "FCM_SEND_FAILED";

                        String errorMessage = exception != null
                                ? truncate(exception.getMessage())
                                : "Unknown FCM error";

                        // Remove tokens that Firebase confirms are unregistered.
                        if (messagingErrorCode == MessagingErrorCode.UNREGISTERED) {
                            deviceTokenRepository.deleteById(
                                    device.getDeviceId());
                        }

                        results.put(
                                device.getInstallationId(),
                                new DeliveryResult(
                                        false,
                                        null,
                                        errorCode,
                                        errorMessage
                                )
                        );
                    }
                }

            } catch (FirebaseMessagingException exception) {

                String errorMessage = truncate(exception.getMessage());

                for (DeviceToken device : batch) {
                    results.put(
                            device.getInstallationId(),
                            new DeliveryResult(
                                    false,
                                    null,
                                    "FCM_BATCH_FAILED",
                                    errorMessage
                            )
                    );
                }
            }
        }

        return results;
    }

    private String truncate(String message) {
        if (message == null) {
            return "Unknown FCM error";
        }

        return message.length() > MAX_ERROR_LENGTH
                ? message.substring(0, MAX_ERROR_LENGTH)
                : message;
    }

    public record DeliveryResult(
            boolean successful,
            String messageId,
            String errorCode,
            String errorMessage
    ) {}
}
