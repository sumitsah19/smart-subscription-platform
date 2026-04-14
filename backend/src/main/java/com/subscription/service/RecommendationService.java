package com.subscription.service;

import com.subscription.dto.ProductResponse;
import com.subscription.model.Product;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.UserBehaviorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    @Autowired
    private UserBehaviorRepository userBehaviorRepository;

    @Autowired
    private ProductRepository productRepository;

    /**
     * Personalized recommendations using weighted category scoring.
     *
     * Step 1: Compute category scores (PURCHASE=5, ADD_TO_CART=3, VIEW=1)
     * Step 2: Pick top 3 categories
     * Step 3: Fetch products from those categories, exclude already purchased,
     * limit 10
     * Step 4: Fallback to globally top-selling if no behavior
     */
    public List<ProductResponse> getRecommendations(Long userId) {
        // Step 1 — weighted category scores
        List<Object[]> categoryScores = userBehaviorRepository.findCategoryScoresByUserId(userId);

        if (categoryScores.isEmpty()) {
            return getGlobalTopSelling();
        }

        // Step 2 — top 3 categories
        List<String> topCategories = categoryScores.stream()
                .limit(3)
                .map(row -> (String) row[0])
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        if (topCategories.isEmpty()) {
            return getGlobalTopSelling();
        }

        // Get products already purchased by user (to exclude)
        Set<Long> purchasedIds = new HashSet<>(
                userBehaviorRepository.findPurchasedProductIdsByUserId(userId));

        // Step 3 — fetch available products from top categories
        List<Product> allActive = productRepository.findAvailableProducts();
        Map<String, List<Product>> categoryProductMap = allActive.stream()
                .filter(p -> p.getCategory() != null)
                .collect(Collectors.groupingBy(p -> p.getCategory().getName()));

        List<ProductResponse> recommendations = new ArrayList<>();
        Set<Long> addedIds = new HashSet<>(purchasedIds);

        for (String catName : topCategories) {
            List<Product> catProducts = categoryProductMap.getOrDefault(catName, Collections.emptyList());
            for (Product p : catProducts) {
                if (!addedIds.contains(p.getId()) && recommendations.size() < 10) {
                    recommendations.add(mapToResponse(p,
                            "Recommended from your top category: " + catName));
                    addedIds.add(p.getId());
                }
            }
        }

        // Fill remaining slots with other active products
        if (recommendations.size() < 10) {
            for (Product p : allActive) {
                if (!addedIds.contains(p.getId()) && recommendations.size() < 10) {
                    recommendations.add(mapToResponse(p, "Popular product"));
                    addedIds.add(p.getId());
                }
            }
        }

        return recommendations;
    }

    /**
     * Returns the recommendation scoring breakdown for a user (admin debug).
     */
    public Map<String, Object> getRecommendationDebug(Long userId) {
        Map<String, Object> debug = new LinkedHashMap<>();

        List<Object[]> scores = userBehaviorRepository.findCategoryScoresByUserId(userId);
        List<Map<String, Object>> categoryBreakdown = new ArrayList<>();
        List<String> top3 = new ArrayList<>();
        for (int i = 0; i < scores.size(); i++) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("category", scores.get(i)[0]);
            entry.put("score", scores.get(i)[1]);
            entry.put("isTop3", i < 3);
            categoryBreakdown.add(entry);
            if (i < 3)
                top3.add((String) scores.get(i)[0]);
        }
        debug.put("categoryScores", categoryBreakdown);
        debug.put("top3Categories", top3);

        List<ProductResponse> recs = getRecommendations(userId);
        List<Map<String, Object>> recDetails = recs.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("productId", r.getId());
            m.put("productName", r.getName());
            m.put("category", r.getCategoryName());
            m.put("reason", r.getReason());
            return m;
        }).collect(Collectors.toList());
        debug.put("recommendedProducts", recDetails);

        List<Long> excluded = userBehaviorRepository.findPurchasedProductIdsByUserId(userId);
        debug.put("excludedProductIds", excluded);

        return debug;
    }

    private List<ProductResponse> getGlobalTopSelling() {
        List<Object[]> topSelling = userBehaviorRepository.findTopSellingProducts(PageRequest.of(0, 10));
        if (!topSelling.isEmpty()) {
            List<Long> productIds = topSelling.stream()
                    .map(row -> (Long) row[0])
                    .collect(Collectors.toList());
            List<Product> products = productRepository.findFrequentlyOrderedProducts(productIds);
            return products.stream()
                    .limit(10)
                    .map(p -> mapToResponse(p, "Top selling product"))
                    .collect(Collectors.toList());
        }
        return productRepository.findByActiveTrue().stream()
                .limit(10)
                .map(p -> mapToResponse(p, "Trending now"))
                .collect(Collectors.toList());
    }

    private ProductResponse mapToResponse(Product product, String reason) {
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
                .reason(reason)
                .build();
    }
}
