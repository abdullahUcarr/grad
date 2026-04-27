package com.kartaca.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuerySummaryResponse {
    private Long totalCount;
    private Long fraudCount;
    private Long approvedCount;
    private Double totalAmount;
    private Long uniqueUserCount;
    private Double averageAmount;
}