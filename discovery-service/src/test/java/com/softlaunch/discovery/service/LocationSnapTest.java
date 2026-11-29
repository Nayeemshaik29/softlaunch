package com.softlaunch.discovery.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class LocationSnapTest {
    @Test
    void exactGpsIsNeverStoredOnlyAOneKilometreGridCell() {
        assertThat(LocationService.snap(17.406512)).isEqualTo(17.41);
        assertThat(LocationService.snap(78.477213)).isEqualTo(78.48);
        // two points ~300 m apart land in the same cell: distance can't reveal which one
        assertThat(LocationService.snap(17.4012)).isEqualTo(LocationService.snap(17.4038));
    }
}
