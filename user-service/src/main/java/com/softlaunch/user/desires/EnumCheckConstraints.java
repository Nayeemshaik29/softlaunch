package com.softlaunch.user.desires;

import com.softlaunch.user.model.Desire;
import com.softlaunch.user.model.RelationshipIntent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.stream.Collectors;

/**
 * Hibernate wrote a CHECK constraint listing the allowed values when a table was first created, and
 * "ddl-auto: update" never changes it again. So new enum values would be refused by the database.
 * On startup we rebuild those constraints from the enums. Idempotent; values come from our own enum, not input.
 */
@Component
public class EnumCheckConstraints {

    private static final Logger log = LoggerFactory.getLogger(EnumCheckConstraints.class);
    private final JdbcTemplate jdbc;

    public EnumCheckConstraints(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void sync() {
        sync("profile_desires", "desire", Desire.values());
        sync("profile_looking_for", "intent", RelationshipIntent.values());
    }

    private void sync(String table, String column, Enum<?>[] values) {
        String name = table + "_" + column + "_check";
        String allowed = Arrays.stream(values).map(v -> "'" + v.name() + "'").collect(Collectors.joining(","));
        try {   // one statement, so the table is never without its rule
            jdbc.execute("ALTER TABLE " + table + " DROP CONSTRAINT IF EXISTS " + name
                    + ", ADD CONSTRAINT " + name + " CHECK (" + column + " IN (" + allowed + "))");
        } catch (RuntimeException e) {
            log.warn("Couldn't refresh {}: {}", name, e.getClass().getSimpleName());
        }
    }
}
