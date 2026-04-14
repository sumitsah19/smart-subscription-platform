package com.subscription.service;

import com.subscription.dto.ProductResponse;
import com.subscription.model.Category;
import com.subscription.model.Product;
import com.subscription.model.User;
import com.subscription.model.UserBehavior;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.UserBehaviorRepository;
import com.subscription.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserBehaviorRepository userBehaviorRepository;

    @InjectMocks
    private ProductService productService;

    private Product testProduct;
    private Category testCategory;
    private User testUser;

    @BeforeEach
    void setUp() {
        testCategory = Category.builder()
                .id(1L)
                .name("Groceries")
                .build();

        testProduct = Product.builder()
                .id(1L)
                .name("Rice 5kg")
                .description("Premium basmati rice")
                .price(new BigDecimal("450.00"))
                .stockQuantity(100)
                .category(testCategory)
                .imageUrl("https://example.com/rice.jpg")
                .active(true)
                .type(Product.ProductType.GROCERY)
                .build();

        testUser = User.builder()
                .id(1L)
                .email("test@example.com")
                .fullName("Test User")
                .build();
    }

    // ==================== GET ALL PRODUCTS ====================

    @Test
    void getAllProducts_returnsList() {
        Product product2 = Product.builder()
                .id(2L).name("Milk 1L").price(new BigDecimal("60.00"))
                .stockQuantity(50).active(true).type(Product.ProductType.GROCERY).build();

        when(productRepository.findByActiveTrue()).thenReturn(Arrays.asList(testProduct, product2));

        List<ProductResponse> result = productService.getAllProducts();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getName()).isEqualTo("Rice 5kg");
        assertThat(result.get(1).getName()).isEqualTo("Milk 1L");
    }

    @Test
    void getAllProducts_emptyList() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of());

        List<ProductResponse> result = productService.getAllProducts();

        assertThat(result).isEmpty();
    }

    // ==================== GET BY CATEGORY ====================

    @Test
    void getProductsByCategory_returnsCategoryProducts() {
        when(productRepository.findByCategoryIdAndActiveTrue(1L)).thenReturn(List.of(testProduct));

        List<ProductResponse> result = productService.getProductsByCategory(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCategoryName()).isEqualTo("Groceries");
    }

    // ==================== GET BY ID ====================

    @Test
    void getProductById_success() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        ProductResponse result = productService.getProductById(1L);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getName()).isEqualTo("Rice 5kg");
        assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal("450.00"));
        assertThat(result.getCategoryName()).isEqualTo("Groceries");
    }

    @Test
    void getProductById_notFound_throwsException() {
        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Product not found");
    }

    @Test
    void getProductById_nullCategory_fallsBackToUncategorized() {
        testProduct.setCategory(null);
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        ProductResponse result = productService.getProductById(1L);

        assertThat(result.getCategoryId()).isNull();
    }

    // ==================== SEARCH PRODUCTS ====================

    @Test
    void searchProducts_returnsMatchingProducts() {
        when(productRepository.searchProducts("rice")).thenReturn(List.of(testProduct));

        List<ProductResponse> result = productService.searchProducts("rice");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Rice 5kg");
    }

    @Test
    void searchProducts_noMatch_returnsEmpty() {
        when(productRepository.searchProducts("xyz")).thenReturn(List.of());

        List<ProductResponse> result = productService.searchProducts("xyz");

        assertThat(result).isEmpty();
    }

    // ==================== TRACK USER BEHAVIOR ====================

    @Test
    void trackUserBehavior_success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        productService.trackUserBehavior(1L, 1L, UserBehavior.ActionType.VIEW);

        verify(userBehaviorRepository).save(argThat(behavior -> behavior.getUser().equals(testUser)
                && behavior.getProduct().equals(testProduct)
                && behavior.getActionType() == UserBehavior.ActionType.VIEW));
    }

    @Test
    void trackUserBehavior_userNotFound_doesNotSave() {
        lenient().when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatCode(() -> productService.trackUserBehavior(999L, 1L, UserBehavior.ActionType.VIEW))
                .doesNotThrowAnyException();

        verify(userBehaviorRepository, never()).save(any());
    }

    @Test
    void trackUserBehavior_productNotFound_doesNotSave() {
        lenient().when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        lenient().when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatCode(() -> productService.trackUserBehavior(1L, 999L, UserBehavior.ActionType.VIEW))
                .doesNotThrowAnyException();

        verify(userBehaviorRepository, never()).save(any());
    }

    @Test
    void trackUserBehavior_allActionTypes() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        for (UserBehavior.ActionType actionType : UserBehavior.ActionType.values()) {
            productService.trackUserBehavior(1L, 1L, actionType);
        }

        verify(userBehaviorRepository, times(UserBehavior.ActionType.values().length))
                .save(any(UserBehavior.class));
    }
}
