package com.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpiPaymentResponse {

    private Long paymentId;
    private String collectRef;
    private String upiId;

    /** PENDING | SUCCESS | FAILED */
    private String status;

    private BigDecimal amount;
    private String message;

    /** Filled after payment succeeds — single product mode */
    private BuyNowResponse orderResult;

    /** Filled after payment succeeds — cart mode */
    private List<BuyNowResponse> cartResults;
}
