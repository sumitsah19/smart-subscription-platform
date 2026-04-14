package com.subscription.repository;

import com.subscription.model.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByUserId(Long userId);

    List<Subscription> findByUserIdAndStatus(Long userId, Subscription.Status status);

    @Query("SELECT s FROM Subscription s WHERE s.status = 'ACTIVE' AND s.nextOrderDate <= :date")
    List<Subscription> findDueSubscriptions(@Param("date") LocalDate date);

    @Query("SELECT COUNT(s) FROM Subscription s WHERE s.user.id = :userId AND s.status = 'ACTIVE'")
    long countActiveSubscriptionsByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(s) FROM Subscription s WHERE s.status = :status")
    long countByStatus(@Param("status") Subscription.Status status);
}