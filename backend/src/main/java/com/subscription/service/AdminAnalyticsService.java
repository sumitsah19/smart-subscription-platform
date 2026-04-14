package com.subscription.service;

import com.subscription.dto.AnalyticsOverviewResponse;
import com.subscription.dto.TrendsResponse;
import com.subscription.dto.UserAnalyticsResponse;
import com.subscription.model.User;
import com.subscription.model.UserBehavior;
import com.subscription.repository.UserBehaviorRepository;
import com.subscription.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@SuppressWarnings("null")
public class AdminAnalyticsService {

        @Autowired
        private UserBehaviorRepository behaviorRepo;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private RecommendationService recommendationService;

        // ─── GET /admin/analytics/overview ────────────────────────────────────

        public AnalyticsOverviewResponse getOverview() {
                long total = behaviorRepo.count();
                long purchases = behaviorRepo.countByActionType(UserBehavior.ActionType.PURCHASE);
                long views = behaviorRepo.countByActionType(UserBehavior.ActionType.VIEW);
                long addToCart = behaviorRepo.countByActionType(UserBehavior.ActionType.ADD_TO_CART);
                long searches = behaviorRepo.countByActionType(UserBehavior.ActionType.SEARCH);

                List<Object[]> activeUsers = behaviorRepo.findMostActiveUsers(PageRequest.of(0, 10));
                List<AnalyticsOverviewResponse.ActiveUserDto> activeList = activeUsers.stream()
                                .map(row -> AnalyticsOverviewResponse.ActiveUserDto.builder()
                                                .userId((Long) row[0])
                                                .fullName((String) row[1])
                                                .email((String) row[2])
                                                .eventCount((Long) row[3])
                                                .build())
                                .collect(Collectors.toList());

                return AnalyticsOverviewResponse.builder()
                                .totalEvents(total)
                                .totalPurchases(purchases)
                                .totalViews(views)
                                .totalAddToCart(addToCart)
                                .totalSearches(searches)
                                .mostActiveUsers(activeList)
                                .build();
        }

        // ─── GET /admin/analytics/user/{userId} ───────────────────────────────

        public UserAnalyticsResponse getUserAnalytics(Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

                List<Object[]> topCats = behaviorRepo.findTopCategoriesByUserId(userId);
                List<UserAnalyticsResponse.CategoryCount> categories = topCats.stream()
                                .map(row -> UserAnalyticsResponse.CategoryCount.builder()
                                                .category((String) row[0])
                                                .count((Long) row[1])
                                                .build())
                                .collect(Collectors.toList());

                List<Object[]> viewed = behaviorRepo.findMostViewedByUserId(userId, PageRequest.of(0, 10));
                List<UserAnalyticsResponse.ProductCount> viewedProducts = viewed.stream()
                                .map(row -> UserAnalyticsResponse.ProductCount.builder()
                                                .productId((Long) row[0])
                                                .productName((String) row[1])
                                                .count((Long) row[2])
                                                .build())
                                .collect(Collectors.toList());

                List<Object[]> purchased = behaviorRepo.findMostPurchasedByUserId(userId, PageRequest.of(0, 10));
                List<UserAnalyticsResponse.ProductCount> purchasedProducts = purchased.stream()
                                .map(row -> UserAnalyticsResponse.ProductCount.builder()
                                                .productId((Long) row[0])
                                                .productName((String) row[1])
                                                .count((Long) row[2])
                                                .build())
                                .collect(Collectors.toList());

                long purchaseFreq = behaviorRepo.countPurchasesByUserId(userId);
                LocalDateTime lastActivity = behaviorRepo.findLastActivityByUserId(userId);

                return UserAnalyticsResponse.builder()
                                .userId(user.getId())
                                .fullName(user.getFullName())
                                .email(user.getEmail())
                                .topCategories(categories)
                                .mostViewedProducts(viewedProducts)
                                .mostPurchasedProducts(purchasedProducts)
                                .purchaseFrequency(purchaseFreq)
                                .lastActivityDate(lastActivity)
                                .build();
        }

        // ─── GET /admin/analytics/trends ──────────────────────────────────────

        public TrendsResponse getTrends() {
                // Top selling products
                List<Object[]> topSelling = behaviorRepo.findTopSellingProducts(PageRequest.of(0, 10));
                List<TrendsResponse.ProductTrend> sellingTrends = topSelling.stream()
                                .map(row -> TrendsResponse.ProductTrend.builder()
                                                .productId((Long) row[0])
                                                .productName((String) row[1])
                                                .purchaseCount((Long) row[2])
                                                .build())
                                .collect(Collectors.toList());

                // Fastest growing categories (purchases in last 30 days)
                LocalDateTime since = LocalDateTime.now().minusDays(30);
                List<Object[]> catTrends = behaviorRepo.findCategoryPurchasesSince(since, PageRequest.of(0, 10));
                List<TrendsResponse.CategoryTrend> categoryTrends = catTrends.stream()
                                .map(row -> TrendsResponse.CategoryTrend.builder()
                                                .category((String) row[0])
                                                .recentPurchases((Long) row[1])
                                                .build())
                                .collect(Collectors.toList());

                // View to purchase conversion rate
                List<Object[]> viewCounts = behaviorRepo.findViewCountsByProduct();
                List<Object[]> purchaseCounts = behaviorRepo.findPurchaseCountsByProduct();
                Map<Long, Long> viewMap = viewCounts.stream()
                                .collect(Collectors.toMap(r -> (Long) r[0], r -> (Long) r[1]));
                Map<Long, Long> purchaseMap = purchaseCounts.stream()
                                .collect(Collectors.toMap(r -> (Long) r[0], r -> (Long) r[1]));

                long totalViews = viewMap.values().stream().mapToLong(Long::longValue).sum();
                long totalPurchases = purchaseMap.values().stream().mapToLong(Long::longValue).sum();
                double conversionRate = totalViews > 0 ? (double) totalPurchases / totalViews * 100.0 : 0;

                // Behavior summary
                TrendsResponse.BehaviorSummary summary = buildSummary();

                return TrendsResponse.builder()
                                .topSellingProducts(sellingTrends)
                                .fastestGrowingCategories(categoryTrends)
                                .overallViewToPurchaseRate(Math.round(conversionRate * 100.0) / 100.0)
                                .summary(summary)
                                .build();
        }

        // ─── Recommendation Debug ─────────────────────────────────────────────

        public Map<String, Object> getRecommendationDebug(Long userId) {
                return recommendationService.getRecommendationDebug(userId);
        }

        // ─── Helpers ──────────────────────────────────────────────────────────

        private TrendsResponse.BehaviorSummary buildSummary() {
                TrendsResponse.BehaviorSummary.BehaviorSummaryBuilder sb = TrendsResponse.BehaviorSummary.builder();

                List<Object[]> mostPurchased = behaviorRepo.findMostPurchasedProductGlobal(PageRequest.of(0, 1));
                if (!mostPurchased.isEmpty()) {
                        sb.mostPurchasedProductId((Long) mostPurchased.get(0)[0])
                                        .mostPurchasedProductName((String) mostPurchased.get(0)[1])
                                        .mostPurchasedCount((Long) mostPurchased.get(0)[2]);
                }

                List<Object[]> mostViewed = behaviorRepo.findMostViewedProductGlobal(PageRequest.of(0, 1));
                if (!mostViewed.isEmpty()) {
                        sb.mostViewedProductId((Long) mostViewed.get(0)[0])
                                        .mostViewedProductName((String) mostViewed.get(0)[1])
                                        .mostViewedCount((Long) mostViewed.get(0)[2]);
                }

                List<Object[]> mostActive = behaviorRepo.findMostActiveUsers(PageRequest.of(0, 1));
                if (!mostActive.isEmpty()) {
                        sb.mostActiveUserId((Long) mostActive.get(0)[0])
                                        .mostActiveUserName((String) mostActive.get(0)[1])
                                        .mostActiveUserEvents((Long) mostActive.get(0)[3]);
                }

                return sb.build();
        }
}
