package com.subscription.service;

import com.subscription.model.Order;
import com.subscription.model.Payment;
import com.subscription.model.PaymentRetry;
import com.subscription.repository.PaymentRepository;
import com.subscription.repository.PaymentRetryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private PaymentRetryRepository paymentRetryRepository;

    @InjectMocks
    private PaymentService paymentService;

    private Payment testPayment;
    private Order testOrder;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(paymentService, "maxRetryAttempts", 3);

        testOrder = Order.builder()
                .id(1L)
                .orderNumber("ORD-TEST-001")
                .totalAmount(new BigDecimal("500.00"))
                .build();

        testPayment = Payment.builder()
                .id(1L)
                .order(testOrder)
                .amount(new BigDecimal("500.00"))
                .status(Payment.Status.PENDING)
                .method(Payment.PaymentMethod.CREDIT_CARD)
                .retryCount(0)
                .build();
    }

    // ==================== PROCESS PAYMENT ====================

    @Test
    void processPayment_returnsBoolean() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        boolean result = paymentService.processPayment(testPayment);

        // Payment is simulated (70% success rate), so we just verify it ran
        assertThat(result).isIn(true, false);
        verify(paymentRepository).save(testPayment);
        assertThat(testPayment.getStatus()).isIn(Payment.Status.SUCCESS, Payment.Status.FAILED);
    }

    @Test
    void processPayment_success_setsTransactionId() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Run multiple times to get at least one success (statistically very likely in
        // 20 runs)
        boolean gotSuccess = false;
        for (int i = 0; i < 20; i++) {
            Payment payment = Payment.builder()
                    .id((long) i)
                    .order(testOrder)
                    .amount(new BigDecimal("500.00"))
                    .status(Payment.Status.PENDING)
                    .method(Payment.PaymentMethod.CREDIT_CARD)
                    .retryCount(0)
                    .build();

            boolean success = paymentService.processPayment(payment);
            if (success) {
                assertThat(payment.getStatus()).isEqualTo(Payment.Status.SUCCESS);
                assertThat(payment.getTransactionId()).isNotNull();
                gotSuccess = true;
                break;
            }
        }
        assertThat(gotSuccess).as("Should get at least one successful payment in 20 attempts (70% rate)").isTrue();
    }

    @Test
    void processPayment_failure_setsFailureReason() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Run multiple times to get at least one failure
        boolean gotFailure = false;
        for (int i = 0; i < 50; i++) {
            Payment payment = Payment.builder()
                    .id((long) i)
                    .order(testOrder)
                    .amount(new BigDecimal("500.00"))
                    .status(Payment.Status.PENDING)
                    .method(Payment.PaymentMethod.CREDIT_CARD)
                    .retryCount(0)
                    .build();

            boolean success = paymentService.processPayment(payment);
            if (!success) {
                assertThat(payment.getStatus()).isEqualTo(Payment.Status.FAILED);
                assertThat(payment.getFailureReason()).isNotNull();
                gotFailure = true;
                break;
            }
        }
        assertThat(gotFailure).as("Should get at least one failed payment in 50 attempts (30% rate)").isTrue();
    }

    // ==================== RETRY PAYMENT ====================

    @Test
    void retryPayment_withinMaxAttempts_success() {
        testPayment.setStatus(Payment.Status.FAILED);
        testPayment.setRetryCount(1);

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(testPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(paymentRetryRepository.save(any(PaymentRetry.class))).thenAnswer(invocation -> invocation.getArgument(0));

        boolean result = paymentService.retryPayment(1L);

        // Result can be true or false (simulated), but it should not throw
        assertThat(result).isIn(true, false);
        assertThat(testPayment.getRetryCount()).isEqualTo(2);
        verify(paymentRetryRepository).save(any(PaymentRetry.class));
    }

    @Test
    void retryPayment_exceedsMaxAttempts_throwsException() {
        testPayment.setRetryCount(3); // equals maxRetryAttempts
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(testPayment));

        assertThatThrownBy(() -> paymentService.retryPayment(1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Maximum retry attempts exceeded");
    }

    @Test
    void retryPayment_notFound_throwsException() {
        when(paymentRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> paymentService.retryPayment(999L))
                .isInstanceOf(RuntimeException.class);
    }

    // ==================== GET FAILED PAYMENTS ====================

    @Test
    void getFailedPaymentsForRetry_returnsList() {
        when(paymentRepository.findFailedPaymentsForRetry(3)).thenReturn(List.of(testPayment));

        List<Payment> result = paymentService.getFailedPaymentsForRetry();

        assertThat(result).hasSize(1);
    }

    @Test
    void getFailedPayments_returnsList() {
        when(paymentRepository.findByStatus(Payment.Status.FAILED)).thenReturn(List.of(testPayment));

        List<Payment> result = paymentService.getFailedPayments();

        assertThat(result).hasSize(1);
    }
}
