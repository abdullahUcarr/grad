package com.kartaca.controller;

import com.kartaca.dto.TransactionDTO;
import com.kartaca.service.TransactionIngestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionIngestionService transactionIngestionService;

    @PostMapping
    public ResponseEntity<String> createTransaction(@Valid @RequestBody TransactionDTO transaction) {
        TransactionDTO processedTransaction = transactionIngestionService.ingest(transaction);

        return ResponseEntity.accepted()
                .body("İşlem kuyruğa alındı: " + processedTransaction.getTransactionId());
    }
}