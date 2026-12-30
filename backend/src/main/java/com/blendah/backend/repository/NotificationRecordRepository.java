package com.blendah.backend.repository;

import com.blendah.backend.model.NotificationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface NotificationRecordRepository
        extends JpaRepository<NotificationRecord, UUID> {
}