package com.blendah.backend.service;

import com.blendah.backend.dto.RoleResponse;
import com.blendah.backend.exception.ApiException;
import com.blendah.backend.repository.RbacRepository;
import com.blendah.backend.security.AuthUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.UUID;

/**
 * Stops privilege escalation. The main rule: nobody can give away, take away
 * or control access that they don't have themselves.
 */
@Service
public class PrivilegeGuard {

    public static final String SUPER_ADMIN = "SUPER_ADMIN";

    private final RbacRepository rbac;

    public PrivilegeGuard(RbacRepository rbac) {
        this.rbac = rbac;
    }

    /** A role may only contain permissions that its creator also has. */
    public void checkCanGrant(AuthUser me, Collection<String> permissions) {
        if (!rbac.findEffectivePermissions(me.userId()).containsAll(permissions)) {
            throw forbidden("You can only use permissions that you have yourself.");
        }
    }

    /** Edit or delete a role. */
    public void checkCanChangeRole(AuthUser me, RoleResponse role) {
        if (role.systemRole()) {
            throw forbidden("System roles are protected and cannot be changed.");
        }
        checkCanGrant(me, role.permissions());
    }

    /** Give a role to a user, or take it away. */
    public void checkCanAssignRole(AuthUser me, RoleResponse role) {
        if (SUPER_ADMIN.equals(role.name()) && !rbac.isSuperAdmin(me.userId())) {
            throw forbidden("Only a Super Admin can give or remove the Super Admin role.");
        }
        checkCanGrant(me, role.permissions());
    }

    /** Change another user's roles, account status or sessions. */
    public void checkCanManageUser(AuthUser me, UUID targetUserId) {
        if (me.userId().equals(targetUserId)) {
            throw forbidden("You cannot do this to your own account.");
        }
        if (rbac.isSuperAdmin(targetUserId) && !rbac.isSuperAdmin(me.userId())) {
            throw forbidden("Only a Super Admin can manage a Super Admin.");
        }
        if (!rbac.findEffectivePermissions(me.userId())
                .containsAll(rbac.findEffectivePermissions(targetUserId))) {
            throw forbidden("This user has more access than you, so you cannot manage them.");
        }
    }

    /**
     * Call inside a transaction before demoting or deactivating a user, so the
     * system can never end up without an active Super Admin.
     */
    public void checkSuperAdminRemains(UUID targetUserId) {
        rbac.lockSuperAdminRole();
        if (rbac.isSuperAdmin(targetUserId) && rbac.countOtherActiveSuperAdmins(targetUserId) == 0) {
            throw new ApiException(HttpStatus.CONFLICT, "There must be at least one active Super Admin.");
        }
    }

    private static ApiException forbidden(String message) {
        return new ApiException(HttpStatus.FORBIDDEN, message);
    }
}
