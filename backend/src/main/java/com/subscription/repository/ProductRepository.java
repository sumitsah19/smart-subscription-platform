package com.subscription.repository;

import com.subscription.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.active = true")
    List<Product> findByActiveTrue();

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.category.id = :categoryId AND p.active = true")
    List<Product> findByCategoryIdAndActiveTrue(@Param("categoryId") Long categoryId);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.active = true AND p.stockQuantity > 0")
    List<Product> findAvailableProducts();

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.id IN :productIds")
    List<Product> findFrequentlyOrderedProducts(@Param("productIds") List<Long> productIds);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.active = true AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Product> searchProducts(@Param("query") String query);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category ORDER BY p.createdAt DESC")
    List<Product> findAllWithCategory();

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.stockQuantity <= :threshold AND p.active = true")
    List<Product> findLowStockProducts(@Param("threshold") Integer threshold);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.category.id IN :categoryIds AND p.active = true AND p.stockQuantity > 0 ORDER BY p.createdAt DESC")
    List<Product> findByCategoryIdsAndActive(@Param("categoryIds") java.util.Set<Long> categoryIds);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.category.id NOT IN :categoryIds AND p.active = true AND p.stockQuantity > 0 ORDER BY p.createdAt DESC")
    List<Product> findComplementaryProducts(@Param("categoryIds") java.util.Set<Long> categoryIds);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.active = true AND p.discountPercent IS NOT NULL AND p.discountPercent > 0 ORDER BY p.discountPercent DESC, p.createdAt DESC")
    List<Product> findDiscountedProducts();

    @Modifying
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity - :quantity WHERE p.id = :productId AND p.stockQuantity >= :quantity")
    int decreaseStock(@Param("productId") Long productId, @Param("quantity") Integer quantity);
}