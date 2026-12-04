package com.softlaunch.user.dto;

import com.softlaunch.user.photo.PhotoLinks;

import com.softlaunch.user.model.*;
import com.softlaunch.user.service.ProfileCompletion;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public record MyProfileResponse(
        UUID userId,
        String displayName,
        boolean verified,
        Integer age,
        int completionPercent,
        String bio,
        String pronouns,
        Gender gender,
        Set<Gender> interestedIn,
        Integer heightCm,
        Set<RelationshipIntent> lookingFor,
        Set<Interest> interests,
        List<String> hangoutPlaces,
        List<PromptDto> prompts,
        Habit drinking,
        Habit smoking,
        Habit workout,
        String jobTitle,
        String company,
        String education,
        Set<String> languages,
        String city,
        Double latitude,
        Double longitude,
        List<String> photoUrls,
        List<PhotoLinks.PhotoRef> photos,
        Integer ageMin,
        Integer ageMax,
        Integer maxDistanceKm,
        Instant updatedAt,
        int percent,
        boolean privateMode,
        boolean veiledPhotos,
        com.softlaunch.user.model.Sexuality sexuality,
        boolean couple,
        com.softlaunch.user.model.DiscoverFilters filters) {
    public static MyProfileResponse from(Profile p, PhotoLinks photoLinks) {
        User user = p.getUser();
        return new MyProfileResponse(
                p.getUserId(),
                user.getDisplayName(),
                user.isVerified(),
                ageOf(user.getDateOfBirth()),
                ProfileCompletion.percent(p),      // ← NEW
                p.getBio(),
                p.getPronouns(),
                p.getGender(),
                Set.copyOf(p.getInterestedIn()),
                p.getHeightCm(),
                Set.copyOf(p.getLookingFor()),
                Set.copyOf(p.getInterests()),
                List.copyOf(p.getHangoutPlaces()),
                p.getPrompts().stream().map(PromptDto::from).toList(),
                p.getDrinking(),
                p.getSmoking(),
                p.getWorkout(),
                p.getJobTitle(),
                p.getCompany(),
                p.getEducation(),
                Set.copyOf(p.getLanguages()),
                p.getCity(),
                p.getLatitude(),
                p.getLongitude(),
                photoLinks.of(p.getPhotoKeys()),
                photoLinks.refs(p.getPhotoKeys()),
                p.getAgeMin(),
                p.getAgeMax(),
                p.getMaxDistanceKm(),
                p.getUpdatedAt(),
                ProfileCompletion.percent(p),
                p.isPrivateMode(),
                p.isVeiledPhotos(),
                p.getSexuality(),
                p.isCouple(),
                p.getFilters()
        );
    }

    static Integer ageOf(LocalDate dateOfBirth) {
        return dateOfBirth == null ? null : Period.between(dateOfBirth, LocalDate.now()).getYears();
    }
}