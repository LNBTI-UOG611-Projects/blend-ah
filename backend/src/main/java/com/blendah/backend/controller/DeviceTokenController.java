package com.blendah.backend.controller;

import com.blendah.backend.dto.DeviceRegistrationRequest;
import com.blendah.backend.dto.DeviceTokenResponse;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.DeviceTokenService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.blendah.backend.dto.DeviceTokenUpdateRequest;
import java.util.UUID;

@RestController
@RequestMapping("/api/devices")
public class DeviceTokenController {

    private final DeviceTokenService deviceTokenService;

    public DeviceTokenController(DeviceTokenService deviceTokenService) {
        this.deviceTokenService = deviceTokenService;
    }

    @PostMapping("/register")
    public ResponseEntity<DeviceTokenResponse> registerDevice(
            @AuthenticationPrincipal AuthUser me,
            @Valid @RequestBody DeviceRegistrationRequest request) {

        DeviceTokenResponse response =
                deviceTokenService.registerDevice(me.userId(), request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/token")
    public ResponseEntity<DeviceTokenResponse> updateDeviceToken(
        @AuthenticationPrincipal AuthUser me,
        @Valid @RequestBody DeviceTokenUpdateRequest request) {

    DeviceTokenResponse response =
            deviceTokenService.updateDeviceToken(me.userId(), request);

    return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{installationId}")
    public ResponseEntity<Void> removeDeviceToken(
        @AuthenticationPrincipal AuthUser me,
        @PathVariable UUID installationId) {

    deviceTokenService.removeDeviceToken(
            me.userId(), installationId);

    return ResponseEntity.noContent().build();
    }
}