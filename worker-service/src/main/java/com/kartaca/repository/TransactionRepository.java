package com.kartaca.repository;

import com.kartaca.entity.TransactionEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<TransactionEntity, Long> {

    List<TransactionEntity> findByUserIdAndTimestampBetween(String userId, Long startTime, Long endTime);

    List<TransactionEntity> findByTimestampBetween(Long startTime, Long endTime);

    List<TransactionEntity> findByStatusAndTimestampBetween(String status, Long startTime, Long endTime);

    Page<TransactionEntity> findByTimestampBetweenOrderByTimestampDesc(
            Long startTime, Long endTime, Pageable pageable);

    Page<TransactionEntity> findByUserIdAndTimestampBetweenOrderByTimestampDesc(
            String userId, Long startTime, Long endTime, Pageable pageable);

    Page<TransactionEntity> findByStatusAndTimestampBetween(
            String status, Long startTime, Long endTime, Pageable pageable);
}