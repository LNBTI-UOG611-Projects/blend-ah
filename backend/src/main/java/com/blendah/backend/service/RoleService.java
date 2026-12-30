package com.blendah.backend.service;

import com.blendah.backend.dto.PermissionGroupResponse;
import com.blendah.backend.dto.PermissionResponse;
import com.blendah.backend.dto.RoleRequest;
import com.blendah.backend.dto.RoleResponse;
import com.blendah.backend.dto.UserRolesRequest;
import com.blendah.backend.dto.UserRolesResponse;
import com.blendah.backend.exception.ApiException;
import com.blendah.backend.repository.RbacRepository;
import com.blendah.backend.security.AuthUser;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;

/** Create, edit and delete roles, and give them to users. */
@Service
public class RoleService {

    private final RbacRepository rbac;
    private final PrivilegeGuard guard;

    public RoleService(RbacRepository rbac, PrivilegeGuard guard) {
        this.rbac = rbac;
        this.guard = guard;
    }

    public List<PermissionGroupResponse> getPermissionGroups() {
        Map<String, List<PermissionResponse>> groups = new LinkedHashMap<>();
        for (PermissionResponse permission : rbac.findAllPermissions()) {
            groups.computeIfAbsent(permission.group(), g -> new ArrayList<>()).add(permission);
        }
        return groups.entrySet().stream()
                .map(e -> new PermissionGroupResponse(e.getKey(), e.getValue()))
                .toList();
    }

    public List<RoleResponse> getRoles() {
        return rbac.findAllRoles();
    }

    public RoleResponse getRole(int roleId) {
        return rbac.findRole(roleId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Role not found"));
    }

    @Transactional
    public RoleResponse createRole(AuthUser me, RoleRequest request) {
        String name = validName(request);
        String description = validDescription(request);
        Set<String> permissions = validPermissions(request);
        guard.checkCanGrant(me, permissions);

        try {
            int roleId = rbac.insertRole(name, description);
            rbac.replaceRolePermissions(roleId, permissions);
            return getRole(roleId);
        } catch (DataIntegrityViolationException e) {
            throw nameInUse();
        }
    }

    @Transactional
    public RoleResponse updateRole(AuthUser me, int roleId, RoleRequest request) {
        RoleResponse role = getRole(roleId);
        guard.checkCanChangeRole(me, role);
        String name = validName(request);
        String description = validDescription(request);
        Set<String> permissions = validPermissions(request);
        guard.checkCanGrant(me, permissions);

        try {
            rbac.updateRole(role.roleId(), name, description);
        } catch (DataIntegrityViolationException e) {
            throw nameInUse();
        }
        rbac.replaceRolePermissions(roleId, permissions);
        return getRole(roleId);
    }

    @Transactional
    public void deleteRole(AuthUser me, int roleId) {
        RoleResponse role = getRole(roleId);
        guard.checkCanChangeRole(me, role);
        try {
            rbac.deleteRole(role.roleId());
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "This role is still assigned to users. Remove it from them first.");
        }
    }

    public UserRolesResponse getUserRoles(UUID userId) {
        return new UserRolesResponse(
                userId, rbac.findRolesOfUser(userId), rbac.findEffectivePermissions(userId));
    }

    /** Replaces the user's roles with exactly the roles in the request. */
    @Transactional
    public UserRolesResponse setUserRoles(AuthUser me, UUID userId, UserRolesRequest request) {
        if (request.roleIds() == null || request.roleIds().stream().anyMatch(Objects::isNull)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "roleIds is required");
        }
        if (!rbac.lockUser(userId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found");
        }
        guard.checkCanManageUser(me, userId);

        Map<Integer, RoleResponse> current = byId(rbac.findRolesOfUser(userId));
        Map<Integer, RoleResponse> wanted = byId(
                request.roleIds().stream().distinct().map(this::getRole).toList());

        List<RoleResponse> added = wanted.values().stream()
                .filter(r -> !current.containsKey(r.roleId())).toList();
        List<RoleResponse> removed = current.values().stream()
                .filter(r -> !wanted.containsKey(r.roleId())).toList();

        added.forEach(r -> guard.checkCanAssignRole(me, r));
        removed.forEach(r -> guard.checkCanAssignRole(me, r));
        if (removed.stream().anyMatch(r -> PrivilegeGuard.SUPER_ADMIN.equals(r.name()))) {
            guard.checkSuperAdminRemains(userId);
        }

        added.forEach(r -> rbac.addUserRole(userId, r.roleId(), me.userId()));
        removed.forEach(r -> rbac.removeUserRole(userId, r.roleId()));
        rbac.syncPortalAccess(userId);

        return getUserRoles(userId);
    }

    // ---------- Validation ----------

    private static String validName(RoleRequest request) {
        String name = request.name() == null ? "" : request.name().trim();
        if (name.length() < 2 || name.length() > 60) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Role name must be 2 to 60 characters");
        }
        return name;
    }

    private static String validDescription(RoleRequest request) {
        String description = request.description() == null ? "" : request.description().trim();
        if (description.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Description must be 255 characters or less");
        }
        return description;
    }

    private Set<String> validPermissions(RoleRequest request) {
        if (request.permissions() == null || request.permissions().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose at least one permission");
        }
        Set<String> known = rbac.findAllPermissions().stream()
                .map(PermissionResponse::code).collect(Collectors.toSet());
        Set<String> result = new TreeSet<>();
        for (String code : request.permissions()) {
            if (code == null || !known.contains(code)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown permission: " + code);
            }
            result.add(code);
        }
        return result;
    }

    private static ApiException nameInUse() {
        return new ApiException(HttpStatus.CONFLICT, "A role with this name already exists");
    }

    private static Map<Integer, RoleResponse> byId(List<RoleResponse> roles) {
        Map<Integer, RoleResponse> map = new LinkedHashMap<>();
        roles.forEach(r -> map.put(r.roleId(), r));
        return map;
    }
}
