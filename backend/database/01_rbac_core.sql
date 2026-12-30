-- Member 1 - RBAC core. Run once in the Supabase SQL Editor.
-- Only ADDS new tables. If any table already exists it stops and changes nothing.
BEGIN;

CREATE TABLE public.permissions (
    permission_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code           VARCHAR(60)  NOT NULL UNIQUE,
    name           VARCHAR(100) NOT NULL,
    group_name     VARCHAR(60)  NOT NULL
);

CREATE TABLE public.roles (
    role_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name         VARCHAR(60)  NOT NULL,
    description  VARCHAR(255) NOT NULL DEFAULT '',
    is_system    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX roles_name_key ON public.roles (LOWER(name));

CREATE TABLE public.role_permissions (
    role_id        INTEGER NOT NULL REFERENCES public.roles (role_id) ON DELETE CASCADE,
    permission_id  INTEGER NOT NULL REFERENCES public.permissions (permission_id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- One user can have many roles. A role in use cannot be deleted.
CREATE TABLE public.user_roles (
    user_id      UUID    NOT NULL REFERENCES public.users (user_id) ON DELETE CASCADE,
    role_id      INTEGER NOT NULL REFERENCES public.roles (role_id),
    assigned_by  UUID    REFERENCES public.users (user_id) ON DELETE SET NULL,
    assigned_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);
CREATE INDEX user_roles_role_id_idx ON public.user_roles (role_id);

INSERT INTO public.permissions (code, name, group_name) VALUES
    ('users.view',             'View users',                         'User Management'),
    ('users.manage_status',    'Activate and deactivate users',      'User Management'),
    ('miniapps.view',          'View mini-apps',                     'Mini-App Management'),
    ('miniapps.create',        'Add mini-apps',                      'Mini-App Management'),
    ('miniapps.update',        'Edit mini-apps',                     'Mini-App Management'),
    ('miniapps.manage_status', 'Publish and deactivate mini-apps',   'Mini-App Management'),
    ('roles.view',             'View roles and permissions',         'Role Management'),
    ('roles.manage',           'Create, edit and delete roles',      'Role Management'),
    ('roles.assign',           'Assign roles to users',              'Role Management'),
    ('audit.view',             'View audit logs',                    'Security'),
    ('sessions.view',          'View login sessions',                'Security'),
    ('sessions.revoke',        'End login sessions',                 'Security');

-- Supabase also publishes tables through its own web API. RLS with no policies
-- blocks that route; our backend connects as the table owner, so it still works.
ALTER TABLE public.permissions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles       ENABLE ROW LEVEL SECURITY;

COMMIT;
