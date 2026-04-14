package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BuyNowResponse {

    private Long orderId;
    private String orderNumber;
    private String productName;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalAmount;

    /** PENDING | SUCCESS | FAILED */
    private String paymentStatus;

    private String transactionId;
    private String deliveryAddress;
    private String message;
}
