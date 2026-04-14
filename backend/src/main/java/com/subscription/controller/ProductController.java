package com.subscription.controller;

import com.subscription.dto.ProductResponse;
import com.subscription.model.UserBehavior;
import com.subscription.repository.UserRepository;
import com.subscription.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id, Authentication authentication) {
        ProductResponse product = productService.getProductById(id);

        // Track user behavior if authenticated
        if (authentication != null && authentication.isAuthenticated()) {
            try {
                Long userId = userRepository.findByEmail(authentication.getName())
                        .map(u -> u.getId()).orElse(null);
                if (userId != null) {
                    productService.trackUserBehavior(userId, id, UserBehavior.ActionType.VIEW);
                }
            } catch (Exception ignored) {
                // Don't fail the request if tracking fails
            }
        }

        return ResponseEntity.ok(product);
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<ProductResponse>> getProductsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(productService.getProductsByCategory(categoryId));
    }

    @GetMapping("/top-selling")
    public ResponseEntity<List<ProductResponse>> getTopSelling(
            @RequestParam(name = "limit", defaultValue = "12") int limit) {
        return ResponseEntity.ok(productService.getTopSellingProducts(limit));
    }

    @GetMapping("/discounted")
    public ResponseEntity<List<ProductResponse>> getDiscounted() {
        return ResponseEntity.ok(productService.getDiscountedProducts());
    }

    @GetMapping("/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(@RequestParam String q, Authentication authentication) {
        List<ProductResponse> results = productService.searchProducts(q);

        // Track SEARCH behavior if authenticated
        if (authentication != null && authentication.isAuthenticated()) {
            try {
                Long userId = userRepository.findByEmail(authentication.getName())
                        .map(u -> u.getId()).orElse(null);
                if (userId != null) {
                    productService.trackSearchBehavior(userId, q);
                }
            } catch (Exception ignored) {
            }
        }

        return ResponseEntity.ok(results);
    }
}