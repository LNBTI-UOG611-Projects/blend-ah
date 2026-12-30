package com.blendah.backend.repository;

import com.blendah.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.List;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmailIgnoreCase(String email);
    List<User> findByUserStatusTrueAndUserIdIn(List<UUID> userIds);
    List<User> findByUserStatusTrue();
    boolean existsByEmailIgnoreCase(String email);
}
