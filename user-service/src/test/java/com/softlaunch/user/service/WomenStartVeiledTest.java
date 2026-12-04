package com.softlaunch.user.service;

import com.softlaunch.user.dto.ProfileRequest;
import com.softlaunch.user.model.Gender;
import com.softlaunch.user.model.Profile;
import com.softlaunch.user.model.RelationshipIntent;
import com.softlaunch.user.model.User;
import com.softlaunch.user.photo.PhotoLinks;
import com.softlaunch.user.privacy.MatchChecker;
import com.softlaunch.user.privacy.PrivacyService;
import com.softlaunch.user.repository.ProfileRepository;
import com.softlaunch.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.time.LocalDate;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** A woman's photos start blurred; saving her profile again never overrides her own later choice. */
class WomenStartVeiledTest {

    private final ProfileRepository profiles = mock(ProfileRepository.class);
    private final PrivacyService privacy = mock(PrivacyService.class);
    private final PhotoLinks links = keys -> keys;
    private final ProfileService service = new ProfileService(profiles, mock(UserRepository.class),
            mock(ApplicationEventPublisher.class), links, mock(MatchChecker.class), privacy);
    private final UUID id = UUID.randomUUID();
    private final Profile profile = new Profile(new User("a@test.com", "hash", "A", LocalDate.of(1998, 5, 10)));

    private void save(Gender gender) {
        when(profiles.findById(id)).thenReturn(Optional.of(profile));
        when(profiles.save(any())).thenAnswer(i -> i.getArgument(0));
        service.upsertMyProfile(id, new ProfileRequest(null, null, gender, Set.of(Gender.MAN), null,
                Set.of(RelationshipIntent.VIRTUAL), null, null, null, null, null, null, null, null, null, null,
                "Vijayawada", null, null, null, null, null));
    }

    @Test
    void firstSaveAsAWomanVeilsAndLaterSavesLeaveItAlone() {
        save(Gender.WOMAN);
        verify(privacy).veilByDefault(profile);
        save(Gender.WOMAN);
        verify(privacy, times(1)).veilByDefault(any());
    }

    @Test
    void menAreNotVeiledByDefault() {
        save(Gender.MAN);
        verify(privacy, never()).veilByDefault(any());
    }
}
