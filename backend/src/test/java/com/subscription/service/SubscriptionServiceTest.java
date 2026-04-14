package com.subscription.service;

import com.subscription.dto.SubscriptionRequest;
import com.subscription.dto.SubscriptionResponse;
import com.subscription.dto.SubscriptionBatchResult;
import com.subscription.model.Product;
import com.subscription.model.Subscription;
import com.subscription.model.User;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.SubscriptionRepository;
import com.subscription.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class SubscriptionServiceTest {

    @Mock
    private SubscriptionRepository subscriptionRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SubscriptionService subscriptionService;

    private User testUser;
    private Product testProduct;
    private Subscription testSubscription;
    private SubscriptionRequest subscriptionRequest;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .email("test@example.com")
                .fullName("Test User")
                .build();

        testProduct = Product.builder()
                .id(1L)
                .name("Rice 5kg")
                .price(new BigDecimal("450.00"))
                .stockQuantity(100)
                .active(true)
                .build();

        testSubscription = Subscription.builder()
                .id(1L)
                .user(testUser)
                .product(testProduct)
                .quantity(2)
                .frequency(Subscription.Frequency.WEEKLY)
                .status(Subscription.Status.ACTIVE)
                .startDate(LocalDate.now())
                .nextOrderDate(LocalDate.now().plusDays(7))
                .build();

        subscriptionRequest = new SubscriptionRequest();
        subscriptionRequest.setProductId(1L);
        subscriptionRequest.setQuantity(2);
        subscriptionRequest.setFrequency("WEEKLY");
    }

    // ==================== CREATE SUBSCRIPTION ====================

    @Test
    void createSubscription_success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> {
            Subscription sub = invocation.getArgument(0);
            sub.setId(1L);
            return sub;
        });

        SubscriptionResponse result = subscriptionService.createSubscription(1L, subscriptionRequest);

        assertThat(result).isNotNull();
        assertThat(result.getProductName()).isEqualTo("Rice 5kg");
        assertThat(result.getQuantity()).isEqualTo(2);
        assertThat(result.getFrequency()).isEqualTo("WEEKLY");
        assertThat(result.getStatus()).isEqualTo("ACTIVE");
        assertThat(result.getStartDate()).isEqualTo(LocalDate.now());
        assertThat(result.getNextOrderDate()).isEqualTo(LocalDate.now().plusDays(7));
    }

    @Test
    void createSubscription_userNotFound_throwsException() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> subscriptionService.createSubscription(999L, subscriptionRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("User not found");
    }

    @Test
    void createSubscription_productNotFound_throwsException() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        subscriptionRequest.setProductId(999L);

        assertThatThrownBy(() -> subscriptionService.createSubscription(1L, subscriptionRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Product not found");
    }

    @Test
    void createSubscription_invalidFrequency_throwsException() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        subscriptionRequest.setFrequency("DAILY");

        assertThatThrownBy(() -> subscriptionService.createSubscription(1L, subscriptionRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invalid frequency");
    }

    @Test
    void createSubscription_monthlyFrequency_correctNextDate() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> {
            Subscription sub = invocation.getArgument(0);
            sub.setId(1L);
            return sub;
        });

        subscriptionRequest.setFrequency("MONTHLY");

        SubscriptionResponse result = subscriptionService.createSubscription(1L, subscriptionRequest);

        assertThat(result.getNextOrderDate()).isEqualTo(LocalDate.now().plusDays(30));
    }

    // ==================== GET USER SUBSCRIPTIONS ====================

    @Test
    void getUserSubscriptions_returnsList() {
        when(subscriptionRepository.findByUserId(1L)).thenReturn(List.of(testSubscription));

        List<SubscriptionResponse> result = subscriptionService.getUserSubscriptions(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getProductName()).isEqualTo("Rice 5kg");
    }

    @Test
    void getUserSubscriptions_emptyList() {
        when(subscriptionRepository.findByUserId(1L)).thenReturn(List.of());

        List<SubscriptionResponse> result = subscriptionService.getUserSubscriptions(1L);

        assertThat(result).isEmpty();
    }

    // ==================== GET ACTIVE SUBSCRIPTIONS ====================

    @Test
    void getActiveSubscriptions_returnsOnlyActive() {
        when(subscriptionRepository.findByUserIdAndStatus(1L, Subscription.Status.ACTIVE))
                .thenReturn(List.of(testSubscription));

        List<SubscriptionResponse> result = subscriptionService.getActiveSubscriptions(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getStatus()).isEqualTo("ACTIVE");
    }

    // ==================== PAUSE SUBSCRIPTION ====================

    @Test
    void pauseSubscription_success() {
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SubscriptionResponse result = subscriptionService.pauseSubscription(1L, 1L);

        assertThat(result.getStatus()).isEqualTo("PAUSED");
    }

    @Test
    void pauseSubscription_notFound_throwsException() {
        when(subscriptionRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> subscriptionService.pauseSubscription(999L, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Subscription not found");
    }

    @Test
    void pauseSubscription_unauthorizedUser_throwsException() {
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));

        assertThatThrownBy(() -> subscriptionService.pauseSubscription(1L, 999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Unauthorized");
    }

    // ==================== RESUME SUBSCRIPTION ====================

    @Test
    void resumeSubscription_success() {
        testSubscription.setStatus(Subscription.Status.PAUSED);
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SubscriptionResponse result = subscriptionService.resumeSubscription(1L, 1L);

        assertThat(result.getStatus()).isEqualTo("ACTIVE");
        assertThat(result.getNextOrderDate()).isEqualTo(LocalDate.now().plusDays(7));
    }

    @Test
    void resumeSubscription_unauthorizedUser_throwsException() {
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));

        assertThatThrownBy(() -> subscriptionService.resumeSubscription(1L, 999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Unauthorized");
    }

    // ==================== CANCEL SUBSCRIPTION ====================

    @Test
    void cancelSubscription_success() {
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> invocation.getArgument(0));

        subscriptionService.cancelSubscription(1L, 1L);

        verify(subscriptionRepository).save(argThat(sub -> sub.getStatus() == Subscription.Status.CANCELLED));
    }

    @Test
    void cancelSubscription_unauthorizedUser_throwsException() {
        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(testSubscription));

        assertThatThrownBy(() -> subscriptionService.cancelSubscription(1L, 999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Unauthorized");
    }

    @Test
    void cancelSubscription_notFound_throwsException() {
        when(subscriptionRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> subscriptionService.cancelSubscription(999L, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Subscription not found");
    }

    // ==================== BULK CREATE SUBSCRIPTIONS ====================

    @Test
    void createSubscriptionsBulk_allSuccess() {
        SubscriptionRequest req2 = new SubscriptionRequest();
        req2.setProductId(1L);
        req2.setQuantity(1);
        req2.setFrequency("MONTHLY");

        when(productRepository.findAllById(anyList())).thenReturn(List.of(testProduct));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> {
            Subscription sub = invocation.getArgument(0);
            sub.setId(1L);
            return sub;
        });

        List<SubscriptionBatchResult> results = subscriptionService.createSubscriptionsBulk(
                1L, Arrays.asList(subscriptionRequest, req2));

        assertThat(results).hasSize(2);
        assertThat(results).allMatch(SubscriptionBatchResult::isSuccess);
    }

    @Test
    void createSubscriptionsBulk_partialFailure() {
        SubscriptionRequest req2 = new SubscriptionRequest();
        req2.setProductId(999L);
        req2.setQuantity(1);
        req2.setFrequency("WEEKLY");

        // findAllById returns only the existing product
        when(productRepository.findAllById(anyList())).thenReturn(List.of(testProduct));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> {
            Subscription sub = invocation.getArgument(0);
            sub.setId(1L);
            return sub;
        });

        List<SubscriptionBatchResult> results = subscriptionService.createSubscriptionsBulk(
                1L, Arrays.asList(subscriptionRequest, req2));

        assertThat(results).hasSize(2);
        long successes = results.stream().filter(SubscriptionBatchResult::isSuccess).count();
        long failures = results.stream().filter(r -> !r.isSuccess()).count();
        assertThat(successes).isGreaterThanOrEqualTo(1);
        assertThat(failures).isGreaterThanOrEqualTo(1);
    }
}
