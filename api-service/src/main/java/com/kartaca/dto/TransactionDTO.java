package com.kartaca.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDTO {

    private String transactionId;

    @NotBlank(message = "userId boş olamaz")
    private String userId;

    @NotNull(message = "amount boş olamaz")
    @Positive(message = "amount pozitif olmalıdır")
    private Double amount;

    @NotBlank(message = "location boş olamaz")
    private String location;

    private Long timestamp;
    private String status;
    private List<String> violatedRules;
}