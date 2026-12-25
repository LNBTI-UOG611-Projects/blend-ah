
package com.blendah.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeveloperProfileUpdateRequest(

    @NotBlank(message = "Developer type is required")
    String developerType,

    @Size(max = 255, message = "Organization name is too long")
    String organizationName,

    @Size(max = 255, message = "Contact person name is too long")
    String contactPersonName,

    @NotBlank(message = "Contact number is required")
    @Size(max = 30, message = "Contact number is too long")
    String contactNumber,

    @NotBlank(message = "Country is required")
    @Size(max = 100, message = "Country name is too long")
    String country,

    @NotBlank(message = "Address is required")
    String address,

    @Size(max = 2048, message = "Portfolio URL is too long")
    String portfolioUrl,

    @NotBlank(message = "Description is required")
    String description
) {}
