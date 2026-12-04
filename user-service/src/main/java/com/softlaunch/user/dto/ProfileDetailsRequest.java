package com.softlaunch.user.dto;

import com.softlaunch.user.model.ProfileLimits;
import com.softlaunch.user.model.RelationshipIntent;
import com.softlaunch.user.model.Sexuality;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;

/** "My details": the facts other people's filters look at. Everything else on the profile stays as it is. */
public record ProfileDetailsRequest(
        @NotEmpty @Size(max = ProfileLimits.MAX_LOOKING_FOR) Set<RelationshipIntent> lookingFor,
        @Min(120) @Max(230) Integer heightCm,
        @NotNull @Size(max = ProfileLimits.MAX_LANGUAGES) Set<@NotBlank @Size(max = 40) String> languages,
        Sexuality sexuality,
        @NotNull Boolean couple) {
}
