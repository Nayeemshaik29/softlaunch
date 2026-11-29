package com.softlaunch.user.admin;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.util.UUID;

/**
 * Second factor for the admin dashboard: a 6-digit code from an authenticator app (TOTP, RFC 6238), on top of the
 * admin flag in the database. The shared secret lives only in .env (ADMIN_TOTP_SECRET, set by
 * scripts/admin-otp-setup.sh). No secret = the dashboard stays locked (fail closed).
 * A correct code opens the dashboard for 30 minutes; 5 wrong codes lock it for 15 minutes; a code works once.
 */
@Component
public class AdminOtp {

    private static final Logger log = LoggerFactory.getLogger(AdminOtp.class);
    static final Duration SESSION = Duration.ofMinutes(30);
    static final int MAX_TRIES = 5;
    static final Duration LOCK = Duration.ofMinutes(15);

    private final byte[] secret;
    private final StringRedisTemplate redis;
    private final Clock clock;

    @org.springframework.beans.factory.annotation.Autowired
    public AdminOtp(@Value("${softlaunch.admin.totp-secret:}") String base32, StringRedisTemplate redis) {
        this(base32, redis, Clock.systemUTC());
    }

    AdminOtp(String base32, StringRedisTemplate redis, Clock clock) {
        this.secret = base32 == null || base32.isBlank() ? null : base32Decode(base32);
        this.redis = redis;
        this.clock = clock;
        if (secret == null) log.warn("ADMIN_TOTP_SECRET not set: the admin dashboard is locked (run scripts/admin-otp-setup.sh)");
    }

    /** Throws 403 "admin_otp_required" unless this admin entered a valid code in the last 30 minutes. */
    public void requireRecentCode(UUID admin) {
        if (secret == null || !Boolean.TRUE.equals(redis.hasKey(sessionKey(admin)))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "admin_otp_required");
        }
    }

    /** Check a code; on success the dashboard opens for 30 minutes. */
    public void verify(UUID admin, String code) {
        if (secret == null) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Admin codes aren't set up on this server.");
        String tries = "admin:otp:tries:" + admin;
        Long n = redis.opsForValue().increment(tries);
        if (n != null && n == 1) redis.expire(tries, LOCK);
        if (n != null && n > MAX_TRIES) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many wrong codes. Try again in 15 minutes.");
        long step = clock.millis() / 30_000;
        String clean = code == null ? "" : code.replaceAll("\\s", "");
        for (long s = step - 1; s <= step + 1; s++) {   // allow ±30 s of phone clock drift
            if (MessageDigest.isEqual(totp(s).getBytes(), clean.getBytes())) {
                // each code works once (no replay within its window)
                if (!Boolean.TRUE.equals(redis.opsForValue().setIfAbsent("admin:otp:used:" + admin + ":" + s, "1", Duration.ofMinutes(2)))) break;
                redis.delete(tries);
                redis.opsForValue().set(sessionKey(admin), "1", SESSION);
                return;
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That code didn't work. Use the newest one from your authenticator app.");
    }

    public void signOut(UUID admin) {
        redis.delete(sessionKey(admin));
    }

    private static String sessionKey(UUID admin) {
        return "admin:otp:ok:" + admin;
    }

    String totp(long step) {
        try {
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(secret, "HmacSHA1"));
            byte[] h = mac.doFinal(ByteBuffer.allocate(8).putLong(step).array());
            int o = h[h.length - 1] & 0xf;
            int bin = ((h[o] & 0x7f) << 24) | ((h[o + 1] & 0xff) << 16) | ((h[o + 2] & 0xff) << 8) | (h[o + 3] & 0xff);
            return String.format("%06d", bin % 1_000_000);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    static byte[] base32Decode(String s) {
        String a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        String in = s.replace("=", "").replace(" ", "").toUpperCase();
        ByteBuffer out = ByteBuffer.allocate(in.length() * 5 / 8);
        int buf = 0, bits = 0;
        for (char c : in.toCharArray()) {
            int v = a.indexOf(c);
            if (v < 0) throw new IllegalArgumentException("ADMIN_TOTP_SECRET isn't valid base32");
            buf = (buf << 5) | v; bits += 5;
            if (bits >= 8) { out.put((byte) (buf >> (bits - 8))); bits -= 8; }
        }
        return java.util.Arrays.copyOf(out.array(), out.position());
    }
}
