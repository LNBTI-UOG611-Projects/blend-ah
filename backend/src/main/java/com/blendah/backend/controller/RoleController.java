package com.blendah.backend.controller;

import com.blendah.backend.dto.PermissionGroupResponse;
import com.blendah.backend.dto.RoleRequest;
import com.blendah.backend.dto.RoleResponse;
import com.blendah.backend.dto.UserRolesRequest;
import com.blendah.backend.dto.UserRolesResponse;
import com.blendah.backend.security.AuthUser;
import com.blendah.backend.service.RoleService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/** Roles, permissions and user-role assignment for the Admin Portal. */
@RestController
@RequestMapping("/api/admin")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping("/permissions")
    public List<PermissionGroupResponse> getPermissions() {
        return roleService.getPermissionGroups();
    }

    @GetMapping("/roles")
    public List<RoleResponse> getRoles() {
        return roleService.getRoles();
    }

    @GetMapping("/roles/{roleId}")
    public RoleResponse getRole(@PathVariable int roleId) {
        return roleService.getRole(roleId);
    }

    @PostMapping("/roles")
    @ResponseStatus(HttpStatus.CREATED)
    public RoleResponse createRole(@AuthenticationPrincipal AuthUser me, @RequestBody RoleRequest request) {
        return roleService.createRole(me, request);
    }

    @PutMapping("/roles/{roleId}")
    public RoleResponse updateRole(@AuthenticationPrincipal AuthUser me,
                                   @PathVariable int roleId,
                                   @RequestBody RoleRequest request) {
        return roleService.updateRole(me, roleId, request);
    }

    @DeleteMapping("/roles/{roleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRole(@AuthenticationPrincipal AuthUser me, @PathVariable int roleId) {
        roleService.deleteRole(me, roleId);
    }

    @GetMapping("/users/{userId}/roles")
    public UserRolesResponse getUserRoles(@PathVariable UUID userId) {
        return roleService.getUserRoles(userId);
    }

    @PutMapping("/users/{userId}/roles")
    public UserRolesResponse setUserRoles(@AuthenticationPrincipal AuthUser me,
                                          @PathVariable UUID userId,
                                          @RequestBody UserRolesRequest request) {
        return roleService.setUserRoles(me, userId, request);
    }
}
