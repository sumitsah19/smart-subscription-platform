package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartResponse {

    private Long cartId;
    private Long userId;
    private List<CartItemDto> items;
    private Integer totalItems; // total distinct product lines
    private Integer totalQuantity; // sum of all quantities
    private BigDecimal subtotal; // sum of all lineTotals
    private LocalDateTime updatedAt;
}
