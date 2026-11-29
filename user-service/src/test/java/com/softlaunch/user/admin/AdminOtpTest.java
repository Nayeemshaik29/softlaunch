package com.softlaunch.user.admin;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.web.server.ResponseStatusException;

import java.time.*;
import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AdminOtpTest {
    // RFC 6238 test secret "12345678901234567890" in base32
    static final String SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
    final Map<String, String> kv = new HashMap<>();
    final StringRedisTemplate redis = mock(StringRedisTemplate.class);
    final UUID me = UUID.randomUUID();
    AdminOtp otp;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        ValueOperations<String, String> v = mock(ValueOperations.class);
        when(redis.opsForValue()).thenReturn(v);
        when(redis.hasKey(anyString())).thenAnswer(i -> kv.containsKey(i.<String>getArgument(0)));
        when(v.increment(anyString())).thenAnswer(i -> { long n = Long.parseLong(kv.getOrDefault(i.getArgument(0), "0")) + 1; kv.put(i.getArgument(0), "" + n); return n; });
        when(v.setIfAbsent(anyString(), anyString(), any(Duration.class))).thenAnswer(i -> kv.putIfAbsent(i.getArgument(0), i.getArgument(1)) == null);
        doAnswer(i -> kv.put(i.getArgument(0), i.getArgument(1))).when(v).set(anyString(), anyString(), any(Duration.class));
        when(redis.delete(anyString())).thenAnswer(i -> kv.remove(i.<String>getArgument(0)) != null);
        otp = new AdminOtp(SECRET, redis, Clock.fixed(Instant.ofEpochSecond(59), ZoneOffset.UTC));
    }

    @Test
    void matchesTheRfc6238TestVector() {
        assertThat(otp.totp(1)).isEqualTo("287082");   // RFC 6238 SHA1 vector at T=59s
    }

    @Test
    void dashboardStaysLockedUntilACorrectCode() {
        assertThatThrownBy(() -> otp.requireRecentCode(me)).hasMessageContaining("admin_otp_required");
        otp.verify(me, "287 082");
        otp.requireRecentCode(me);   // open now
    }

    @Test
    void aCodeWorksOnlyOnceAndWrongCodesLockOut() {
        otp.verify(me, "287082");
        assertThatThrownBy(() -> otp.verify(me, "287082")).isInstanceOf(ResponseStatusException.class);   // replay
        for (int i = 0; i < 4; i++) assertThatThrownBy(() -> otp.verify(me, "000000")).hasMessageContaining("didn't work");
        assertThatThrownBy(() -> otp.verify(me, "000000")).hasMessageContaining("Too many");
    }

    @Test
    void noSecretMeansLocked() {
        AdminOtp none = new AdminOtp("", redis, Clock.systemUTC());
        assertThatThrownBy(() -> none.requireRecentCode(me)).hasMessageContaining("admin_otp_required");
    }
}
