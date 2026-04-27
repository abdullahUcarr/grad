package com.kartaca.service;

import com.kartaca.dto.TransactionDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KafkaProducerService {

    private static final String TOPIC_NAME = "transactions";

    private final KafkaTemplate<String, TransactionDTO> kafkaTemplate;

    public void sendMessage(TransactionDTO transaction) {
        kafkaTemplate.send(TOPIC_NAME, transaction.getUserId(), transaction);
    }
}