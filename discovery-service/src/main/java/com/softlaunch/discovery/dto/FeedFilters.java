package com.softlaunch.discovery.dto;

import java.util.Set;

/** The viewer's optional filters (user-service DiscoverFilters). Everything nullable: null / empty = don't care. */
public record FeedFilters(
        Boolean newOnly,
        Boolean verifiedOnly,
        Boolean withPhotos,
        String couples,   // ONLY, HIDE or null
        Integer heightMin,
        Integer heightMax,
        Set<String> lookingFor,
        Set<String> desires,
        Set<String> languages,
        Set<String> sexualities) {
}
