package com.kartaca.service;

import com.kartaca.dto.FraudAlertDTO;
import com.kartaca.dto.TransactionDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AlertPublisherService {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishTransaction(TransactionDTO transaction) {
        messagingTemplate.convertAndSend("/topic/all-transactions", transaction);
    }

    public void publishFraudAlert(TransactionDTO transaction) {
        FraudAlertDTO alert = FraudAlertDTO.builder()
                .transactionId(transaction.getTransactionId())
                .userId(transaction.getUserId())
                .amount(transaction.getAmount())
                .location(transaction.getLocation())
                .timestamp(transaction.getTimestamp())
                .message("Şüpheli işlem tespit edildi")
                .violatedRules(transaction.getViolatedRules())
                .build();

        messagingTemplate.convertAndSend("/topic/frauds", alert);
    }
}