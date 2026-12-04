package com.softlaunch.user.service;

import com.softlaunch.user.dto.MyProfileResponse;
import com.softlaunch.user.dto.ProfileRequest;
import com.softlaunch.user.dto.PromptDto;
import com.softlaunch.user.dto.PublicProfileResponse;
import com.softlaunch.user.event.ProfileUpdatedEvent;
import com.softlaunch.user.exception.ProfileNotFoundException;
import com.softlaunch.user.exception.UserNotFoundException;
import com.softlaunch.user.model.Profile;
import com.softlaunch.user.model.User;
import com.softlaunch.user.photo.PhotoLinks;
import com.softlaunch.user.repository.ProfileRepository;
import com.softlaunch.user.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.UUID;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final PhotoLinks photoLinks;
    private final com.softlaunch.user.privacy.MatchChecker matchChecker;
    private final com.softlaunch.user.privacy.PrivacyService privacy;
    public ProfileService(ProfileRepository profileRepository, UserRepository userRepository, ApplicationEventPublisher eventPublisher,
                          PhotoLinks photoLinks, com.softlaunch.user.privacy.MatchChecker matchChecker,
                          com.softlaunch.user.privacy.PrivacyService privacy) {
        this.privacy = privacy;
        this.matchChecker = matchChecker;
        this.photoLinks = photoLinks;
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public MyProfileResponse getMyProfile(UUID userId) {
        return profileRepository.findById(userId)
                .map(p -> MyProfileResponse.from(p, photoLinks))
                .orElseThrow(() -> new ProfileNotFoundException(userId));
    }

    /** Filters screen: age range, distance, who to show. Feeds are rebuilt (profile.updated evicts my cached feed). */
    @Transactional
    public MyProfileResponse updatePreferences(UUID userId, com.softlaunch.user.dto.PreferencesRequest request) {
        Profile profile = profileRepository.findById(userId).orElseThrow(() -> new ProfileNotFoundException(userId));
        profile.setAgeMin(request.ageMin());
        profile.setAgeMax(request.ageMax());
        profile.setMaxDistanceKm(request.maxDistanceKm());
        replace(profile.getInterestedIn(), request.interestedIn());
        if (request.filters() != null) profile.setFilters(request.filters());
        profile.touch();
        eventPublisher.publishEvent(com.softlaunch.user.event.ProfileUpdatedEvent.of(userId));
        return MyProfileResponse.from(profile, photoLinks);
    }

    /** "My details" screen: looking for, height, languages, orientation, couple. */
    @Transactional
    public MyProfileResponse updateDetails(UUID userId, com.softlaunch.user.dto.ProfileDetailsRequest request) {
        Profile profile = profileRepository.findById(userId).orElseThrow(() -> new ProfileNotFoundException(userId));
        replace(profile.getLookingFor(), request.lookingFor());
        replace(profile.getLanguages(), request.languages());
        profile.setHeightCm(request.heightCm());
        profile.setSexuality(request.sexuality());
        profile.setCouple(request.couple());
        profile.touch();
        eventPublisher.publishEvent(ProfileUpdatedEvent.of(userId));
        return MyProfileResponse.from(profile, photoLinks);
    }

    private static boolean isWoman(Profile p) {
        return p.getGender() == com.softlaunch.user.model.Gender.WOMAN || p.getGender() == com.softlaunch.user.model.Gender.FEMALE;
    }

    @Transactional
    public MyProfileResponse upsertMyProfile(UUID userId, ProfileRequest request) {
        Profile profile = profileRepository.findById(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new UserNotFoundException(userId));
                    return new Profile(user);
                });

        boolean wasWoman = isWoman(profile);
        apply(profile, request);
        profile.touch();
        profile = profileRepository.save(profile);
        if (isWoman(profile) && !wasWoman) privacy.veilByDefault(profile);   // only the first time, so her own choice later sticks
        MyProfileResponse response = MyProfileResponse.from(profile, photoLinks);
        eventPublisher.publishEvent(ProfileUpdatedEvent.of(userId));   // sent AFTER_COMMIT -> discovery evicts feed caches
        return response;
    }

    private void apply(Profile p, ProfileRequest r) {
        p.setBio(r.bio());
        p.setPronouns(r.pronouns());
        p.setGender(r.gender());
        p.setHeightCm(r.heightCm());
        p.setDrinking(r.drinking());
        p.setSmoking(r.smoking());
        p.setWorkout(r.workout());
        p.setJobTitle(r.jobTitle());
        p.setCompany(r.company());
        p.setEducation(r.education());
        p.setCity(r.city());
        p.setLatitude(r.latitude());
        p.setLongitude(r.longitude());
        p.setAgeMin(r.ageMin());
        p.setAgeMax(r.ageMax());
        p.setMaxDistanceKm(r.maxDistanceKm());

        replace(p.getInterestedIn(), r.interestedIn());
        replace(p.getLookingFor(), r.lookingFor());
        replace(p.getInterests(), r.interests());
        replace(p.getHangoutPlaces(), r.hangoutPlaces());
        replace(p.getLanguages(), r.languages());

        p.getPrompts().clear();
        if (r.prompts() != null) {
            r.prompts().stream().map(PromptDto::toEntity).forEach(p.getPrompts()::add);
        }
    }

    private static <T> void replace(Collection<T> target, Collection<T> source) {
        target.clear();
        if (source != null) {
            target.addAll(source);
        }
    }
    /** Veiled photos stay blurred unless the viewer is the owner, a match, or someone the owner liked (checked with match-service, fails closed). */
    @Transactional(readOnly = true)
    public PublicProfileResponse getPublicProfile(UUID userId, UUID viewerId) {
        Profile p = profileRepository.findById(userId).orElseThrow(() -> new ProfileNotFoundException(userId));
        boolean veil = p.isVeiledPhotos() && !userId.equals(viewerId) && (viewerId == null || !matchChecker.maySeeRealPhotos(viewerId, userId));
        return PublicProfileResponse.from(p, photoLinks, veil);
    }
}