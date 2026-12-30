-- Member 1 - protected system roles. Run once, after 01_rbac_core.sql.
BEGIN;

INSERT INTO public.roles (name, description, is_system) VALUES
    ('SUPER_ADMIN', 'Full access. Only a Super Admin can give or remove this role.', TRUE),
    ('ADMIN',       'Manages users and mini-apps.',                                  TRUE);

-- Super Admin: every permission
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM public.roles r CROSS JOIN public.permissions p
WHERE r.name = 'SUPER_ADMIN';

-- Admin: day-to-day work, but no role assignment, audit logs or sessions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM public.roles r JOIN public.permissions p
  ON p.code IN ('users.view', 'users.manage_status', 'miniapps.view', 'miniapps.create',
                'miniapps.update', 'miniapps.manage_status', 'roles.view')
WHERE r.name = 'ADMIN';

-- Existing administrators keep working: give them the ADMIN role
INSERT INTO public.user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM public.users u CROSS JOIN public.roles r
WHERE u.role = 'ADMIN' AND r.name = 'ADMIN'
  AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = u.user_id);

COMMIT;

