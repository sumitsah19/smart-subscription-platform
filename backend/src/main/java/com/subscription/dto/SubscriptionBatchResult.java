package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionBatchResult {
    private Long productId;
    private boolean success;
    private String message;
    private SubscriptionResponse subscription;
}
