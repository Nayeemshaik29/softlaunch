package com.softlaunch.user.dto;

import com.softlaunch.user.photo.PhotoLinks;

import com.softlaunch.user.model.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public record PublicProfileResponse(
        UUID userId,
        String displayName,
        boolean verified,
        Integer age,
        String bio,
        String pronouns,
        Gender gender,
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
        List<String> photoUrls,
        boolean veiled,   // true = the photos are blurred copies (they haven't liked the viewer yet)
        com.softlaunch.user.model.Sexuality sexuality,
        boolean couple
) {
    public static PublicProfileResponse from(Profile p, PhotoLinks photoLinks, boolean veil) {
        User user = p.getUser();
        return new PublicProfileResponse(
                p.getUserId(),
                user.getDisplayName(),
                user.isVerified(),
                MyProfileResponse.ageOf(user.getDateOfBirth()),
                p.getBio(),
                p.getPronouns(),
                p.getGender(),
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
                veil ? photoLinks.veiledOf(p.getPhotoKeys()) : photoLinks.of(p.getPhotoKeys()),
                veil,
                p.getSexuality(),
                p.isCouple()
        );
    }
}