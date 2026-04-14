package com.subscription.controller;

import com.subscription.dto.SubscriptionRequest;
import com.subscription.dto.SubscriptionResponse;
import com.subscription.model.UserBehavior;
import com.subscription.repository.UserRepository;
import com.subscription.dto.SubscriptionBatchResult;
import com.subscription.service.ProductService;
import com.subscription.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductService productService;

    @PostMapping
    public ResponseEntity<SubscriptionResponse> createSubscription(
            @Valid @RequestBody SubscriptionRequest request,
            Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        try {
            productService.trackUserBehavior(userId, request.getProductId(), UserBehavior.ActionType.SUBSCRIBE);
        } catch (Exception ignored) {
        }
        return ResponseEntity.ok(subscriptionService.createSubscription(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<SubscriptionResponse>> getUserSubscriptions(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(subscriptionService.getUserSubscriptions(userId));
    }

    @GetMapping("/active")
    public ResponseEntity<List<SubscriptionResponse>> getActiveSubscriptions(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(subscriptionService.getActiveSubscriptions(userId));
    }

    @PutMapping("/{id}/pause")
    public ResponseEntity<SubscriptionResponse> pauseSubscription(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(subscriptionService.pauseSubscription(id, userId));
    }

    @PutMapping("/{id}/resume")
    public ResponseEntity<SubscriptionResponse> resumeSubscription(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(subscriptionService.resumeSubscription(id, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelSubscription(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        subscriptionService.cancelSubscription(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/batch")
    public ResponseEntity<?> createSubscriptionsBulk(
            @RequestBody List<SubscriptionRequest> requests,
            Authentication authentication) {
        if (requests == null || requests.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No subscription requests provided"));
        }

        Long userId = getUserIdFromAuth(authentication);
        try {
            List<SubscriptionBatchResult> results = subscriptionService.createSubscriptionsBulk(userId, requests);
            return ResponseEntity.ok(results);
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error"));
        }
    }

    private Long getUserIdFromAuth(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new RuntimeException("Unauthenticated");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}