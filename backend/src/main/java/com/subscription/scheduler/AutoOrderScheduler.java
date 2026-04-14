package com.subscription.scheduler;

import com.subscription.model.Subscription;
import com.subscription.repository.SubscriptionRepository;
import com.subscription.service.OrderService;
import com.subscription.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class AutoOrderScheduler {

    private static final Logger logger = LoggerFactory.getLogger(AutoOrderScheduler.class);

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private OrderService orderService;

    @Autowired
    private PaymentService paymentService;

    // Runs daily at 2 AM
    @Scheduled(cron = "${scheduler.auto-order.cron}")
    public void generateAutomaticOrders() {
        logger.info("Starting automatic order generation...");

        LocalDate today = LocalDate.now();
        List<Subscription> dueSubscriptions = subscriptionRepository.findDueSubscriptions(today);

        logger.info("Found {} subscriptions due for order generation", dueSubscriptions.size());

        int successCount = 0;
        int failCount = 0;

        for (Subscription subscription : dueSubscriptions) {
            try {
                var order = orderService.createOrderFromSubscription(subscription);

                // Process payment for the order
                if (order.getPayment() != null) {
                    boolean paymentSuccess = paymentService.processPayment(order.getPayment());
                    if (paymentSuccess) {
                        successCount++;
                        logger.info("Successfully created and paid for order: {}", order.getOrderNumber());
                    } else {
                        failCount++;
                        logger.warn("Order created but payment failed: {}", order.getOrderNumber());
                    }
                }
            } catch (Exception e) {
                failCount++;
                logger.error("Failed to create order for subscription {}: {}",
                        subscription.getId(), e.getMessage());
            }
        }

        logger.info("Auto-order generation completed. Success: {}, Failed: {}", successCount, failCount);
    }
}
