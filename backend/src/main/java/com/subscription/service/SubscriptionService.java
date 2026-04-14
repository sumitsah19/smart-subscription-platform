package com.subscription.service;

import com.subscription.dto.SubscriptionRequest;
import com.subscription.dto.SubscriptionResponse;
import com.subscription.dto.SubscriptionBatchResult;
import com.subscription.model.Product;
import com.subscription.model.Subscription;
import com.subscription.model.User;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.SubscriptionRepository;
import com.subscription.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class SubscriptionService {

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public SubscriptionResponse createSubscription(Long userId, SubscriptionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Subscription.Frequency frequency;
        try {
            frequency = Subscription.Frequency.valueOf(request.getFrequency());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid frequency value");
        }

        LocalDate startDate = LocalDate.now();
        LocalDate nextOrderDate = startDate.plusDays(frequency.getDays());

        Subscription subscription = Subscription.builder()
                .user(user)
                .product(product)
                .quantity(request.getQuantity())
                .frequency(frequency)
                .status(Subscription.Status.ACTIVE)
                .startDate(startDate)
                .nextOrderDate(nextOrderDate)
                .build();

        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    public List<SubscriptionResponse> getUserSubscriptions(Long userId) {
        return subscriptionRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<SubscriptionResponse> getActiveSubscriptions(Long userId) {
        return subscriptionRepository.findByUserIdAndStatus(userId, Subscription.Status.ACTIVE).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<SubscriptionBatchResult> createSubscriptionsBulk(Long userId, List<SubscriptionRequest> requests) {
        // Validate product IDs exist for quick feedback
        List<Long> productIds = requests.stream()
                .map(SubscriptionRequest::getProductId)
                .distinct()
                .collect(Collectors.toList());

        List<Product> foundProducts = productRepository.findAllById(productIds);
        java.util.Set<Long> foundIds = foundProducts.stream().map(Product::getId).collect(Collectors.toSet());
        List<Long> missing = productIds.stream().filter(id -> !foundIds.contains(id)).collect(Collectors.toList());

        // Prepare results per request so caller can see per-item failures
        List<SubscriptionBatchResult> results = new java.util.ArrayList<>();

        if (!missing.isEmpty()) {
            // If some referenced products are missing, mark those requests failed by
            // productId
            for (SubscriptionRequest req : requests) {
                if (missing.contains(req.getProductId())) {
                    results.add(SubscriptionBatchResult.builder()
                            .productId(req.getProductId())
                            .success(false)
                            .message("Product not found")
                            .build());
                }
            }
            // Continue processing remaining requests
        }

        for (SubscriptionRequest req : requests) {
            if (missing.contains(req.getProductId()))
                continue; // already reported
            try {
                SubscriptionResponse created = createSubscription(userId, req);
                results.add(SubscriptionBatchResult.builder()
                        .productId(req.getProductId())
                        .success(true)
                        .subscription(created)
                        .message("Created")
                        .build());
            } catch (Exception e) {
                results.add(SubscriptionBatchResult.builder()
                        .productId(req.getProductId())
                        .success(false)
                        .message(e.getMessage())
                        .build());
            }
        }

        return results;
    }

    @Transactional
    public SubscriptionResponse pauseSubscription(Long subscriptionId, Long userId) {
        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        if (!subscription.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        subscription.setStatus(Subscription.Status.PAUSED);
        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    @Transactional
    public SubscriptionResponse resumeSubscription(Long subscriptionId, Long userId) {
        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        if (!subscription.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        subscription.setStatus(Subscription.Status.ACTIVE);
        subscription.setNextOrderDate(LocalDate.now().plusDays(subscription.getFrequency().getDays()));
        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    @Transactional
    public void cancelSubscription(Long subscriptionId, Long userId) {
        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        if (!subscription.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        subscription.setStatus(Subscription.Status.CANCELLED);
        subscriptionRepository.save(subscription);
    }

    private SubscriptionResponse mapToResponse(Subscription subscription) {
        return SubscriptionResponse.builder()
                .id(subscription.getId())
                .productId(subscription.getProduct().getId())
                .productName(subscription.getProduct().getName())
                .productPrice(subscription.getProduct().getPrice())
                .quantity(subscription.getQuantity())
                .frequency(subscription.getFrequency().name())
                .status(subscription.getStatus().name())
                .startDate(subscription.getStartDate())
                .nextOrderDate(subscription.getNextOrderDate())
                .lastOrderDate(subscription.getLastOrderDate())
                .createdAt(subscription.getCreatedAt())
                .build();
    }
}