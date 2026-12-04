package com.softlaunch.discovery.dto;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public record FeedCard(
        UUID userId,
        String displayName,
        boolean verified,
        Integer age,
        int distanceKm,
        String bio,
        String city,
        Set<String> lookingFor,
        List<String> sharedInterests,
        List<String> photoUrls,
        List<String> reasons,
        int score,
        boolean veiled,
        List<String> mutualDesires,
        java.time.Instant crownedUntil,   // King of the Hill: shown first, with a crown, until then (null = not crowned)
        Boolean isNew,                    // joined in the last 7 days
        Boolean couple,
        Boolean online) {                 // filled in on every read (OnlineStatus), never cached as true

    /** A plain card (tests, and callers that don't care about the badges). */
    public FeedCard(UUID userId, String displayName, boolean verified, Integer age, int distanceKm, String bio, String city,
                    Set<String> lookingFor, List<String> sharedInterests, List<String> photoUrls, List<String> reasons,
                    int score, boolean veiled, List<String> mutualDesires) {
        this(userId, displayName, verified, age, distanceKm, bio, city, lookingFor, sharedInterests, photoUrls, reasons,
                score, veiled, mutualDesires, null, false, false, false);
    }

    public FeedCard crowned(java.time.Instant until) {
        return copy(photoUrls, veiled, until, online);
    }

    public FeedCard online(boolean now) {
        return copy(photoUrls, veiled, crownedUntil, now);
    }

    /** Veiled after this card was cached: the real links go, the app shows the blur. */
    public FeedCard withoutPhotos() {
        return copy(List.of(), true, crownedUntil, online);
    }

    private FeedCard copy(List<String> photos, boolean veil, java.time.Instant crown, Boolean isOnline) {
        return new FeedCard(userId, displayName, verified, age, distanceKm, bio, city, lookingFor, sharedInterests, photos,
                reasons, score, veil, mutualDesires, crown, isNew, couple, isOnline);
    }
}
