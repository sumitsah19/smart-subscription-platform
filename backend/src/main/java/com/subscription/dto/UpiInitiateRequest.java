package com.subscription.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpiInitiateRequest {

    /** For single product buy-now. Null when cart checkout. */
    private Long productId;

    /** Quantity for single product. Ignored in cart mode. */
    private Integer quantity;

    private String deliveryAddress;

    @NotBlank(message = "UPI ID is required")
    @Pattern(regexp = "^[\\w.]+@[\\w.]+$", message = "Invalid UPI ID format (e.g. name@upi)")
    private String upiId;

    /** true = checkout entire cart, false/null = single product */
    private Boolean cartCheckout;
}
