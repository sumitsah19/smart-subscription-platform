package com.subscription.service;

import com.subscription.dto.ProductResponse;
import com.subscription.model.Product;
import com.subscription.model.UserBehavior;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.UserBehaviorRepository;
import com.subscription.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class ProductService {

    private static final Logger log = LoggerFactory.getLogger(ProductService.class);

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserBehaviorRepository userBehaviorRepository;

    public List<ProductResponse> getAllProducts() {
        return productRepository.findByActiveTrue().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getTopSellingProducts(int limit) {
        // Use user behavior repository to get top-selling product IDs globally
        List<Object[]> rows = userBehaviorRepository
                .findTopSellingProducts(org.springframework.data.domain.PageRequest.of(0, limit));
        List<Long> ids = rows.stream().map(r -> ((Number) r[0]).longValue()).collect(Collectors.toList());
        if (ids.isEmpty())
            return List.of();
        return productRepository.findAllById(ids).stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<ProductResponse> getDiscountedProducts() {
        return productRepository.findDiscountedProducts().stream().map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndActiveTrue(categoryId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        return mapToResponse(product);
    }

    public List<ProductResponse> searchProducts(String query) {
        return productRepository.searchProducts(query).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Async("behaviorTrackingExecutor")
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void trackUserBehavior(Long userId, Long productId, UserBehavior.ActionType actionType) {
        try {
            Product product = productRepository.findById(productId).orElse(null);
            if (product == null)
                return;
            String category = (product.getCategory() != null) ? product.getCategory().getName() : null;

            UserBehavior behavior = UserBehavior.builder()
                    .user(userRepository.findById(userId).orElse(null))
                    .product(product)
                    .category(category)
                    .actionType(actionType)
                    .build();
            if (behavior.getUser() != null) {
                userBehaviorRepository.save(behavior);
            }
        } catch (Exception e) {
            log.warn("Failed to track behavior userId={} productId={} action={}: {}",
                    userId, productId, actionType, e.getMessage());
        }
    }

    /**
     * Track search behavior (no product — saves with a null product placeholder).
     * Called from ProductController search endpoint.
     */
    @Async("behaviorTrackingExecutor")
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void trackSearchBehavior(Long userId, String query) {
        try {
            // Search tracking: find the first matching product to attach
            List<Product> results = productRepository.searchProducts(query);
            if (results.isEmpty())
                return;
            Product firstResult = results.get(0);
            String category = (firstResult.getCategory() != null) ? firstResult.getCategory().getName() : null;

            UserBehavior behavior = UserBehavior.builder()
                    .user(userRepository.findById(userId).orElse(null))
                    .product(firstResult)
                    .category(category)
                    .actionType(UserBehavior.ActionType.SEARCH)
                    .build();
            if (behavior.getUser() != null) {
                userBehaviorRepository.save(behavior);
            }
        } catch (Exception e) {
            log.warn("Failed to track search behavior userId={} query={}: {}", userId, query, e.getMessage());
        }
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : "Uncategorized")
                .imageUrl(product.getImageUrl())
                .active(product.getActive())
                .type(product.getType() != null ? product.getType().name() : "GROCERY")
                .discountPercent(product.getDiscountPercent())
                .build();
    }
}