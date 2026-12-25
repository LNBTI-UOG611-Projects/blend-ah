
package com.blendah.backend.controller;

import com.blendah.backend.dto.DeveloperAdminResponse;
import com.blendah.backend.dto.DeveloperRegistrationRequest;
import com.blendah.backend.dto.DeveloperRegistrationResponse;
import com.blendah.backend.dto.DeveloperRejectRequest;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.DeveloperService;
import com.blendah.backend.dto.DeveloperProfileResponse;
import com.blendah.backend.dto.DeveloperProfileUpdateRequest;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/developers")
public class DeveloperController {

    private final DeveloperService developerService;

    public DeveloperController(DeveloperService developerService) {
        this.developerService = developerService;
    }

    // Developer registration
    @PostMapping("/register")
    public ResponseEntity<DeveloperRegistrationResponse> registerDeveloper(
            @AuthenticationPrincipal AuthUser currentUser,
            @Valid @RequestBody DeveloperRegistrationRequest request) {

        DeveloperRegistrationResponse response =
                developerService.registerDeveloper(
                    currentUser.userId(),
                    request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
        // Get logged-in developer's own profile
    @GetMapping("/me")
    public ResponseEntity<DeveloperProfileResponse> getMyDeveloperProfile(
            @AuthenticationPrincipal AuthUser currentUser) {

        DeveloperProfileResponse response =
                developerService.getMyDeveloperProfile(
                    currentUser.userId()
                );

        return ResponseEntity.ok(response);
    }
    // Update logged-in developer's own profile
@PutMapping("/me")
public ResponseEntity<DeveloperProfileResponse> updateMyDeveloperProfile(
        @AuthenticationPrincipal AuthUser currentUser,
        @Valid @RequestBody DeveloperProfileUpdateRequest request) {

    DeveloperProfileResponse response =
            developerService.updateMyDeveloperProfile(
                    currentUser.userId(),
                    request
            );

    return ResponseEntity.ok(response);
}

    // Admin: view all developer registrations
    @GetMapping("/admin")
    public ResponseEntity<List<DeveloperAdminResponse>> getAllDevelopers(
            @RequestParam(required = false, defaultValue = "ALL") String status) {

        return ResponseEntity.ok(
            developerService.getAllDevelopers(status)
        );
    }

    // Admin: approve developer registration
    @PatchMapping("/admin/{developerId}/approve")
    public ResponseEntity<DeveloperAdminResponse> approveDeveloper(
            @PathVariable UUID developerId,
            @AuthenticationPrincipal AuthUser currentUser) {

        DeveloperAdminResponse response =
                developerService.approveDeveloper(
                    developerId,
                    currentUser.userId()
                );

        return ResponseEntity.ok(response);
    }

    // Admin: reject developer registration
    @PatchMapping("/admin/{developerId}/reject")
    public ResponseEntity<DeveloperAdminResponse> rejectDeveloper(
            @PathVariable UUID developerId,
            @AuthenticationPrincipal AuthUser currentUser,
            @Valid @RequestBody DeveloperRejectRequest request) {

        DeveloperAdminResponse response =
                developerService.rejectDeveloper(
                    developerId,
                    currentUser.userId(),
                    request.reason()
                );

        return ResponseEntity.ok(response);
    }
}
