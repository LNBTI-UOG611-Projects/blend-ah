package com.blendah.backend.service;

import com.blendah.backend.dto.UpdateProfileRequest;
import com.blendah.backend.dto.UserResponse;
import com.blendah.backend.exception.ApiException;
import com.blendah.backend.model.User;
import com.blendah.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Objects;
import java.util.UUID;
import java.util.regex.Pattern;

/** The logged-in user's own profile: view, edit, upload photo. */
@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private static final Pattern IMAGE_URL_PATTERN =
            Pattern.compile("^https?://\\S+$", Pattern.CASE_INSENSITIVE);

    private static final long MAX_PHOTO_BYTES = 5L * 1024 * 1024; // 5 MB

    private final UserRepository userRepository;
    private final SupabaseStorageService storage;

    public UserService(UserRepository userRepository, SupabaseStorageService storage) {
        this.userRepository = userRepository;
        this.storage = storage;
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
        String oldImageUrl = user.getProfileImageUrl();
        user.setFullName(fullName);
        user.setProfileImageUrl(imageUrl);

        UserResponse saved = save(user);
        if (!Objects.equals(oldImageUrl, imageUrl)) {
            storage.deleteIfOurs(oldImageUrl); // clean up a photo we uploaded before
        }
        return saved;
    }

    /** Uploads a photo from the phone and makes it the profile photo. */
    public UserResponse updateProfilePhoto(UUID userId, MultipartFile file) {
        if (!storage.isConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Photo upload is not set up on the server yet.");
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a photo");
        }
        if (file.getSize() > MAX_PHOTO_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Photo must be 5 MB or smaller");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read the photo");
        }

        // Check the real file type from its first bytes, not the name the phone sent
        ImageType type = ImageType.detect(bytes);
        if (type == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Photo must be a JPEG, PNG or WebP image");
        }

        User user = findUser(userId);
        String oldImageUrl = user.getProfileImageUrl();

        String newUrl;
        try {
            newUrl = storage.uploadAvatar(userId, bytes, type.contentType, type.extension);
        } catch (RestClientException e) {
            log.warn("Profile photo upload failed: {}", e.getMessage());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not upload the photo. Please try again.");
        }

        user.setProfileImageUrl(newUrl);
        UserResponse saved = save(user);
        storage.deleteIfOurs(oldImageUrl);
        return saved;
    }

    User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private UserResponse save(User user) {
        try {
            return toResponse(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not save your profile. Please check the values.");
        }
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

    /** Image formats we accept, recognised by their first bytes. */
    private enum ImageType {
        JPEG("image/jpeg", "jpg"),
        PNG("image/png", "png"),
        WEBP("image/webp", "webp");

        final String contentType;
        final String extension;

        ImageType(String contentType, String extension) {
            this.contentType = contentType;
            this.extension = extension;
        }

        static ImageType detect(byte[] b) {
            if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
                return JPEG;
            }
            if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
                return PNG;
            }
            if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
                return WEBP;
            }
            return null;
        }
    }
}
