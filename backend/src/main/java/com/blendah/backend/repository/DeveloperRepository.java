package com.blendah.backend.repository;

import com.blendah.backend.model.Developer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DeveloperRepository extends JpaRepository<Developer, UUID> {

    Optional<Developer> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);

    List<Developer> findAllByOrderByCreatedAtDesc();

    List<Developer> findByStatusOrderByCreatedAtDesc(String status);
}