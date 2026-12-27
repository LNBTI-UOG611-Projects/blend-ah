CREATE TABLE IF NOT EXISTS public.notification_records (
    notification_id UUID PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    body VARCHAR(1000) NOT NULL,
    target_type VARCHAR(30) NOT NULL,
    created_by UUID,
    total_devices INTEGER NOT NULL DEFAULT 0,
    successful_deliveries INTEGER NOT NULL DEFAULT 0,
    failed_deliveries INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_notification_target_type
        CHECK (target_type IN ('ALL_ACTIVE_USERS', 'SELECTED_USERS')),

    CONSTRAINT fk_notification_creator
        FOREIGN KEY (created_by)
        REFERENCES public.users(user_id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.notification_deliveries (
    delivery_id UUID PRIMARY KEY,
    notification_id UUID NOT NULL,
    device_id BIGINT,
    user_id UUID NOT NULL,
    installation_id UUID NOT NULL,
    device_platform VARCHAR(20) NOT NULL,
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    fcm_message_id VARCHAR(255),
    error_code VARCHAR(100),
    error_message VARCHAR(500),
    sent_at TIMESTAMPTZ,

    CONSTRAINT fk_delivery_notification
        FOREIGN KEY (notification_id)
        REFERENCES public.notification_records(notification_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_delivery_status
        CHECK (delivery_status IN ('PENDING', 'SENT', 'FAILED')),

    CONSTRAINT uq_notification_installation
        UNIQUE (notification_id, installation_id)
);

CREATE INDEX IF NOT EXISTS idx_notification_records_created
    ON public.notification_records(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notification_deliveries_notification
    ON public.notification_deliveries(notification_id);

CREATE INDEX IF NOT EXISTS idx_notification_deliveries_status
    ON public.notification_deliveries(delivery_status);