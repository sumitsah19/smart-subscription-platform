package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAnalyticsResponse {
    private Long userId;
    private String fullName;
    private String email;
    private List<CategoryCount> topCategories;
    private List<ProductCount> mostViewedProducts;
    private List<ProductCount> mostPurchasedProducts;
    private long purchaseFrequency;
    private LocalDateTime lastActivityDate;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryCount {
        private String category;
        private long count;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductCount {
        private Long productId;
        private String productName;
        private long count;
    }
}
