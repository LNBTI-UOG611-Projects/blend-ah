package com.blendah.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeveloperRejectRequest(

    @NotBlank(message = "Rejection reason is required")
    @Size(max = 1000, message = "Rejection reason is too long")
    String reason

) {}
