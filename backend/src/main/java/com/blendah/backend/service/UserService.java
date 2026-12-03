package com.blendah.backend.service;

import com.blendah.backend.dto.UpdateProfileRequest;
import com.blendah.backend.dto.UserResponse;
import com.blendah.backend.exception.ApiException;
import com.blendah.backend.model.User;
import com.blendah.backend.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.regex.Pattern;

/** The logged-in user's own profile: view and edit. */
@Service
public class UserService {

    private static final Pattern IMAGE_URL_PATTERN =
            Pattern.compile("^https?://\\S+$", Pattern.CASE_INSENSITIVE);

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse getProfile(UUID userId) {
        return toResponse(findUser(userId));
    }

    /** Updates only the full name and profile image URL. */
    public UserResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        String fullName = request.fullName() == null ? "" : request.fullName().trim();
        if (fullName.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Full name is required");
        }
        if (fullName.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Full name is too long");
        }

        // Empty text means "remove my photo"
        String imageUrl = request.profileImageUrl() == null ? null : request.profileImageUrl().trim();
        if (imageUrl != null && imageUrl.isEmpty()) {
            imageUrl = null;
        }
        if (imageUrl != null) {
            if (imageUrl.length() > 500) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Profile image URL is too long");
            }
            if (!IMAGE_URL_PATTERN.matcher(imageUrl).matches()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Profile image URL must start with http:// or https://");
            }
        }

        User user = findUser(userId);
        user.setFullName(fullName);
        user.setProfileImageUrl(imageUrl);

        try {
            return toResponse(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not save your profile. Please check the values.");
        }
    }

    User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    static UserResponse toResponse(User user) {
        return new UserResponse(
            user.getUserId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole().name(),
            user.getProfileImageUrl(),
            user.getCreatedAt()
        );
    }
}
