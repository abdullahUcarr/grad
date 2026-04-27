package com.kartaca.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
public class TransactionDTO {
    private String transactionId;
    private String userId;
    private Double amount;
    private String location;
    private Long timestamp;
    private String status;
    private List<String> violatedRules;
}