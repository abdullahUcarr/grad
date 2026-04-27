package com.kartaca.service;

import com.kartaca.dto.LocationCoordinatesDTO;
import com.kartaca.dto.TransactionDTO;
import com.kartaca.entity.TransactionEntity;
import com.kartaca.repository.TransactionRepository;
import com.kartaca.util.GeoDistanceUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FraudDetectionService {

    private final TransactionRepository transactionRepository;
    private final UserStateService userStateService;
    private final LocationResolutionService locationResolutionService;

    public String evaluate(TransactionDTO transaction) {
        List<String> violatedRules = getViolatedRules(transaction);
        return violatedRules.size() >= 2 ? "FRAUD" : "APPROVED";
    }

    public List<String> getViolatedRules(TransactionDTO transaction) {
        List<String> violatedRules = new ArrayList<>();

        if (isVelocityViolation(transaction)) {
            violatedRules.add("VELOCITY");
        }

        if (isAmountViolation(transaction)) {
            violatedRules.add("AMOUNT");
        }

        if (isLocationViolation(transaction)) {
            violatedRules.add("LOCATION");
        }

        return violatedRules;
    }

    private boolean isVelocityViolation(TransactionDTO transaction) {
        long oneMinuteAgo = transaction.getTimestamp() - 60_000L;

        List<TransactionEntity> lastMinuteTransactions =
                transactionRepository.findByUserIdAndTimestampBetween(
                        transaction.getUserId(),
                        oneMinuteAgo,
                        transaction.getTimestamp()
                );

        return lastMinuteTransactions.size() >= 5;
    }

    private boolean isAmountViolation(TransactionDTO transaction) {
        long twentyFourHoursAgo = transaction.getTimestamp() - 86_400_000L;

        List<TransactionEntity> transactionsLast24h =
                transactionRepository.findByUserIdAndTimestampBetween(
                        transaction.getUserId(),
                        twentyFourHoursAgo,
                        transaction.getTimestamp()
                );

        double avgAmount = transactionsLast24h.stream()
                .mapToDouble(TransactionEntity::getAmount)
                .average()
                .orElse(0.0);

        if (avgAmount == 0.0) {
            return false;
        }

        return transaction.getAmount() > avgAmount * 3;
    }

    private boolean isLocationViolation(TransactionDTO transaction) {
        Double lastLat = userStateService.getLastLatitude(transaction.getUserId());
        Double lastLon = userStateService.getLastLongitude(transaction.getUserId());
        Long lastTimestamp = userStateService.getLastTimestamp(transaction.getUserId());

        LocationCoordinatesDTO currentCoords = locationResolutionService.resolve(transaction.getLocation());

        if (lastLat == null || lastLon == null || lastTimestamp == null || currentCoords == null) {
            return false;
        }

        return GeoDistanceUtil.isImpossibleTravel(
                lastLat,
                lastLon,
                lastTimestamp,
                currentCoords.getLatitude(),
                currentCoords.getLongitude(),
                transaction.getTimestamp()
        );
    }
}