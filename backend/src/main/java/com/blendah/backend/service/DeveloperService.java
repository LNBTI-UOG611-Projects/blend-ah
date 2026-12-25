
package com.blendah.backend.service;

import com.blendah.backend.dto.DeveloperAdminResponse;
import com.blendah.backend.dto.DeveloperRegistrationRequest;
import com.blendah.backend.dto.DeveloperRegistrationResponse;
import com.blendah.backend.model.Developer;
import com.blendah.backend.model.User;
import com.blendah.backend.repository.DeveloperRepository;
import com.blendah.backend.repository.UserRepository;
import com.blendah.backend.dto.DeveloperProfileResponse;
import com.blendah.backend.dto.DeveloperProfileUpdateRequest;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class DeveloperService {

    private final DeveloperRepository developerRepository;
    private final UserRepository userRepository;

    public DeveloperService(
            DeveloperRepository developerRepository,
            UserRepository userRepository) {
        this.developerRepository = developerRepository;
        this.userRepository = userRepository;
    }

    // Register a new developer
    public DeveloperRegistrationResponse registerDeveloper(
            UUID userId,
            DeveloperRegistrationRequest request) {

        if (developerRepository.existsByUserId(userId)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "You have already registered as a developer."
            );
        }

        String developerType = request.developerType()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!developerType.equals("INDIVIDUAL")
                && !developerType.equals("COMPANY")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Developer type must be INDIVIDUAL or COMPANY."
            );
        }

        if (developerType.equals("COMPANY")) {
            if (request.organizationName() == null
                    || request.organizationName().isBlank()
                    || request.contactPersonName() == null
                    || request.contactPersonName().isBlank()) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Organization name and contact person name are required for companies."
                );
            }
        }

        Developer developer = new Developer();

        developer.setUserId(userId);
        developer.setDeveloperType(developerType);

        if (developerType.equals("COMPANY")) {
            developer.setOrganizationName(request.organizationName().trim());
            developer.setContactPersonName(request.contactPersonName().trim());
        } else {
            developer.setOrganizationName(null);
            developer.setContactPersonName(null);
        }

        developer.setContactNumber(request.contactNumber().trim());
        developer.setCountry(request.country().trim());
        developer.setAddress(request.address().trim());

        developer.setPortfolioUrl(
            request.portfolioUrl() == null
                || request.portfolioUrl().isBlank()
                ? null
                : request.portfolioUrl().trim()
        );

        developer.setDescription(request.description().trim());
        developer.setStatus("PENDING");

        Developer savedDeveloper = developerRepository.save(developer);
        return new DeveloperRegistrationResponse(
            savedDeveloper.getDeveloperId(),
            savedDeveloper.getDeveloperType(),
            savedDeveloper.getStatus(),
            savedDeveloper.getCreatedAt(),
            "Developer registration submitted successfully. Your application is pending admin review."
        );
    }

    // Get all developer registrations with optional status filter
    public List<DeveloperAdminResponse> getAllDevelopers(String status) {

        List<Developer> developers;

        if (status == null || status.isBlank()
                || status.equalsIgnoreCase("ALL")) {
            developers = developerRepository.findAllByOrderByCreatedAtDesc();
        } else {
            String normalizedStatus = status.trim().toUpperCase(Locale.ROOT);

            if (!List.of("PENDING", "APPROVED", "REJECTED")
                    .contains(normalizedStatus)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid developer status."
                );
            }

            developers = developerRepository
                    .findByStatusOrderByCreatedAtDesc(normalizedStatus);
        }

        return developers.stream()
                .map(this::toAdminResponse)
                .toList();
    }

    // Approve a pending developer registration
    public DeveloperAdminResponse approveDeveloper(
            UUID developerId,
            UUID adminId) {

        Developer developer = developerRepository.findById(developerId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Developer registration not found."
                ));

        if (!"PENDING".equals(developer.getStatus())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Only pending registrations can be approved."
            );
        }

        developer.setStatus("APPROVED");
        developer.setReviewedAt(OffsetDateTime.now());
        developer.setReviewedBy(adminId);
        developer.setRejectionReason(null);

        return toAdminResponse(developerRepository.save(developer));
    }

    // Reject a pending developer registration
    public DeveloperAdminResponse rejectDeveloper(
            UUID developerId,
            UUID adminId,
            String reason) {

        if (reason == null || reason.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Rejection reason is required."
            );
        }

        Developer developer = developerRepository.findById(developerId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Developer registration not found."
                ));

        if (!"PENDING".equals(developer.getStatus())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Only pending registrations can be rejected."
            );
        }

        developer.setStatus("REJECTED");
        developer.setReviewedAt(OffsetDateTime.now());
        developer.setReviewedBy(adminId);
        developer.setRejectionReason(reason.trim());

        return toAdminResponse(developerRepository.save(developer));
    }
    // Get the logged-in developer's own profile
public DeveloperProfileResponse getMyDeveloperProfile(UUID userId) {

    Developer developer = developerRepository.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Developer profile not found. Please register first."
            ));

    User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User account not found."
            ));


    return new DeveloperProfileResponse(
        developer.getDeveloperId(),
        developer.getUserId(),
        user.getFullName(),
        user.getEmail(),
        developer.getDeveloperType(),
        developer.getOrganizationName(),
        developer.getContactPersonName(),
        developer.getContactNumber(),
        developer.getCountry(),
        developer.getAddress(),
        developer.getPortfolioUrl(),
        developer.getDescription(),
        developer.getStatus(),
        developer.getRejectionReason(),
        developer.getCreatedAt(),
        developer.getReviewedAt()
    );
}
// Update the logged-in developer's own profile
public DeveloperProfileResponse updateMyDeveloperProfile(
        UUID userId,
        DeveloperProfileUpdateRequest request) {

    Developer developer = developerRepository.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Developer profile not found."
            ));

    String developerType = request.developerType()
            .trim()
            .toUpperCase(Locale.ROOT);

    if (!developerType.equals("INDIVIDUAL")
            && !developerType.equals("COMPANY")) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Developer type must be INDIVIDUAL or COMPANY."
        );
    }

    if (developerType.equals("COMPANY")) {
        if (request.organizationName() == null
                || request.organizationName().isBlank()
                || request.contactPersonName() == null
                || request.contactPersonName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Organization name and contact person name are required for companies."
            );
        }

        developer.setOrganizationName(request.organizationName().trim());
        developer.setContactPersonName(request.contactPersonName().trim());

    } else {
        developer.setOrganizationName(null);
        developer.setContactPersonName(null);
    }

    developer.setDeveloperType(developerType);
    developer.setContactNumber(request.contactNumber().trim());
    developer.setCountry(request.country().trim());
    developer.setAddress(request.address().trim());

    developer.setPortfolioUrl(
            request.portfolioUrl() == null
                    || request.portfolioUrl().isBlank()
                    ? null
                    : request.portfolioUrl().trim()
    );

    developer.setDescription(request.description().trim());

    Developer savedDeveloper = developerRepository.save(developer);

    return getMyDeveloperProfile(userId);
}

    // Convert Developer entity into admin response
    private DeveloperAdminResponse toAdminResponse(Developer developer) {

        User user = userRepository.findById(developer.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Developer user account not found."
                ));

        return new DeveloperAdminResponse(
            developer.getDeveloperId(),
            developer.getUserId(),
            user.getFullName(),
            user.getEmail(),
            developer.getDeveloperType(),
            developer.getOrganizationName(),
            developer.getContactPersonName(),
            developer.getContactNumber(),
            developer.getCountry(),
            developer.getAddress(),
            developer.getPortfolioUrl(),
            developer.getDescription(),
            developer.getStatus(),
            developer.getRejectionReason(),
            developer.getCreatedAt(),
            developer.getReviewedAt()
        );
    }
}
