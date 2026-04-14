package com.subscription.repository;

import com.subscription.model.PaymentRetry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRetryRepository extends JpaRepository<PaymentRetry, Long> {
    List<PaymentRetry> findByPaymentId(Long paymentId);
}
