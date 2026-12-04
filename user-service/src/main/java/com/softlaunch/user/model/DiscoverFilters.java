package com.softlaunch.user.model;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Set;

/**
 * Optional Discover filters (PRIVATE, only narrow what I see). Empty set / null / false = "don't care".
 * anywhere and onlineOnly are sent by the app with each feed request; the rest is applied by discovery-service.
 */
public record DiscoverFilters(
        Boolean anywhere,
        Boolean onlineOnly,
        Boolean newOnly,
        Boolean verifiedOnly,
        Boolean withPhotos,
        Couples couples,
        @Min(120) @Max(230) Integer heightMin,
        @Min(120) @Max(230) Integer heightMax,
        @Size(max = 20) Set<RelationshipIntent> lookingFor,
        @Size(max = 10) Set<Desire> desires,
        @Size(max = 10) Set<@NotBlank @Size(max = 40) String> languages,
        @Size(max = 9) Set<Sexuality> sexualities) {

    public enum Couples { ONLY, HIDE }   // null = show both

    @com.fasterxml.jackson.annotation.JsonIgnore
    @AssertTrue(message = "heightMin must be less than or equal to heightMax")
    public boolean isHeightRangeValid() {
        return heightMin == null || heightMax == null || heightMin <= heightMax;
    }
}
