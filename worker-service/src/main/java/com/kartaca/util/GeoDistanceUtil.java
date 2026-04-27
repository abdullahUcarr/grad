package com.kartaca.util;

public final class GeoDistanceUtil {

    private GeoDistanceUtil() {
    }

    public static double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final int earthRadiusKm = 6371;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2)
                * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return earthRadiusKm * c;
    }

    public static boolean isImpossibleTravel(double lat1,
                                             double lon1,
                                             Long previousTimestamp,
                                             double lat2,
                                             double lon2,
                                             Long currentTimestamp) {
        if (previousTimestamp == null || currentTimestamp == null) {
            return false;
        }

        if (currentTimestamp <= previousTimestamp) {
            return false;
        }

        double distanceKm = calculateDistanceKm(lat1, lon1, lat2, lon2);
        double hours = (currentTimestamp - previousTimestamp) / 1000.0 / 3600.0;

        if (hours <= 0) {
            return false;
        }

        double speedKmPerHour = distanceKm / hours;

        return speedKmPerHour > 900.0;
    }
}