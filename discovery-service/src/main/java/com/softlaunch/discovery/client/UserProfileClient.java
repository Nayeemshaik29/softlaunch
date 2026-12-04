package com.softlaunch.discovery.client;

import com.softlaunch.discovery.dto.FeedProfile;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.UUID;

@FeignClient(name = "user-service")
public interface UserProfileClient {

    @PostMapping("/internal/users/profiles")
    List<FeedProfile> getProfiles(@RequestBody List<UUID> userIds);

    /** Real photo links of veiled people. Only ask for people who LIKED the viewer. */
    @PostMapping("/internal/users/profiles/photos")
    java.util.Map<java.util.UUID, List<String>> getPhotos(@RequestBody List<java.util.UUID> userIds);
}