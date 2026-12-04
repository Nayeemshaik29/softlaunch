package com.softlaunch.discovery.service;

import com.softlaunch.discovery.dto.FeedFilters;
import com.softlaunch.discovery.dto.FeedProfile;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class FeedFilterTest {

    private static final Instant OLD = Instant.now().minus(Duration.ofDays(60));

    private static FeedProfile person(Set<String> desires, Integer height, Set<String> languages, String sexuality, boolean couple,
                                      Instant joined, FeedFilters filters) {
        return new FeedProfile(UUID.randomUUID(), "x", false, 30, null, null, "WOMAN", Set.of(), null, null, Set.of("VIRTUAL"), Set.of(),
                List.of(), false, false, desires, Set.of(), Set.of(), height, languages, sexuality, couple, joined, filters);
    }

    private static FeedProfile me(Set<String> desires, FeedFilters f) {
        return person(desires, null, Set.of(), null, false, OLD, f);
    }

    private static FeedFilters f(Boolean isNew, Boolean verified, Boolean photos, String couples, Integer min, Integer max,
                                 Set<String> looking, Set<String> desires, Set<String> langs, Set<String> sexualities) {
        return new FeedFilters(isNew, verified, photos, couples, min, max, looking, desires, langs, sexualities);
    }

    private final FeedProfile them = person(Set.of("INKED"), 170, Set.of("Telugu"), "BISEXUAL", false, OLD, null);

    private boolean passes(FeedFilters filters) {
        return FeedFilter.passes(me(Set.of("INKED"), filters), them);
    }

    @Test
    void noFiltersShowsEveryone() {
        assertThat(passes(null)).isTrue();
        assertThat(passes(f(null, null, null, null, null, null, null, null, null, null))).isTrue();
        assertThat(passes(f(false, false, false, null, null, null, Set.of(), Set.of(), Set.of(), Set.of()))).isTrue();
    }

    @Test
    void eachFilterKeepsAndDropsTheRightPeople() {
        assertThat(passes(f(true, null, null, null, null, null, null, null, null, null))).isFalse();        // joined long ago
        assertThat(passes(f(null, true, null, null, null, null, null, null, null, null))).isFalse();        // not verified
        assertThat(passes(f(null, null, true, null, null, null, null, null, null, null))).isFalse();        // no photos
        assertThat(passes(f(null, null, null, "ONLY", null, null, null, null, null, null))).isFalse();
        assertThat(passes(f(null, null, null, "HIDE", null, null, null, null, null, null))).isTrue();
        assertThat(passes(f(null, null, null, null, 165, 175, null, null, null, null))).isTrue();
        assertThat(passes(f(null, null, null, null, 171, null, null, null, null, null))).isFalse();
        assertThat(passes(f(null, null, null, null, null, 169, null, null, null, null))).isFalse();
        assertThat(passes(f(null, null, null, null, null, null, Set.of("VIRTUAL"), null, null, null))).isTrue();
        assertThat(passes(f(null, null, null, null, null, null, Set.of("LONG_TERM"), null, null, null))).isFalse();
        assertThat(passes(f(null, null, null, null, null, null, null, null, Set.of("telugu"), null))).isTrue();
        assertThat(passes(f(null, null, null, null, null, null, null, null, Set.of("Hindi"), null))).isFalse();
        assertThat(passes(f(null, null, null, null, null, null, null, null, null, Set.of("BISEXUAL")))).isTrue();
        assertThat(passes(f(null, null, null, null, null, null, null, null, null, Set.of("GAY")))).isFalse();
    }

    @Test
    void someoneWhoLeftADetailEmptyDoesNotPassAFilterOnIt() {
        FeedProfile blank = person(null, null, null, null, false, null, null);
        assertThat(FeedFilter.passes(me(Set.of(), f(null, null, null, null, 150, null, null, null, null, null)), blank)).isFalse();
        assertThat(FeedFilter.passes(me(Set.of(), f(null, null, null, null, null, null, null, null, Set.of("Hindi"), null)), blank)).isFalse();
        assertThat(FeedFilter.passes(me(Set.of(), f(true, null, null, null, null, null, null, null, null, null)), blank)).isFalse();
    }

    @Test
    void youCannotLookUpADesireYouHaveNotPickedYourself() {
        FeedFilters inked = f(null, null, null, null, null, null, null, Set.of("INKED"), null, null);
        assertThat(FeedFilter.passes(me(Set.of("INKED"), inked), them)).isTrue();
        assertThat(FeedFilter.passes(me(Set.of(), inked), them)).isFalse();
    }
}
