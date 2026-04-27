package com.kartaca.service;

import com.kartaca.dto.TransactionDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransactionIngestionService {

    private final KafkaProducerService kafkaProducerService;
    public TransactionDTO ingest(TransactionDTO transaction) {
        if (transaction.getTransactionId() == null || transaction.getTransactionId().isBlank()) {
            transaction.setTransactionId(UUID.randomUUID().toString());
        }

        transaction.setTimestamp(System.currentTimeMillis());

        kafkaProducerService.sendMessage(transaction);
        return transaction;
    }
}