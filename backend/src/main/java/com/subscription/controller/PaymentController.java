package com.subscription.controller;

import com.subscription.dto.UpiInitiateRequest;
import com.subscription.dto.UpiPaymentResponse;
import com.subscription.repository.UserRepository;
import com.subscription.service.UpiPaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private UpiPaymentService upiPaymentService;

    @Autowired
    private UserRepository userRepository;

    // ─── Initiate UPI payment ─────────────────────────────────────────────────
    @PostMapping("/upi/initiate")
    public ResponseEntity<?> initiateUpi(
            @Valid @RequestBody UpiInitiateRequest req,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        try {
            UpiPaymentResponse result;
            if (Boolean.TRUE.equals(req.getCartCheckout())) {
                result = upiPaymentService.initiateForCart(userId, req);
            } else {
                result = upiPaymentService.initiateForProduct(userId, req);
            }
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ─── Poll UPI payment status ──────────────────────────────────────────────
    @GetMapping("/{paymentId}/status")
    public ResponseEntity<?> getPaymentStatus(@PathVariable Long paymentId) {
        try {
            UpiPaymentResponse result = upiPaymentService.getStatus(paymentId);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ─── Helper ───────────────────────────────────────────────────────────────
    private Long resolveUserId(Authentication auth) {
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
