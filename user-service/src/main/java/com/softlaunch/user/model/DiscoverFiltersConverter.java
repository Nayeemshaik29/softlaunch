package com.softlaunch.user.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/** Filters live in one text column as JSON: they are only ever read and written as a whole. */
@Converter
public class DiscoverFiltersConverter implements AttributeConverter<DiscoverFilters, String> {

    // a removed enum value or field must never stop someone's profile from loading
    private static final JsonMapper JSON = JsonMapper.builder()
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    @Override
    public String convertToDatabaseColumn(DiscoverFilters f) {
        return f == null ? null : JSON.writeValueAsString(f);
    }

    @Override
    public DiscoverFilters convertToEntityAttribute(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return JSON.readValue(json, DiscoverFilters.class);
        } catch (RuntimeException e) {
            return null;
        }
    }
}
