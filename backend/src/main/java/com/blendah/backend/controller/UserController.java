package com.blendah.backend.controller;

import com.blendah.backend.dto.AuthResponse;
import com.blendah.backend.dto.ChangePasswordRequest;
import com.blendah.backend.dto.UpdateProfileRequest;
import com.blendah.backend.dto.UserResponse;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.AuthService;
import com.blendah.backend.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Endpoints for the logged-in user's own account. All require a token. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AuthService authService;

    public UserController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    /** View my profile */
    @GetMapping("/me")
    public UserResponse getMyProfile(@AuthenticationPrincipal AuthUser me) {
        return userService.getProfile(me.userId());
    }

    /** Edit my profile (full name + profile image URL) */
    @PutMapping("/me")
    public UserResponse updateMyProfile(@AuthenticationPrincipal AuthUser me,
                                        @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(me.userId(), request);
    }

    /** Upload a profile photo from the phone (multipart form field "file") */
    @PostMapping(value = "/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public UserResponse uploadMyPhoto(@AuthenticationPrincipal AuthUser me,
                                      @RequestPart("file") MultipartFile file) {
        return userService.updateProfilePhoto(me.userId(), file);
    }

    /** Change my password. Returns a new token; all older tokens stop working. */
    @PutMapping("/me/password")
    public AuthResponse changeMyPassword(@AuthenticationPrincipal AuthUser me,
                                         @RequestBody ChangePasswordRequest request) {
        return authService.changePassword(me, request);
    }
}