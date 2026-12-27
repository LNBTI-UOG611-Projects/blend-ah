package com.blendah.backend.service;

import com.blendah.backend.security.AuthUser;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

/**
 * Resolves "who is calling" for Member 2 endpoints.
 *
 * The user comes from the verified login token (JwtAuthFilter already rejects
 * expired tokens and deactivated accounts). The old X-User-Id header is no
 * longer read, because anyone could fake it.
 */
@Service
public class CurrentUserService {

    public UUID requireActiveUserId(HttpServletRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AuthUser me) {
            return me.userId();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
    }
}
