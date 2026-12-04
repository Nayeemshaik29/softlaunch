package com.softlaunch.discovery.service;

import com.softlaunch.discovery.dto.FeedCard;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Who has the app open right now (chat-service keeps "presence:{id}" alive). Read on every request, never cached.
 * People in Private Mode always look offline, as they do in chat.
 */
@Component
public class OnlineStatus {

    private static final Logger log = LoggerFactory.getLogger(OnlineStatus.class);

    private final StringRedisTemplate redis;

    public OnlineStatus(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public List<FeedCard> apply(List<FeedCard> feed, boolean onlineOnly) {
        if (feed.isEmpty()) return feed;
        List<FeedCard> out = new ArrayList<>(feed.size());
        try {
            List<Object> present = redis.executePipelined((RedisCallback<Object>) c -> {
                feed.forEach(f -> c.keyCommands().exists(("presence:" + f.userId()).getBytes(StandardCharsets.UTF_8)));
                return null;
            });
            Map<Object, Boolean> hidden = redis.opsForSet().isMember(PrivateModeFilter.KEY, feed.stream().map(f -> f.userId().toString()).toArray());
            for (int i = 0; i < feed.size(); i++) {
                FeedCard card = feed.get(i);
                boolean isHidden = hidden == null || Boolean.TRUE.equals(hidden.get(card.userId().toString()));
                boolean online = !isHidden && (Boolean.TRUE.equals(present.get(i)) || (present.get(i) instanceof Number n && n.longValue() > 0));
                if (online || !onlineOnly) out.add(card.online(online));
            }
            return out;
        } catch (RuntimeException e) {
            log.warn("Online status unavailable ({})", e.getClass().getSimpleName());
            return onlineOnly ? List.of() : feed;
        }
    }
}
