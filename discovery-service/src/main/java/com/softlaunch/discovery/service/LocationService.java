package com.softlaunch.discovery.service;

import com.softlaunch.discovery.client.SwipedUsersClient;
import com.softlaunch.discovery.dto.LocationRequest;
import com.softlaunch.discovery.dto.NearbyUserResponse;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Metrics;
import org.springframework.data.geo.Point;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.domain.geo.GeoReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class LocationService {

    private static final int SEARCH_LIMIT = 1000;
    private static final String GEO_KEY = "geo:users";
    private static final int MAX_RESULTS = 50;
    private static final int MAX_CANDIDATES = 198;   // the feed filters these further (2 profile batches of 100, incl. me)

    private final StringRedisTemplate redis;
    private final SwipedUsersClient swipedUsersClient;
    private final FeedCache feedCache;

    public LocationService(StringRedisTemplate redis, SwipedUsersClient swipedUsersClient, FeedCache feedCache) {
        this.redis = redis;
        this.swipedUsersClient = swipedUsersClient;
        this.feedCache = feedCache;
    }

    /** Account deleted: off the map, so nobody's "nearby" or feed can find them again. Idempotent. */
    public void forget(UUID userId) {
        redis.opsForGeo().remove(GEO_KEY, userId.toString());
    }

    /**
     * Anti-trilateration: the exact GPS point is never stored. It is snapped to a ~1.1 km grid (2 decimals), so
     * someone faking their location from several spots can't work out where a person lives from the distances.
     */
    static double snap(double degrees) {
        return Math.round(degrees * 100) / 100.0;
    }

    public void updateLocation(UUID me, LocationRequest request) {
        redis.opsForGeo().add(GEO_KEY, new Point(snap(request.longitude()), snap(request.latitude())), me.toString());
        feedCache.evict(me);
    }
    public List<NearbyUserResponse> nearby(UUID me, int radiusKm) {
        return candidates(me, radiusKm).stream().limit(MAX_RESULTS).toList();
    }

    /** Nearest people I haven't swiped on, before any filters. */
    List<NearbyUserResponse> candidates(UUID me, int radiusKm) {
        requireLocation(me);
        Set<String> alreadySwiped = swipedUsersClient.swipedBy(me);

        GeoResults<RedisGeoCommands.GeoLocation<String>> results = redis.opsForGeo().search(
                GEO_KEY,
                GeoReference.fromMember(me.toString()),
                new Distance(radiusKm, Metrics.KILOMETERS),
                RedisGeoCommands.GeoSearchCommandArgs.newGeoSearchArgs()
                        .includeDistance()
                        .sortAscending()
                        .limit(SEARCH_LIMIT));

        if (results == null) {
            return List.of();
        }

        return results.getContent().stream()
                .filter(r -> !r.getContent().getName().equals(me.toString()))
                .filter(r -> !alreadySwiped.contains(r.getContent().getName()))
                .map(r -> new NearbyUserResponse(
                        UUID.fromString(r.getContent().getName()),
                        roundUpKm(r.getDistance().getValue())))
                .limit(MAX_CANDIDATES)
                .toList();
    }

    private void requireLocation(UUID me) {
        List<Point> positions = redis.opsForGeo().position(GEO_KEY, me.toString());
        if (positions == null || positions.isEmpty() || positions.get(0) == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Set your location first");
        }
    }

    private int roundUpKm(double km) {
        return Math.max(1, (int) Math.ceil(km));
    }
}