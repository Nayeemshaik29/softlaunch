package com.softlaunch.discovery.service;

import com.softlaunch.discovery.dto.FeedFilters;
import com.softlaunch.discovery.dto.FeedProfile;

import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.Collections;
import java.util.Set;
import java.util.stream.Collectors;

/** Applies the viewer's own Discover filters. Someone who left a detail empty doesn't pass a filter on that detail. */
final class FeedFilter {

    static final Duration NEW_FOR = Duration.ofDays(7);

    private FeedFilter() {
    }

    static boolean isNew(FeedProfile p) {
        return p.joinedAt() != null && p.joinedAt().isAfter(Instant.now().minus(NEW_FOR));
    }

    static boolean passes(FeedProfile me, FeedProfile them) {
        FeedFilters f = me.filters();
        if (f == null) return true;
        if (on(f.newOnly()) && !isNew(them)) return false;
        if (on(f.verifiedOnly()) && !them.verified()) return false;
        if (on(f.withPhotos()) && (them.photoUrls() == null || them.photoUrls().isEmpty())) return false;
        if ("ONLY".equals(f.couples()) && !on(them.couple())) return false;
        if ("HIDE".equals(f.couples()) && on(them.couple())) return false;
        if (f.heightMin() != null && (them.heightCm() == null || them.heightCm() < f.heightMin())) return false;
        if (f.heightMax() != null && (them.heightCm() == null || them.heightCm() > f.heightMax())) return false;
        if (set(f.lookingFor()) && !overlap(f.lookingFor(), them.lookingFor())) return false;
        // PRIVACY: compared with MUTUAL desires only. Filtering by something you haven't picked yourself would let
        // anyone look up what a stranger is into.
        if (set(f.desires()) && !overlap(f.desires(), FeedService.mutualDesires(me, them))) return false;
        if (set(f.languages()) && !overlap(lower(f.languages()), lower(them.languages()))) return false;
        return !set(f.sexualities()) || (them.sexuality() != null && f.sexualities().contains(them.sexuality()));
    }

    private static boolean on(Boolean b) {
        return Boolean.TRUE.equals(b);
    }

    private static boolean set(Collection<?> c) {
        return c != null && !c.isEmpty();
    }

    private static boolean overlap(Collection<String> a, Collection<String> b) {
        return b != null && !Collections.disjoint(a, b);
    }

    private static Set<String> lower(Set<String> in) {
        return in == null ? Set.of() : in.stream().map(s -> s.toLowerCase(java.util.Locale.ROOT)).collect(Collectors.toSet());
    }
}
