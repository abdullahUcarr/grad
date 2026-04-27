package com.kartaca.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class UserStateService {

    private final StringRedisTemplate redisTemplate;

    public void updateLastState(String userId,
                                String location,
                                Long timestamp,
                                Double latitude,
                                Double longitude) {
        String key = buildUserStateKey(userId);

        redisTemplate.opsForHash().put(key, "location", location);
        redisTemplate.opsForHash().put(key, "timestamp", String.valueOf(timestamp));
        redisTemplate.opsForHash().put(key, "latitude", String.valueOf(latitude));
        redisTemplate.opsForHash().put(key, "longitude", String.valueOf(longitude));

        redisTemplate.expire(key, Duration.ofDays(1));
    }

    public String getLastLocation(String userId) {
        Object value = redisTemplate.opsForHash().get(buildUserStateKey(userId), "location");
        return value != null ? value.toString() : null;
    }

    public Long getLastTimestamp(String userId) {
        Object value = redisTemplate.opsForHash().get(buildUserStateKey(userId), "timestamp");
        if (value == null) {
            return null;
        }

        try {
            return Long.parseLong(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public Double getLastLatitude(String userId) {
        Object value = redisTemplate.opsForHash().get(buildUserStateKey(userId), "latitude");
        if (value == null) {
            return null;
        }

        try {
            return Double.parseDouble(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public Double getLastLongitude(String userId) {
        Object value = redisTemplate.opsForHash().get(buildUserStateKey(userId), "longitude");
        if (value == null) {
            return null;
        }

        try {
            return Double.parseDouble(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String buildUserStateKey(String userId) {
        return "user:" + userId + ":state";
    }
}