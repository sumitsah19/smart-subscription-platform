package com.subscription.controller;

import com.subscription.dto.*;
import com.subscription.model.Payment;
import com.subscription.service.AdminService;
import com.subscription.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private PaymentService paymentService;

    // ==================== DASHBOARD ====================

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    // ==================== ORDERS ====================

    @GetMapping("/orders")
    public ResponseEntity<List<AdminOrderResponse>> getAllOrders() {
        return ResponseEntity.ok(adminService.getAllOrders());
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<AdminOrderDetailResponse> getOrderDetail(@PathVariable Long orderId) {
        return ResponseEntity.ok(adminService.getOrderDetail(orderId));
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<AdminOrderResponse> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(adminService.updateOrderStatus(orderId, request.getStatus()));
    }

    // ==================== PRODUCTS ====================

    @GetMapping("/products")
    public ResponseEntity<List<AdminProductResponse>> getAllProducts() {
        return ResponseEntity.ok(adminService.getAllProducts());
    }

    @GetMapping("/products/low-stock")
    public ResponseEntity<List<AdminProductResponse>> getLowStockProducts(
            @RequestParam(required = false, defaultValue = "10") Integer threshold) {
        return ResponseEntity.ok(adminService.getLowStockProducts(threshold));
    }

    @PostMapping("/products")
    public ResponseEntity<AdminProductResponse> addProduct(@Valid @RequestBody AdminProductRequest request) {
        return ResponseEntity.ok(adminService.addProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<AdminProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody AdminProductRequest request) {
        return ResponseEntity.ok(adminService.updateProduct(id, request));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<String> deactivateProduct(@PathVariable Long id) {
        adminService.deactivateProduct(id);
        return ResponseEntity.ok("Product deactivated successfully");
    }

    // ==================== PAYMENTS ====================

    @GetMapping("/failed-payments")
    public ResponseEntity<List<PaymentResponse>> getFailedPayments() {
        List<Payment> failedPayments = paymentService.getFailedPayments();
        List<PaymentResponse> response = failedPayments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/retry-payment/{paymentId}")
    public ResponseEntity<String> retryPayment(@PathVariable Long paymentId) {
        boolean success = paymentService.retryPayment(paymentId);
        return ResponseEntity.ok(success ? "Payment retry successful" : "Payment retry failed");
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .amount(payment.getAmount())
                .status(payment.getStatus().name())
                .method(payment.getMethod().name())
                .transactionId(payment.getTransactionId())
                .failureReason(payment.getFailureReason())
                .retryCount(payment.getRetryCount())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
