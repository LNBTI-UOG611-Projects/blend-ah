package com.blendah.backend.repository;

import com.blendah.backend.dto.PermissionResponse;
import com.blendah.backend.dto.RoleResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

/** All SQL for roles, permissions and user-role assignments. */
@Repository
public class RbacRepository {

    private static final String ROLE_SELECT = """
        SELECT r.role_id, r.name, r.description, r.is_system,
               (SELECT COUNT(*) FROM public.user_roles ur WHERE ur.role_id = r.role_id) AS user_count,
               ARRAY(SELECT p.code
                     FROM public.role_permissions rp
                     JOIN public.permissions p ON p.permission_id = rp.permission_id
                     WHERE rp.role_id = r.role_id
                     ORDER BY p.code) AS permission_codes
        FROM public.roles r
        """;

    private static final RowMapper<RoleResponse> ROLE_MAPPER = (rs, rowNum) -> new RoleResponse(
        rs.getInt("role_id"),
        rs.getString("name"),
        rs.getString("description"),
        rs.getBoolean("is_system"),
        rs.getInt("user_count"),
        List.of((String[]) rs.getArray("permission_codes").getArray())
    );

    private final JdbcTemplate jdbc;

    public RbacRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ---------- Permissions ----------

    public List<PermissionResponse> findAllPermissions() {
        return jdbc.query(
            "SELECT code, name, group_name FROM public.permissions ORDER BY permission_id",
            (rs, rowNum) -> new PermissionResponse(
                rs.getString("code"), rs.getString("name"), rs.getString("group_name")));
    }

    // ---------- Roles ----------

    public List<RoleResponse> findAllRoles() {
        return jdbc.query(ROLE_SELECT + " ORDER BY r.is_system DESC, LOWER(r.name)", ROLE_MAPPER);
    }

    public Optional<RoleResponse> findRole(int roleId) {
        return jdbc.query(ROLE_SELECT + " WHERE r.role_id = ?", ROLE_MAPPER, roleId).stream().findFirst();
    }

    public int insertRole(String name, String description) {
        Integer id = jdbc.queryForObject(
            "INSERT INTO public.roles (name, description) VALUES (?, ?) RETURNING role_id",
            Integer.class, name, description);
        return id == null ? 0 : id;
    }

    public void updateRole(int roleId, String name, String description) {
        jdbc.update(
            "UPDATE public.roles SET name = ?, description = ?, updated_at = NOW() WHERE role_id = ?",
            name, description, roleId);
    }

    public void deleteRole(int roleId) {
        jdbc.update("DELETE FROM public.roles WHERE role_id = ?", roleId);
    }

    public void replaceRolePermissions(int roleId, Collection<String> codes) {
        jdbc.update("DELETE FROM public.role_permissions WHERE role_id = ?", roleId);
        for (String code : codes) {
            jdbc.update("""
                INSERT INTO public.role_permissions (role_id, permission_id)
                SELECT ?, permission_id FROM public.permissions WHERE code = ?
                """, roleId, code);
        }
    }

    // ---------- Users ----------

    /** Makes two admins editing the same user wait for each other. False if the user doesn't exist. */
    public boolean lockUser(UUID userId) {
        return !jdbc.queryForList(
            "SELECT 1 FROM public.users WHERE user_id = ? FOR UPDATE", Integer.class, userId).isEmpty();
    }

    public List<RoleResponse> findRolesOfUser(UUID userId) {
        return jdbc.query(ROLE_SELECT + """
             WHERE r.role_id IN (SELECT role_id FROM public.user_roles WHERE user_id = ?)
             ORDER BY r.is_system DESC, LOWER(r.name)
            """, ROLE_MAPPER, userId);
    }

    /** Effective permissions = every permission from every role the user has. */
    public Set<String> findEffectivePermissions(UUID userId) {
        return new TreeSet<>(jdbc.queryForList("""
            SELECT DISTINCT p.code
            FROM public.user_roles ur
            JOIN public.role_permissions rp ON rp.role_id = ur.role_id
            JOIN public.permissions p ON p.permission_id = rp.permission_id
            WHERE ur.user_id = ?
            """, String.class, userId));
    }

    public void addUserRole(UUID userId, int roleId, UUID assignedBy) {
        jdbc.update("""
            INSERT INTO public.user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)
            ON CONFLICT DO NOTHING
            """, userId, roleId, assignedBy);
    }

    public void removeUserRole(UUID userId, int roleId) {
        jdbc.update("DELETE FROM public.user_roles WHERE user_id = ? AND role_id = ?", userId, roleId);
    }

    // ---------- Super Admin ----------

    public boolean isSuperAdmin(UUID userId) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
            SELECT EXISTS (SELECT 1 FROM public.user_roles ur
                           JOIN public.roles r ON r.role_id = ur.role_id
                           WHERE ur.user_id = ? AND r.name = 'SUPER_ADMIN')
            """, Boolean.class, userId));
    }

    public int countActiveSuperAdmins() {
        return countSuperAdmins("");
    }

    public int countOtherActiveSuperAdmins(UUID exceptUserId) {
        return countSuperAdmins(" AND u.user_id <> ?", exceptUserId);
    }

    private int countSuperAdmins(String extraCondition, Object... args) {
        Integer count = jdbc.queryForObject("""
            SELECT COUNT(*) FROM public.users u
            JOIN public.user_roles ur ON ur.user_id = u.user_id
            JOIN public.roles r ON r.role_id = ur.role_id
            WHERE r.name = 'SUPER_ADMIN' AND u.user_status = TRUE
            """ + extraCondition, Integer.class, args);
        return count == null ? 0 : count;
    }

    /** Makes two Super Admins who try to demote each other wait for each other. */
    public void lockSuperAdminRole() {
        jdbc.queryForList("SELECT 1 FROM public.roles WHERE name = 'SUPER_ADMIN' FOR UPDATE", Integer.class);
    }

    @Transactional
    public void grantSuperAdmin(UUID userId) {
        jdbc.update("""
            INSERT INTO public.user_roles (user_id, role_id)
            SELECT ?, role_id FROM public.roles WHERE name = 'SUPER_ADMIN'
            ON CONFLICT DO NOTHING
            """, userId);
        syncPortalAccess(userId);
    }

    /**
     * Keeps the old users.role column correct: anyone with at least one role is ADMIN
     * (may open the Admin Portal), everyone else is NORMAL_USER.
     */
    public void syncPortalAccess(UUID userId) {
        jdbc.update("""
            UPDATE public.users u
            SET role = (CASE WHEN EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = u.user_id)
                             THEN 'ADMIN' ELSE 'NORMAL_USER' END)::user_role,
                updated_at = NOW()
            WHERE u.user_id = ?
            """, userId);
    }
}
