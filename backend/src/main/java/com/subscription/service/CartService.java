package com.subscription.service;

import com.subscription.dto.*;
import com.subscription.exception.BadRequestException;
import com.subscription.exception.InsufficientStockException;
import com.subscription.exception.ResourceNotFoundException;
import com.subscription.model.*;
import com.subscription.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductService productService;

    // ─── Internal helpers ────────────────────────────────────────────────────

    private User resolveUser(Long userId) {
        Long safeUserId = Objects.requireNonNull(userId, "userId is required");
        return userRepository.findById(safeUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = resolveUser(userId);
            Cart cart = Cart.builder().user(user).build();
            return Objects.requireNonNull(cartRepository.save(cart));
        });
    }

    private CartItemDto mapItemToDto(CartItem item) {
        Product p = item.getProduct();
        BigDecimal lineTotal = item.getPriceSnapshot()
                .multiply(BigDecimal.valueOf(item.getQuantity()));
        return CartItemDto.builder()
                .itemId(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .imageUrl(p.getImageUrl())
                .category(p.getCategory() != null ? p.getCategory().getName() : null)
                .unitPrice(p.getPrice())
                .priceSnapshot(item.getPriceSnapshot())
                .quantity(item.getQuantity())
                .lineTotal(lineTotal)
                .availableStock(p.getStockQuantity())
                .build();
    }

    private CartResponse buildResponse(Cart cart) {
        // reload items from db to get fresh product data
        List<CartItemDto> itemDtos = cart.getItems().stream()
                .map(this::mapItemToDto)
                .collect(Collectors.toList());

        BigDecimal subtotal = itemDtos.stream()
                .map(CartItemDto::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalQty = itemDtos.stream()
                .mapToInt(CartItemDto::getQuantity)
                .sum();

        return CartResponse.builder()
                .cartId(cart.getId())
                .userId(cart.getUser().getId())
                .items(itemDtos)
                .totalItems(itemDtos.size())
                .totalQuantity(totalQty)
                .subtotal(subtotal)
                .updatedAt(cart.getUpdatedAt())
                .build();
    }

    // ─── Public Cart operations ──────────────────────────────────────────────

    @Transactional
    public CartResponse getCart(Long userId) {
        // Avoid creating a cart during a read-only connection (some environments
        // may use read-replicas). If a cart exists, return it; otherwise return
        // an empty response without persisting a new cart.
        return cartRepository.findByUserId(userId)
                .map(this::buildResponse)
                .orElseGet(() -> {
                    User user = resolveUser(userId);
                    return CartResponse.builder()
                            .cartId(null)
                            .userId(user.getId())
                            .items(List.of())
                            .totalItems(0)
                            .totalQuantity(0)
                            .subtotal(BigDecimal.ZERO)
                            .updatedAt(null)
                            .build();
                });
    }

    @Transactional
    public CartResponse addItem(Long userId, AddCartItemRequest req) {
        Long safeProductId = Objects.requireNonNull(req.getProductId(), "productId is required");
        Product product = productRepository.findById(safeProductId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + req.getProductId()));

        if (!product.getActive()) {
            throw new BadRequestException("Product is not available: " + product.getName());
        }
        if (product.getStockQuantity() < 1) {
            throw new InsufficientStockException("Product is out of stock: " + product.getName());
        }

        Cart cart = getOrCreateCart(userId);

        // Check if product already in cart
        cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .ifPresentOrElse(existing -> {
                    int newQty = req.isReplace()
                            ? req.getQuantity()
                            : existing.getQuantity() + req.getQuantity();
                    if (newQty > product.getStockQuantity()) {
                        throw new RuntimeException("Requested quantity exceeds available stock ("
                                + product.getStockQuantity() + " available)");
                    }
                    existing.setQuantity(newQty);
                    cartItemRepository.save(existing);
                }, () -> {
                    if (req.getQuantity() > product.getStockQuantity()) {
                        throw new RuntimeException("Requested quantity exceeds available stock ("
                                + product.getStockQuantity() + " available)");
                    }
                    CartItem item = CartItem.builder()
                            .cart(cart)
                            .product(product)
                            .quantity(req.getQuantity())
                            .priceSnapshot(product.getPrice())
                            .build();
                    cart.getItems().add(Objects.requireNonNull(cartItemRepository.save(item)));
                });

        Cart saved = cartRepository.save(cart);
        return buildResponse(saved);
    }

    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, UpdateCartItemRequest req) {
        Long safeItemId = Objects.requireNonNull(itemId, "itemId is required");
        CartItem item = cartItemRepository.findById(safeItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!item.getCart().getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: item does not belong to your cart");
        }

        int available = item.getProduct().getStockQuantity();
        if (req.getQuantity() > available) {
            throw new RuntimeException("Requested quantity exceeds available stock (" + available + " available)");
        }

        item.setQuantity(req.getQuantity());
        cartItemRepository.save(item);

        Cart cart = cartRepository.findByUserId(userId).orElseThrow();
        return buildResponse(cart);
    }

    @Transactional
    public void removeItem(Long userId, Long itemId) {
        Long safeItemId = Objects.requireNonNull(itemId, "itemId is required");
        CartItem item = cartItemRepository.findById(safeItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!item.getCart().getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: item does not belong to your cart");
        }

        cartItemRepository.delete(item);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.findByUserId(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    // ─── Buy Now (single product instant purchase) ────────────────────────────

    @Transactional
    public BuyNowResponse buyNow(Long userId, BuyNowRequest req) {
        User user = resolveUser(userId);
        boolean codPayment = isCod(req.getPaymentMethod());

        Long safeProductId = Objects.requireNonNull(req.getProductId(), "productId is required");
        Product product = productRepository.findById(safeProductId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + req.getProductId()));

        if (!product.getActive()) {
            throw new RuntimeException("Product is not available: " + product.getName());
        }

        int requested = req.getQuantity();
        if (product.getStockQuantity() < requested) {
            throw new RuntimeException("Insufficient stock. Available: " + product.getStockQuantity()
                    + ", Requested: " + requested);
        }

        // Decrement stock atomically within this transaction
        product.setStockQuantity(product.getStockQuantity() - requested);
        productRepository.save(product);

        BigDecimal total = product.getPrice().multiply(BigDecimal.valueOf(requested));
        String address = (req.getDeliveryAddress() != null && !req.getDeliveryAddress().isBlank())
                ? req.getDeliveryAddress()
                : user.getAddress();

        // Resolve payment method from request
        Payment.PaymentMethod payMethod = resolvePaymentMethod(req.getPaymentMethod());

        Order order = Order.builder()
                .orderNumber("BUY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .user(user)
                .totalAmount(total)
                .status(Order.Status.PENDING)
                .autoGenerated(false)
                .deliveryAddress(address)
                .expectedDeliveryDate(LocalDate.now().plusDays(5))
                .paymentMethod(codPayment ? "COD" : payMethod.name())
                .build();
        order = Objects.requireNonNull(orderRepository.save(order));

        // Create order item to track price at time of purchase
        OrderItem orderItem = OrderItem.builder()
                .order(order)
                .product(product)
                .quantity(requested)
                .priceAtTime(product.getPrice())
                .build();
        Objects.requireNonNull(orderItemRepository.save(orderItem));

        // Validate UPI ID if UPI selected
        if (payMethod == Payment.PaymentMethod.UPI) {
            String upiId = req.getUpiId();
            if (upiId == null || !upiId.matches("^[\\w.\\-]+@[\\w.\\-]+$")) {
                throw new RuntimeException("Invalid UPI ID format. Expected format: username@provider");
            }
        }

        Payment payment = Payment.builder()
                .order(order)
                .amount(total)
                .status(Payment.Status.PENDING)
                .method(payMethod)
                .build();
        payment = Objects.requireNonNull(paymentRepository.save(payment));

        boolean paid = processPayment(payment, codPayment);

        order.setStatus(paid ? Order.Status.CONFIRMED : Order.Status.PENDING);
        orderRepository.save(order);

        // Re-read after processing
        Long paymentId = payment.getId();
        Payment finalPayment = paymentId != null ? paymentRepository.findById(paymentId).orElse(payment) : payment;

        // Track purchase behavior
        try {
            productService.trackUserBehavior(userId, req.getProductId(),
                    com.subscription.model.UserBehavior.ActionType.PURCHASE);
        } catch (Exception ignored) {
        }

        return BuyNowResponse.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .productName(product.getName())
                .quantity(requested)
                .unitPrice(product.getPrice())
                .totalAmount(total)
                .paymentStatus(finalPayment.getStatus().name())
                .transactionId(finalPayment.getTransactionId())
                .deliveryAddress(address)
                .message(codPayment
                        ? "Order placed successfully! Cash on Delivery selected. Payment is due on delivery."
                        : (paid
                                ? "Order placed successfully! Payment processed."
                                : "Order placed but payment is pending. We'll retry shortly."))
                .build();
    }

    // ─── Checkout Cart (purchase all cart items) ──────────────────────────────

    @Transactional
    public List<BuyNowResponse> checkoutCart(Long userId, String deliveryAddress, String paymentMethodStr,
            String upiId) {
        boolean codPayment = isCod(paymentMethodStr);
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        User user = cart.getUser();
        String address = (deliveryAddress != null && !deliveryAddress.isBlank())
                ? deliveryAddress
                : user.getAddress();

        // Step 1: validate stock for all items before making any changes
        for (CartItem item : cart.getItems()) {
            Product product = item.getProduct();
            if (!product.getActive()) {
                throw new RuntimeException("Product is no longer available: " + product.getName());
            }
            if (product.getStockQuantity() < item.getQuantity()) {
                throw new RuntimeException("Insufficient stock for '" + product.getName()
                        + "'. Available: " + product.getStockQuantity()
                        + ", In cart: " + item.getQuantity());
            }
        }

        // Resolve payment method
        Payment.PaymentMethod payMethod = resolvePaymentMethod(paymentMethodStr);

        // Validate UPI ID if UPI selected
        if (payMethod == Payment.PaymentMethod.UPI) {
            if (upiId == null || !upiId.matches("^[\\w.\\-]+@[\\w.\\-]+$")) {
                throw new RuntimeException("Invalid UPI ID format. Expected format: username@provider");
            }
        }

        // Step 2: create orders + payments for each item
        List<BuyNowResponse> results = cart.getItems().stream().map(item -> {
            Product product = item.getProduct();
            int qty = item.getQuantity();

            product.setStockQuantity(product.getStockQuantity() - qty);
            productRepository.save(product);

            BigDecimal total = item.getPriceSnapshot().multiply(BigDecimal.valueOf(qty));

            Order order = Order.builder()
                    .orderNumber("CHK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .user(user)
                    .totalAmount(total)
                    .status(Order.Status.PENDING)
                    .autoGenerated(false)
                    .deliveryAddress(address)
                    .expectedDeliveryDate(LocalDate.now().plusDays(5))
                    .paymentMethod(codPayment ? "COD" : payMethod.name())
                    .build();
            order = Objects.requireNonNull(orderRepository.save(order));

            // Create order item to track price at time of purchase
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(qty)
                    .priceAtTime(item.getPriceSnapshot())
                    .build();
            Objects.requireNonNull(orderItemRepository.save(orderItem));

            Payment payment = Payment.builder()
                    .order(order)
                    .amount(total)
                    .status(Payment.Status.PENDING)
                    .method(payMethod)
                    .build();
            payment = Objects.requireNonNull(paymentRepository.save(payment));

            boolean paid = processPayment(payment, codPayment);
            order.setStatus(paid ? Order.Status.CONFIRMED : Order.Status.PENDING);
            final Order savedOrder = orderRepository.save(order);

            Long paymentId = payment.getId();
            Payment finalPay = paymentId != null ? paymentRepository.findById(paymentId).orElse(payment) : payment;

            return BuyNowResponse.builder()
                    .orderId(savedOrder.getId())
                    .orderNumber(savedOrder.getOrderNumber())
                    .productName(product.getName())
                    .quantity(qty)
                    .unitPrice(item.getPriceSnapshot())
                    .totalAmount(total)
                    .paymentStatus(finalPay.getStatus().name())
                    .transactionId(finalPay.getTransactionId())
                    .deliveryAddress(address)
                    .message(codPayment ? "Cash on Delivery selected. Payment due on delivery."
                            : (paid ? "Payment processed." : "Payment pending."))
                    .build();
        }).collect(Collectors.toList());

        // Step 3: track purchase behavior for each item
        for (CartItem item : cart.getItems()) {
            try {
                productService.trackUserBehavior(userId, item.getProduct().getId(),
                        com.subscription.model.UserBehavior.ActionType.PURCHASE);
            } catch (Exception ignored) {
            }
        }

        // Step 4: clear the cart after successful checkout
        cart.getItems().clear();
        cartRepository.save(cart);

        return results;
    }

    private boolean isCod(String method) {
        return method != null && "cod".equalsIgnoreCase(method.trim());
    }

    private boolean processPayment(Payment payment, boolean codPayment) {
        if (codPayment) {
            payment.setStatus(Payment.Status.PENDING);
            payment.setTransactionId("COD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            payment.setFailureReason(null);
            paymentRepository.save(payment);
            return true;
        }
        return paymentService.processPayment(payment);
    }

    // ─── Helper: resolve payment method string to enum ────────────────────────
    private Payment.PaymentMethod resolvePaymentMethod(String method) {
        if (method == null || method.isBlank()) {
            return Payment.PaymentMethod.CREDIT_CARD; // default
        }
        return switch (method.toLowerCase()) {
            case "cod" -> Payment.PaymentMethod.WALLET; // COD mapped to WALLET for now
            case "upi" -> Payment.PaymentMethod.UPI;
            case "card" -> Payment.PaymentMethod.CREDIT_CARD;
            case "netbanking" -> Payment.PaymentMethod.NET_BANKING;
            default -> Payment.PaymentMethod.CREDIT_CARD;
        };
    }
}
