package com.blendah.backend.controller;

import com.blendah.backend.dto.*;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.NotificationService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/notifications")
public class AdminNotificationController {

    private final NotificationService notificationService;

    public AdminNotificationController(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping
    public SendNotificationResponse sendNotification(
            @Valid @RequestBody SendNotificationRequest request,
            @AuthenticationPrincipal AuthUser admin) {

        return notificationService.send(request, admin.userId());
    }
}