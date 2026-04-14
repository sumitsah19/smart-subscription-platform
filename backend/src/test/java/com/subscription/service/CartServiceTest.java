package com.subscription.service;

import com.subscription.dto.*;
import com.subscription.exception.BadRequestException;
import com.subscription.exception.InsufficientStockException;
import com.subscription.exception.ResourceNotFoundException;
import com.subscription.model.*;
import com.subscription.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private PaymentService paymentService;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private ProductService productService;

    @InjectMocks
    private CartService cartService;

    private User testUser;
    private Product testProduct;
    private Cart testCart;
    private CartItem testCartItem;
    private Category testCategory;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L).email("test@example.com").fullName("Test User").address("123 Test Street").build();

        testCategory = Category.builder().id(1L).name("Groceries").build();

        testProduct = Product.builder()
                .id(1L).name("Rice 5kg").price(new BigDecimal("450.00"))
                .stockQuantity(100).active(true).category(testCategory).build();

        testCart = Cart.builder().id(1L).user(testUser).items(new ArrayList<>()).build();

        testCartItem = CartItem.builder()
                .id(1L).cart(testCart).product(testProduct).quantity(2)
                .priceSnapshot(new BigDecimal("450.00")).build();
    }

    // ==================== GET CART ====================

    @Test
    void getCart_existingCart_returnsCartResponse() {
        testCart.getItems().add(testCartItem);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));

        CartResponse result = cartService.getCart(1L);

        assertThat(result).isNotNull();
        assertThat(result.getUserId()).isEqualTo(1L);
        assertThat(result.getItems()).hasSize(1);
        assertThat(result.getTotalItems()).isEqualTo(1);
        assertThat(result.getTotalQuantity()).isEqualTo(2);
    }

    @Test
    void getCart_noCart_createsNewEmptyCart() {
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        CartResponse result = cartService.getCart(1L);

        assertThat(result).isNotNull();
        assertThat(result.getItems()).isEmpty();
        assertThat(result.getTotalItems()).isEqualTo(0);
    }

    // ==================== ADD ITEM ====================

    @Test
    void addItem_newProduct_success() {
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(1L);
        request.setQuantity(3);
        request.setReplace(false);

        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));
        when(cartItemRepository.findByCartIdAndProductId(1L, 1L)).thenReturn(Optional.empty());
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> {
            CartItem item = inv.getArgument(0);
            item.setId(10L);
            return item;
        });
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CartResponse result = cartService.addItem(1L, request);

        assertThat(result).isNotNull();
        verify(cartItemRepository).save(any(CartItem.class));
    }

    @Test
    void addItem_productNotFound_throwsException() {
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(999L);
        request.setQuantity(1);

        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.addItem(1L, request))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void addItem_inactiveProduct_throwsException() {
        testProduct.setActive(false);
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(1L);
        request.setQuantity(1);

        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        assertThatThrownBy(() -> cartService.addItem(1L, request))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void addItem_zeroStock_throwsException() {
        testProduct.setStockQuantity(0);
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(1L);
        request.setQuantity(1);

        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        assertThatThrownBy(() -> cartService.addItem(1L, request))
                .isInstanceOf(InsufficientStockException.class);
    }

    @Test
    void addItem_existingProduct_incrementsQuantity() {
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(1L);
        request.setQuantity(3);
        request.setReplace(false);

        testCart.getItems().add(testCartItem);
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));
        when(cartItemRepository.findByCartIdAndProductId(1L, 1L)).thenReturn(Optional.of(testCartItem));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CartResponse result = cartService.addItem(1L, request);

        assertThat(result).isNotNull();
        verify(cartItemRepository).save(argThat(item -> item.getQuantity() == 5));
    }

    @Test
    void addItem_existingProduct_replaceQuantity() {
        AddCartItemRequest request = new AddCartItemRequest();
        request.setProductId(1L);
        request.setQuantity(3);
        request.setReplace(true);

        testCart.getItems().add(testCartItem);
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));
        when(cartItemRepository.findByCartIdAndProductId(1L, 1L)).thenReturn(Optional.of(testCartItem));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        cartService.addItem(1L, request);

        verify(cartItemRepository).save(argThat(item -> item.getQuantity() == 3));
    }

    // ==================== REMOVE ITEM ====================

    @Test
    void removeItem_success() {
        testCartItem.setCart(testCart);
        when(cartItemRepository.findById(1L)).thenReturn(Optional.of(testCartItem));

        cartService.removeItem(1L, 1L);

        verify(cartItemRepository).delete(testCartItem);
    }

    @Test
    void removeItem_itemNotFound_throwsException() {
        when(cartItemRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.removeItem(1L, 999L))
                .isInstanceOf(RuntimeException.class);
    }

    @Test
    void removeItem_unauthorizedUser_throwsException() {
        testCartItem.setCart(testCart);
        when(cartItemRepository.findById(1L)).thenReturn(Optional.of(testCartItem));

        assertThatThrownBy(() -> cartService.removeItem(999L, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Unauthorized");
    }

    // ==================== CLEAR CART ====================

    @Test
    void clearCart_existingCart_clearsItems() {
        testCart.getItems().add(testCartItem);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));

        cartService.clearCart(1L);

        assertThat(testCart.getItems()).isEmpty();
        verify(cartRepository).save(testCart);
    }

    @Test
    void clearCart_noCart_noOp() {
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.empty());

        cartService.clearCart(1L);

        verify(cartRepository, never()).save(any());
    }

    // ==================== BUY NOW ====================

    @Test
    void buyNow_success() {
        BuyNowRequest request = new BuyNowRequest();
        request.setProductId(1L);
        request.setQuantity(2);
        request.setDeliveryAddress("456 New Street");
        request.setPaymentMethod("card");

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            return o;
        });
        when(orderItemRepository.save(any(OrderItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentService.processPayment(any(Payment.class))).thenReturn(true);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        BuyNowResponse result = cartService.buyNow(1L, request);

        assertThat(result).isNotNull();
        assertThat(result.getProductName()).isEqualTo("Rice 5kg");
        assertThat(result.getQuantity()).isEqualTo(2);
        assertThat(result.getTotalAmount()).isEqualByComparingTo(new BigDecimal("900.00"));
        assertThat(result.getDeliveryAddress()).isEqualTo("456 New Street");
        verify(productRepository).save(argThat(p -> p.getStockQuantity() == 98));
    }

    @Test
    void buyNow_productNotFound_throwsException() {
        BuyNowRequest request = new BuyNowRequest();
        request.setProductId(999L);
        request.setQuantity(1);

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.buyNow(1L, request))
                .isInstanceOf(RuntimeException.class);
    }

    @Test
    void buyNow_insufficientStock_throwsException() {
        testProduct.setStockQuantity(1);
        BuyNowRequest request = new BuyNowRequest();
        request.setProductId(1L);
        request.setQuantity(5);

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        assertThatThrownBy(() -> cartService.buyNow(1L, request))
                .isInstanceOf(RuntimeException.class);
    }

    @Test
    void buyNow_nullDeliveryAddress_usesUserAddress() {
        BuyNowRequest request = new BuyNowRequest();
        request.setProductId(1L);
        request.setQuantity(1);
        request.setDeliveryAddress(null);
        request.setPaymentMethod("card");

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            return o;
        });
        when(orderItemRepository.save(any(OrderItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentService.processPayment(any(Payment.class))).thenReturn(true);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        BuyNowResponse result = cartService.buyNow(1L, request);

        assertThat(result.getDeliveryAddress()).isEqualTo("123 Test Street");
    }

    // ==================== CHECKOUT CART ====================

    @Test
    void checkoutCart_emptyCart_throwsException() {
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.checkoutCart(1L, "Test Addr", "card", null))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Cart is empty");
    }

    @Test
    void checkoutCart_success() {
        testCart.getItems().add(testCartItem);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(testCart));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            return o;
        });
        when(orderItemRepository.save(any(OrderItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentService.processPayment(any(Payment.class))).thenReturn(true);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        List<BuyNowResponse> result = cartService.checkoutCart(1L, "Test Address", "card", null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getProductName()).isEqualTo("Rice 5kg");
        verify(cartRepository).save(testCart);
    }
}
