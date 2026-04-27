package com.kartaca.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FraudAlertDTO {
    private String transactionId;
    private String userId;
    private Double amount;
    private String location;
    private Long timestamp;
    private String message;
    private List<String> violatedRules;
}