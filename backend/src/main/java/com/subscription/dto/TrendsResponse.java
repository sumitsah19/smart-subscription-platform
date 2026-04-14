package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrendsResponse {
    private List<ProductTrend> topSellingProducts;
    private List<CategoryTrend> fastestGrowingCategories;
    private double overallViewToPurchaseRate;
    private BehaviorSummary summary;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductTrend {
        private Long productId;
        private String productName;
        private long purchaseCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryTrend {
        private String category;
        private long recentPurchases;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BehaviorSummary {
        private Long mostPurchasedProductId;
        private String mostPurchasedProductName;
        private long mostPurchasedCount;
        private Long mostViewedProductId;
        private String mostViewedProductName;
        private long mostViewedCount;
        private Long mostActiveUserId;
        private String mostActiveUserName;
        private long mostActiveUserEvents;
    }
}
