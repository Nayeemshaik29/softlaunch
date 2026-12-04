package com.softlaunch.user.model;

public enum RelationshipIntent {
    LONG_TERM,
    LONG_TERM_OPEN_TO_SHORT,
    SHORT_TERM_OPEN_TO_LONG,
    SHORT_TERM,
    CASUAL_DATING,
    FRIENDS_WITH_BENEFITS,
    HOOKUP,
    ONE_NIGHT_STAND,
    NEW_FRIENDS,
    STILL_FIGURING_OUT,
    // added Dec 2026 (EnumCheckConstraints keeps the database rule in step)
    VIRTUAL,
    NON_MONOGAMY,
    ANYTHING_BUT_BORING
}