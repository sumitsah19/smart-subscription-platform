package com.subscription.repository;

import com.subscription.model.UserBehavior;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserBehaviorRepository extends JpaRepository<UserBehavior, Long> {

    // ─── User Recommendation Queries ──────────────────────────────────────

    /** Weighted category scores: PURCHASE=5, ADD_TO_CART=3, VIEW=1, SUBSCRIBE=5 */
    @Query("SELECT ub.category, " +
            "SUM(CASE WHEN ub.actionType = 'PURCHASE' THEN 5 " +
            "         WHEN ub.actionType = 'SUBSCRIBE' THEN 5 " +
            "         WHEN ub.actionType = 'ADD_TO_CART' THEN 3 " +
            "         WHEN ub.actionType = 'VIEW' THEN 1 ELSE 0 END) as score " +
            "FROM UserBehavior ub WHERE ub.user.id = :userId AND ub.category IS NOT NULL " +
            "GROUP BY ub.category ORDER BY score DESC")
    List<Object[]> findCategoryScoresByUserId(@Param("userId") Long userId);

    /** Product IDs already purchased by user */
    @Query("SELECT DISTINCT ub.product.id FROM UserBehavior ub " +
            "WHERE ub.user.id = :userId AND ub.actionType = 'PURCHASE'")
    List<Long> findPurchasedProductIdsByUserId(@Param("userId") Long userId);

    /** Legacy: frequency of interactions per product */
    @Query("SELECT ub.product.id, COUNT(ub) as frequency FROM UserBehavior ub " +
            "WHERE ub.user.id = :userId " +
            "GROUP BY ub.product.id ORDER BY frequency DESC")
    List<Object[]> findFrequentlyPurchasedProducts(@Param("userId") Long userId);

    // ─── Admin Analytics: Overview ────────────────────────────────────────

    long count();

    long countByActionType(UserBehavior.ActionType actionType);

    /** Most active users: [userId, fullName, email, eventCount] */
    @Query("SELECT ub.user.id, ub.user.fullName, ub.user.email, COUNT(ub) as cnt " +
            "FROM UserBehavior ub GROUP BY ub.user.id, ub.user.fullName, ub.user.email " +
            "ORDER BY cnt DESC")
    List<Object[]> findMostActiveUsers(Pageable pageable);

    // ─── Admin Analytics: User Detail ─────────────────────────────────────

    /** User's top categories with score */
    @Query("SELECT ub.category, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.user.id = :userId AND ub.category IS NOT NULL " +
            "GROUP BY ub.category ORDER BY cnt DESC")
    List<Object[]> findTopCategoriesByUserId(@Param("userId") Long userId);

    /** User's most viewed products: [productId, productName, viewCount] */
    @Query("SELECT ub.product.id, ub.product.name, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.user.id = :userId AND ub.actionType = 'VIEW' " +
            "GROUP BY ub.product.id, ub.product.name ORDER BY cnt DESC")
    List<Object[]> findMostViewedByUserId(@Param("userId") Long userId, Pageable pageable);

    /** User's most purchased products: [productId, productName, purchaseCount] */
    @Query("SELECT ub.product.id, ub.product.name, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.user.id = :userId AND ub.actionType = 'PURCHASE' " +
            "GROUP BY ub.product.id, ub.product.name ORDER BY cnt DESC")
    List<Object[]> findMostPurchasedByUserId(@Param("userId") Long userId, Pageable pageable);

    /** User's purchase count (frequency) */
    @Query("SELECT COUNT(ub) FROM UserBehavior ub WHERE ub.user.id = :userId AND ub.actionType = 'PURCHASE'")
    long countPurchasesByUserId(@Param("userId") Long userId);

    /** User's last activity */
    @Query("SELECT MAX(ub.createdAt) FROM UserBehavior ub WHERE ub.user.id = :userId")
    LocalDateTime findLastActivityByUserId(@Param("userId") Long userId);

    // ─── Admin Analytics: Trends ──────────────────────────────────────────

    /** Top selling products globally: [productId, productName, purchaseCount] */
    @Query("SELECT ub.product.id, ub.product.name, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'PURCHASE' " +
            "GROUP BY ub.product.id, ub.product.name ORDER BY cnt DESC")
    List<Object[]> findTopSellingProducts(Pageable pageable);

    /** Category purchase counts for trends: [category, count] */
    @Query("SELECT ub.category, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'PURCHASE' AND ub.category IS NOT NULL " +
            "AND ub.createdAt >= :since " +
            "GROUP BY ub.category ORDER BY cnt DESC")
    List<Object[]> findCategoryPurchasesSince(@Param("since") LocalDateTime since, Pageable pageable);

    /** View count per product for conversion calculation */
    @Query("SELECT ub.product.id, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'VIEW' GROUP BY ub.product.id")
    List<Object[]> findViewCountsByProduct();

    /** Purchase count per product for conversion calculation */
    @Query("SELECT ub.product.id, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'PURCHASE' GROUP BY ub.product.id")
    List<Object[]> findPurchaseCountsByProduct();

    /** Most purchased product globally: [productId, productName, count] */
    @Query("SELECT ub.product.id, ub.product.name, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'PURCHASE' " +
            "GROUP BY ub.product.id, ub.product.name ORDER BY cnt DESC")
    List<Object[]> findMostPurchasedProductGlobal(Pageable pageable);

    /** Most viewed product globally: [productId, productName, count] */
    @Query("SELECT ub.product.id, ub.product.name, COUNT(ub) as cnt FROM UserBehavior ub " +
            "WHERE ub.actionType = 'VIEW' " +
            "GROUP BY ub.product.id, ub.product.name ORDER BY cnt DESC")
    List<Object[]> findMostViewedProductGlobal(Pageable pageable);

    // ─── Recommendation Debug ─────────────────────────────────────────────

    /**
     * Full behavior log for a user: [actionType, productName, category, createdAt]
     */
    @Query("SELECT ub.actionType, ub.product.name, ub.category, ub.createdAt " +
            "FROM UserBehavior ub WHERE ub.user.id = :userId ORDER BY ub.createdAt DESC")
    List<Object[]> findBehaviorLogByUserId(@Param("userId") Long userId, Pageable pageable);
}
