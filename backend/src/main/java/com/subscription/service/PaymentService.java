package com.subscription.service;

import com.subscription.model.Payment;
import com.subscription.model.PaymentRetry;
import com.subscription.repository.PaymentRepository;
import com.subscription.repository.PaymentRetryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentRetryRepository paymentRetryRepository;

    @Value("${scheduler.payment-retry.max-attempts}")
    private Integer maxRetryAttempts;

    private final Random random = new Random();

    @Transactional
    public boolean processPayment(Payment payment) {
        // Simulate payment processing (70% success rate)
        boolean success = random.nextDouble() < 0.7;

        if (success) {
            payment.setStatus(Payment.Status.SUCCESS);
            payment.setTransactionId("TXN-" + UUID.randomUUID().toString());
        } else {
            payment.setStatus(Payment.Status.FAILED);
            payment.setFailureReason("Payment gateway timeout");
        }

        paymentRepository.save(payment);
        return success;
    }

    @Transactional
    public boolean retryPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getRetryCount() >= maxRetryAttempts) {
            throw new RuntimeException("Maximum retry attempts exceeded");
        }

        payment.setRetryCount(payment.getRetryCount() + 1);
        payment.setLastRetryAt(LocalDateTime.now());

        boolean success = processPayment(payment);

        // Record retry attempt
        PaymentRetry retry = PaymentRetry.builder()
                .payment(payment)
                .attemptNumber(payment.getRetryCount())
                .status(success ? PaymentRetry.Status.SUCCESS : PaymentRetry.Status.FAILED)
                .errorMessage(success ? null : payment.getFailureReason())
                .build();
        paymentRetryRepository.save(retry);

        return success;
    }

    public List<Payment> getFailedPaymentsForRetry() {
        return paymentRepository.findFailedPaymentsForRetry(maxRetryAttempts);
    }

    public List<Payment> getFailedPayments() {
        return paymentRepository.findByStatus(Payment.Status.FAILED);
    }
}
