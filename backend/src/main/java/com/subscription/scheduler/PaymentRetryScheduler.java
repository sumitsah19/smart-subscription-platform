package com.subscription.scheduler;

import com.subscription.model.Payment;
import com.subscription.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PaymentRetryScheduler {

    private static final Logger logger = LoggerFactory.getLogger(PaymentRetryScheduler.class);

    @Autowired
    private PaymentService paymentService;

    // Runs every 4 hours
    @Scheduled(cron = "${scheduler.payment-retry.cron}")
    public void retryFailedPayments() {
        logger.info("Starting payment retry scheduler...");

        List<Payment> failedPayments = paymentService.getFailedPaymentsForRetry();

        logger.info("Found {} failed payments eligible for retry", failedPayments.size());

        int successCount = 0;
        int failCount = 0;

        for (Payment payment : failedPayments) {
            try {
                boolean success = paymentService.retryPayment(payment.getId());
                if (success) {
                    successCount++;
                    logger.info("Payment retry successful for payment ID: {}", payment.getId());
                } else {
                    failCount++;
                    logger.warn("Payment retry failed for payment ID: {}", payment.getId());
                }
            } catch (Exception e) {
                failCount++;
                logger.error("Error retrying payment {}: {}", payment.getId(), e.getMessage());
            }
        }

        logger.info("Payment retry completed. Success: {}, Failed: {}", successCount, failCount);
    }
}
