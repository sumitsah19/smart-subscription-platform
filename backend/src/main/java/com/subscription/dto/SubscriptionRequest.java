package com.subscription.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class SubscriptionRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @Positive(message = "Quantity must be positive")
    private Integer quantity = 1;

    @NotNull(message = "Frequency is required")
    private String frequency; // WEEKLY, BIWEEKLY, MONTHLY, QUARTERLY
}
