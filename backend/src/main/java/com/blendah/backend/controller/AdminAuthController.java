package com.blendah.backend.controller;

import com.blendah.backend.dto.AdminProfileResponse;
import com.blendah.backend.dto.AuthResponse;
import com.blendah.backend.dto.LoginRequest;
import com.blendah.backend.dto.RoleResponse;
import com.blendah.backend.dto.UserRolesResponse;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.AuthService;
import com.blendah.backend.service.RoleService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Admin Portal login. Logout uses the shared POST /api/auth/logout. */
@RestController
public class AdminAuthController {

    private final AuthService authService;
    private final RoleService roleService;

    public AdminAuthController(AuthService authService, RoleService roleService) {
        this.authService = authService;
        this.roleService = roleService;
    }

    /** Public: same email + password as the app, but only administrators get a token. */
    @PostMapping("/api/auth/admin/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        return authService.adminLogin(request);
    }

    /** Who is logged in to the portal? Called when the page is refreshed. */
    @GetMapping("/api/admin/me")
    public AdminProfileResponse me(@AuthenticationPrincipal AuthUser me) {
        UserRolesResponse access = roleService.getUserRoles(me.userId());
        return new AdminProfileResponse(
                me.userId(),
                me.fullName(),
                me.email(),
                access.roles().stream().map(RoleResponse::name).toList(),
                access.effectivePermissions());
    }
}
