package com.blendah.backend.controller;

import com.blendah.backend.dto.DeviceRegistrationRequest;
import com.blendah.backend.dto.DeviceTokenResponse;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.DeviceTokenService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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
}