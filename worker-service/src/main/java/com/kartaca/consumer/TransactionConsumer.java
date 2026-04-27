package com.kartaca.consumer;

import com.kartaca.dto.TransactionDTO;
import com.kartaca.service.AlertPublisherService;
import com.kartaca.service.FraudDetectionService;
import com.kartaca.service.TransactionPersistenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionConsumer {

    private final FraudDetectionService fraudDetectionService;
    private final TransactionPersistenceService transactionPersistenceService;
    private final AlertPublisherService alertPublisherService;

    @KafkaListener(topics = "transactions", groupId = "fraud-detection-group")
    public void consume(TransactionDTO transactionDto) {
        List<String> violatedRules = fraudDetectionService.getViolatedRules(transactionDto);
        String status = violatedRules.size() >= 2 ? "FRAUD" : "APPROVED";

        transactionDto.setStatus(status);
        transactionDto.setViolatedRules(violatedRules);

        transactionPersistenceService.save(transactionDto, status, violatedRules);

        alertPublisherService.publishTransaction(transactionDto);

        if ("FRAUD".equals(status)) {
            alertPublisherService.publishFraudAlert(transactionDto);
        }
    }
}