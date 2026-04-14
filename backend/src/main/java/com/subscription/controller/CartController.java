package com.subscription.controller;

import com.subscription.dto.*;
import com.subscription.model.UserBehavior;
import com.subscription.repository.UserRepository;
import com.subscription.service.CartService;
import com.subscription.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductService productService;

    // ─── Get current user's cart ──────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<CartResponse> getCart(Authentication auth) {
        Long userId = resolveUserId(auth);
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    // ─── Add item to cart ─────────────────────────────────────────────────────
    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            @Valid @RequestBody AddCartItemRequest req,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        try {
            productService.trackUserBehavior(userId, req.getProductId(), UserBehavior.ActionType.ADD_TO_CART);
        } catch (Exception ignored) {
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cartService.addItem(userId, req));
    }

    // ─── Update item quantity ─────────────────────────────────────────────────
    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest req,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        return ResponseEntity.ok(cartService.updateItem(userId, itemId, req));
    }

    // ─── Remove single item ───────────────────────────────────────────────────
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Void> removeItem(
            @PathVariable Long itemId,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        cartService.removeItem(userId, itemId);
        return ResponseEntity.noContent().build();
    }

    // ─── Clear entire cart ────────────────────────────────────────────────────
    @DeleteMapping
    public ResponseEntity<Void> clearCart(Authentication auth) {
        Long userId = resolveUserId(auth);
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }

    // ─── Buy Now ──────────────────────────────────────────────────────────────
    @PostMapping("/buynow")
    public ResponseEntity<?> buyNow(
            @Valid @RequestBody BuyNowRequest req,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        try {
            BuyNowResponse result = cartService.buyNow(userId, req);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ─── Checkout entire cart ─────────────────────────────────────────────────
    @PostMapping("/checkout")
    public ResponseEntity<?> checkoutCart(
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {
        Long userId = resolveUserId(auth);
        String address = body != null ? body.get("deliveryAddress") : null;
        String paymentMethod = body != null ? body.get("paymentMethod") : null;
        String upiId = body != null ? body.get("upiId") : null;
        try {
            List<BuyNowResponse> results = cartService.checkoutCart(userId, address, paymentMethod, upiId);
            return ResponseEntity.status(HttpStatus.CREATED).body(results);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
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
