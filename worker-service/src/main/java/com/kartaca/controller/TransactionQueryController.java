package com.kartaca.controller;

import com.kartaca.dto.QuerySummaryResponse;
import com.kartaca.entity.TransactionEntity;
import com.kartaca.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/queries")
@CrossOrigin("*")
@RequiredArgsConstructor
public class TransactionQueryController {

    private final TransactionRepository transactionRepository;

    @GetMapping("/transactions")
    public Page<TransactionEntity> getAllTransactions(
            @RequestParam Long startTime,
            @RequestParam Long endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        return transactionRepository.findByTimestampBetweenOrderByTimestampDesc(startTime, endTime, pageable);
    }

    @GetMapping("/transactions/summary")
    public QuerySummaryResponse getAllTransactionsSummary(
            @RequestParam Long startTime,
            @RequestParam Long endTime) {

        List<TransactionEntity> transactions =
                transactionRepository.findByTimestampBetween(startTime, endTime);

        return buildSummary(transactions);
    }

    @GetMapping("/user/{userId}")
    public Page<TransactionEntity> getUserHistory(
            @PathVariable String userId,
            @RequestParam Long startTime,
            @RequestParam Long endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        return transactionRepository.findByUserIdAndTimestampBetweenOrderByTimestampDesc(
                userId, startTime, endTime, pageable
        );
    }

    @GetMapping("/user/{userId}/summary")
    public QuerySummaryResponse getUserHistorySummary(
            @PathVariable String userId,
            @RequestParam Long startTime,
            @RequestParam Long endTime) {

        List<TransactionEntity> transactions =
                transactionRepository.findByUserIdAndTimestampBetween(userId, startTime, endTime);

        return buildSummary(transactions);
    }

    @GetMapping("/frauds")
    public Page<TransactionEntity> getFraudsByTimeRange(
            @RequestParam Long startTime,
            @RequestParam Long endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        return transactionRepository.findByStatusAndTimestampBetween(
                "FRAUD", startTime, endTime, pageable
        );
    }

    @GetMapping("/frauds/summary")
    public QuerySummaryResponse getFraudsSummary(
            @RequestParam Long startTime,
            @RequestParam Long endTime) {

        List<TransactionEntity> transactions =
                transactionRepository.findByStatusAndTimestampBetween("FRAUD", startTime, endTime);

        return buildSummary(transactions);
    }

    private QuerySummaryResponse buildSummary(List<TransactionEntity> transactions) {
        long totalCount = transactions.size();

        long fraudCount = transactions.stream()
                .filter(tx -> "FRAUD".equalsIgnoreCase(tx.getStatus()))
                .count();

        long approvedCount = transactions.stream()
                .filter(tx -> "APPROVED".equalsIgnoreCase(tx.getStatus()))
                .count();

        double totalAmount = transactions.stream()
                .mapToDouble(tx -> tx.getAmount() != null ? tx.getAmount() : 0.0)
                .sum();

        Set<String> uniqueUsers = transactions.stream()
                .map(TransactionEntity::getUserId)
                .filter(userId -> userId != null && !userId.isBlank())
                .collect(Collectors.toSet());

        double averageAmount = totalCount > 0 ? totalAmount / totalCount : 0.0;

        return QuerySummaryResponse.builder()
                .totalCount(totalCount)
                .fraudCount(fraudCount)
                .approvedCount(approvedCount)
                .totalAmount(totalAmount)
                .uniqueUserCount((long) uniqueUsers.size())
                .averageAmount(averageAmount)
                .build();
    }
}