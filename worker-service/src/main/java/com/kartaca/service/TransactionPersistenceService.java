package com.kartaca.service;

import com.kartaca.dto.LocationCoordinatesDTO;
import com.kartaca.dto.TransactionDTO;
import com.kartaca.entity.TransactionEntity;
import com.kartaca.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionPersistenceService {

    private final TransactionRepository transactionRepository;
    private final UserStateService userStateService;
    private final LocationResolutionService locationResolutionService;

    public TransactionEntity save(TransactionDTO transaction, String status, List<String> violatedRules) {
        TransactionEntity entity = new TransactionEntity();
        entity.setTransactionId(transaction.getTransactionId());
        entity.setUserId(transaction.getUserId());
        entity.setAmount(transaction.getAmount());
        entity.setLocation(transaction.getLocation());
        entity.setTimestamp(transaction.getTimestamp());
        entity.setStatus(status);
        entity.setViolatedRules(String.join(",", violatedRules));

        TransactionEntity saved = transactionRepository.save(entity);

        LocationCoordinatesDTO coords = locationResolutionService.resolve(transaction.getLocation());

        if (coords != null) {
            userStateService.updateLastState(
                    transaction.getUserId(),
                    transaction.getLocation(),
                    transaction.getTimestamp(),
                    coords.getLatitude(),
                    coords.getLongitude()
            );
        } else {
            userStateService.updateLastState(
                    transaction.getUserId(),
                    transaction.getLocation(),
                    transaction.getTimestamp(),
                    null,
                    null
            );
        }

        return saved;
    }
}