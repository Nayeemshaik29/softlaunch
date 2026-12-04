package com.softlaunch.verification.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;

/** Fingerprint of the provider's person-id. HMAC with a secret pepper, so ids can't be guessed back from the DB. */
@Component
public class SubjectHasher {

    private final SecretKeySpec key;

    public SubjectHasher(@Value("${softlaunch.kyc.subject-pepper}") String pepper,
                         @Value("${softlaunch.production:false}") boolean production) {
        if (production && (pepper.isBlank() || pepper.startsWith("dev-only"))) {
            throw new IllegalStateException("Set KYC_SUBJECT_PEPPER on the production server (a long random value, never change it later)");
        }
        this.key = new SecretKeySpec(pepper.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    public String hash(String subjectId) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(key);
            return HexFormat.of().formatHex(mac.doFinal(subjectId.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
