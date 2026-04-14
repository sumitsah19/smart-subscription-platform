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
public class CartItemDto {

    private Long itemId;
    private Long productId;
    private String productName;
    private String imageUrl;
    private String category;
    private BigDecimal unitPrice; // current price of product
    private BigDecimal priceSnapshot; // price when added to cart
    private Integer quantity;
    private BigDecimal lineTotal; // priceSnapshot * quantity
    private Integer availableStock;
}
