package com.subscription.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_retries", indexes = {
        @Index(name = "idx_payment", columnList = "payment_id"),
        @Index(name = "idx_retry_at", columnList = "retry_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentRetry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id", nullable = false)
    private Payment payment;

    @Column(nullable = false)
    private Integer attemptNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @CreationTimestamp
    @Column(name = "retry_at", nullable = false, updatable = false)
    private LocalDateTime retryAt;

    public enum Status {
        SUCCESS, FAILED
    }
}
