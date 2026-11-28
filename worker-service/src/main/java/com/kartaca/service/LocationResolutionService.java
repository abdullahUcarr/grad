package com.kartaca.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kartaca.dto.LocationCoordinatesDTO;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Duration;

@Service
public class LocationResolutionService {

    private final StringRedisTemplate redisTemplate;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public LocationResolutionService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    public LocationCoordinatesDTO resolve(String location) {
        if (location == null || location.isBlank()) {
            return null;
        }

        String cacheKey = buildCacheKey(location);

        String cachedValue = redisTemplate.opsForValue().get(cacheKey);
        if (cachedValue != null && cachedValue.contains(",")) {
            String[] parts = cachedValue.split(",");
            try {
                return new LocationCoordinatesDTO(
                        Double.parseDouble(parts[0]),
                        Double.parseDouble(parts[1])
                );
            } catch (NumberFormatException ignored) {
            }
        }

        LocationCoordinatesDTO resolved = resolveFromOpenApi(location);

        if (resolved != null) {
            redisTemplate.opsForValue().set(
                    cacheKey,
                    resolved.getLatitude() + "," + resolved.getLongitude(),
                    Duration.ofDays(7)
            );
        }

        return resolved;
    }

    private LocationCoordinatesDTO resolveFromOpenApi(String location) {
        try {
            // URI'yi tek seferde ve doğru şekilde encode ediyoruz. String URL verilirse
            // RestTemplate onu tekrar encode eder ("%20" -> "%2520") ve çok kelimeli
            // lokasyonlar (örn. "New York") çözümlenemez.
            URI url = UriComponentsBuilder
                    .fromUriString("https://nominatim.openstreetmap.org/search")
                    .queryParam("q", location.trim())
                    .queryParam("format", "json")
                    .queryParam("limit", 1)
                    .encode()
                    .build()
                    .toUri();

            System.out.println("Resolving location from API: " + location);
            System.out.println("Request URL: " + url);

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "kartaca-fraud-platform/1.0 (candidate@kartaca.com)");
            headers.set("Accept", "application/json");

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> responseEntity = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    entity,
                    String.class
            );

            String response = responseEntity.getBody();

            System.out.println("API response: " + response);

            if (response == null || response.isBlank()) {
                System.out.println("Location API returned empty response for: " + location);
                return null;
            }

            JsonNode root = objectMapper.readTree(response);
            if (!root.isArray() || root.isEmpty()) {
                System.out.println("Location API returned no results for: " + location);
                return null;
            }

            JsonNode first = root.get(0);
            double lat = Double.parseDouble(first.get("lat").asText());
            double lon = Double.parseDouble(first.get("lon").asText());

            System.out.println("Resolved coordinates for " + location + ": " + lat + ", " + lon);

            return new LocationCoordinatesDTO(lat, lon);
        } catch (Exception e) {
            System.out.println("Location resolution failed for: " + location);
            e.printStackTrace();
            return null;
        }
    }

    private String buildCacheKey(String location) {
        return "geo:" + location.trim().toLowerCase();
    }
}