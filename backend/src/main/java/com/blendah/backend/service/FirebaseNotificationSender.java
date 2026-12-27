package com.blendah.backend.service;

import com.blendah.backend.model.DeviceToken;
import com.blendah.backend.repository.DeviceTokenRepository;
import com.google.firebase.messaging.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class FirebaseNotificationSender {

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
            throw new IllegalStateException("Firebase messaging is not configured");
        }

        for (int start = 0; start < devices.size(); start += 500) {

            List<DeviceToken> batch =
                    devices.subList(start, Math.min(start + 500, devices.size()));

            List<String> tokens = batch.stream()
                    .map(DeviceToken::getFcmToken)
                    .toList();

            try {
                MulticastMessage message = MulticastMessage.builder()
                        .addAllTokens(tokens)
                        .setNotification(Notification.builder()
                                .setTitle(title)
                                .setBody(body)
                                .build())
                        .build();

                BatchResponse response =
                        messaging.sendEachForMulticast(message);

                for (int i = 0; i < batch.size(); i++) {

                    DeviceToken device = batch.get(i);
                    SendResponse sendResponse = response.getResponses().get(i);

                    if (sendResponse.isSuccessful()) {

                        results.put(device.getInstallationId(),
                                new DeliveryResult(
                                        true,
                                        sendResponse.getMessageId(),
                                        null,
                                        null));

                    } else {

                        FirebaseMessagingException exception =
                                sendResponse.getException();

                        String errorCode = exception != null
                                && exception.getMessagingErrorCode() != null
                                ? exception.getMessagingErrorCode().name()
                                : "FCM_SEND_FAILED";

                        String errorMessage = exception != null
                                ? exception.getMessage()
                                : "Unknown FCM error";

                        if (errorMessage != null && errorMessage.length() > 500) {
                            errorMessage = errorMessage.substring(0, 500);
                        }

                        // Remove tokens that Firebase confirms are unregistered.
                        if (exception != null
                                && exception.getMessagingErrorCode()
                                == MessagingErrorCode.UNREGISTERED) {
                            deviceTokenRepository.deleteById(device.getDeviceId());
                        }

                        results.put(device.getInstallationId(),
                                new DeliveryResult(
                                        false,
                                        null,
                                        errorCode,
                                        errorMessage));
                    }
                }

            } catch (FirebaseMessagingException exception) {

                String messageText = exception.getMessage();

                if (messageText != null && messageText.length() > 500) {
                    messageText = messageText.substring(0, 500);
                }

                for (DeviceToken device : batch) {
                    results.put(device.getInstallationId(),
                            new DeliveryResult(
                                    false,
                                    null,
                                    "FCM_BATCH_FAILED",
                                    messageText));
                }
            }
        }

        return results;
    }

    public record DeliveryResult(
            boolean successful,
            String messageId,
            String errorCode,
            String errorMessage
    ) {}
}