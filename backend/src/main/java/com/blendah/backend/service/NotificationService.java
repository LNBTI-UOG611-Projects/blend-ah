package com.blendah.backend.service;

import com.blendah.backend.dto.*;
import com.blendah.backend.model.*;
import com.blendah.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class NotificationService {

    private final UserRepository userRepository;
    private final DeviceTokenRepository deviceTokenRepository;
    private final FirebaseNotificationSender firebaseSender;
    private final NotificationPersistenceService persistenceService;

    public NotificationService(
            UserRepository userRepository,
            DeviceTokenRepository deviceTokenRepository,
            FirebaseNotificationSender firebaseSender,
            NotificationPersistenceService persistenceService) {
        this.userRepository = userRepository;
        this.deviceTokenRepository = deviceTokenRepository;
        this.firebaseSender = firebaseSender;
        this.persistenceService = persistenceService;
    }

    public SendNotificationResponse send(
            SendNotificationRequest request,
            UUID adminId) {

        if (!firebaseSender.isAvailable()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Firebase notifications are not enabled.");
        }

        List<User> activeUsers;

        if (request.targetType()
                == NotificationRecord.TargetType.ALL_ACTIVE_USERS) {

            activeUsers = userRepository.findByUserStatusTrue();

        } else if (request.targetType()
                == NotificationRecord.TargetType.SELECTED_USERS) {

            if (request.userIds() == null || request.userIds().isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Select at least one user.");
            }

            List<UUID> uniqueIds =
                    request.userIds().stream().distinct().toList();

            if (uniqueIds.size() > 5000) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A maximum of 5000 users can be selected.");
            }

            activeUsers =
                    userRepository.findByUserStatusTrueAndUserIdIn(uniqueIds);

            if (activeUsers.size() != uniqueIds.size()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "One or more selected users do not exist or are inactive.");
            }

        } else {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid notification target.");
        }

        List<UUID> userIds = activeUsers.stream()
                .map(User::getUserId)
                .toList();

        List<DeviceToken> devices = userIds.isEmpty()
                ? Collections.emptyList()
                : deviceTokenRepository.findAllByUserIdIn(userIds);

        UUID notificationId = persistenceService.createPending(
                request.title(),
                request.body(),
                request.targetType(),
                adminId,
                devices);

        Map<UUID, FirebaseNotificationSender.DeliveryResult> results =
                firebaseSender.send(request.title(), request.body(), devices);

        persistenceService.complete(notificationId, results);

        int successful = (int) results.values().stream()
                .filter(FirebaseNotificationSender.DeliveryResult::successful)
                .count();

        return new SendNotificationResponse(
                notificationId,
                request.targetType(),
                devices.size(),
                successful,
                devices.size() - successful);
    }
}