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
public class AnalyticsOverviewResponse {
    private long totalEvents;
    private long totalPurchases;
    private long totalViews;
    private long totalAddToCart;
    private long totalSearches;
    private List<ActiveUserDto> mostActiveUsers;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActiveUserDto {
        private Long userId;
        private String fullName;
        private String email;
        private long eventCount;
    }
}
