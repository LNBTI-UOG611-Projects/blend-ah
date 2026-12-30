package com.blendah.backend.config;

import com.blendah.backend.model.User;
import com.blendah.backend.repository.RbacRepository;
import com.blendah.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Creates the FIRST Super Admin from SUPER_ADMIN_EMAIL in backend/.env.
 *
 * The person registers a normal account first, so no password is ever stored in
 * a file. Once an active Super Admin exists this does nothing; more Super Admins
 * are added from the Admin Portal.
 */
@Component
public class SuperAdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SuperAdminBootstrap.class);

    private final RbacRepository rbac;
    private final UserRepository userRepository;
    private final String email;

    public SuperAdminBootstrap(RbacRepository rbac,
                               UserRepository userRepository,
                               @Value("${app.security.super-admin-email:}") String email) {
        this.rbac = rbac;
        this.userRepository = userRepository;
        this.email = email.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isEmpty()) {
            return;
        }
        try {
            if (rbac.countActiveSuperAdmins() > 0) {
                return;
            }
            Optional<User> user = userRepository.findByEmailIgnoreCase(email);
            if (user.isEmpty() || !Boolean.TRUE.equals(user.get().getUserStatus())) {
                log.warn("SUPER_ADMIN_EMAIL has no active account. Register it first, then restart the backend.");
                return;
            }
            rbac.grantSuperAdmin(user.get().getUserId());
            log.info("First Super Admin created from SUPER_ADMIN_EMAIL.");
        } catch (DataAccessException e) {
            log.error("Could not create the first Super Admin. Were the scripts in backend/database run?", e);
        }
    }
}
