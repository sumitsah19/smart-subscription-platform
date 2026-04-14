package com.subscription.dto;

import lombok.Data;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Data
public class BuyNowRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    /** Optional delivery address. Falls back to user profile address if blank. */
    private String deliveryAddress;

    /** Payment method: cod, upi, card, netbanking */
    private String paymentMethod;

    /** UPI ID (required when paymentMethod = "upi") */
    private String upiId;
}
